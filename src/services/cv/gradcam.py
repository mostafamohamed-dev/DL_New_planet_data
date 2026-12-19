"""Server-side Grad-CAM generator for MobileNetV2 / CNN plant-disease predictions."""

import logging
import re
from datetime import datetime
from pathlib import Path
from typing import Optional

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import torch
import torch.nn as nn
from PIL import Image

logger = logging.getLogger(__name__)


def _resolve_target_layer(model: nn.Module) -> Optional[nn.Module]:
    """Return the final convolutional layer for Grad-CAM."""
    if hasattr(model, "features") and isinstance(model.features, nn.Sequential):
        return model.features[-1]
    if hasattr(model, "base_model") and hasattr(model.base_model, "layer4"):
        return model.base_model.layer4[-1]
    if hasattr(model, "layer4"):
        return model.layer4[-1]
    return None


def _sanitize_filename(text: str) -> str:
    return re.sub(r"[^A-Za-z0-9._-]+", "_", text).strip("_")[:60]


def save_gradcam_visualization(
    model: nn.Module,
    input_tensor: torch.Tensor,
    original_image: Image.Image,
    target_class_idx: int,
    class_name: str,
    confidence: float,
    output_dir: Path,
    image_size: int = 224,
) -> Optional[Path]:
    """
    Generate a 3-panel Grad-CAM visualization (Original | Heatmap | Overlay)
    and save it to ``output_dir`` for developer inspection only.
    """
    target_layer = _resolve_target_layer(model)
    if target_layer is None:
        logger.warning("Grad-CAM skipped: unsupported model architecture %s", type(model).__name__)
        return None

    activations: list[torch.Tensor] = []
    gradients: list[torch.Tensor] = []

    def _fwd_hook(_module, _inputs, output):
        activations.append(output)

    def _bwd_hook(_module, _grad_input, grad_output):
        gradients.append(grad_output[0])

    fwd_handle = target_layer.register_forward_hook(_fwd_hook)
    bwd_handle = target_layer.register_full_backward_hook(_bwd_hook)

    try:
        model.eval()
        with torch.enable_grad():
            model.zero_grad(set_to_none=True)
            tensor = input_tensor.detach().clone().requires_grad_(True)
            logits = model(tensor)
            score = logits[0, target_class_idx]
            score.backward()

            if not activations or not gradients:
                return None

            act = activations[0]
            grad = gradients[0]
            weights = grad.mean(dim=(2, 3), keepdim=True)
            cam = (weights * act).sum(dim=1, keepdim=True).relu()
            cam = cam - cam.amin(dim=(2, 3), keepdim=True)
            cam = cam / (cam.amax(dim=(2, 3), keepdim=True) + 1e-8)
            cam = torch.nn.functional.interpolate(
                cam,
                size=(image_size, image_size),
                mode="bilinear",
                align_corners=False,
            )
            cam_np = cam[0, 0].detach().cpu().numpy()
    finally:
        fwd_handle.remove()
        bwd_handle.remove()
        model.zero_grad(set_to_none=True)

    # Render 3-panel figure: Original | Grad-CAM Heatmap | Overlay
    resized_orig = original_image.convert("RGB").resize((image_size, image_size))
    orig_np = np.asarray(resized_orig, dtype=np.float32) / 255.0
    heatmap_np = plt.get_cmap("jet")(cam_np)[..., :3].astype(np.float32)
    overlay_np = np.clip(0.55 * orig_np + 0.45 * heatmap_np, 0.0, 1.0)

    output_dir.mkdir(parents=True, exist_ok=True)
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S_%f")[:-3]
    safe_cls = _sanitize_filename(class_name)
    out_path = output_dir / f"{timestamp}_{safe_cls}_{confidence:.1f}pct.png"

    fig, axes = plt.subplots(1, 3, figsize=(11, 3.8), dpi=130)
    axes[0].imshow(orig_np)
    axes[0].set_title("Uploaded Image", fontsize=10)
    axes[1].imshow(cam_np, cmap="jet")
    axes[1].set_title("Grad-CAM Heatmap", fontsize=10)
    axes[2].imshow(overlay_np)
    axes[2].set_title("Overlay", fontsize=10)
    for ax in axes:
        ax.axis("off")

    readable = class_name.replace("___", " — ").replace("_", " ")
    fig.suptitle(f"Predicted: {readable} ({confidence:.1f}%)", fontsize=11, fontweight="bold")
    plt.tight_layout()
    plt.savefig(out_path, bbox_inches="tight")
    plt.close(fig)

    logger.info("Saved Grad-CAM visualization to %s", out_path)
    return out_path
