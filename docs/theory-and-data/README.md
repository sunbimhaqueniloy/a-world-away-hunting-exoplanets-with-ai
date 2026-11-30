# Theory & Data Documentation

This section explains the astrophysical principles, NASA catalog data, feature engineering, and machine-learning classification concepts behind **A World Away (ExoScout)**. It is written to be understood independently of the application codebase.

## Contents

1. [Exoplanet Detection Fundamentals](exoplanet-detection.md) — Why exoplanets are hard to detect, direct vs. indirect methods, repeated transits, and astrophysical false positives.
2. [The Transit Method & Orbital Physics](transit-method.md) — Photometric transit geometry, transit depth, duration, Kepler's third law, and the gap between idealized physics and catalog measurements.
3. [Dataset, Features & Provenance](dataset-and-provenance.md) — NASA Kepler KOI and TESS TOI sources, dataset funnel and splits, all seven input features, and the 12 bundled demo examples.
4. [Feature Engineering & Preprocessing](feature-engineering.md) — The four physics-engineered features, exact 11-feature model input order, logarithmic transformation, imputation, and scaling.
5. [Random Forest Classification](machine-learning-model.md) — How the v1 Random Forest demo classifier produces class labels, probabilities, physics flags, and global feature importances.
6. [Model Evaluation & Scientific Limitations](evaluation-and-limitations.md) — Interpreting accuracy and macro-F1, split/leakage caveats, demo-example split membership, and why triage predictions are not scientific confirmation.
