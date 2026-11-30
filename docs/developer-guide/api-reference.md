# API Reference & Client Layer

All frontend API communication goes through [`src/api/index.ts`](../../src/api/index.ts), which selects `mockClient` or `httpClient` at module load time:

```ts
export const usingMock = import.meta.env.VITE_USE_MOCK !== "false";
export const api = usingMock ? mockClient : httpClient;
```

## Live Backend Endpoints (`main.py`)

### `GET /`

Health check endpoint.

**Response (`200 OK`):**

```json
{
  "status": "ML Backend is running perfectly!"
}
```

---

### `POST /api/predict`

Runs seven-feature Random Forest exoplanet triage inference for the **Prediction Lab** (`api.predictLab` in [`src/api/httpClient.ts`](../../src/api/httpClient.ts)).

#### Request Body (`LabPredictionRequest` / `PredictionInput`)

Flat JSON object containing all seven strictly positive, finite floats:

```json
{
  "period_days": 5.721,
  "duration_hours": 3.198,
  "depth_ppm": 1146.2,
  "planet_radius_earth": 4.97,
  "star_radius_solar": 1.062,
  "star_teff_k": 5780.0,
  "star_mass_solar": 1.0
}
```

#### Success Response (`200 OK` — `LabPredictionResponse`)

Representative response produced by `main.py` for the `feature_spec.json` defaults above:

```json
{
  "model_name": "Random Forest (Demo)",
  "model_version": "v1",
  "label": "Planetary Candidate",
  "confidence": 0.52,
  "class_probabilities": {
    "Confirmed Exoplanet": 0.19,
    "False Positive": 0.29,
    "Planetary Candidate": 0.52
  },
  "model_test_accuracy": 0.6678,
  "model_test_macro_f1": 0.6653,
  "top_features": [
    { "feature": "planet_radius_earth", "contribution": 0.1517 },
    { "feature": "duration_ratio", "contribution": 0.1424 },
    { "feature": "depth_ppm", "contribution": 0.1122 }
  ],
  "flags": [],
  "disclaimer": "Triage suggestion, not scientific confirmation."
}
```

- `label`: `"Confirmed Exoplanet" | "Planetary Candidate" | "False Positive"`
- `top_features`: Global `model.feature_importances_` across the 11-feature model (not per-candidate local attributions).
- `model_test_accuracy` and `model_test_macro_f1`: Static v1 test-split metrics stored in `predict.py`.

#### Error Responses

- **`422 Unprocessable Entity`:** Returned as `{"detail": [{"loc": [...], "msg": "...", "type": "..."}]}` when any field is missing, non-numeric, `<= 0`, `NaN`, `Infinity`, or `-Infinity`. `httpClient.predictLab` parses `detail` into readable field messages.
- **`500 Internal Server Error`:** Returned as `{"detail": "Prediction inference failed."}` if an unexpected exception occurs inside `predict()`.
- **`502 Bad Gateway` (Vite dev proxy):** Returned by Vite during `npm run dev` if `VITE_USE_MOCK=false` and Uvicorn is not running on port `8000`.

---

## Mock Mode Behavior (`src/api/mockClient.ts`)

- **`mockClient.predictLab()`:** Waits 250 ms and rejects with:
  `"Mock mode is active: real ML inference requires the FastAPI backend (set VITE_USE_MOCK=false and start uvicorn on port 8000)."`
  It never fabricates model labels, probabilities, or NASA reference classifications.
- **`mockClient.predict()` (Simulation page):** Waits 400 ms and returns `{ label: null, confidence: null, modelVersion: "mock", message: "Mock response: no model is connected." }`.

---

## Simulation Page Endpoint Status (`POST /api/predictions`)

[`src/components/PredictionPanel.tsx`](../../src/components/PredictionPanel.tsx) on the Simulation page (`#/`) calls `api.predict({ parameters: params })` using the five-parameter `TransitParams` shape (`starRadius`, `starMass`, `planetRadius`, `periodDays`, `impact`).

- In `httpClient.ts`, `predict()` targets `POST /api/predictions`, which **is not implemented** in `main.py` (FastAPI only implements the seven-feature `POST /api/predict`).
- Consequently, the Simulation page's `PredictionPanel` operates in mock mode only (`VITE_USE_MOCK` default) and returns HTTP 404 if invoked while `VITE_USE_MOCK=false`.
