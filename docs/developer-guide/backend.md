# Backend Architecture (`main.py`)

The backend is a **FastAPI `0.104.1`** application defined in [`main.py`](../../main.py) at the repository root.

## Dependencies (`requirements.txt`)

- `fastapi==0.104.1`
- `uvicorn==0.24.0`
- `scikit-learn==1.6.1`
- `pandas==2.1.4`
- `numpy==1.26.2`
- `joblib==1.3.2`
- `pydantic==2.5.2`

## Startup & Path Resolution

1. `main.py` registers `safe_log10(x)` on `sys.modules["__main__"]` so `joblib.load()` can unpickle `FunctionTransformer(safe_log10)` inside `preprocessor_v1.joblib`.
2. It resolves `ml/src` relative to `Path(__file__).resolve().parent / "ml" / "src"` and appends it to `sys.path`, then imports `exoscout_ml.predict.predict`.
3. Importing `predict.py` eagerly loads `ml/artifacts/v1/preprocessor_v1.joblib` and `ml/artifacts/v1/model_rf_demo_v1.joblib` once at server startup.

Recommended startup command from the repository root:

```bash
python -B -m uvicorn main:app --host 127.0.0.1 --port 8000
```

## Routes

- **`GET /` (`health_check`):** Returns `{"status": "ML Backend is running perfectly!"}`.
- **`POST /api/predict` (`get_prediction`):** Accepts `PredictionInput` JSON, passes `inputs.model_dump()` to `predict(...)`, and returns the resulting prediction dictionary.

## Validation & Error Handling

- **Input model (`PredictionInput`):** All 7 fields (`period_days`, `duration_hours`, `depth_ppm`, `planet_radius_earth`, `star_radius_solar`, `star_teff_k`, `star_mass_solar`) use `PositiveFiniteFloat = Annotated[float, Field(gt=0, allow_inf_nan=False)]`.
  - Rejects `0`, negative numbers, `NaN`, `Infinity`, `-Infinity`, missing fields, and non-numeric values with HTTP `422`.
  - Intentionally allows positive values below `feature_spec.json` `min_valid` (specifically `example_11`'s `planet_radius_earth = 0.08`) without clamping.
- **Custom `RequestValidationError` handler:** Extracts `loc`, `msg`, and `type` from Pydantic errors and strips raw non-JSON-compliant `input` values (`inf`/`nan`) so FastAPI always returns clean JSON `422` responses instead of failing JSON serialization with HTTP `500`.
- **Controlled inference errors:** `get_prediction` wraps `predict(inputs.model_dump())` in `try/except`, raising `HTTPException(status_code=500, detail="Prediction inference failed.")` without leaking internal tracebacks.

## CORS Configuration

`CORSMiddleware` is configured with `allow_credentials=False`, `allow_methods=["GET", "POST", "OPTIONS"]`, `allow_headers=["Content-Type"]`, and explicit local origins (`http://localhost:5173`, `http://127.0.0.1:5173`, `http://localhost:4173`, `http://127.0.0.1:4173`). During local development with `npm run dev`, Vite proxies `/api` directly to `http://localhost:8000` on the same origin.
