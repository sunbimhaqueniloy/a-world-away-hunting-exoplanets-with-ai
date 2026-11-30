# Developer Guide Overview

## Project Name and Purpose

**A World Away** (package name: `exoplanet-frontend` in `package.json`, page title: `A World Away` in `index.html`) is a React and TypeScript web application for simulating exoplanet transits and triaging transit candidates with an AI/ML prediction backend.

Currently, the repository implements:
- An interactive **Transit Simulation** page (`src/pages/SimulationPage.tsx`) that computes simplified circular-orbit transit geometry and stellar flux (`src/simulation/transit.ts`), renders a real-time HTML5 Canvas orbit view (`src/components/OrbitView.tsx`) and an SVG light curve (`src/components/LightCurve.tsx`), and submits parameters to a prediction API client (`src/components/PredictionPanel.tsx`).
- Four placeholder routes (`Prediction Lab`, `Data Explorer`, `Triage Queue`, `Dashboards`) defined in `src/App.tsx` using `src/pages/Placeholder.tsx`.
- A switchable API layer (`src/api/index.ts`) supporting a local mock client (`src/api/mockClient.ts`, enabled by default) and an HTTP client (`src/api/httpClient.ts`) targeting a FastAPI backend at `/api/predictions` (not included in this repository).

> **Note:** As stated in `src/layout/AppLayout.tsx` and `src/components/PredictionPanel.tsx`, the application is *"A triage aid, not a scientific confirmation."*

## Technology Stack

Verified from `package.json` and `tsconfig.json`:

| Layer | Technology | Version / Setting | Source |
| :--- | :--- | :--- | :--- |
| UI Library | React & React DOM | `^19.3.1` | `package.json` |
| Language | TypeScript | `^7.0.2` (`strict: true`, `ES2022`) | `package.json`, `tsconfig.json` |
| Build Tool & Dev Server | Vite | `^8.4.0` | `package.json`, `vite.config.ts` |
| Vite React Plugin | `@vitejs/plugin-react` | `^6.3.0` | `package.json`, `vite.config.ts` |
| Styling | Vanilla CSS (CSS custom properties) | Single stylesheet | `src/styles.css` |
| Routing | Custom `location.hash` listener | No external router library | `src/App.tsx` |
| State Management | React local state (`useState`, `useRef`, `useEffect`) | No external state library | `src/App.tsx`, `src/pages/SimulationPage.tsx`, `src/components/PredictionPanel.tsx` |
| Backend (External) | FastAPI (expected on `http://localhost:8000`) | Proxied via `/api` in dev | `README.md`, `vite.config.ts` |

## High-Level Architecture

The codebase separates pure transit physics, API communication, layout chrome, pages, and visualization components:

1. **Entry & Shell**: `index.html` mounts `src/main.tsx`, which renders `src/App.tsx` inside `React.StrictMode` and imports `src/styles.css`.
2. **Routing & Layout**: `src/App.tsx` maps `location.hash` against a static `PAGES` array and passes the active `Page` to `src/layout/AppLayout.tsx`.
3. **Simulation Domain**: `src/simulation/transit.ts` provides pure, React-free math functions (`geometry`, `position`, `flux`, `halfTransitPhase`) operating on `TransitParams`.
4. **Visualization & UI**: `src/pages/SimulationPage.tsx` owns the `params`, `phase`, and `playing` state, passing them down to `src/components/OrbitView.tsx` (Canvas), `src/components/LightCurve.tsx` (SVG), and `src/components/PredictionPanel.tsx`.
5. **API Abstraction**: `src/api/index.ts` selects either `src/api/mockClient.ts` or `src/api/httpClient.ts` based on `import.meta.env.VITE_USE_MOCK`.

See [02-ARCHITECTURE.md](02-ARCHITECTURE.md) for detailed diagrams and execution flows.

## Documentation Directory Navigation

| Document | Focus |
| :--- | :--- |
| [00-README.md](00-README.md) | Project overview, tech stack, and starting points (this file). |
| [01-PROJECT-STRUCTURE.md](01-PROJECT-STRUCTURE.md) | Complete directory tree and file-by-file responsibilities. |
| [02-ARCHITECTURE.md](02-ARCHITECTURE.md) | Architectural patterns, initialization, data flow, and Mermaid diagrams. |
| [03-ROUTING-AND-PAGES.md](03-ROUTING-AND-PAGES.md) | Hash-based routing, implemented pages, and placeholder views. |
| [04-COMPONENT-CATALOG.md](04-COMPONENT-CATALOG.md) | Detailed reference for layout, page, and UI components. |
| [05-DATA-AND-INTEGRATIONS.md](05-DATA-AND-INTEGRATIONS.md) | API contracts, mock vs. HTTP client, and transit data flow. |
| [06-STYLING-AND-ASSETS.md](06-STYLING-AND-ASSETS.md) | CSS variables, space theme, responsive layout, and asset conventions. |
| [07-CONFIGURATION-AND-ENVIRONMENT.md](07-CONFIGURATION-AND-ENVIRONMENT.md) | Vite, TypeScript, npm scripts, and environment variables. |
| [08-DEVELOPMENT-WORKFLOW.md](08-DEVELOPMENT-WORKFLOW.md) | Local setup, running, building, and debugging instructions. |
| [09-DEPLOYMENT.md](09-DEPLOYMENT.md) | Production build output, proxy caveats, and hosting considerations. |
| [10-EXTENDING-THE-PROJECT.md](10-EXTENDING-THE-PROJECT.md) | Step-by-step recipes for adding pages, components, endpoints, and styles. |
| [11-DEPENDENCY-MAP.md](11-DEPENDENCY-MAP.md) | Module import graph and cross-file dependency relationships. |
| [12-KNOWN-ISSUES-AND-TECHNICAL-NOTES.md](12-KNOWN-ISSUES-AND-TECHNICAL-NOTES.md) | Technical debt, missing tests, unimplemented features, and caveats. |

## How to Use This Guide

- **New to the codebase?** Start with [01-PROJECT-STRUCTURE.md](01-PROJECT-STRUCTURE.md) and [02-ARCHITECTURE.md](02-ARCHITECTURE.md), then follow [08-DEVELOPMENT-WORKFLOW.md](08-DEVELOPMENT-WORKFLOW.md) to run the app locally.
- **Building a new page or replacing a placeholder?** Read [03-ROUTING-AND-PAGES.md](03-ROUTING-AND-PAGES.md) and [10-EXTENDING-THE-PROJECT.md](10-EXTENDING-THE-PROJECT.md).
- **Connecting the FastAPI backend or adding endpoints?** Read [05-DATA-AND-INTEGRATIONS.md](05-DATA-AND-INTEGRATIONS.md) and [07-CONFIGURATION-AND-ENVIRONMENT.md](07-CONFIGURATION-AND-ENVIRONMENT.md).

## Important Starting Points for New Developers

1. `README.md` — Concise quick-start and backend connection instructions.
2. `src/App.tsx` — Route table (`PAGES`) and hash-routing entry point.
3. `src/pages/SimulationPage.tsx` — The primary interactive feature currently implemented.
4. `src/simulation/transit.ts` — Core exoplanet transit physics model.
5. `src/api/types.ts` — Proposed frontend/backend TypeScript contract.
