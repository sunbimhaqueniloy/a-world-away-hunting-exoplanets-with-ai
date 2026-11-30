# Known Issues & Technical Notes

## Confirmed Gaps & Incomplete Features

1. **Four Unimplemented Routes (`src/App.tsx`)**:
   - `/lab` (`Prediction Lab`), `/explorer` (`Data Explorer`), `/triage` (`Triage Queue`), and `/dashboards` (`Dashboards`) all render `src/pages/Placeholder.tsx` with `"Not built yet."`.
2. **Backend Not Present in Repository**:
   - `README.md` and `vite.config.ts` reference a FastAPI backend on `http://localhost:8000` with `POST /api/predictions`, but no Python/FastAPI code exists in this repository.
3. **Proposed API Contract (`src/api/types.ts`)**:
   - Comments in `src/api/types.ts` and `README.md` explicitly note that `PredictionRequest` and `PredictionResponse` (including the `"CONFIRMED" | "CANDIDATE" | "FALSE_POSITIVE"` labels) are **proposed** shapes and that a real ML model will likely require additional features beyond `TransitParams`.
4. **No Automated Tests, Linting, or Formatting**:
   - `package.json` has no `test`, `lint`, or `format` scripts, and no test files exist in `src/`.
5. **No CI/CD or Deployment Configuration**:
   - No `.github/workflows/`, `Dockerfile`, or hosting config files exist in the repository.

## Technical Debt & Architectural Concerns

1. **Duplicate Color Definitions**:
   - `src/components/OrbitView.tsx` and `src/components/LightCurve.tsx` hardcode hex colors (`#050814`, `#38bdf8`, `#fbbf24`, `#111827`, `#64748b`) instead of reading CSS variables from `src/styles.css`.
2. **Production API Origin Assumption (`src/api/httpClient.ts`)**:
   - `httpClient.ts` fetches relative path `"/api/predictions"`. While `vite.config.ts` proxies `/api` to `http://localhost:8000` in development, a static production deployment will fail unless a reverse proxy is configured on the same origin or `httpClient.ts` is updated to support a configurable base URL.
3. **Simplified Physical Model (`src/simulation/transit.ts`)**:
   - Assumes circular orbits, uniform stellar brightness (no limb darkening), and noiseless flux. This is documented in code comments and in the UI (`src/pages/SimulationPage.tsx` line 63).
4. **Hash Routing Limitations (`src/App.tsx`)**:
   - Custom `location.hash` routing supports exact string matching (`#${p.path} === hash`) only and does not support query strings, route parameters, or nested routes.
5. **LightCurve Re-computation on Every Animation Frame**:
   - `src/components/LightCurve.tsx` recomputes 401 `flux()` samples on every render, including every `requestAnimationFrame` tick when `phase` updates, even though the curve shape only depends on `params`. (Not a bottleneck at `N = 400`, but memoizing `samples` on `params` would avoid redundant work.)

## Areas Requiring Human Verification

- Exact schema of the external FastAPI `/api/predictions` endpoint once implemented.
- Target hosting platform and reverse-proxy setup for production deployment.
- Whether `typescript: "^7.0.2"` / `vite: "^8.4.0"` / `react: "^19.3.1"` in `package.json` match the team's intended toolchain versions across environments.
