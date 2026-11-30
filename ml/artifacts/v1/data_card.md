# ExoScout Clean Dataset — v1

## Sources
- Kepler KOI (cumulative table): NASA Exoplanet Archive TAP
- TESS TOI: NASA Exoplanet Archive TAP
- Raw checksum (Kepler): a85348f20082d24fb14d4a05a9a44c644b801998fad7cec36f8980eb1f0a69ab
- Raw checksum (TESS):   139a90827304e8b8f915389cd4893d6819b513d0c5bd0a1fb7a58ff4340d36e5
- CSV checksum (v1):     2c3666ae195f3135682fd29ac3c5edf7bb94ad1a5741b181c069d1ea2c22ed11

## Funnel
- Stage 0 (raw):          17,739
- Stage 3 (labeled):      17,737
- Stage 5 (quality):      16,368
- Stage 7 (split):        16,368  → train 11,436 | val 2,497 | test 2,435

## Class balance
- Confirmed Exoplanet : 4,150
- Planetary Candidate : 6,715
- False Positive      : 5,503

## Known limitations
- TESS mass derived from logg + radius (M = 10^(logg - 4.438) * R^2), flagged in `star_mass_is_derived`.
- Class priors differ per mission (Kepler: ~50% FP, TESS: ~65% Candidates). Handled via class weights + stratification.
- Kepler and TESS may share physical stars under different IDs; not resolved in v1.
- Physics filter removed 375 rows with planet_radius > 100 R_earth (probable brown dwarfs).
