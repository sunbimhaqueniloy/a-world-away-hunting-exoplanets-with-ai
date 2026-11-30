# Routing and Pages

## How Routing Works

The application uses **minimal custom hash routing** implemented directly in `src/App.tsx` (without `react-router-dom` or any external routing library):

1. A constant array `PAGES: Page[]` in `src/App.tsx` (lines 7–13) defines all routes. Each entry conforms to `Page` from `src/layout/AppLayout.tsx`:
   ```ts
   export interface Page { path: string; label: string; element: ReactNode }
   ```
2. `App` initializes `const [hash, setHash] = useState(location.hash)` and subscribes to the browser `hashchange` event in `useEffect`.
3. Route matching runs on every render:
   ```ts
   const current = PAGES.find((p) => `#${p.path}` === hash) ?? PAGES[0];
   ```
   - Any unrecognized hash (or empty hash `""`) falls back to `PAGES[0]` (`SimulationPage` at `/`).
4. `src/layout/AppLayout.tsx` renders `<nav aria-label="Main">` with `<a key={p.path} href={`#${p.path}`} aria-current={p === current ? "page" : undefined}>{p.label}</a>`.
   - The brand link `<a className="brand" href="#/">A World Away</a>` also navigates to `/`.

## Implemented Routes

| Route (`path`) | URL Hash | Nav Label | Source File | Status |
| :--- | :--- | :--- | :--- | :--- |
| `/` | `#/` (and default fallback) | `Simulation` | `src/pages/SimulationPage.tsx` | Implemented |
| `/lab` | `#/lab` | `Prediction Lab` | `src/pages/Placeholder.tsx` | Placeholder |
| `/explorer` | `#/explorer` | `Data Explorer` | `src/pages/Placeholder.tsx` | Placeholder |
| `/triage` | `#/triage` | `Triage Queue` | `src/pages/Placeholder.tsx` | Placeholder |
| `/dashboards` | `#/dashboards` | `Dashboards` | `src/pages/Placeholder.tsx` | Placeholder |

## Page Details

### 1. Simulation (`/` — `src/pages/SimulationPage.tsx`)
- **Purpose**: Interactive exoplanet transit simulator and single-target AI triage trigger.
- **Main Components**:
  - Parameter control `<section className="panel">` with 5 `<input type="range">` sliders (`starRadius`, `starMass`, `planetRadius`, `periodDays`, `impact`) and a Play/Pause `<button>`.
  - `OrbitView` (`src/components/OrbitView.tsx`)
  - `LightCurve` (`src/components/LightCurve.tsx`)
  - Computed metrics summary (`Depth`, `Duration`, `Orbit` in AU, `Brightness now`)
  - `PredictionPanel` (`src/components/PredictionPanel.tsx`)
- **Data Dependencies**:
  - `src/simulation/transit.ts` (`flux`, `geometry`, `halfTransitPhase`, `TransitParams`)
  - `src/api/index.ts` (indirectly via `PredictionPanel`)
- **Important Functionality**:
  - Uses `requestAnimationFrame` in `useEffect` to advance orbital `phase` (`[0, 1)`).
  - Non-linear playback speed: slows down near transit (`Math.min(old, 1 - old) < Math.max(half * 2.5, 0.005)`) and speeds up (`0.4` phase/sec) elsewhere so the transit dip is observable.
  - Displays a scientific disclaimer note regarding circular orbit, lack of limb darkening/noise, and auto-scaling graph axis.

### 2. Prediction Lab (`#/lab` — `src/pages/Placeholder.tsx`)
- **Purpose**: Intended for entering parameters or uploading a CSV and choosing a model.
- **Current Implementation**: Renders `<Placeholder title="Prediction Lab" note="Enter parameters or upload a CSV, then choose a model." />`.

### 3. Data Explorer (`#/explorer` — `src/pages/Placeholder.tsx`)
- **Purpose**: Intended for browsing stars and filtering them.
- **Current Implementation**: Renders `<Placeholder title="Data Explorer" note="Browse stars and filter them." />`.

### 4. Triage Queue (`#/triage` — `src/pages/Placeholder.tsx`)
- **Purpose**: Intended for viewing ranked candidates and disagreements with NASA labels.
- **Current Implementation**: Renders `<Placeholder title="Triage Queue" note="Ranked candidates and disagreements with NASA labels." />`.

### 5. Dashboards (`#/dashboards` — `src/pages/Placeholder.tsx`)
- **Purpose**: Intended for candidate, model, and researcher reports.
- **Current Implementation**: Renders `<Placeholder title="Dashboards" note="Candidate, model and researcher reports." />`.

## Where to Make Changes

- **To replace a placeholder**: Create the new page component in `src/pages/`, import it in `src/App.tsx`, and replace the corresponding `<Placeholder ... />` element in `PAGES`.
- **To add a new route**: Add a new `{ path, label, element }` object to `PAGES` in `src/App.tsx`. `AppLayout` will automatically render it in `<nav>`.
- **If URL parameters or nested routes are needed**: As noted in `src/App.tsx` line 15, replace the `location.hash` state logic with React Router (not currently installed).
