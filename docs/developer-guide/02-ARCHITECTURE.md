# Application Architecture

## Architectural Pattern

`exoplanet-frontend` is a **client-side Single-Page Application (SPA)** built with React 19 and TypeScript, bundled by Vite. It follows a lightweight, layered modular structure:

1. **Presentation & Layout Layer** (`src/layout/AppLayout.tsx`, `src/pages/*`, `src/components/*`): Stateless or locally stateful React functional components styled via a single global CSS file (`src/styles.css`).
2. **Domain / Simulation Layer** (`src/simulation/transit.ts`): Pure TypeScript astronomical transit calculations decoupled from React and DOM APIs.
3. **API / Integration Layer** (`src/api/*`): Strategy pattern implementing a common `ApiClient` interface (`src/api/types.ts`) with two interchangeable implementations (`src/api/mockClient.ts` and `src/api/httpClient.ts`), selected at build/runtime via `VITE_USE_MOCK` in `src/api/index.ts`.

## Initialization & Main Execution Flow

1. Browser loads `index.html`, which declares `<div id="root"></div>` and executes `<script type="module" src="/src/main.tsx"></script>`.
2. `src/main.tsx` imports `src/styles.css` globally and calls `createRoot(document.getElementById("root")!).render(<StrictMode><App /></StrictMode>)`.
3. `src/App.tsx` initializes `hash` state from `location.hash`, attaches a `hashchange` listener, matches `PAGES.find((p) => \`#${p.path}\` === hash) ?? PAGES[0]`, and renders `<AppLayout pages={PAGES} current={current} />`.
4. By default (when `location.hash` is empty or `#/`), `current` resolves to `SimulationPage` (`src/pages/SimulationPage.tsx`).

```mermaid
flowchart TD
    HTML["index.html (#root)"] --> Main["src/main.tsx"]
    Main --> CSS["src/styles.css"]
    Main --> App["src/App.tsx"]
    App -->|"hashchange / PAGES lookup"| Layout["src/layout/AppLayout.tsx"]
    Layout -->|"/"| SimPage["src/pages/SimulationPage.tsx"]
    Layout -->|"/lab, /explorer, /triage, /dashboards"| Placeholder["src/pages/Placeholder.tsx"]
    SimPage --> Orbit["src/components/OrbitView.tsx"]
    SimPage --> Light["src/components/LightCurve.tsx"]
    SimPage --> Pred["src/components/PredictionPanel.tsx"]
    SimPage --> Transit["src/simulation/transit.ts"]
    Orbit --> Transit
    Light --> Transit
    Pred --> ApiIdx["src/api/index.ts"]
    ApiIdx -->|"VITE_USE_MOCK !== 'false'"| Mock["src/api/mockClient.ts"]
    ApiIdx -->|"VITE_USE_MOCK === 'false'"| Http["src/api/httpClient.ts"]
    Http -->|"POST /api/predictions (Vite dev proxy)"| Backend["FastAPI Backend (localhost:8000, external)"]
```

## Component Hierarchy & Separation of Concerns

- **`App` (`src/App.tsx`)**: Owns route definitions (`PAGES`) and current URL hash state. Has no knowledge of simulation physics or API calls.
- **`AppLayout` (`src/layout/AppLayout.tsx`)**: Owns semantic page structure (`<header>`, `<nav>`, `<main>`, `<footer>`) and active navigation highlighting (`aria-current="page"`).
- **`SimulationPage` (`src/pages/SimulationPage.tsx`)**: Owns the simulation state (`params`, `phase`, `playing`) and the `requestAnimationFrame` loop. Coordinates child visualizations and passes `params` to `PredictionPanel`.
- **`OrbitView` (`src/components/OrbitView.tsx`)**: Pure visual renderer using an imperative HTML5 2D Canvas (`useRef` + `useEffect`).
- **`LightCurve` (`src/components/LightCurve.tsx`)**: Pure declarative SVG renderer sampling `flux()` across the transit window.
- **`PredictionPanel` (`src/components/PredictionPanel.tsx`)**: Owns async request lifecycle (`loading`, `error`, `result`) and stale-response cancellation (`latest` ref counter).

## State Management

There is no global store (no Redux, Zustand, or React Context). State is strictly local to components:
- `src/App.tsx`: `hash` string synced with `window.location.hash`.
- `src/pages/SimulationPage.tsx`:
  - `params: TransitParams` (default: `starRadius: 1`, `starMass: 1`, `planetRadius: 11.2`, `periodDays: 10`, `impact: 0.2`).
  - `phase: number` (normalized orbital phase in `[0, 1)`, updated via `requestAnimationFrame` when `playing` is `true`).
  - `playing: boolean` (default: `true`).
- `src/components/PredictionPanel.tsx`:
  - `result: PredictionResponse | null`
  - `error: string`
  - `loading: boolean`
  - `latest: React.MutableRefObject<number>` (increments whenever `params` changes or a new request starts, preventing out-of-order responses from updating state).

## Data Flow & External Integrations

```mermaid
sequenceDiagram
    actor User
    participant Sim as SimulationPage
    participant Panel as PredictionPanel
    participant API as src/api/index.ts
    participant Client as mockClient / httpClient

    User->>Sim: Adjusts slider (TransitParams)
    Sim->>Panel: Passes updated params prop
    Panel->>Panel: useEffect resets result, error, loading & increments latest.current
    User->>Panel: Clicks "Run prediction"
    Panel->>API: api.predict({ parameters: params })
    API->>Client: Delegates to mockClient or httpClient
    alt Mock Mode (default)
        Client-->>Panel: Resolves after 400ms with mock response (label: null)
    else HTTP Mode (VITE_USE_MOCK=false)
        Client->>Client: POST /api/predictions (JSON)
        Client-->>Panel: Returns PredictionResponse or throws HTTP error
    end
    Panel->>Panel: Checks id === latest.current before setting state
```

- **External Backend**: The repository contains **no backend code**. Per `README.md` and `vite.config.ts`, a FastAPI server is expected to run separately on `http://localhost:8000` and expose `POST /api/predictions`.
- **Development Proxy**: `vite.config.ts` proxies `/api` requests to `http://localhost:8000` during `npm run dev` (development only).
