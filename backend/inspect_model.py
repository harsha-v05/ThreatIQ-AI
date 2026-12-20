import json
from pathlib import Path
from safetensors import safe_open

MODEL_PATH = Path(__file__).resolve().parent.parent / "models" / "trained_model"

print("\n========== MODEL INSPECTION ==========\n")

# Check model files
print("1. MODEL FILES")

for file in MODEL_PATH.iterdir():
    print(f"{file.name} - {file.stat().st_size / (1024 * 1024):.2f} MB")

# Read model configuration
print("\n2. MODEL CONFIGURATION")

with open(MODEL_PATH / "config.json", "r", encoding="utf-8") as f:
    config = json.load(f)

print("Architecture:", config.get("architectures"))
print("Model type:", config.get("model_type"))
print("Number of labels:", config.get("num_labels"))
print("Label mapping:", config.get("id2label"))
print("Reverse label mapping:", config.get("label2id"))

# Inspect trained weights
print("\n3. MODEL WEIGHTS")

with safe_open(
    str(MODEL_PATH / "model.safetensors"),
    framework="pt",
    device="cpu"
) as model_file:

    keys = list(model_file.keys())

    print("Number of weight tensors:", len(keys))
    print("First 10 tensor names:")

    for key in keys[:10]:
        print("-", key)

print("\n========== INSPECTION COMPLETE ==========\n")