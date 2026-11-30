from pathlib import Path
import sys
from typing import Annotated

import numpy as np
from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

# The fix for joblib safe_log10
def safe_log10(x):
    return np.log10(np.clip(x, 1e-6, None))


sys.modules["__main__"].safe_log10 = safe_log10

# Add the ml/src folder to the Python path relative to this file
ML_SRC_DIR = str(Path(__file__).resolve().parent / "ml" / "src")
if ML_SRC_DIR not in sys.path:
    sys.path.append(ML_SRC_DIR)

from exoscout_ml.predict import predict

PositiveFiniteFloat = Annotated[float, Field(gt=0, allow_inf_nan=False)]

app = FastAPI(title="ExoScout API")

# Allow local frontend dev/preview origins without wildcard + credentials conflict
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
    ],
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)


class PredictionInput(BaseModel):
    period_days: PositiveFiniteFloat
    duration_hours: PositiveFiniteFloat
    depth_ppm: PositiveFiniteFloat
    planet_radius_earth: PositiveFiniteFloat
    star_radius_solar: PositiveFiniteFloat
    star_teff_k: PositiveFiniteFloat
    star_mass_solar: PositiveFiniteFloat


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(_request: Request, exc: RequestValidationError):
    details = [
        {
            "loc": list(err.get("loc", ())),
            "msg": str(err.get("msg", "Invalid input.")),
            "type": str(err.get("type", "validation_error")),
        }
        for err in exc.errors()
    ]
    return JSONResponse(status_code=422, content={"detail": details})


@app.post("/api/predict")
def get_prediction(inputs: PredictionInput):
    try:
        return predict(inputs.model_dump())
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail="Prediction inference failed.",
        ) from exc


@app.get("/")
def health_check():
    return {"status": "ML Backend is running perfectly!"}
