# ThreatIQ AI

### Intelligent Multilingual Fraud Detection

**Think Before You Trust. Detect Before You Click.**

ThreatIQ AI is an AI-powered multilingual fraud message detection system designed to identify potentially fraudulent and legitimate messages across multiple Indian languages.

It uses a fine-tuned XLM-RoBERTa transformer model to classify messages and provides additional rule-based warning indicators.

## Features

- Multilingual fraud message classification.
- XLM-RoBERTa machine learning model.
- FRAUD and LEGITIMATE predictions.
- Prediction confidence and class probabilities.
- Pattern-based warning indicators.
- Browser-based scan history.
- Security analytics dashboard.
- Responsive user interface.

## Technology Stack

**Frontend:** React, Vite, JavaScript, CSS, Framer Motion.

**Backend:** Python, FastAPI, Uvicorn.

**Machine Learning:** PyTorch, Hugging Face Transformers, XLM-RoBERTa.

## Architecture

React Frontend ? FastAPI Backend ? XLM-RoBERTa Model ? Prediction Result.

Pattern-based warning indicators operate separately from the machine learning classifier.

## Project Structure

- `backend/` — Python API and model services.
- `frontend/` — React application.
- `models/trained_model/` — Model configuration and tokenizer files.
- `requirements.txt` — Python dependencies.

## Local Setup

### Backend

Install dependencies:

`pip install -r requirements.txt`

Start the backend from the project root:

`python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000`

API documentation: `http://127.0.0.1:8000/docs`

### Frontend

Navigate to the frontend directory:

`cd frontend`

Install dependencies:

`npm install`

Start the application:

`npm run dev`

Open `http://localhost:5173/`.

## Model Files

The trained model weights are excluded from this repository because of their large file size.

The required model files must be restored separately inside `models/trained_model/`.

## Disclaimer

ThreatIQ AI is an experimental fraud-detection prototype. Predictions are not guaranteed to be accurate and should not be treated as definitive proof that a message is fraudulent or legitimate.

The displayed confidence score is a model probability, not a calibrated guarantee of correctness.

## Project Status

Prototype development and local testing are ongoing.

Planned improvements include user authentication, secure cloud-based scan history, database integration and production deployment.

---

**ThreatIQ AI — Think Before You Trust. Detect Before You Click.**
