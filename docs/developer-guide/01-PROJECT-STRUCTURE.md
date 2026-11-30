# Complete Project Structure

## Directory Tree

Excluding generated/ignored directories (`node_modules/`, `dist/`, `.git/`):

```text
a-world-away-hunting-exoplanets-with-ai/
├── .env.example
├── .gitignore
├── index.html
├── package-lock.json
├── package.json
├── README.md
├── tsconfig.json
├── vite.config.ts
├── docs/
│   └── developer-guide/        # This developer documentation suite
└── src/
    ├── App.tsx
    ├── main.tsx
    ├── styles.css
    ├── api/
    │   ├── httpClient.ts
    │   ├── index.ts
    │   ├── mockClient.ts
    │   └── types.ts
    ├── components/
    │   ├── LightCurve.tsx
    │   ├── OrbitView.tsx
    │   └── PredictionPanel.tsx
    ├── layout/
    │   └── AppLayout.tsx
    ├── pages/
    │   ├── Placeholder.tsx
    │   └── SimulationPage.tsx
    └── simulation/
        └── transit.ts
```

## Ignored / Generated Directories

Defined in `.gitignore`:
- `node_modules/` — Installed npm packages (created by `npm install`).
- `dist/` — Production build output (created by `npm run build`).
- `.env` and `.env.local` — Local environment variable overrides (not committed to Git).

## File-by-File Breakdown

### Root Files

| File | Responsibility | Active? | Depended On By |
| :--- | :--- | :--- | :--- |
| `package.json` | Defines project metadata (`exoplanet-frontend`), npm scripts (`dev`, `build`, `preview`), and React/Vite/TypeScript dependencies. | Yes | npm CLI, Vite, TypeScript |
| `package-lock.json` | Locks exact dependency versions for reproducible installs. | Yes | `npm install` / `npm ci` |
| `tsconfig.json` | Configures TypeScript compiler options (`strict: true`, `ES2022`, `react-jsx`, `noEmit: true`) scoped to `src`. | Yes | `npm run build` (`tsc --noEmit`), IDE tooling |
| `vite.config.ts` | Configures Vite with `@vitejs/plugin-react` and a dev-server proxy forwarding `/api` to `http://localhost:8000`. | Yes | `npm run dev`, `npm run build`, `npm run preview` |
| `index.html` | HTML entry document containing `<div id="root"></div>` and loading `/src/main.tsx` as an ES module. | Yes | Vite dev server and production bundler |
| `.env.example` | Template showing the `VITE_USE_MOCK=true` environment variable. | Reference | Developers creating `.env.local` |
| `.gitignore` | Excludes `node_modules/`, `dist/`, `.env`, and `.env.local` from version control. | Yes | Git |
| `README.md` | High-level setup notes, backend integration steps, and directory summary. | Reference | Developers |

### `src/` Root Files

| File | Responsibility | Active? | Depended On By |
| :--- | :--- | :--- | :--- |
| `src/main.tsx` | Application bootstrap: mounts `<App />` inside `<StrictMode>` onto `#root` and imports `src/styles.css`. | Yes | `index.html` |
| `src/App.tsx` | Defines the `PAGES` route registry and listens to `window` `hashchange` events to select the active page for `AppLayout`. | Yes | `src/main.tsx` |
| `src/styles.css` | Global dark space theme, CSS custom properties, starfield background (`body::before`), layout grid, and element styles. | Yes | `src/main.tsx` |

### `src/layout/`

| File | Responsibility | Active? | Depended On By |
| :--- | :--- | :--- | :--- |
| `src/layout/AppLayout.tsx` | Exports the `Page` interface and `AppLayout` shell component (header with brand link + nav links, `<main>`, and disclaimer `<footer>`). | Yes | `src/App.tsx` |

### `src/pages/`

| File | Responsibility | Active? | Depended On By |
| :--- | :--- | :--- | :--- |
| `src/pages/SimulationPage.tsx` | Main interactive page: manages `TransitParams`, animation `phase`, and `playing` state; renders parameter sliders, `OrbitView`, `LightCurve`, summary metrics, and `PredictionPanel`. | Yes | `src/App.tsx` (at route `/`) |
| `src/pages/Placeholder.tsx` | Generic stub component displaying a page title, descriptive note, and `"Not built yet."` notice for unimplemented routes. | Yes | `src/App.tsx` (at `/lab`, `/explorer`, `/triage`, `/dashboards`) |

### `src/components/`

| File | Responsibility | Active? | Depended On By |
| :--- | :--- | :--- | :--- |
| `src/components/OrbitView.tsx` | Renders an 800×260 HTML5 `<canvas>` showing a close-up of the star and the orbiting planet in front of or behind it. | Yes | `src/pages/SimulationPage.tsx` |
| `src/components/LightCurve.tsx` | Renders an 800×220 `<svg>` plotting stellar flux across the transit window with a marker for the current `phase`. | Yes | `src/pages/SimulationPage.tsx` |
| `src/components/PredictionPanel.tsx` | Provides a `"Run prediction"` button, calls `api.predict`, handles loading/error/stale-request cancellation, and displays triage results. | Yes | `src/pages/SimulationPage.tsx` |

### `src/simulation/`

| File | Responsibility | Active? | Depended On By |
| :--- | :--- | :--- | :--- |
| `src/simulation/transit.ts` | Pure TypeScript physics module (no React imports) defining `TransitParams`, `geometry()`, `position()`, `flux()`, and `halfTransitPhase()`. | Yes | `src/pages/SimulationPage.tsx`, `src/components/OrbitView.tsx`, `src/components/LightCurve.tsx`, `src/components/PredictionPanel.tsx` (type only), `src/api/types.ts` (type only) |

### `src/api/`

| File | Responsibility | Active? | Depended On By |
| :--- | :--- | :--- | :--- |
| `src/api/types.ts` | Defines proposed TypeScript interfaces (`PredictionRequest`, `PredictionResponse`, `ApiClient`). | Yes | `src/api/index.ts`, `src/api/httpClient.ts`, `src/api/mockClient.ts` |
| `src/api/index.ts` | Reads `import.meta.env.VITE_USE_MOCK`, exports `usingMock` boolean and the selected `api` (`mockClient` or `httpClient`), and re-exports `./types`. | Yes | `src/components/PredictionPanel.tsx` |
| `src/api/mockClient.ts` | Implements `ApiClient` with a 400ms simulated delay returning `label: null`, `confidence: null`, and `modelVersion: "mock"`. | Yes (default) | `src/api/index.ts` |
| `src/api/httpClient.ts` | Implements `ApiClient` using `fetch("/api/predictions", { method: "POST", ... })`. | Yes (when `VITE_USE_MOCK=false`) | `src/api/index.ts` |
