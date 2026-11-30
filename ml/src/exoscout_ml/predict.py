import joblib
import numpy as np
import pandas as pd
from pathlib import Path
import sys

# THE FIX: We define safe_log10 and put it in __main__ so joblib finds it
def safe_log10(x):
    return np.log10(np.clip(x, 1e-6, None))

# Force the current module to be seen as __main__ so pickle can find it
sys.modules['__main__'].safe_log10 = safe_log10

# 1. Load the model and preprocessor
ROOT = Path(__file__).resolve().parents[3] / "ml" / "artifacts" / "v1"
preprocessor = joblib.load(ROOT / "preprocessor_v1.joblib")
model = joblib.load(ROOT / "model_rf_demo_v1.joblib")

def predict(inputs: dict) -> dict:
    df = pd.DataFrame([inputs])
    
    # 2. Physics Engineering
    df["a_over_rstar"] = ((df["star_mass_solar"] * (df["period_days"] / 365.25) ** 2) ** (1/3)) * 215.03 / df["star_radius_solar"]
    df["expected_duration_hours"] = (df["period_days"] * 24) / np.pi / df["a_over_rstar"]
    df["duration_ratio"] = df["duration_hours"] / df["expected_duration_hours"]
    df["is_giant_radius"] = (df["planet_radius_earth"] > 22).astype(int)
    
    # 3. Select features
    features = [
        "period_days", "depth_ppm", "planet_radius_earth",
        "a_over_rstar", "expected_duration_hours",
        "duration_hours", "star_radius_solar", "star_teff_k",
        "star_mass_solar", "duration_ratio", "is_giant_radius"
    ]
    
    # 4. Scale and Predict
    X = df[features]
    X_scaled = preprocessor.transform(X)
    probs = model.predict_proba(X_scaled)[0]
    classes = model.classes_
    
    # 5. Format response
    class_probs = {cls: round(float(prob), 4) for cls, prob in zip(classes, probs)}
    best_idx = np.argmax(probs)
    
    # 6. Explainability
    importances = model.feature_importances_
    top_indices = np.argsort(importances)[::-1][:3]
    top_features = [{"feature": features[i], "contribution": round(float(importances[i]), 4)} for i in top_indices]
    
    # 7. Physics Flags
    flags = []
    if inputs["planet_radius_earth"] > 22:
        flags.append("Warning: Planet radius is >22 Earth radii. Likely a brown dwarf.")
    if df["duration_ratio"].iloc[0] > 1.5:
        flags.append("Warning: Transit duration is much longer than expected. Possible eclipsing binary.")
    if inputs["depth_ppm"] > 50000:
        flags.append("Warning: Very deep transit. Typical of stellar eclipses.")
        
    return {
        "model_name": "Random Forest (Demo)",
        "model_version": "v1",
        "label": classes[best_idx],
        "confidence": round(float(probs[best_idx]), 4),
        "class_probabilities": class_probs,
        "model_test_accuracy": 0.6678,
        "model_test_macro_f1": 0.6653,
        "top_features": top_features,
        "flags": flags,
        "disclaimer": "Triage suggestion, not scientific confirmation."
    }
