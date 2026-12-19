import torch
import torch.nn as nn
from torchvision import models


def build_mobilenet_v2(num_classes: int = 38, pretrained: bool = False) -> nn.Module:
    """Build the MobileNetV2 architecture matching the training notebook."""
    weights = models.MobileNet_V2_Weights.DEFAULT if pretrained else None
    model = models.mobilenet_v2(weights=weights)
    in_features = model.classifier[1].in_features
    model.classifier[1] = nn.Linear(in_features, num_classes)
    return model


class BaselineCNN(nn.Module):
    """Lightweight scratch CNN baseline from the training notebook."""

    def __init__(self, num_classes: int = 38):
        super().__init__()
        self.features = nn.Sequential(
            nn.Conv2d(3, 32, 3, padding=1),
            nn.BatchNorm2d(32),
            nn.ReLU(inplace=True),
            nn.MaxPool2d(2),
            nn.Conv2d(32, 64, 3, padding=1),
            nn.BatchNorm2d(64),
            nn.ReLU(inplace=True),
            nn.MaxPool2d(2),
            nn.Conv2d(64, 128, 3, padding=1),
            nn.BatchNorm2d(128),
            nn.ReLU(inplace=True),
            nn.MaxPool2d(2),
            nn.Conv2d(128, 256, 3, padding=1),
            nn.BatchNorm2d(256),
            nn.ReLU(inplace=True),
            nn.AdaptiveAvgPool2d((1, 1)),
        )
        self.classifier = nn.Sequential(
            nn.Flatten(),
            nn.Dropout(0.35),
            nn.Linear(256, num_classes),
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.classifier(self.features(x))


class PlantDiseaseResNet(nn.Module):
    """Legacy ResNet50 architecture kept for backward compatibility."""

    def __init__(self, num_classes: int = 38):
        super().__init__()
        self.base_model = models.resnet50(weights=None)
        num_ftrs = self.base_model.fc.in_features
        self.base_model.fc = nn.Sequential(
            nn.Dropout(p=0.5),
            nn.Linear(num_ftrs, 512),
            nn.BatchNorm1d(512),
            nn.ReLU(),
            nn.Dropout(p=0.3),
            nn.Linear(512, num_classes),
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.base_model(x)


if __name__ == "__main__":
    model = build_mobilenet_v2(num_classes=38, pretrained=False)
    dummy_image = torch.randn(2, 3, 224, 224)
    output = model(dummy_image)
    print("Output shape:", output.shape)
