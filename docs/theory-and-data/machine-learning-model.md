# Random Forest Classification

The v1 inference pipeline uses a scikit-learn `RandomForestClassifier` serialized in [`ml/artifacts/v1/model_rf_demo_v1.joblib`](../../ml/artifacts/v1/model_rf_demo_v1.joblib).

## How Random Forest Classification Works

A **Random Forest** is an ensemble of decision trees trained on bootstrapped subsets of the training data, where each split considers a random subset of candidate features (`max_features='sqrt'`).

For a single candidate input vector $\mathbf{x} \in \mathbb{R}^{11}$:

1. Each of the $T = 100$ decision trees routes $\mathbf{x}$ down to a leaf node and yields empirical class proportions in that leaf.
2. `predict_proba(X_scaled)` averages those leaf class probability vectors across all 100 trees to produce a probability distribution $(p_{\text{Confirmed}}, p_{\text{FP}}, p_{\text{Candidate}})$ summing to $1$.
3. The predicted `label` is the class with the highest averaged probability ($\arg\max_c p_c$), and `confidence` is that maximum probability rounded to 4 decimal places.

### Observed Artifact Configuration (`model_rf_demo_v1.joblib`)

Directly inspected from the serialized model object:

| Parameter / Attribute | Value |
|---|---|
| Estimator | `sklearn.ensemble.RandomForestClassifier` |
| `n_estimators` | `100` |
| `max_features` | `'sqrt'` |
| `max_depth` | `None` (unrestricted depth) |
| `min_samples_split` | `2` |
| `min_samples_leaf` | `1` |
| `random_state` | `42` |
| `n_features_in_` | `11` |
| `class_weight` | `{'Confirmed Exoplanet': ~1.3158, 'False Positive': ~0.9863, 'Planetary Candidate': ~0.8156}` |
| `classes_` (tree output order) | `['Confirmed Exoplanet', 'False Positive', 'Planetary Candidate']` |

Notice that `model.classes_` is ordered alphabetically (`Confirmed Exoplanet`, `False Positive`, `Planetary Candidate`), whereas [`feature_spec.json`](../../ml/artifacts/v1/feature_spec.json) lists classes as `['Confirmed Exoplanet', 'Planetary Candidate', 'False Positive']`. `predict.py` maps probabilities into a keyed dictionary `class_probabilities` by class name rather than relying on positional indices.

---

## Model Confidence vs. Scientific Certainty

A Random Forest probability of, for example, `0.76` means that across the ensemble of trees trained on seven catalog features, 76% of the weighted tree vote favors that disposition. It is **not** a calibrated astrophysical posterior probability that an object is physically a planet, nor does it account for pixel-level centroid offsets, high-resolution imaging, or radial-velocity mass measurements.

For this reason, both the API response (`disclaimer`) and the application UI state:

> *"Triage suggestion, not scientific confirmation."*

---

## Global Feature Importance (`top_features`)

In [`ml/src/exoscout_ml/predict.py`](../../ml/src/exoscout_ml/predict.py), `top_features` is computed from `model.feature_importances_`, returning the top 3 features ranked by global Gini / Mean Decrease in Impurity (MDI) across the entire trained forest:

| Rank | Feature | Global Importance |
|---|---|---|
| 1 | `planet_radius_earth` | `0.1517` |
| 2 | `duration_ratio` | `0.1424` |
| 3 | `depth_ppm` | `0.1122` |

**Important distinction:** `top_features` reflects **model-wide global importance**, so it returns the same three features and scores for every prediction request. It does **not** compute per-candidate local explanations (such as SHAP values or LIME attributions).

---

## Heuristic Physics & Triage Flags

In addition to the classifier output, `predict.py` appends deterministic domain warnings to `flags`:

| Condition | Flag Message |
|---|---|
| `planet_radius_earth > 22` | `"Warning: Planet radius is >22 Earth radii. Likely a brown dwarf."` |
| `duration_ratio > 1.5` | `"Warning: Transit duration is much longer than expected. Possible eclipsing binary."` |
| `depth_ppm > 50000` | `"Warning: Very deep transit. Typical of stellar eclipses."` |
