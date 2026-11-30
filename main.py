from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import sys
import os
import numpy as np

# The fix for joblib safe_log10
def safe_log10(x):
    return np.log10(np.clip(x, 1e-6, None))
sys.modules['__main__'].safe_log10 = safe_log10

# Add the ml/src folder to the Python path
sys.path.append(os.path.abspath('ml/src'))
from exoscout_ml.predict import predict

app = FastAPI(title='ExoScout API')

# CRITICAL: This allows your React frontend to talk to this backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=['*'], 
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)

class PredictionInput(BaseModel):
    period_days: float
    duration_hours: float
    depth_ppm: float
    planet_radius_earth: float
    star_radius_solar: float
    star_teff_k: float
    star_mass_solar: float

@app.post('/api/predict')
def get_prediction(inputs: PredictionInput):
    result = predict(inputs.dict())
    return result

@app.get('/')
def health_check():
    return {'status': 'ML Backend is running perfectly!'}
