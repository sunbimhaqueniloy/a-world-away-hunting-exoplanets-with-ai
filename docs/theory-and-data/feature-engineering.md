# Feature Engineering & Preprocessing

At inference time, [`ml/src/exoscout_ml/predict.py`](../../ml/src/exoscout_ml/predict.py) receives the 7 raw user/catalog features, computes **4 physics-informed engineered features**, arranges **11 columns** in a fixed order, and applies the serialized scikit-learn preprocessing pipeline ([`ml/artifacts/v1/preprocessor_v1.joblib`](../../ml/artifacts/v1/preprocessor_v1.joblib)).

## Engineered Features

Given the 7 raw inputs, `predict()` computes:

1. **Scaled semi-major axis (`a_over_rstar`):**
   $$
   \texttt{a\_over\_rstar} = \frac{215.03 \cdot \left(\texttt{star\_mass\_solar} \cdot \left(\frac{\texttt{period\_days}}{365.25}\right)^2\right)^{1/3}}{\texttt{star\_radius\_solar}}
   $$
   Represents the orbital radius in units of stellar radii ($a / R_s$) under a circular Keplerian orbit with $M_p \ll M_s$.

2. **Expected central transit duration (`expected_duration_hours`):**
   $$
   \texttt{expected\_duration\_hours} = \frac{\texttt{period\_days} \times 24}{\pi \cdot \texttt{a\_over\_rstar}}
   $$
   Estimates the transit crossing time for a central ($b = 0$) circular transit across a uniform star when $R_p \ll R_s$.

3. **Duration ratio (`duration_ratio`):**
   $$
   \texttt{duration\_ratio} = \frac{\texttt{duration\_hours}}{\texttt{expected\_duration\_hours}}
   $$
   Compares the observed transit duration against the Keplerian expectation. Values substantially greater than $1.5$ can indicate an eclipsing binary, an evolved host star whose radius was underestimated, or an eccentric orbit near apoapsis.

4. **Giant-radius indicator (`is_giant_radius`):**
   $$
   \texttt{is\_giant\_radius} = \begin{cases} 1 & \text{if } \texttt{planet\_radius\_earth} > 22 \\ 0 & \text{otherwise} \end{cases}
   $$
   Flags companions larger than $22\,R_\oplus$ ($\approx 2\,R_{\text{Jup}}$), a regime where objects are far more likely to be brown dwarfs or low-mass eclipsing stars than planets.

---

## Exact 11-Feature Model Input Order

`predict()` passes a single-row `pandas.DataFrame` with these 11 columns in exact order to `preprocessor_v1.joblib`:

1. `period_days`
2. `depth_ppm`
3. `planet_radius_earth`
4. `a_over_rstar`
5. `expected_duration_hours`
6. `duration_hours`
7. `star_radius_solar`
8. `star_teff_k`
9. `star_mass_solar`
10. `duration_ratio`
11. `is_giant_radius`

---

## Serialized Preprocessing Pipeline (`preprocessor_v1.joblib`)

Inspection of `preprocessor_v1.joblib` confirms it is a scikit-learn `ColumnTransformer` with three feature-group pipelines:

```mermaid
flowchart LR
    Raw["7 Raw Inputs"] --> Eng["4 Engineered Features"]
    Eng --> DF["11-Column DataFrame"]
    DF --> LogPipe["log branch (5 cols):<br/>period_days, depth_ppm,<br/>planet_radius_earth,<br/>a_over_rstar, expected_duration_hours"]
    DF --> LinPipe["linear branch (5 cols):<br/>duration_hours, star_radius_solar,<br/>star_teff_k, star_mass_solar,<br/>duration_ratio"]
    DF --> BinPipe["binary branch (1 col):<br/>is_giant_radius"]
    LogPipe -->|"safe_log10 -> SimpleImputer(median) -> StandardScaler"| Concat["Transformed 11-D Vector"]
    LinPipe -->|"SimpleImputer(median) -> StandardScaler"| Concat
    BinPipe -->|"SimpleImputer(constant)"| Concat
```

### Transformation Details

- **Logarithmic transformation (`safe_log10`):** Five right-skewed positive features spanning orders of magnitude (`period_days`, `depth_ppm`, `planet_radius_earth`, `a_over_rstar`, `expected_duration_hours`) pass through `FunctionTransformer(safe_log10)`, where `safe_log10(x) = np.log10(np.clip(x, 1e-6, None))`. Clipping prevents $\log_{10}(0)$ or negative-domain errors; additionally, the FastAPI backend rejects non-positive inputs (`<= 0`) before reaching the pipeline.
- **Imputation (`SimpleImputer`):** Missing (`NaN`) values are imputed with training-set medians (`strategy='median'`) for the `log` and `linear` branches, and a constant fallback (`strategy='constant'`) for `is_giant_radius`.
- **Standardization (`StandardScaler`):** Each continuous column in the `log` and `linear` branches is centered by its training-set mean and scaled by its training-set standard deviation.
- **Binary handling (`binary` branch):** `is_giant_radius` is not log-transformed or standardized, preserving its discrete `0`/`1` indicator encoding.

### Why Training and Inference Preprocessing Must Match

`StandardScaler` means/variances and `SimpleImputer` medians are learned exclusively on the training data and frozen inside `preprocessor_v1.joblib`. Applying different log bases, clipping floors, column ordering, or scaling statistics at inference time would shift feature coordinates away from the decision boundaries learned by the Random Forest trees and silently corrupt predictions.

> **Note:** While Random Forest decision splits are invariant to strictly monotonic per-feature scaling, retaining the exact `ColumnTransformer` guarantees identical imputation values, `safe_log10` handling, and feature ordering used when `model_rf_demo_v1.joblib` was fit. Training scripts are not included in this repository.
