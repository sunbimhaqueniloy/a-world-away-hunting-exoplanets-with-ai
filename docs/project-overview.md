# Project Overview & Feature Evaluation

**A World Away — Hunting Exoplanets with AI** is a web application combining an interactive exoplanet transit simulator, a seven-feature machine-learning **Prediction Lab**, and a FastAPI + scikit-learn inference backend backed by NASA Kepler/TESS catalog artifacts.

> **Scientific disclaimer:** *"Triage suggestion, not scientific confirmation."*

## Application Areas at a Glance

| Route (`hash`) | Page | Purpose |
|---|---|---|
| `/` (`#/`) | **Simulation** ([`SimulationPage.tsx`](../src/pages/SimulationPage.tsx)) | Five-parameter geometric transit simulator with orbital animation and light curve |
| `/lab` (`#/lab`) | **Prediction Lab** ([`PredictionLabPage.tsx`](../src/pages/PredictionLabPage.tsx)) | Seven-feature ML triage workspace with real-time visualization, NASA demo examples, and live FastAPI inference |
| `/explorer` (`#/explorer`) | **Data Explorer** ([`Placeholder.tsx`](../src/pages/Placeholder.tsx)) | Unimplemented placeholder view |
| `/triage` (`#/triage`) | **Triage Queue** ([`Placeholder.tsx`](../src/pages/Placeholder.tsx)) | Unimplemented placeholder view |
| `/dashboards` (`#/dashboards`) | **Dashboards** ([`Placeholder.tsx`](../src/pages/Placeholder.tsx)) | Unimplemented placeholder view |

---

## Feature Implementation Evaluation

Every major feature below is classified from direct inspection of the current source code and verification runs recorded during Phases 1–4.

### A. Simulation Page (`#/`)

| Feature | Status | Details & Limitations |
|---|---|---|
| Orbital animation (`OrbitView`) & light curve (`LightCurve`) | **Implemented, with limitations** | Uses simplified circular-orbit physics (`src/simulation/transit.ts`): no limb darkening, zero eccentricity, no photometric noise, and auto-scaled vertical graph axis. |
| 5-parameter sliders & Play/Pause | **Fully implemented and verified** | Controls `starRadius`, `starMass`, `planetRadius`, `periodDays`, and `impact` in real time. |
| `PredictionPanel` (`POST /api/predictions`) | **Mock or illustrative only** | In default mock mode, returns `label: null` and `confidence: null` (`"Mock response: no model is connected."`). In HTTP mode (`VITE_USE_MOCK=false`), targets `POST /api/predictions`, which is **not implemented** on `main.py` and fails with HTTP 404. |

### B. Prediction Lab (`#/lab`)

| Feature | Status | Details & Limitations |
|---|---|---|
| 7-feature form driven by `feature_spec.json` | **Fully implemented and verified** | Dynamically renders all 7 features with exact labels, units, descriptions, bounds, defaults, steps, and scales. |
| Logarithmic (`period_days`, `depth_ppm`, `planet_radius_earth`) & linear sliders + synchronized numeric inputs | **Fully implemented and verified** | Bidirectional normalized `[0, 1]` conversion in `src/ml/sliderScale.ts`; numeric input preserves exact user/example precision. |
| Out-of-slider & out-of-valid-range handling | **Fully implemented and verified** | Preserves exact values in state without clamping (`example_1`–`example_12`); distinguishes `outside_slider` notices from `outside_valid` alerts (`example_11` `0.08 < 0.1` remains submittable with warning). |
| NASA Demo Example loader & Reset Defaults | **Fully implemented and verified** | Loads all 12 static records from `ml/artifacts/v1/demo_examples.json`; displays NASA Reference Classification separately from Model Prediction. |
| Real-time transit visualization adapter | **Implemented, with limitations** | Reuses `OrbitView` and `LightCurve` via `src/ml/transitVisualization.ts`; assumes circular central transit (`impact = 0`) and visually bounds extreme/non-positive inputs while keeping form state intact. |
| Prediction request lifecycle (`Run Prediction`) | **Fully implemented and verified** | Prevents duplicate/invalid/non-positive submissions, handles loading state, cancels stale responses via `latestRequestRef`, clears prior predictions on edit, and handles mock/HTTP errors cleanly. |

### C. Backend (`main.py`)

| Feature | Status | Details & Limitations |
|---|---|---|
| `GET /` health endpoint & `POST /api/predict` | **Fully implemented and verified** | Accepts 7 flat strictly positive, finite floats; returns full prediction payload. |
| Input validation & error handling | **Fully implemented and verified** | `PositiveFiniteFloat` (`gt=0, allow_inf_nan=False`) + custom `RequestValidationError` handler return JSON 422 for `0`, negatives, `NaN`, `Infinity`, `-Infinity`; `try/except` returns controlled HTTP 500 on unexpected inference failure. |
| CORS configuration | **Implemented, with limitations** | Explicit local dev/preview origins (`localhost`/`127.0.0.1` ports `5173`, `4173`) with `allow_credentials=False`; production deployments require proxy or updated origin list. |
| Backend automated tests | **Not implemented** | No `pytest` suite exists in the repository; verified via live HTTP checks against `uvicorn`. |

### D. Machine Learning (`ml/`)

| Feature | Status | Details & Limitations |
|---|---|---|
| Serialized Random Forest + `ColumnTransformer` inference (`predict.py`) | **Implemented, with limitations** | `model_rf_demo_v1.joblib` + `preprocessor_v1.joblib` produce 3-class predictions, probabilities, physics flags, and disclaimer. `model_test_accuracy` (`0.6678`) and `model_test_macro_f1` (`0.6653`) are static constants; training scripts are not in the repo. |
| Global feature importance (`top_features`) | **Implemented, with limitations** | Returns global `model.feature_importances_` (same top 3 for every input), not per-instance local explanations. |
| Model training / retraining pipeline | **Not implemented** | Only inference (`predict.py`), artifact loading (`loader.py`), and v1 artifacts are present. |

### E. Frontend–Backend Integration & Other Routes

| Feature | Status | Details & Limitations |
|---|---|---|
| Mock vs. live mode (`VITE_USE_MOCK`) & Vite `/api` proxy | **Fully implemented and verified** | Mock mode fails honestly on Prediction Lab without fake labels; live mode (`VITE_USE_MOCK=false`) proxies `/api/predict` to `127.0.0.1:8000`. |
| Automated frontend tests & linting | **Not implemented** | TypeScript (`tsc --noEmit`) and `vite build` are configured; no Vitest/Jest/ESLint setup exists. |
| Data Explorer, Triage Queue, Dashboards | **Not implemented** | Render `Placeholder.tsx`. |

---

## Documentation Navigation

- [Theory & Data Documentation](theory-and-data/README.md) — Exoplanet transit physics, dataset provenance, feature engineering, Random Forest classification, and limitations.
- [Developer Guide](developer-guide/README.md) — System architecture, frontend/backend modules, API reference, visualization design, and local setup.
