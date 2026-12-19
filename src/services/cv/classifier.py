"""Plant-disease classifier wrapping the fine-tuned MobileNetV2 CV model."""

import logging
from pathlib import Path
from typing import Callable, List, Optional, Tuple

import numpy as np
import torch
import torch.nn as nn
from PIL import Image
from torchvision import models, transforms

from src.config import settings
from src.services.cv.constants import PLANT_DISEASE_CLASSES
from src.services.cv.gradcam import save_gradcam_visualization
from src.services.cv.model import BaselineCNN, PlantDiseaseResNet, build_mobilenet_v2
from src.services.cv.plant_validator import PlantImageValidator

logger = logging.getLogger(__name__)

INVALID_IMAGE_MESSAGE = (
    "This image does not appear to be a clear plant leaf. "
    "Please upload a sharp, well-lit photo of a plant leaf."
)


def _resolve_device(device: str) -> torch.device:
    """Resolve the torch device from a settings string."""
    if device == "auto":
        return torch.device("cuda" if torch.cuda.is_available() else "cpu")
    return torch.device(device)


def _build_model_for_checkpoint(state_dict: dict, num_classes: int) -> nn.Module:
    """
    Build a model architecture matching the checkpoint's state-dict keys.

    Supports:
    - MobileNetV2 (``features.0.0.*`` and ``classifier.1.*``) — current production model
    - BaselineCNN (``features.0.weight`` and ``classifier.2.*``)
    - PlantDiseaseResNet (``base_model.*``) — legacy wrapper
    - Plain ResNet50 (``conv1.*`` and ``fc.*``) — legacy checkpoint
    """
    keys = list(state_dict.keys())

    if any(k.startswith("features.0.0.") for k in keys) and "classifier.1.weight" in state_dict:
        logger.info("Detected MobileNetV2 checkpoint format")
        return build_mobilenet_v2(num_classes=num_classes, pretrained=False)

    if "features.0.weight" in state_dict and "classifier.2.weight" in state_dict:
        logger.info("Detected BaselineCNN checkpoint format")
        return BaselineCNN(num_classes=num_classes)

    if any(k.startswith("base_model.") for k in keys):
        logger.info("Detected PlantDiseaseResNet checkpoint format")
        return PlantDiseaseResNet(num_classes=num_classes)

    logger.info("Detected plain ResNet50 checkpoint format")
    model = models.resnet50(weights=None)
    model.fc = nn.Linear(model.fc.in_features, num_classes)
    return model


class PlantDiseaseClassifier:
    """Load the trained MobileNetV2 model and run plant-disease predictions."""

    def __init__(self) -> None:
        self._cfg = settings.cv
        self._device = _resolve_device(self._cfg.device)
        self._classes = PLANT_DISEASE_CLASSES
        self._model: nn.Module | None = None
        self._validator = (
            PlantImageValidator(
                device=self._device,
                model_name=self._cfg.plant_gate_model,
                min_plant_probability=self._cfg.plant_gate_min_prob,
            )
            if self._cfg.plant_gate_enabled
            else None
        )

        # Matches eval_transform from expiriment 1.ipynb
        self._transform = transforms.Compose(
            [
                transforms.Resize((self._cfg.image_size, self._cfg.image_size)),
                transforms.ToTensor(),
                transforms.Normalize(
                    mean=self._cfg.normalize_mean,
                    std=self._cfg.normalize_std,
                ),
            ]
        )

    @property
    def device(self) -> torch.device:
        return self._device

    @property
    def num_classes(self) -> int:
        return len(self._classes)

    def _load_model(self) -> nn.Module:
        """Lazy-load the model weights."""
        if self._model is not None:
            return self._model

        model_path = Path(self._cfg.model_path)
        if not model_path.is_file():
            raise FileNotFoundError(f"CV model checkpoint not found: {model_path}")

        state_dict = torch.load(
            str(model_path),
            map_location=self._device,
            weights_only=True,
        )
        model = _build_model_for_checkpoint(state_dict, self.num_classes)

        missing, unexpected = model.load_state_dict(state_dict, strict=False)
        if missing:
            logger.warning("Missing keys when loading CV checkpoint: %s", missing)
        if unexpected:
            logger.warning("Unexpected keys when loading CV checkpoint: %s", unexpected)

        model.to(self._device)
        model.eval()

        self._model = model
        logger.info("CV model (%s) loaded successfully on %s", model_path.name, self._device)
        return self._model

    def preprocess(self, image: Image.Image) -> torch.Tensor:
        """Convert a PIL image to a normalized model input tensor."""
        rgb_image = image.convert("RGB")
        return self._transform(rgb_image).unsqueeze(0).to(self._device)

    def _tta_transforms(self) -> List[Callable[[Image.Image], torch.Tensor]]:
        """Return deterministic transforms for test-time augmentation."""
        size = self._cfg.image_size
        mean = self._cfg.normalize_mean
        std = self._cfg.normalize_std

        def make(resize, crop=None, flip=False):
            ops = [resize]
            if crop is not None:
                ops.append(crop)
            if flip:
                ops.append(transforms.Lambda(lambda x: transforms.functional.hflip(x)))
            ops.extend(
                [
                    transforms.ToTensor(),
                    transforms.Normalize(mean=mean, std=std),
                ]
            )
            return transforms.Compose(ops)

        return [
            make(transforms.Resize((size, size))),
            make(transforms.Resize((size, size)), flip=True),
            make(transforms.Resize(size + 32), transforms.CenterCrop(size)),
        ]

    @torch.no_grad()
    def _predict_probs_and_max_logit(self, image: Image.Image) -> Tuple[np.ndarray, float]:
        """Return averaged softmax probabilities and averaged max raw logit."""
        model = self._load_model()
        temperature = self._cfg.temperature
        rgb_image = image.convert("RGB")

        def _softmax(logits: torch.Tensor) -> np.ndarray:
            return torch.softmax(logits / temperature, dim=1)[0].cpu().numpy()

        if not self._cfg.tta_enabled:
            tensor = self.preprocess(rgb_image)
            outputs = model(tensor)
            max_logit = float(outputs.max().item())
            return _softmax(outputs), max_logit

        tta_list = self._tta_transforms()
        tta_count = min(self._cfg.tta_transforms, len(tta_list))
        selected = tta_list[:tta_count]

        probs_sum = None
        max_logit_sum = 0.0
        for transform in selected:
            tensor = transform(rgb_image).unsqueeze(0).to(self._device)
            outputs = model(tensor)
            probs = _softmax(outputs)
            max_logit_sum += float(outputs.max().item())
            probs_sum = probs if probs_sum is None else probs_sum + probs

        return probs_sum / tta_count, max_logit_sum / tta_count

    @staticmethod
    def _compute_entropy(probs: np.ndarray) -> float:
        """Return normalized Shannon entropy for the prediction distribution."""
        p = probs + 1e-10
        entropy = -(p * np.log(p)).sum()
        max_entropy = np.log(len(probs))
        return float(entropy / max_entropy)

    @torch.no_grad()
    def predict(
        self, image: Image.Image, top_k: int = 5
    ) -> Tuple[List[dict], Optional[str], float, bool, Optional[str]]:
        """
        Run validation and plant-disease inference on a single image.

        Returns:
            predictions: List of top-k predictions (empty if image is not a valid plant).
            top_class: The most likely class name (None if invalid).
            top_confidence: Confidence of the top class as a percentage (0.0 if invalid).
            is_valid_plant: Whether the image passed plant validation and reliability checks.
            message: User-facing message when the image is rejected, else None.
        """
        if top_k < 1:
            raise ValueError("top_k must be at least 1")

        # Stage 1: Semantic & image-quality plant gatekeeper
        if self._validator is not None:
            validation = self._validator.validate(image)
            if not validation.is_valid:
                return [], None, 0.0, False, INVALID_IMAGE_MESSAGE

        # Stage 2: Disease classification + OOD reliability checks
        probs, max_logit = self._predict_probs_and_max_logit(image)
        top_indices = np.argsort(probs)[::-1][:top_k]

        predictions = [
            {
                "class_name": self._classes[idx],
                "confidence": round(float(probs[idx]) * 100, 2),
            }
            for idx in top_indices
        ]

        top_confidence = predictions[0]["confidence"]
        entropy = self._compute_entropy(probs)
        gap = top_confidence - (
            predictions[1]["confidence"] if len(predictions) > 1 else 0.0
        )

        is_reliable = (
            top_confidence >= self._cfg.min_confidence
            and entropy < self._cfg.entropy_threshold
            and (top_confidence >= 75.0 or gap >= self._cfg.gap_threshold)
        )

        if not is_reliable:
            logger.info(
                "Rejected unreliable prediction: top=%s (%.2f%%), max_logit=%.2f, entropy=%.3f, gap=%.2f",
                predictions[0]["class_name"],
                top_confidence,
                max_logit,
                entropy,
                gap,
            )
            return [], None, 0.0, False, INVALID_IMAGE_MESSAGE

        if self._cfg.gradcam_enabled:
            try:
                model = self._load_model()
                tensor = self.preprocess(image)
                save_gradcam_visualization(
                    model=model,
                    input_tensor=tensor,
                    original_image=image,
                    target_class_idx=int(top_indices[0]),
                    class_name=predictions[0]["class_name"],
                    confidence=top_confidence,
                    output_dir=Path(self._cfg.gradcam_dir),
                    image_size=self._cfg.image_size,
                )
            except Exception as exc:
                logger.warning("Failed to save Grad-CAM visualization: %s", exc)

        return (
            predictions,
            predictions[0]["class_name"],
            top_confidence,
            True,
            None,
        )


# Module-level singleton for convenient imports.
_default_classifier: PlantDiseaseClassifier | None = None


def get_classifier() -> PlantDiseaseClassifier:
    """Return the default shared classifier instance."""
    global _default_classifier
    if _default_classifier is None:
        _default_classifier = PlantDiseaseClassifier()
    return _default_classifier
