# Data Flow & Integrations

## Data Sources

1. **User-Controlled Simulation Inputs (`src/pages/SimulationPage.tsx`)**:
   - Five numeric sliders populate `TransitParams` (defined in `src/simulation/transit.ts`):
     - `starRadius`: `0.3` to `3` (step `0.05`, default `1` solar radii)
     - `starMass`: `0.3` to `2` (step `0.05`, default `1` solar masses)
     - `planetRadius`: `0.5` to `25` (step `0.1`, default `11.2` Earth radii)
     - `periodDays`: `1` to `400` (step `1`, default `10` days)
     - `impact`: `0` to `1.5` (step `0.01`, default `0.2` star radii)
2. **Client-Side Transit Physics (`src/simulation/transit.ts`)**:
   - `geometry(p)` computes radius ratio `k`, orbital semi-major axis `au` (Kepler's 3rd law), and `aOverR`.
   - `position(p, phase)` computes `(x, y, inFront)` in star radii.
   - `flux(p, phase)` computes normalized stellar brightness (`0` to `1`) via circle-circle overlap area (`overlap()`), assuming a circular orbit and uniform stellar disk (no limb darkening).
   - `halfTransitPhase(p)` computes the phase half-width of the transit event.
3. **Prediction API (`src/api/`)**:
   - Mock data (`src/api/mockClient.ts`) or external FastAPI backend (`src/api/httpClient.ts`).

## API Contracts (`src/api/types.ts`)

`src/api/types.ts` defines the **proposed** contract between frontend and backend (explicitly noted as proposed in file comments and `README.md`):

```ts
export interface PredictionRequest {
  parameters: TransitParams;
}

export interface PredictionResponse {
  label: "CONFIRMED" | "CANDIDATE" | "FALSE_POSITIVE" | null;
  confidence: number | null; // 0 to 1, triage confidence only
  modelVersion: string;
  message: string;
}

export interface ApiClient {
  predict(request: PredictionRequest): Promise<PredictionResponse>;
}
```

## Client Selection & Endpoints

`src/api/index.ts` selects the active client at module evaluation time:
```ts
export const usingMock = import.meta.env.VITE_USE_MOCK !== "false";
export const api = usingMock ? mockClient : httpClient;
```

### Mock Client (`src/api/mockClient.ts`)
- Active whenever `VITE_USE_MOCK` is unset or anything other than `"false"`.
- Waits `400` ms (`setTimeout`) and returns:
  - `label: null`
  - `confidence: null`
  - `modelVersion: "mock"`
  - `message: "Mock response: no model is connected."`
- Deliberately returns `null` for `label` and `confidence` so mock output cannot be mistaken for a real model prediction.

### HTTP Client (`src/api/httpClient.ts`)
- Active when `VITE_USE_MOCK=false`.
- Sends `POST /api/predictions` with `Content-Type: application/json` and body `JSON.stringify(request)`.
- If `!res.ok`, throws `new Error(\`Prediction failed (HTTP ${res.status})\`)`.
- Otherwise parses and returns `res.json() as PredictionResponse`.

### Development Proxy (`vite.config.ts`)
- `server: { proxy: { "/api": "http://localhost:8000" } }` forwards `/api/*` requests during `npm run dev` to an external FastAPI server on port `8000`.
- **Important**: As documented in `README.md`, this proxy applies to the Vite dev server only (`npm run dev`), not to static production builds.

## Database, Auth, and Environment Variables

- **Database**: None in this repository.
- **Authentication / Authorization**: None implemented.
- **Environment Variables**:
  - `VITE_USE_MOCK` (defined in `.env.example`, read in `src/api/index.ts`): Set to `"false"` to enable `httpClient`; any other value (or unset) uses `mockClient`.
