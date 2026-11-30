import os
from pathlib import Path

# Colab uses Google Drive, VS Code uses a local folder
IN_COLAB = os.path.exists("/content/drive")

if IN_COLAB:
    DRIVE_ROOT = Path("/content/drive/MyDrive/ExoScout")
else:
    DRIVE_ROOT = Path.home() / "ExoScout"

# Make folders if they don't exist
DATA_RAW = DRIVE_ROOT / "data" / "raw"
DATA_RAW.mkdir(parents=True, exist_ok=True)

# NASA API link (no key needed)
NASA_TAP_SYNC = "https://exoplanetarchive.ipac.caltech.edu/TAP/sync"