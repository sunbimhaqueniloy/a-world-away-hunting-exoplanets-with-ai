# Dependency Map

## Module Import Graph

```mermaid
flowchart LR
    IndexHtml["index.html"] --> Main["src/main.tsx"]
    Main --> Styles["src/styles.css"]
    Main --> App["src/App.tsx"]

    App --> AppLayout["src/layout/AppLayout.tsx"]
    App --> Placeholder["src/pages/Placeholder.tsx"]
    App --> SimPage["src/pages/SimulationPage.tsx"]

    SimPage --> OrbitView["src/components/OrbitView.tsx"]
    SimPage --> LightCurve["src/components/LightCurve.tsx"]
    SimPage --> PredPanel["src/components/PredictionPanel.tsx"]
    SimPage --> Transit["src/simulation/transit.ts"]

    OrbitView --> Transit
    LightCurve --> Transit
    PredPanel --> ApiIndex["src/api/index.ts"]
    PredPanel -.->|"type only"| Transit

    ApiIndex --> HttpClient["src/api/httpClient.ts"]
    ApiIndex --> MockClient["src/api/mockClient.ts"]
    ApiIndex --> ApiTypes["src/api/types.ts"]
    HttpClient -.->|"type only"| ApiTypes
    MockClient -.->|"type only"| ApiTypes
    ApiTypes -.->|"type only"| Transit
```

## File-by-File Import & Consumer Matrix

| Module | Imports (Local) | External Packages | Imported By |
| :--- | :--- | :--- | :--- |
| `src/main.tsx` | `./App`, `./styles.css` | `react`, `react-dom/client` | `index.html` |
| `src/App.tsx` | `./layout/AppLayout`, `./pages/Placeholder`, `./pages/SimulationPage` | `react` | `src/main.tsx` |
| `src/layout/AppLayout.tsx` | *(none)* | `react` (`ReactNode` type) | `src/App.tsx` |
| `src/pages/Placeholder.tsx` | *(none)* | *(none)* | `src/App.tsx` |
| `src/pages/SimulationPage.tsx` | `../components/LightCurve`, `../components/OrbitView`, `../components/PredictionPanel`, `../simulation/transit` | `react` | `src/App.tsx` |
| `src/components/OrbitView.tsx` | `../simulation/transit` | `react` | `src/pages/SimulationPage.tsx` |
| `src/components/LightCurve.tsx` | `../simulation/transit` | *(none)* | `src/pages/SimulationPage.tsx` |
| `src/components/PredictionPanel.tsx` | `../api`, `../simulation/transit` (type) | `react` | `src/pages/SimulationPage.tsx` |
| `src/simulation/transit.ts` | *(none)* | *(none)* | `SimulationPage.tsx`, `OrbitView.tsx`, `LightCurve.tsx`, `PredictionPanel.tsx`, `src/api/types.ts` |
| `src/api/index.ts` | `./httpClient`, `./mockClient`, `./types` | *(none)* | `src/components/PredictionPanel.tsx` |
| `src/api/httpClient.ts` | `./types` (type) | *(none — uses `fetch`)* | `src/api/index.ts` |
| `src/api/mockClient.ts` | `./types` (type) | *(none)* | `src/api/index.ts` |
| `src/api/types.ts` | `../simulation/transit` (type) | *(none)* | `index.ts`, `httpClient.ts`, `mockClient.ts` |

## Key Architectural Coupling Points

- **`src/simulation/transit.ts`** is the core shared domain module; 5 other files depend on its functions or `TransitParams` type.
- **`src/api/index.ts`** is the single gateway for backend communication; components never import `httpClient.ts` or `mockClient.ts` directly.
