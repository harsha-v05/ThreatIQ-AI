import csv
import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(PROJECT_ROOT))
from backend.model_service import predict_message

BASE_DIR = Path(__file__).resolve().parent
CSV_FILE = BASE_DIR / "real_world_test.csv"

print("\n========== THREATIQ AI EVALUATION ==========\n")

with open(CSV_FILE, "r", encoding="utf-8-sig") as file:
    reader = csv.DictReader(file)

    for row in reader:
        if not row or not row.get("message") or not row.get("verification_status"):
            continue
        message = row["message"]
        language = row["language"]
        true_label = row["true_label"]
        verification = row["verification_status"]

        result = predict_message(message)

        print("------------------------------------------")
        print(f"Language: {language}")
        print(f"Actual label: {true_label}")
        print(f"Verification: {verification}")
        print(f"Model prediction: {result['prediction']}")
        print(f"Confidence: {result['confidence']}%")

        if verification.lower() != "verified":
            print("Evaluation: EXCLUDED - Ground truth unverified")

print("\n========== EVALUATION COMPLETED ==========")