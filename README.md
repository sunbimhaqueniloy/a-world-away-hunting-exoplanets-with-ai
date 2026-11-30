# A World Away — Hunting Exoplanets with AI

An interactive exoplanet transit simulation and machine-learning triage workspace built with **React 19, TypeScript, Vite**, **FastAPI**, and **scikit-learn**.

> *"Triage suggestion, not scientific confirmation."*

## What Is Implemented

- **Transit Simulation (`#/`):** Interactive 5-parameter geometric transit simulator (`src/pages/SimulationPage.tsx`) with HTML5 Canvas orbit view (`OrbitView`), SVG light curve (`LightCurve`), Play/Pause controls, and a mock-only `PredictionPanel`.
- **Prediction Lab (`#/lab`):** Seven-feature ML workspace (`src/pages/PredictionLabPage.tsx`) driven by [`ml/artifacts/v1/feature_spec.json`](ml/artifacts/v1/feature_spec.json), featuring logarithmic and linear sliders, numeric inputs, 12 static NASA Kepler/TESS demo examples (`ml/artifacts/v1/demo_examples.json`), real-time transit visualization, and live FastAPI inference via `POST /api/predict`.
- **FastAPI + ML Backend (`main.py`, `ml/`):** Serves `GET /` and `POST /api/predict` using a serialized `ColumnTransformer` (`preprocessor_v1.joblib`) and 100-tree `RandomForestClassifier` (`model_rf_demo_v1.joblib`) trained on v1 Kepler KOI + TESS TOI catalog data.
- **Placeholder Routes:** `/explorer`, `/triage`, and `/dashboards` currently render placeholder views (`src/pages/Placeholder.tsx`).

---

## Quick Start

### 1. Start the Backend (Optional for Mock Mode, Required for Live Prediction Lab Inference)

From the repository root (with Python dependencies from `requirements.txt` installed):

```bash
python -B -m uvicorn main:app --host 127.0.0.1 --port 8000
```

### 2. Start the Frontend

```bash
npm install
```

**Mock mode (default — no backend required):**

```bash
npm run dev
```

Open `http://localhost:5173/`. By default (`VITE_USE_MOCK !== "false"`), Prediction Lab displays `(mock mode)` and refuses to fabricate predictions.

**Live mode (connected to FastAPI on port `8000` via Vite `/api` proxy):**

- **Windows CMD:**
  ```cmd
  set VITE_USE_MOCK=false
  npm run dev
  ```
- **PowerShell:**
  ```powershell
  $env:VITE_USE_MOCK="false"
  npm run dev
  ```
- **Or via `.env.local` (gitignored):** Copy `.env.example` to `.env.local`, set `VITE_USE_MOCK=false`, and restart `npm run dev`.

### 3. Build & Type-Check

```bash
npx tsc --noEmit
npm run build
```

---

## Documentation Index

- **[Project Overview & Feature Evaluation](docs/project-overview.md)** — Feature-by-feature status matrix and repository summary.
- **[Theory & Data Documentation](docs/theory-and-data/README.md)** — Exoplanet detection fundamentals, transit equations, NASA dataset provenance, feature engineering, Random Forest behavior, and evaluation limitations:
  - [Exoplanet Detection Fundamentals](docs/theory-and-data/exoplanet-detection.md)
  - [The Transit Method & Orbital Physics](docs/theory-and-data/transit-method.md)
  - [Dataset, Features & Provenance](docs/theory-and-data/dataset-and-provenance.md)
  - [Feature Engineering & Preprocessing](docs/theory-and-data/feature-engineering.md)
  - [Random Forest Classification](docs/theory-and-data/machine-learning-model.md)
  - [Model Evaluation & Scientific Limitations](docs/theory-and-data/evaluation-and-limitations.md)
- **[Developer Guide](docs/developer-guide/README.md)** — System architecture, modules, API reference, and development setup:
  - [Architecture](docs/developer-guide/architecture.md)
  - [Frontend](docs/developer-guide/frontend.md)
  - [Backend](docs/developer-guide/backend.md)
  - [API Reference](docs/developer-guide/api-reference.md)
  - [ML Inference](docs/developer-guide/ml-inference.md)
  - [Visualization](docs/developer-guide/visualization.md)
  - [Local Development](docs/developer-guide/local-development.md)
- **[Dataset Card (v1)](ml/artifacts/v1/data_card.md)** — Original v1 dataset summary and checksums.
