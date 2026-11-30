from pathlib import Path
import json
import joblib
import pandas as pd

def _default_root():
    colab = Path('/content/drive/MyDrive/ExoScout/artifacts/v1')
    if colab.exists():
        return colab
    return Path(__file__).resolve().parents[3] / 'ml' / 'artifacts' / 'v1'

ROOT = _default_root()

def load_clean() -> pd.DataFrame:
    return pd.read_csv(ROOT / 'exoscout_clean_v1.csv')

def load_feature_spec() -> dict:
    with open(ROOT / 'feature_spec.json') as f:
        return json.load(f)

def load_label_mapping() -> dict:
    with open(ROOT / 'label_mapping.json') as f:
        return json.load(f)

def load_examples() -> list:
    with open(ROOT / 'demo_examples.json') as f:
        return json.load(f)

def load_preprocessor():
    return joblib.load(ROOT / 'preprocessor_v1.joblib')
