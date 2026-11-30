# System Architecture

**A World Away** consists of a client-side React/TypeScript SPA (`src/`), a FastAPI inference server (`main.py`), and a v1 scikit-learn ML package and artifact bundle (`ml/`).

## Repository Layout

```text
a-world-away-hunting-exoplanets-with-ai/
├── .env.example                 # Default VITE_USE_MOCK=true template
├── index.html                   # SPA entry HTML
├── main.py                      # FastAPI server exposing GET / and POST /api/predict
├── package.json                 # Frontend scripts & dependencies (React 19, Vite 8, TS 7)
├── requirements.txt             # Python backend & ML dependencies
├── tsconfig.json                # Strict TypeScript config scoped to src/
├── vite.config.ts               # Vite React plugin + /api -> http://localhost:8000 dev proxy
├── docs/                        # Project overview, theory-and-data, and developer guide
├── ml/
│   ├── artifacts/v1/            # feature_spec.json, demo_examples.json, label_mapping.json,
│   │                            # data_card.md, manifest.json, CSVs, and .joblib binaries
│   └── src/
│       ├── config.py
│       └── exoscout_ml/         # loader.py, predict.py, predict_stub.py
└── src/
    ├── App.tsx                  # Hash router and PAGES registry
    ├── main.tsx                 # ReactDOM entry + global styles import
    ├── styles.css               # Dark space theme + scoped .lab-* / .feature-card* styles
    ├── api/                     # ApiClient interface, mockClient, httpClient, env switch
    ├── components/              # OrbitView, LightCurve, FeatureControl, PredictionPanel
    ├── layout/                  # AppLayout shell (header, nav, main, footer)
    ├── ml/                      # featureSpec.ts, sliderScale.ts, transitVisualization.ts
    ├── pages/                   # SimulationPage, PredictionLabPage, Placeholder
    └── simulation/              # transit.ts (pure circular-orbit transit physics)
```

> **Note:** `src/config.py` is a stray duplicate of `ml/src/config.py` left in `src/` from an earlier commit; it is not imported by the TypeScript frontend or `main.py`.

## High-Level Runtime Architecture

```mermaid
flowchart TD
    Browser["Browser (React 19 + TypeScript SPA)"]
    Router["src/App.tsx (Hash Routing)"]
    Sim["SimulationPage (#/)"]
    Lab["PredictionLabPage (#/lab)"]
    Viz["OrbitView + LightCurve + transit.ts"]
    Spec["feature_spec.json + demo_examples.json"]
    ApiIdx["src/api/index.ts (VITE_USE_MOCK switch)"]
    Mock["mockClient.ts"]
    Http["httpClient.ts"]
    ViteProxy["Vite Dev Proxy (/api -> localhost:8000)"]
    FastAPI["main.py (FastAPI)"]
    ML["ml/src/exoscout_ml/predict.py"]
    Artifacts["preprocessor_v1.joblib + model_rf_demo_v1.joblib"]

    Browser --> Router
    Router --> Sim
    Router --> Lab
    Sim --> Viz
    Lab --> Viz
    Lab --> Spec
    Sim --> ApiIdx
    Lab --> ApiIdx
    ApiIdx -->|"VITE_USE_MOCK !== 'false'"| Mock
    ApiIdx -->|"VITE_USE_MOCK === 'false'"| Http
    Http -->|"POST /api/predict (Lab)"| ViteProxy
    Http -.->|"POST /api/predictions (no backend route)"| ViteProxy
    ViteProxy --> FastAPI
    FastAPI --> ML
    ML --> Artifacts
```

## Key Design Boundaries

1. **Two distinct prediction contracts:** `SimulationPage` (`PredictionPanel`) uses `api.predict()` (`TransitParams`, 5 simulation parameters), whereas `PredictionLabPage` uses `api.predictLab()` (7 ML catalog features matching `feature_spec.json` and `main.py`).
2. **Authoritative ML artifacts:** The frontend imports `ml/artifacts/v1/feature_spec.json` and `ml/artifacts/v1/demo_examples.json` directly via `src/ml/featureSpec.ts` rather than duplicating feature ranges or example data.
3. **Shared visualization, separate semantics:** Both `SimulationPage` and `PredictionLabPage` reuse `OrbitView`, `LightCurve`, and `src/simulation/transit.ts`, with `PredictionLabPage` adding an adapter (`src/ml/transitVisualization.ts`) that preserves independent `depth_ppm` and `duration_hours` observations.
