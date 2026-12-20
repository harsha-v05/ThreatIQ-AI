import torch
from pathlib import Path
from transformers import (
    AutoTokenizer,
    AutoModelForSequenceClassification
)

MODEL_PATH = (
    Path(__file__).resolve().parent.parent
    / "models"
    / "trained_model"
)

print("\n========== MODEL LOADING ==========\n")

device = torch.device("cpu")

print("Device:", device)
print("Loading tokenizer...")

tokenizer = AutoTokenizer.from_pretrained(
    str(MODEL_PATH),
    local_files_only=True
)

print("Tokenizer loaded successfully!")

print("\nLoading trained model...")

model = AutoModelForSequenceClassification.from_pretrained(
    str(MODEL_PATH),
    local_files_only=True
)

model.to(device)
model.eval()

print("Model loaded successfully!")

print("\n========== PREDICTION TEST ==========\n")

message = "Your bank account will be blocked. Update your KYC immediately."

inputs = tokenizer(
    message,
    return_tensors="pt",
    truncation=True,
    padding=True,
    max_length=128
)

with torch.no_grad():
    outputs = model(**inputs)

probabilities = torch.softmax(outputs.logits, dim=1)[0]

print("Message:", message)
print("Raw model outputs:", outputs.logits.tolist())
print("Class 0 probability:", round(probabilities[0].item() * 100, 2), "%")
print("Class 1 probability:", round(probabilities[1].item() * 100, 2), "%")

print("\n========== TEST COMPLETE ==========\n")