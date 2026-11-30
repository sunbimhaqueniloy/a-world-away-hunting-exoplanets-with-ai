# Local Development, Build & Verification

## Prerequisites

- **Node.js** (current LTS release) and **npm**
- **Python 3.11 / 3.12** with packages from [`requirements.txt`](../../requirements.txt) installed (verified on Python `3.12.10` with `fastapi==0.104.1`, `uvicorn==0.24.0`, `scikit-learn==1.6.1`, `pandas==2.1.4`, `numpy==1.26.2`, `joblib==1.3.2`, `pydantic==2.5.2`)

---

## 1. Install Dependencies

Frontend:

```bash
npm install
```

Backend (if not already installed):

```bash
pip install -r requirements.txt
```

---

## 2. Run the Backend (`POST /api/predict`)

Run Uvicorn from the **repository root** on port `8000` (matching `vite.config.ts` proxy target `http://localhost:8000`):

```bash
python -B -m uvicorn main:app --host 127.0.0.1 --port 8000
```

*(You can pass `--reload` during backend edits; `-B` avoids writing `.pyc` files into `__pycache__/`.)*

Verify health check at `http://127.0.0.1:8000/` → `{"status": "ML Backend is running perfectly!"}`.

---

## 3. Run the Frontend

### Option A — Mock Mode (Default)

By default (`VITE_USE_MOCK` unset or `!== "false"`), `src/api/index.ts` uses `mockClient`:

```bash
npm run dev
```

Open `http://localhost:5173/`.
- Prediction Lab (`#/lab`) displays `(mock mode)` and rejects **Run Prediction** with an explicit mock-mode notice rather than returning fake predictions.
- Simulation (`#/`) returns a mock `label: null` response.

### Option B — Live Mode (`VITE_USE_MOCK=false`)

With the FastAPI backend running on port `8000`, set `VITE_USE_MOCK=false` before starting Vite:

**Windows CMD:**

```cmd
set VITE_USE_MOCK=false
npm run dev
```

**PowerShell:**

```powershell
$env:VITE_USE_MOCK="false"
npm run dev
```

**Or using `.env.local` (gitignored):**

Copy `.env.example` to `.env.local` and set:

```env
VITE_USE_MOCK=false
```

Then restart `npm run dev`. Vite proxies `/api/*` requests to `http://localhost:8000`.

> **Important:** Never commit `.env` or `.env.local` (both are listed in `.gitignore`).

---

## 4. Build, Type-Check & Preview

```bash
# TypeScript strict type-check (non-emitting)
npx tsc --noEmit

# Type-check + production bundle into dist/
npm run build

# Preview production bundle locally
npm run preview
```

> **Production proxy caveat:** `vite.config.ts`'s `/api` proxy only runs under `npm run dev`. Serving `dist/` statically in production requires a reverse proxy routing `/api/*` to the FastAPI server (or updating `httpClient.ts` for a separate API origin and updating `main.py` CORS origins).

---

## 5. Testing Status & Known Repository Notes

- **Automated tests:** Neither `package.json` nor `main.py` configures an automated test runner (`vitest`, `pytest`, etc.) or linter (`eslint`, `prettier`). Note also that `fastapi==0.104.1` `TestClient` can fail against newer `httpx` versions (`Client.__init__` `app` argument error), so live HTTP testing against Uvicorn is recommended.
- **Stray file:** `src/config.py` is an unused duplicate of `ml/src/config.py` inside `src/`.
- **Gitignore:** `__pycache__/` and `*.pyc` are not listed in `.gitignore`.
- **Unimplemented routes:** `/explorer`, `/triage`, and `/dashboards` remain placeholder pages (`src/pages/Placeholder.tsx`).
