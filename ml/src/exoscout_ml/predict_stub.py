def predict_stub(inputs: dict) -> dict:
    return {
        'model_name': 'STUB',
        'model_version': 'v0',
        'label': 'Planetary Candidate',
        'confidence': 0.5,
        'class_probabilities': {
            'Confirmed Exoplanet': 0.25,
            'Planetary Candidate': 0.50,
            'False Positive': 0.25,
        },
        'model_test_accuracy': None,
        'model_test_macro_f1': None,
        'top_features': [],
        'flags': ['STUB_PREDICTION - real model arrives Sprint 3'],
        'disclaimer': 'Triage suggestion, not scientific confirmation.',
    }
