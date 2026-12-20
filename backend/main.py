from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from backend.model_service import predict_message


# ==========================================
# INITIALIZE FASTAPI
# ==========================================

app = FastAPI(
    title="Multilingual Fraud Detection API",
    description="AI-powered multilingual fraud message detection",
    version="1.0.0"
)


# ==========================================
# CORS CONFIGURATION
# ==========================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ==========================================
# REQUEST MODEL
# ==========================================

class MessageRequest(BaseModel):

    message: str = Field(
        ...,
        min_length=1,
        max_length=5000
    )


# ==========================================
# ROOT ENDPOINT
# ==========================================

@app.get("/")
def home():

    return {
        "message": "Multilingual Fraud Detection API",
        "status": "running"
    }


# ==========================================
# HEALTH CHECK
# ==========================================

@app.get("/api/health")
def health_check():

    return {
        "status": "healthy",
        "model": "XLM-RoBERTa",
        "device": "CPU"
    }


# ==========================================
# PREDICTION ENDPOINT
# ==========================================

@app.post("/api/predict")
def predict(request: MessageRequest):

    try:

        result = predict_message(request.message)

        return {
            "success": True,
            "message": request.message,
            "prediction": result["prediction"],
            "confidence": result["confidence"],
            "class_probabilities": result["class_probabilities"]
        }

    except ValueError as error:

        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception:

        raise HTTPException(
            status_code=500,
            detail="Prediction failed. Please try again."
        )