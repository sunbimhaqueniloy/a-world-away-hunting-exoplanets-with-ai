# Component Catalog

## Overview & Conventions

All UI components are React functional components written in TypeScript using named exports (except `App` in `src/App.tsx`, which uses `export default function App()`). Components rely on semantic HTML elements (`<header>`, `<nav>`, `<main>`, `<footer>`, `<section>`, `<label>`, `<button>`) and global CSS classes (`.panel`, `.layout`, `.brand`) from `src/styles.css`.

## Layout & Page Components

### `AppLayout`
- **File**: `src/layout/AppLayout.tsx`
- **Type**: Reusable application shell
- **Props**:
  - `pages: Page[]` — Array of `{ path: string; label: string; element: ReactNode }`.
  - `current: Page` — The currently active route object.
- **Internal Behavior**:
  - Renders `<header>` with brand anchor (`href="#/"`) and `<nav aria-label="Main">` mapping over `pages`.
  - Sets `aria-current="page"` on the active navigation link.
  - Renders `<main>{current.element}</main>` and a fixed-text disclaimer `<footer>`.
- **Dependencies**: `react` (`ReactNode` type).
- **Used By**: `src/App.tsx`.

### `SimulationPage`
- **File**: `src/pages/SimulationPage.tsx`
- **Type**: Page-specific
- **Props**: None.
- **Internal Behavior**:
  - Manages `params` (`TransitParams`), `phase` (`number`), and `playing` (`boolean`).
  - Runs a `requestAnimationFrame` loop while `playing` is `true`, slowing down near mid-transit (`phase` near `0` or `1`).
  - Computes `geometry(params)`, transit depth percentage `(1 - flux(params, 0)) * 100`, and transit duration in hours `2 * half * params.periodDays * 24`.
- **Dependencies**: `react`, `src/components/OrbitView.tsx`, `src/components/LightCurve.tsx`, `src/components/PredictionPanel.tsx`, `src/simulation/transit.ts`.
- **Used By**: `src/App.tsx`.

### `Placeholder`
- **File**: `src/pages/Placeholder.tsx`
- **Type**: Reusable stub page
- **Props**:
  - `title: string` — Heading rendered inside `<h1>`.
  - `note: string` — Description of the planned page rendered inside `.panel`.
- **Internal Behavior**: Renders a static `.panel` with `note` and `<small>Not built yet.</small>`.
- **Dependencies**: None.
- **Used By**: `src/App.tsx` (for `/lab`, `/explorer`, `/triage`, `/dashboards`).

## Reusable Visualization & Feature Components

### `OrbitView`
- **File**: `src/components/OrbitView.tsx`
- **Type**: Reusable (coupled to `TransitParams`)
- **Props**:
  - `params: TransitParams`
  - `phase: number`
- **Internal Behavior**:
  - Uses `useRef<HTMLCanvasElement>(null)` and `useEffect` to redraw an `800×260` `<canvas>` whenever `params` or `phase` changes.
  - Constant scale `STAR = 70` pixels per star radius; star is drawn at `(W/2, H/2)` in `#fbbf24`.
  - Calls `position(params, phase)` and `geometry(params)` from `src/simulation/transit.ts`.
  - Draws the planet before the star if `!inFront` (`#64748b`) or after the star if `inFront` (`#111827`), always with a `#38bdf8` stroke and a minimum radius of `2px` (`Math.max(2, r)`) so tiny planets remain visible.
  - Accessible attributes: `role="img" aria-label="Planet orbiting its star"`.
- **Dependencies**: `react`, `src/simulation/transit.ts`.
- **Used By**: `src/pages/SimulationPage.tsx`.

### `LightCurve`
- **File**: `src/components/LightCurve.tsx`
- **Type**: Reusable (coupled to `TransitParams`)
- **Props**:
  - `params: TransitParams`
  - `phase: number`
- **Internal Behavior**:
  - Computes a symmetric phase window `[-span, +span]` where `span = Math.max(halfTransitPhase(params) * 2.5, 0.005)`.
  - Samples `N + 1` (`401`) points using `flux(params, ph)`.
  - Auto-scales the vertical axis to the maximum dip in the sampled window (`dip = Math.max(1 - Math.min(...), 1e-6)`).
  - Renders an `800×220` `<svg>` (`viewBox="0 0 800 220"`) with `#050814` background, `#38bdf8` `<polyline>`, and a `#fbbf24` `<circle>` marker when `Math.abs(signed) <= span`.
  - Accessible attributes: `role="img" aria-label="Transit light curve"`.
- **Dependencies**: `src/simulation/transit.ts`.
- **Used By**: `src/pages/SimulationPage.tsx`.

### `PredictionPanel`
- **File**: `src/components/PredictionPanel.tsx`
- **Type**: Reusable (coupled to `TransitParams` and `src/api/index.ts`)
- **Props**:
  - `params: TransitParams`
- **Internal Behavior**:
  - Resets `result`, `error`, and `loading`, and increments `latest.current` whenever `params` changes.
  - On `"Run prediction"` click, increments `latest.current` (captured as `id`), sets `loading = true`, and calls `api.predict({ parameters: params })`.
  - Guards state updates with `if (id === latest.current)` to discard stale async responses if `params` changed or another request started.
  - Displays `(mock mode)` badge in `<h2>` when `usingMock` is `true`.
  - Renders errors in `<p role="alert">` and results showing `message`, `label ?? "none"`, formatted `confidence`, and `modelVersion`.
- **Dependencies**: `react`, `src/api/index.ts`, `src/simulation/transit.ts` (`TransitParams` type).
- **Used By**: `src/pages/SimulationPage.tsx`.
