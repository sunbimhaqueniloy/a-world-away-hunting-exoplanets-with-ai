# Developer Guide

Technical documentation for the current **A World Away** implementation (React 19 + TypeScript + Vite frontend, FastAPI backend, and scikit-learn v1 ML pipeline).

## Documents

| Guide | Contents |
|---|---|
| [Architecture](architecture.md) | Repository structure, system diagram, and separation between Simulation and Prediction Lab |
| [Frontend](frontend.md) | Entry points, hash routing, pages, reusable components, state management, and CSS conventions |
| [Backend](backend.md) | FastAPI application, startup, Pydantic validation, CORS, and error handling |
| [API Reference](api-reference.md) | `GET /`, `POST /api/predict` contract, mock vs. live client behavior, and Simulation `/api/predictions` status |
| [ML Inference](ml-inference.md) | `ml/` module layout, artifact manifest notes, `predict.py` pipeline, and `feature_spec.json` adapter |
| [Visualization](visualization.md) | Pure transit math (`transit.ts`), `OrbitView`, `LightCurve`, and the 7-feature visualization adapter |
| [Local Development](local-development.md) | Prerequisites, running backend + frontend in mock/live modes, build verification, and known hygiene notes |

For the scientific background and dataset details, see the [Theory & Data Documentation](../theory-and-data/README.md).
