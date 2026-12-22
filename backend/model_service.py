import torch

from pathlib import Path
from transformers import (
    AutoTokenizer,
    AutoModelForSequenceClassification
)


# ==========================================
# CONFIGURATION
# ==========================================

import os

MODEL_PATH = Path(
    os.getenv(
        "MODEL_PATH",
        str(
            Path(__file__).resolve().parent.parent
            / "models"
            / "trained_model"
        )
    )
)

MAX_LENGTH = 128

LABEL_MAP = {
    0: "LEGITIMATE",
    1: "FRAUD"
}

DEVICE = torch.device("cpu")


# ==========================================
# LOAD TOKENIZER
# ==========================================

print("Loading tokenizer...")

tokenizer = AutoTokenizer.from_pretrained(
    str(MODEL_PATH),
    local_files_only=True
)


# ==========================================
# LOAD TRAINED MODEL
# ==========================================

print("Loading trained XLM-RoBERTa model...")

model = AutoModelForSequenceClassification.from_pretrained(
    str(MODEL_PATH),
    local_files_only=True
)

model.to(DEVICE)
model.eval()

print("Model loaded successfully!")


# ==========================================
# PREDICTION FUNCTION
# ==========================================

def predict_message(message: str):

    if not isinstance(message, str) or not message.strip():
        raise ValueError("Please enter a valid message.")

    inputs = tokenizer(
        message.strip(),
        return_tensors="pt",
        truncation=True,
        padding=True,
        max_length=MAX_LENGTH
    )

    inputs = {
        key: value.to(DEVICE)
        for key, value in inputs.items()
    }

    with torch.inference_mode():

        outputs = model(**inputs)

    probabilities = torch.softmax(
        outputs.logits,
        dim=1
    )[0]

    predicted_id = int(
        torch.argmax(probabilities).item()
    )

    prediction = LABEL_MAP[predicted_id]

    confidence = float(
        probabilities[predicted_id].item()
    )

    return {
        "prediction": prediction,
        "label_id": predicted_id,
        "confidence": round(confidence * 100, 2),
        "class_probabilities": {
            LABEL_MAP[i]: round(
                probabilities[i].item() * 100, 2
            )
            for i in range(len(LABEL_MAP))
        }
    }