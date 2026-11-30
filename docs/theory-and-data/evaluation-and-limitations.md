# Model Evaluation & Scientific Limitations

## Reported Evaluation Metrics

[`ml/src/exoscout_ml/predict.py`](../../ml/src/exoscout_ml/predict.py) includes two static evaluation metrics in every prediction response:

- **`model_test_accuracy`: `0.6678`** (66.78%) — Overall fraction of test-split examples whose highest-probability predicted class matches the mapped NASA disposition.
- **`model_test_macro_f1`: `0.6653`** (66.53%) — Unweighted arithmetic mean of per-class F1 scores across `Confirmed Exoplanet`, `Planetary Candidate`, and `False Positive`, treating all three classes equally regardless of class frequency.

### What These Metrics Establish — and What They Do Not

1. **Model-level vs. candidate-level:** Accuracy (`66.78%`) and macro F1 (`66.53%`) summarize aggregate performance on the v1 test split; they do **not** measure the reliability of an individual prediction.
2. **Modest demo performance:** Roughly one-third of test objects are misclassified—consistent with using only 7 tabular summary features without light-curve time series, centroid vetting, or spectroscopy.
3. **Unreproducible in-repo:** Because the training and evaluation scripts that generated `model_rf_demo_v1.joblib` and the `0.6678` / `0.6653` constants are **not** included in this repository, these two numbers cannot be independently re-computed from source files present here.

---

## Dataset, Split, and Leakage Caveats

Verified from [`ml/artifacts/v1/data_card.md`](../../ml/artifacts/v1/data_card.md), `exoscout_clean_v1.csv`, and `split_ids_v1.csv`:

1. **Grouped splits by mission star ID (`group_key`), with cross-mission overlap unresolved:** `split_ids_v1.csv` groups rows by `<mission>_<star_id>` (e.g., `kepler_10797460`), keeping multiple planet candidates orbiting the same star within the same split (`train`: 11,436; `val`: 2,497; `test`: 2,435). However, `data_card.md` explicitly notes: *"Kepler and TESS may share physical stars under different IDs; not resolved in v1."* If the same physical star appears in both Kepler and TESS across different splits, cross-mission data leakage is possible.
2. **Mission class-prior imbalance:** As documented in `data_card.md`, Kepler KOIs are ~50% False Positives while TESS TOIs are ~65% Planetary Candidates. Even with `class_weight` and stratification, shifts between mission pipelines and candidate vetting stages affect predictions.
3. **Derived stellar masses in TESS:** All 7,540 TESS rows in `exoscout_clean_v1.csv` have `star_mass_is_derived = True` (computed from surface gravity $\log g$ and radius $R_s$ via $M = 10^{\log g - 4.438} R^2$), introducing uncertainty into `a_over_rstar`, `expected_duration_hours`, and `duration_ratio`.
4. **Input-range discrepancy (`example_11`):** In `feature_spec.json`, `planet_radius_earth` has `min_valid = 0.1`, yet `demo_examples.json` contains `example_11` (`kepler:K03055.01`) with `planet_radius_earth = 0.08`. The Prediction Lab warns the user while still permitting submission, and the model processes it because `0.08 > 0`.

---

## Why Demo Example Matches Are Not Evidence of Generalization

Cross-checking `demo_examples.json` against `exoscout_clean_v1.csv` shows that:

- **10 of the 12** demo examples (`example_1`, `2`, `3`, `4`, `6`, `7`, `9`, `10`, `11`, `12`) belong to the **`train` split**.
- **2 of the 12** (`example_5`, `example_8`) belong to the **`val` split**.
- **0 of the 12** belong to the **`test` split**.

Therefore, observing that the Random Forest matches all 12 demo examples' NASA reference labels reflects training/validation memorization and illustrative demonstration—**not** generalization to unseen astronomical targets.

---

## Scientific Validation Requirement

> **"Triage suggestion, not scientific confirmation."**

Machine-learning triage on seven summary parameters is useful for prioritizing candidate review or exploring feature sensitivity, but confirming or refuting an exoplanet requires pixel-level vetting (centroid motion, odd/even transit depth comparison, secondary eclipses), high-resolution imaging for stellar companions, and/or radial-velocity or transit-timing mass confirmation.
