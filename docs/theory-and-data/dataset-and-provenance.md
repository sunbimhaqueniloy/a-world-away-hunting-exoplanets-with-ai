# Dataset, Features & Provenance

## NASA Catalog Sources

Per [`ml/artifacts/v1/data_card.md`](../../ml/artifacts/v1/data_card.md) and [`ml/artifacts/v1/label_mapping.json`](../../ml/artifacts/v1/label_mapping.json), the v1 dataset (`exoscout_clean_v1.csv`) is assembled from two public tables queried from the **NASA Exoplanet Archive TAP** service:

1. **Kepler KOI (Kepler Objects of Interest, cumulative table):** Disposition column `koi_disposition`.
   - `CONFIRMED` → `Confirmed Exoplanet`
   - `CANDIDATE` → `Planetary Candidate`
   - `FALSE POSITIVE` → `False Positive`
2. **TESS TOI (TESS Objects of Interest):** Disposition column `tfopwg_disp` (TESS Follow-up Observing Program Working Group).
   - `CP` (Confirmed Planet), `KP` (Known Planet) → `Confirmed Exoplanet`
   - `PC` (Planetary Candidate), `APC` (Ambiguous Planetary Candidate) → `Planetary Candidate`
   - `FP` (False Positive), `FA` (False Alarm) → `False Positive`

### What the Three Classes Mean

- **Confirmed Exoplanet:** A transit signal validated or confirmed as a planetary companion through follow-up observations (such as radial-velocity mass measurements, transit-timing variations, or statistical validation).
- **Planetary Candidate:** A periodic transit-like signal consistent with a planet that has not yet been conclusively confirmed or ruled out.
- **False Positive:** A signal determined not to be a planet around the target star (e.g., an eclipsing binary, background blend, or instrumental artifact).

---

## Dataset Funnel, Counts, and Splits (v1)

Verified from [`ml/artifacts/v1/data_card.md`](../../ml/artifacts/v1/data_card.md), `ml/artifacts/v1/exoscout_clean_v1.csv`, and `ml/artifacts/v1/split_ids_v1.csv`:

| Stage / Breakdown | Count | Notes |
|---|---|---|
| Stage 0 (raw) | 17,739 | Initial combined rows |
| Stage 3 (labeled) | 17,737 | Rows with mapped disposition label |
| Stage 5 (quality) | 16,368 | Quality-filtered; physics filter removed 375 rows with $R_p > 100\,R_\oplus$ (probable brown dwarfs) |
| **Kepler rows (v1)** | **8,828** | `star_mass_is_derived = False` |
| **TESS rows (v1)** | **7,540** | `star_mass_is_derived = True` (derived via $M = 10^{\log g - 4.438} R^2$) |
| **Confirmed Exoplanet** | **4,150** | — |
| **Planetary Candidate** | **6,715** | — |
| **False Positive** | **5,503** | — |
| **Train split** | **11,436** | Grouped by `group_key` (`<mission>_<star_id>`) |
| **Validation split** | **2,497** | Grouped by `group_key` |
| **Test split** | **2,435** | Grouped by `group_key` |

> **Provenance boundary:** The repository contains the cleaned dataset CSV, split IDs, data card, feature specification, label mapping, demo examples, and serialized model/preprocessor artifacts. The raw data-download, cleaning, and training scripts are **not** stored in this repository.

---

## The Seven Model Input Features

Extracted directly from [`ml/artifacts/v1/feature_spec.json`](../../ml/artifacts/v1/feature_spec.json) (version `v1`):

| # | Feature Key | Label | Unit | Scientific Meaning & Role | Source Nature | Valid Range | Slider Range | Default | Step | Scale |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `period_days` | Orbital Period | `days` | Time for the planet to complete one orbit; sets transit repetition cadence and enters Kepler's 3rd law. | Observed light-curve periodicity | `0.1` – `10000` | `0.503` – `567.835` | `5.721` | `0.01` | `log` |
| 2 | `duration_hours` | Transit Duration | `hours` | Total crossing time from first to fourth contact; compared against Keplerian expected duration to spot grazing/binary geometry. | Measured from light curve | `0.05` – `240` | `0.628` – `23.617` | `3.198` | `0.01` | `linear` |
| 3 | `depth_ppm` | Transit Depth | `parts-per-million` | Fractional brightness drop during transit; very deep dips often indicate stellar eclipses rather than planets. | Measured from light curve | `1` – `1000000` | `29.7` – `301191.7` | `1146.2` | `1` | `log` |
| 4 | `planet_radius_earth` | Planet Radius | `Earth radii` | Estimated radius of the transiting object; radii $> 22\,R_\oplus$ strongly suggest brown dwarfs or stars. | Catalog-derived (from depth & stellar radius) | `0.1` – `100` | `0.58` – `77.98` | `4.97` | `0.01` | `log` |
| 5 | `star_radius_solar` | Star Radius | `Solar radii` | Host star radius; sets physical scale of the transit chord and implied planet size. | Stellar catalog parameter | `0.05` – `100` | `0.331` – `6.795` | `1.062` | `0.01` | `linear` |
| 6 | `star_teff_k` | Star Temperature | `Kelvin` | Effective photospheric temperature of the host star; characterizes stellar spectral type (cool red M dwarfs to hot stars). | Stellar catalog parameter | `2000` – `50000` | `3332` – `9042` | `5780` | `10` | `linear` |
| 7 | `star_mass_solar` | Star Mass | `Solar masses` | Host star mass; used with period and stellar radius to compute expected orbital scale $a/R_s$. | Catalog parameter (Kepler) / derived from $\log g$ + $R_s$ (TESS) | `0.05` – `30` | `0.302` – `2.575` | `1.0` | `0.01` | `linear` |

Notice that `planet_radius_earth` and (for TESS targets) `star_mass_solar` are **derived catalog quantities** rather than raw light-curve measurements.

---

## Bundled Demo Examples (`demo_examples.json`)

The application does **not** fetch live data from NASA at runtime. Instead, [`ml/artifacts/v1/demo_examples.json`](../../ml/artifacts/v1/demo_examples.json) stores **12 static records** (`example_1` through `example_12`), four from each class, each carrying:

- `id`: `"example_1"` … `"example_12"`
- `label`: The NASA catalog reference classification (`Confirmed Exoplanet`, `Planetary Candidate`, or `False Positive`)
- `source`: The catalog object identifier (`tess:<TOI>` or `kepler:<KOI>`)
- `inputs`: Exact values for all seven input features

### Notable Characteristics of the 12 Examples

- **Values outside slider track bounds:** `slider_min` and `slider_max` in `feature_spec.json` cover the core distribution rather than every tail observation. Only **3 of the 12** examples (`example_4`, `example_8`, `example_12`) fall inside all seven slider ranges; **8 examples** have one or more values outside `[slider_min, slider_max]` while remaining within `[min_valid, max_valid]` (for instance, `example_1` has `period_days = 0.2242` and `duration_hours = 0.292`, and `example_6` has `period_days = 2190.701`).
- **Out-of-valid-range record:** `example_11` (`kepler:K03055.01`, *False Positive*) has `planet_radius_earth = 0.08`, which is below `min_valid` (`0.1`). The frontend preserves `0.08`, displays an out-of-valid-range warning, and still allows inference because the value is strictly positive and finite.
- **Reference labels vs. predictions:** In the Prediction Lab UI, the `label` stored in `demo_examples.json` is shown under **NASA Reference Classification**, strictly separated from **Model Prediction** returned by the backend.
