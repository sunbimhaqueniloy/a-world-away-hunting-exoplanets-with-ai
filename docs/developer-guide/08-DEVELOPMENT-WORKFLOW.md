# Development Workflow

## Prerequisites

- **Node.js**: Current LTS release (as noted in `README.md`), with `npm`.
- **Optional Backend**: A FastAPI server running on `http://localhost:8000` exposing `POST /api/predictions` if testing real predictions (`VITE_USE_MOCK=false`).

## Installing Dependencies

```bash
npm install
```

## Running Locally

Start the Vite development server:

```bash
npm run dev
```

Open `http://localhost:5173`. By default, `src/api/index.ts` runs in **mock mode** (`VITE_USE_MOCK !== "false"`).

### Running Against a Local Backend

1. Start the external FastAPI backend on port `8000` with `POST /api/predictions` matching `src/api/types.ts`.
2. Create `.env.local` from `.env.example` and set:
   ```env
   VITE_USE_MOCK=false
   ```
3. Restart `npm run dev` so Vite reloads environment variables. Requests to `/api/predictions` will be proxied to `http://localhost:8000` via `vite.config.ts`.

## Building & Previewing

Type-check and create the production bundle in `dist/`:

```bash
npm run build
```

This executes `tsc --noEmit && vite build` as defined in `package.json`.

To preview the production build locally:

```bash
npm run preview
```

## Testing, Linting, and Formatting

- **Testing**: No test runner (e.g., Vitest, Jest, Playwright) or `test` script is configured in `package.json`.
- **Linting / Formatting**: No ESLint, Prettier, or Biome configuration exists in the repository. Type-checking is performed via `tsc --noEmit` (included in `npm run build`).

## Debugging

- **React StrictMode**: Enabled in `src/main.tsx`, which intentionally double-invokes certain lifecycle/effect checks in development.
- **Simulation Math**: `src/simulation/transit.ts` has no DOM or React dependencies, making it straightforward to inspect or test in isolation.
- **API Mode Verification**: `PredictionPanel` (`src/components/PredictionPanel.tsx`) renders `(mock mode)` next to the heading when `usingMock` is `true`, and `modelVersion: "mock"` in mock responses.
- **Network Errors**: In HTTP mode, non-2xx responses throw `Prediction failed (HTTP <status>)` in `src/api/httpClient.ts` and render inside `<p role="alert">` in `PredictionPanel`.
