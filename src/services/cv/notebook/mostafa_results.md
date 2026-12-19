# Mostafa — EfficientNet-B0 experiment results

Notebooks:

- `mostafa_plant_disease_simple.ipynb` — EDA, three-model comparison
  (CNN from scratch, EfficientNet-B0 frozen, EfficientNet-B0 fine-tuned),
  Kaggle test, and PlantDoc external test.
- `mostafa_plantdoc_finetune.ipynb` — fine-tunes the trained checkpoint on
  the PlantDoc TRAIN split and tests on the PlantDoc TEST split.

## PlantDoc external test (real field images)

Before PlantDoc fine-tuning:

- Full image (n=236): accuracy 0.2119, macro-F1 0.1473
- Leaf-box crop (n=452): accuracy 0.2212, macro-F1 0.1552

After fine-tuning on PlantDoc TRAIN (8,458 leaf crops, 2,342 images),
tested on PlantDoc TEST:

- Full image (n=236): accuracy 0.4873, macro-F1 0.4005
- Leaf-box crop (n=452): accuracy 0.5442, macro-F1 0.4442

The drop from lab images to field images is domain shift, not
overfitting: validation/test scores on the Kaggle dataset are high.
Fine-tuning on real field images more than doubles PlantDoc accuracy.