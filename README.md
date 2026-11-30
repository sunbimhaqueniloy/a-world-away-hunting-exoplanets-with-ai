# Exoplanet frontend

Needs a current Node.js LTS release.

    npm install
    npm run dev

Open http://localhost:5173. Mock mode is on by default.

## Connecting the backend
1. Run FastAPI on port 8000 with `POST /api/predictions`.
2. Match the request and response shapes in `src/api/types.ts` (proposed; the three class names are assumed).
   The request holds simulation inputs only. A real model will probably need other features, so update the type.
3. Copy `.env.example` to `.env.local`, set `VITE_USE_MOCK=false`, and restart `npm run dev`.

The `/api` proxy in `vite.config.ts` works in development only.
Add new endpoints to `ApiClient`, then implement them in both clients.

## Layout
- `src/layout/`: header, navigation, footer
- `src/pages/`: simulation and placeholder pages
- `src/styles.css`: space theme
- `src/api/`: all backend communication
- `src/simulation/`: transit math, no React
- `src/components/`: orbit view, light curve, prediction panel
