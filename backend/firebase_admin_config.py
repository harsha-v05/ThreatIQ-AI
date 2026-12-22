import firebase_admin
from firebase_admin import credentials
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent

SERVICE_ACCOUNT_PATH = BASE_DIR / "firebase-service-account.json"

if not firebase_admin._apps:

    if SERVICE_ACCOUNT_PATH.exists():
        # Local development
        cred = credentials.Certificate(str(SERVICE_ACCOUNT_PATH))
        firebase_admin.initialize_app(cred)

        print("Firebase initialized using local credentials.")

    else:
        # Cloud Run - Application Default Credentials
        firebase_admin.initialize_app()

        print("Firebase initialized using Cloud Run credentials.")