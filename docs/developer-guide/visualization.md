# Visualization Architecture

Both the **Simulation** page (`#/`) and the **Prediction Lab** (`#/lab`) share the same Canvas/SVG rendering components and transit geometry module (`src/simulation/transit.ts`), with no external charting or animation libraries.

## Core Physics Module (`src/simulation/transit.ts`)

Pure TypeScript module (zero React/DOM dependencies) operating on `TransitParams` (`starRadius`, `starMass`, `planetRadius`, `periodDays`, `impact`):

- `geometry(p)`: Computes radius ratio $k = R_p / (109.1 R_s)$, Keplerian semi-major axis $a_{\text{AU}}$, and $a / R_s = 215.03 \, a_{\text{AU}} / R_s$.
- `position(p, phase)`: Returns planet coordinates `(x, y, inFront)` in stellar radii at orbital phase `phase ∈ [0, 1)`.
- `flux(p, phase)`: Computes normalized stellar brightness `1 - overlap(hypot(x, y), k) / Math.PI` assuming a uniform stellar disk (no limb darkening) and circular orbit.
- `halfTransitPhase(p)`: Computes the half-transit phase offset from mid-transit to first/fourth contact.

---

## Shared Rendering Components

### `OrbitView` (`src/components/OrbitView.tsx`)

- Renders an `800×260` HTML5 `<canvas>` showing the host star centered at `(W/2, H/2)` and the transiting planet drawn behind (`#64748b`) or in front (`#111827`) of the star with a `#38bdf8` outline and a 2 px minimum radius floor (`Math.min(W, Math.max(2, r))`).
- Optional props for Prediction Lab reuse:
  - `starColor` (defaults to `"#fbbf24"` for `SimulationPage`)
  - `starRadiusPx` (defaults to `70` for `SimulationPage`)

### `LightCurve` (`src/components/LightCurve.tsx`)

- Renders an `800×220` `<svg>` sampling 401 points across a symmetric window around mid-transit, auto-scaled vertically to the maximum dip (`useMemo` caches the sampled curve whenever parameters change).
- Optional `observation?: { depthFraction, halfPhase, periodDays }` prop:
  - **When omitted (`SimulationPage`):** Plots `flux(params, ph)` directly across `[-span, +span]` where `span = Math.max(halfTransitPhase(params) * 2.5, 0.005)`, with no axis text.
  - **When provided (`PredictionLabPage`):** Preserves `flux()`'s ingress/egress overlap shape while scaling transit width to `observation.halfPhase` and mid-transit dip depth to `observation.depthFraction`, and adds flux/time scale labels (`100.00%`, bottom `%`, `Window: ±... h`).

---

## Prediction Lab Visualization Adapter (`src/ml/transitVisualization.ts`)

Because the 7 ML features do not include impact parameter or guarantee geometric consistency between `depth_ppm`, `duration_hours`, and $(R_p / R_s)^2$, `buildPredictionVisualization(values)` adapts `FeatureValues` without mutating form state:

- **Observed light-curve priority:** Sets `depthFraction = depth_ppm / 1_000_000` and `observedHalfPhase = clamp(duration_hours / (2 * period_days * 24), 1e-6, 0.25)` so the light curve faithfully reflects the supplied ML depth and duration.
- **Star appearance:** Maps `star_teff_k` via piecewise-linear RGB interpolation (`temperatureToStarColor`, anchored at `5780 K = #fbbf24`) and scales `starRadiusPx = clamp(round(64 * star_radius_solar^0.25), 24, 104)`.
- **Phase synchronization:** `mapObservedPhaseToOrbitPhase()` aligns the planet's stellar limb crossing on `OrbitView` with the `LightCurve` marker across `observedHalfPhase`.
- **Safe rendering bounds:** Non-positive or extreme manual inputs are bounded strictly inside derived visualization props while keeping exact user values in React state, and mismatch/cap flags (`depthMismatch`, `durationCapped`, `renderingClamped`) trigger concise explanatory notes in the UI.
