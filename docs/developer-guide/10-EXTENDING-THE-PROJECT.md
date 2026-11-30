# Extending the Project

## 1. Replace a Placeholder or Add a New Page

1. Create a new page component in `src/pages/` (e.g., `src/pages/LabPage.tsx`) using a named export.
2. Open `src/App.tsx` and import the new page component.
3. Either replace the `<Placeholder ... />` element in `PAGES` (lines 7–13) or append a new `{ path: "/...", label: "...", element: <NewPage /> }` entry.
   - `src/layout/AppLayout.tsx` automatically renders all `PAGES` entries in `<nav>`.
   - If you need URL parameters (e.g., `/star/:id`) or nested routes, replace the `location.hash` state in `src/App.tsx` with `react-router-dom`.

## 2. Add a Reusable Component

1. Create `src/components/<ComponentName>.tsx`.
2. Define a TypeScript props interface or inline type.
3. Use `.panel` or CSS custom properties from `src/styles.css` for consistent styling.
4. Import and render the component from the target page in `src/pages/`.

## 3. Modify Simulation Physics

1. Update `TransitParams` or add/modify pure functions in `src/simulation/transit.ts` (keep this file free of React/DOM imports).
2. Update `SLIDERS` and initial `params` state in `src/pages/SimulationPage.tsx` if `TransitParams` changes.
3. Check `src/components/OrbitView.tsx`, `src/components/LightCurve.tsx`, and `src/api/types.ts` (which imports `TransitParams`).

## 4. Integrate a New API Endpoint

As noted in `README.md` line 17: *"Add new endpoints to `ApiClient`, then implement them in both clients."*

1. **Define types & interface**: Add request/response interfaces and method signature to `ApiClient` in `src/api/types.ts`.
2. **Implement mock**: Add the mock implementation to `src/api/mockClient.ts`.
3. **Implement HTTP call**: Add the `fetch("/api/...")` implementation to `src/api/httpClient.ts`.
4. **Consume**: Call `api.<method>(...)` from `src/api/index.ts` in your page or component.
5. **Dev Proxy**: Ensure the endpoint path starts with `/api` so `vite.config.ts` proxies it to `http://localhost:8000` in development.

## 5. Update Styles or Add Assets

- **Styles**: Edit `:root` tokens or utility classes in `src/styles.css`. If changing `--bg`, `--accent`, or `--star`, also update the hardcoded hex colors in `src/components/OrbitView.tsx` and `src/components/LightCurve.tsx`.
- **Assets**: Add static files to `public/` (referenced via `/filename`) or `src/assets/` (imported in `.tsx` files).

## 6. Introduce a New Dependency

1. Install via `npm install <package>` (or `npm install -D <package>` for dev tools).
2. Verify `npm run build` (`tsc --noEmit && vite build`) still passes.

## 7. Add Tests

No test framework is currently installed. To add unit tests (e.g., for `src/simulation/transit.ts`):
1. Install `vitest` (`npm install -D vitest`).
2. Add `"test": "vitest"` to `scripts` in `package.json`.
3. Create tests alongside modules (e.g., `src/simulation/transit.test.ts`).
