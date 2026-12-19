"""CLIP zero-shot and image-quality gatekeeper to reject non-plant images."""

import logging
from dataclasses import dataclass
from typing import Tuple

import numpy as np
import torch
from PIL import Image

logger = logging.getLogger(__name__)

PLANT_PROMPTS = [
    "a close-up photo of a plant leaf",
    "a photo of a diseased plant leaf with spots, rust, mold, or blight",
    "a photo of a healthy green crop leaf or agricultural plant",
    "a photo of tree leaves, foliage, or vegetable plant leaves",
]

NON_PLANT_PROMPTS = [
    "a photo of a person, human face, selfie, or portrait",
    "a photo of people, human hands, or body",
    "a photo of an animal, dog, cat, bird, or pet",
    "a photo of a car, vehicle, building, or street",
    "a photo of furniture, room, electronics, phone, or household object",
    "a photo of cooked food, meal, drink, or clothing",
    "a screenshot, text document, chart, logo, or geometric pattern",
]

ALL_PROMPTS = PLANT_PROMPTS + NON_PLANT_PROMPTS
NUM_PLANT_PROMPTS = len(PLANT_PROMPTS)


@dataclass
class ValidationResult:
    """Outcome of the pre-inference plant-image validation check."""

    is_valid: bool
    reason: str
    plant_probability: float = 0.0
    top_prompt: str = ""


class PlantImageValidator:
    """Rejects blank, grayscale, or non-plant images using CLIP zero-shot classification."""

    def __init__(
        self,
        device: torch.device,
        model_name: str = "openai/clip-vit-base-patch32",
        min_plant_probability: float = 0.55,
        min_pixel_std: float = 8.0,
    ) -> None:
        self._device = device
        self._model_name = model_name
        self._min_plant_probability = min_plant_probability
        self._min_pixel_std = min_pixel_std
        self._model = None
        self._processor = None
        self._text_features: torch.Tensor | None = None

    def _load_model(self) -> Tuple[object, object, torch.Tensor]:
        if (
            self._model is not None
            and self._processor is not None
            and self._text_features is not None
        ):
            return self._model, self._processor, self._text_features

        from transformers import CLIPModel, CLIPProcessor

        logger.info("Loading CLIP plant gatekeeper (%s) on %s...", self._model_name, self._device)
        processor = CLIPProcessor.from_pretrained(self._model_name)
        model = CLIPModel.from_pretrained(self._model_name)
        model.to(self._device)
        model.eval()

        # Precompute normalized text embeddings once for fast per-image inference.
        with torch.no_grad():
            text_inputs = processor(
                text=ALL_PROMPTS,
                return_tensors="pt",
                padding=True,
                truncation=True,
            ).to(self._device)
            text_features = model.get_text_features(**text_inputs)
            text_features = text_features / text_features.norm(dim=-1, keepdim=True)

        self._model = model
        self._processor = processor
        self._text_features = text_features
        logger.info("CLIP plant gatekeeper ready on %s", self._device)
        return self._model, self._processor, self._text_features

    @torch.no_grad()
    def validate(self, image: Image.Image) -> ValidationResult:
        """Check whether an uploaded image actually shows a plant/leaf."""
        rgb = image.convert("RGB")

        # 1. Reject blank / flat / nearly single-color images.
        arr = np.asarray(rgb, dtype=np.float32)
        if float(arr.std()) < self._min_pixel_std:
            return ValidationResult(
                is_valid=False,
                reason="Image appears blank or lacks sufficient visual detail.",
                plant_probability=0.0,
            )

        # 2. Reject pure grayscale / monochrome graphics.
        hsv_arr = np.asarray(rgb.convert("HSV"), dtype=np.float32)
        mean_saturation = float(hsv_arr[:, :, 1].mean()) / 255.0
        if mean_saturation < 0.04:
            return ValidationResult(
                is_valid=False,
                reason="Image has no color information and does not appear to be a real plant leaf photo.",
                plant_probability=0.0,
            )

        # 3. Run CLIP zero-shot semantic check (plant leaf vs person/object/scene).
        try:
            model, processor, text_features = self._load_model()
        except Exception as exc:
            logger.warning(
                "CLIP gatekeeper unavailable (%s); falling back to classifier OOD checks.",
                exc,
            )
            return ValidationResult(is_valid=True, reason="gatekeeper_unavailable")

        image_inputs = processor(images=rgb, return_tensors="pt").to(self._device)
        image_features = model.get_image_features(**image_inputs)
        image_features = image_features / image_features.norm(dim=-1, keepdim=True)

        logit_scale = model.logit_scale.exp()
        logits_per_image = (logit_scale * (image_features @ text_features.T))[0]
        probs = torch.softmax(logits_per_image, dim=0).cpu().numpy()

        plant_prob = float(probs[:NUM_PLANT_PROMPTS].sum())
        top_idx = int(np.argmax(probs))
        top_prompt = ALL_PROMPTS[top_idx]

        if plant_prob < self._min_plant_probability:
            logger.info(
                "Rejected non-plant image via CLIP: plant_prob=%.2f%%, top_prompt='%s' (%.2f%%)",
                plant_prob * 100,
                top_prompt,
                float(probs[top_idx]) * 100,
            )
            return ValidationResult(
                is_valid=False,
                reason=f"Image does not appear to be a plant leaf (matched: '{top_prompt}').",
                plant_probability=round(plant_prob * 100, 2),
                top_prompt=top_prompt,
            )

        return ValidationResult(
            is_valid=True,
            reason="ok",
            plant_probability=round(plant_prob * 100, 2),
            top_prompt=top_prompt,
        )
