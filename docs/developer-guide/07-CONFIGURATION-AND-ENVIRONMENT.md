# Configuration & Environment

## Configuration Files

### `package.json`
- **Name**: `exoplanet-frontend` (`version: "0.1.0"`, `"private": true`, `"type": "module"`).
- **Scripts**:
  - `"dev": "vite"` — Starts Vite development server (default port `5173`).
  - `"build": "tsc --noEmit && vite build"` — Runs TypeScript type-checking, then builds production bundle to `dist/`.
  - `"preview": "vite preview"` — Serves the built `dist/` folder locally for preview.
- **Runtime Dependencies**: `react` (`^19.3.1`), `react-dom` (`^19.3.1`).
- **Dev Dependencies**: `@types/react` (`^19.3.3`), `@types/react-dom` (`^19.3.0`), `@vitejs/plugin-react` (`^6.3.0`), `typescript` (`^7.0.2`), `vite` (`^8.4.0`).

### `tsconfig.json`
- Compiles `src` (`"include": ["src"]`).
- Key compiler options:
  - `"target": "ES2022"`, `"lib": ["ES2022", "DOM"]`
  - `"module": "ESNext"`, `"moduleResolution": "bundler"`
  - `"jsx": "react-jsx"`
  - `"strict": true`
  - `"noEmit": true` (Vite handles bundling; `tsc` is used solely for type-checking)
  - `"skipLibCheck": true`
  - `"types": ["vite/client"]` (provides types for `import.meta.env`)

### `vite.config.ts`
- Registers `@vitejs/plugin-react`.
- Configures dev server proxy:
  ```ts
  server: { proxy: { "/api": "http://localhost:8000" } }
  ```

### `index.html`
- Sets `<meta charset="UTF-8" />`, `<meta name="viewport" content="width=device-width, initial-scale=1.0" />`, `<title>A World Away</title>`, and mounts `/src/main.tsx`.

### `.gitignore`
- Ignores `node_modules/`, `dist/`, `.env`, and `.env.local`.

## Environment Variables

| Variable | File | Default / Behavior | Purpose |
| :--- | :--- | :--- | :--- |
| `VITE_USE_MOCK` | `.env.example` (`VITE_USE_MOCK=true`) | Defaults to mock mode unless strictly `"false"` | Controls whether `src/api/index.ts` exports `mockClient` (`!== "false"`) or `httpClient` (`=== "false"`). |

### Example Environment File

Copy `.env.example` to `.env.local` (which is gitignored) and adjust as needed:

```env
# Set to false to send POST /api/predictions to the backend instead of mockClient
VITE_USE_MOCK=true
```
