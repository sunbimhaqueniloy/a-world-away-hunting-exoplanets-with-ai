# Build & Deployment

## Verified Build Process

Running `npm run build` (defined in `package.json`) executes:
1. `tsc --noEmit` — Validates TypeScript types across `src/` using `tsconfig.json`.
2. `vite build` — Bundles `index.html`, `src/main.tsx`, `src/styles.css`, and all imported modules into static assets under `dist/`.

## Deployment Configuration Status

- **Identified Platform**: **Unverified / None configured**. There are no `Dockerfile`, CI/CD workflows (`.github/workflows/`), `vercel.json`, `netlify.toml`, or server configuration files in the repository.
- **Output Artifact**: A standard static SPA bundle in `dist/` (HTML, JS, CSS).

## Hosting & Production Considerations (Recommendations)

1. **Static Hosting**: Because the app is a client-side SPA using hash routing (`#/...` in `src/App.tsx`), any static host (e.g., Nginx, Caddy, S3/CloudFront, Vercel, Netlify) can serve `dist/` without needing server-side URL rewrite rules for sub-routes.
2. **Backend `/api` Routing (Critical)**:
   - `vite.config.ts` configures `server: { proxy: { "/api": "http://localhost:8000" } }`, which **only works during `npm run dev`** (`README.md` line 16).
   - In production, `src/api/httpClient.ts` sends `POST /api/predictions` to the **same origin** serving the frontend. Therefore, production hosting must either:
     - Reverse-proxy `/api/*` from the frontend domain to the FastAPI backend, **or**
     - Update `src/api/httpClient.ts` to read a configurable API base URL (e.g., `import.meta.env.VITE_API_BASE_URL`) with CORS enabled on FastAPI.
3. **Environment Variables at Build Time**:
   - Vite inlines `VITE_*` variables (such as `VITE_USE_MOCK`) at **build time** (`npm run build`), not at runtime in the browser. Ensure `VITE_USE_MOCK=false` is set in the build environment if deploying against a live backend.

## Post-Deployment Verification

- Verify the page loads `A World Away` and renders `OrbitView` and `LightCurve` on `#/`.
- Verify navigation links (`#/lab`, `#/explorer`, `#/triage`, `#/dashboards`) switch views without 404s.
- Click **Run prediction** on `#/` and confirm whether `(mock mode)` is absent (if `VITE_USE_MOCK=false` was set at build time) and that `POST /api/predictions` returns HTTP 200 with a valid `PredictionResponse`.
