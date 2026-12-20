import json
from pathlib import Path
from safetensors import safe_open

MODEL_PATH = Path(__file__).resolve().parent.parent / "models" / "trained_model"

# Read complete configuration
with open(MODEL_PATH / "config.json", "r", encoding="utf-8") as file:
    config = json.load(file)

print("\n========== FULL MODEL CONFIGURATION ==========")
print(json.dumps(config, indent=4))

# Inspect classification output layer
print("\n========== CLASSIFICATION OUTPUT ==========")

with safe_open(
    str(MODEL_PATH / "model.safetensors"),
    framework="pt",
    device="cpu"
) as model:

    weight_shape = model.get_slice(
        "classifier.out_proj.weight"
    ).get_shape()

    bias_shape = model.get_slice(
        "classifier.out_proj.bias"
    ).get_shape()

    print("Output weight shape:", weight_shape)
    print("Output bias shape:", bias_shape)
    print("Number of classes:", weight_shape[0])

print("\n========== COMPLETE ==========")