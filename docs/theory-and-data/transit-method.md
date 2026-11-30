# The Transit Method & Orbital Physics

This document summarizes the idealized physical relationships used in transit photometry, the units used across **A World Away**, and how idealized physics differs from empirical catalog features.

## Normalized Transit Geometry

Consider a planet of radius $R_p$ on a circular orbit of semi-major axis $a$ around a uniformly bright spherical star of radius $R_s$ and mass $M_s$.

### Transit Depth

If the planet passes completely across the face of a uniform stellar disk (a non-grazing transit with no light from blended background stars), the fraction of blocked stellar area equals the square of the radius ratio $k = R_p / R_s$:

$$
\delta \approx k^2 = \left(\frac{R_p}{R_s}\right)^2
$$

Because $R_p$ in exoplanet catalogs is commonly expressed in Earth radii ($R_\oplus$) and $R_s$ in Solar radii ($R_\odot$), converting to common units uses $1\,R_\odot \approx 109.1\,R_\oplus$:

$$
k = \frac{R_{p,\oplus}}{109.1 \, R_{s,\odot}}
$$

Transit depth is often expressed in **parts per million (ppm)**, where $1\,\text{ppm} = 10^{-6}$ fractional flux drop ($10{,}000\,\text{ppm} = 1\%$).

#### Assumptions and Limitations of $\delta \approx (R_p / R_s)^2$

In real Kepler and TESS catalogs, observed `depth_ppm` does **not** always match $(R_p / R_s)^2$:

1. **Limb darkening:** Stars appear brighter at the center of their disk than near the edge, so a central transit can be slightly deeper and a near-limb transit shallower than the uniform-disk value.
2. **Grazing geometry:** When the impact parameter $b$ (sky-projected minimum distance between planet and star centers in units of $R_s$) approaches $1 + k$, only part of the planet overlaps the star, reducing the observed depth.
3. **Aperture dilution (blending):** Nearby or background stars inside the photometric aperture add unocculted light, reducing the measured `depth_ppm` while the catalog's derived $R_p$ may incorporate dilution corrections or uncertain stellar radii.
4. **Catalog estimation differences:** Stellar radius updates, pipeline detrending, and false-positive signals can cause the tabulated `depth_ppm` and `planet_radius_earth` to disagree significantly.

For example, in the bundled demo dataset ([`demo_examples.json`](../../ml/artifacts/v1/demo_examples.json)), `example_12` (`kepler:K06996.01`, labeled *False Positive*) has $R_p = 29.17\,R_\oplus$ and $R_s = 0.673\,R_\odot$. The naive uniform-disk formula yields $\delta \approx (29.17 / (0.673 \times 109.1))^2 \approx 0.1578$ ($157{,}800\,\text{ppm}$), whereas the catalog transit depth is `13941.0 ppm` ($1.3941\%$).

---

### Kepler's Third Law and Orbital Distance

By Kepler's third law, the orbital period $P$ and semi-major axis $a$ satisfy:

$$
P^2 = \frac{4\pi^2}{G (M_s + M_p)} a^3
$$

When the planet mass is negligible compared to the host star ($M_p \ll M_s$), expressing $P$ in days, $M_s$ in Solar masses ($M_\odot$), and $a$ in Astronomical Units ($\text{AU}$) gives:

$$
a_{\text{AU}} \approx \left(M_{s,\odot} \left(\frac{P_{\text{days}}}{365.25}\right)^2\right)^{1/3}
$$

Using $1\,\text{AU} \approx 215.03\,R_\odot$, the dimensionless scaled semi-major axis is:

$$
\frac{a}{R_s} \approx \frac{215.03 \, a_{\text{AU}}}{R_{s,\odot}}
$$

---

### Expected Transit Duration vs. Observed Duration

For a circular orbit with central transit ($b = 0$) and $R_p \ll R_s$ where the star occupies a small fraction of the orbit ($a \gg R_s$), the planet crosses a chord of length $2 R_s$ out of an orbital circumference $2 \pi a$. The fraction of the orbital period spent in transit is approximately:

$$
\frac{T_{\text{expected}}}{P} \approx \frac{2 R_s}{2 \pi a} = \frac{1}{\pi (a / R_s)}
$$

Converting $P$ from days to hours yields the simplified reference duration used by the ML pipeline:

$$
T_{\text{expected, hours}} = \frac{P_{\text{days}} \times 24}{\pi \, (a / R_s)}
$$

Comparing an independently measured `duration_hours` against $T_{\text{expected}}$ is diagnostically informative:

- A significantly **shorter** observed duration can indicate a high-impact-parameter (grazing) transit or an eccentric orbit near periapsis.
- A significantly **longer** observed duration than expected for the assumed stellar density can indicate an eccentric orbit near apoapsis, an underestimated stellar radius (e.g., an evolved giant star), or an eclipsing stellar binary.

---

## Theoretical Relationships vs. Application Inputs

It is important to distinguish between the two pages of the web application:

1. **Transit Simulation (`/`):** Uses `src/simulation/transit.ts`, which implements a forward physical model parameterized by five geometric values (`starRadius`, `starMass`, `planetRadius`, `periodDays`, `impact`). Depth and duration are *derived* from those parameters via circle–circle overlap and Kepler's third law.
2. **Prediction Lab (`#/lab`):** Uses the seven independent catalog/observed ML features from `ml/artifacts/v1/feature_spec.json` (`period_days`, `duration_hours`, `depth_ppm`, `planet_radius_earth`, `star_radius_solar`, `star_teff_k`, `star_mass_solar`). Because `depth_ppm` and `duration_hours` are supplied directly rather than calculated from radii and mass, the Prediction Lab light curve prioritizes the user-supplied `depth_ppm` and `duration_hours` even when they conflict with $(R_p / R_s)^2$ or central Keplerian duration.
