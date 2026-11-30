# ML Inference Pipeline & Artifacts

## Directory Layout (`ml/`)

- **`ml/artifacts/v1/`:**
  - `feature_spec.json` — Authoritative definition of the 7 input features, units, bounds, defaults, slider scales, class names, and disclaimer.
  - `demo_examples.json` — 12 static Kepler/TESS reference examples (`example_1`–`example_12`).
  - `label_mapping.json` — Mapping from Kepler `koi_disposition` and TESS `tfopwg_disp` strings to the 3 project classes.
  - `data_card.md` — Dataset sources, funnel counts, class balance, and known data limitations.
  - `exoscout_clean_v1.csv` — Cleaned 16,368-row Kepler + TESS dataset.
  - `split_ids_v1.csv` — Group-aware `train`/`val`/`test` assignments (`row_id`, `group_key`, `split`).
  - `preprocessor_v1.joblib` — Fitted scikit-learn `ColumnTransformer` (11 features).
  - `model_rf_demo_v1.joblib` — Fitted scikit-learn `RandomForestClassifier` (100 trees).
  - `manifest.json` — File SHA-256 checksums and sizes for the initial v1 package. *(Note: `model_rf_demo_v1.joblib` was added in a later commit and is not listed in `manifest.json`.)*
- **`ml/src/`:**
  - `config.py` — Path helper (`DRIVE_ROOT` / `DATA_RAW`) and `NASA_TAP_SYNC` constant (not used at inference time).
  - `exoscout_ml/loader.py` — Helpers to load the CSV, JSON specs, and `preprocessor_v1.joblib` (with Google Drive Colab fallback).
  - `exoscout_ml/predict.py` — Production inference module imported by `main.py`.
  - `exoscout_ml/predict_stub.py` — Earlier placeholder stub returning fixed dummy scores; kept in `ml/src/exoscout_ml/` but not imported by `main.py`.

---

## Inference Execution (`ml/src/exoscout_ml/predict.py`)

1. Registers `safe_log10(x) = np.log10(np.clip(x, 1e-6, None))` on `sys.modules['__main__']` before calling `joblib.load()` on `preprocessor_v1.joblib` and `model_rf_demo_v1.joblib`.
2. Builds a 1-row `pandas.DataFrame` from the 7 input keys.
3. Computes 4 engineered features (`a_over_rstar`, `expected_duration_hours`, `duration_ratio`, `is_giant_radius`).
4. Selects the 11 columns in exact order:
   `["period_days", "depth_ppm", "planet_radius_earth", "a_over_rstar", "expected_duration_hours", "duration_hours", "star_radius_solar", "star_teff_k", "star_mass_solar", "duration_ratio", "is_giant_radius"]`.
5. Transforms with `preprocessor.transform(X)` and computes `model.predict_proba(X_scaled)[0]`.
6. Maps probabilities to `model.classes_`, extracts global `model.feature_importances_` top-3 features, applies threshold-based `flags`, and attaches the disclaimer.

---

## Frontend Specification Adapter (`src/ml/featureSpec.ts`)

The frontend imports `ml/artifacts/v1/feature_spec.json` and `ml/artifacts/v1/demo_examples.json` directly via Vite's JSON bundling and enforces runtime checks at startup:

- Exactly 7 unique features exist in `feature_spec.json`.
- All bounds (`min_valid < max_valid`, `slider_min < slider_max`, `slider_min >= min_valid`, `slider_max <= max_valid`, `default` inside slider bounds, `step > 0`) are finite and ordered.
- All `scale: "log"` features (`period_days`, `depth_ppm`, `planet_radius_earth`) have strictly positive bounds.
- Every example in `demo_examples.json` supplies finite numeric values for all 7 feature keys.

For the full scientific explanation of the features, transformations, and limitations, see [Feature Engineering](../theory-and-data/feature-engineering.md) and [Random Forest Classification](../theory-and-data/machine-learning-model.md).
