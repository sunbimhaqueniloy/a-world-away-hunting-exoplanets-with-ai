# Frontend Architecture

The frontend (`src/`) is a client-side Single-Page Application built with **React `^19.3.1`**, **TypeScript `^7.0.2`** (`strict: true`, `ES2022`, `moduleResolution: "bundler"`), and **Vite `^8.4.0`**.

## Entry Point, Layout, and Routing

- **`index.html` & `src/main.tsx`:** Mounts `<App />` inside `<StrictMode>` on `#root` and loads `src/styles.css`.
- **`src/App.tsx`:** Implements minimal hash-based routing listening to `window` `hashchange` events against a `PAGES` array:
  - `/` → `SimulationPage` (`src/pages/SimulationPage.tsx`)
  - `/lab` → `PredictionLabPage` (`src/pages/PredictionLabPage.tsx`)
  - `/explorer` → `Placeholder` (`Data Explorer`)
  - `/triage` → `Placeholder` (`Triage Queue`)
  - `/dashboards` → `Placeholder` (`Dashboards`)
- **`src/layout/AppLayout.tsx`:** Renders `<header>` with brand link (`#/`), `<nav aria-label="Main">` with `aria-current="page"`, `<main>`, and `<footer>A triage aid, not a scientific confirmation.</footer>`.

---

## Pages

### `SimulationPage` (`src/pages/SimulationPage.tsx`)

- Manages local `params: TransitParams` (`starRadius`, `starMass`, `planetRadius`, `periodDays`, `impact`), `phase`, and `playing`.
- Runs a `requestAnimationFrame` loop (non-real-time pacing that slows near mid-transit) and renders `OrbitView`, `LightCurve`, computed transit metrics, and `PredictionPanel`.
- `PredictionPanel` (`src/components/PredictionPanel.tsx`) calls `api.predict({ parameters: params })` and clears stale responses whenever `params` changes.

### `PredictionLabPage` (`src/pages/PredictionLabPage.tsx`)

- Initializes `values: FeatureValues` and `rawInputs: FeatureInputMap` from `FEATURE_SPEC` defaults (`src/ml/featureSpec.ts`).
- Coordinates:
  - **Example selector & toolbar:** `<select>` over `DEMO_EXAMPLES`, **Load Example** (preserves exact JSON values without clamping), and **Reset Defaults** (restores exact spec defaults and clears loaded-example metadata and selection).
  - **Seven dynamic controls:** Maps `FEATURE_SPEC.features` in specification order to `FeatureControl` (`src/components/FeatureControl.tsx`).
  - **Live visualization:** Builds derived props with `buildPredictionVisualization(values)` (`src/ml/transitVisualization.ts`) and drives `OrbitView` + `LightCurve` with a `requestAnimationFrame` loop.
  - **Inference lifecycle:** Manages `predictionResult`, `predictionError`, `predictionLoading`, and `latestRequestRef`:
    - Disables **Run Prediction** when any feature is non-numeric, non-finite, or `<= 0`, or while a request is pending.
    - Allows `example_11` (`planet_radius_earth = 0.08 < min_valid 0.1`) to be submitted while keeping its `outside_valid` warning visible.
    - Invalidates and clears any prior prediction immediately whenever any input changes, an example is loaded, or defaults are reset.
    - Renders predicted class, confidence, class probabilities, physics flags, **Global Model Feature Importance**, model-level test metrics (`Accuracy`, `Macro F1`), and disclaimer separately from **NASA Reference Classification**.

---

## Supporting Frontend Modules

- **`src/ml/featureSpec.ts`:** Imports `ml/artifacts/v1/feature_spec.json` and `ml/artifacts/v1/demo_examples.json`; validates 7 unique features, positive log bounds, bound ordering, and demo completeness at module load; provides `validateFeatureInput` returning `"ok" | "outside_slider" | "outside_valid" | "invalid_number"`.
- **`src/ml/sliderScale.ts`:** Pure React-free functions (`valueToSliderPosition`, `sliderPositionToValue`, `quantizeToSliderStep`, `getStepDecimals`, `clamp`) converting between physical feature values and normalized `[0, 1]` range positions for `linear` and `log` scales.
- **`src/components/FeatureControl.tsx`:** Renders label, unit, scale indicator, description, normalized `[0, 1]` `<input type="range" step="any">` (with `aria-valuetext`), synchronized `<input type="number">`, and distinct `role="status"` (`outside_slider`) vs. `role="alert"` (`outside_valid` / `invalid_number`) feedback.

---

## Styling (`src/styles.css`)

All styling lives in a single vanilla CSS file (`src/styles.css`) with CSS custom properties (`--bg`, `--panel`, `--border`, `--text`, `--muted`, `--accent`, `--star`), a CSS-only `body::before` starfield, `.layout` for `SimulationPage` (`280px minmax(0, 1fr)` collapsing at `700px`), and scoped `.lab-*` / `.feature-card*` classes for `PredictionLabPage` (2-column desktop grid placing visualization + info on the left and controls on the right, collapsing at `900px` and `520px`).
