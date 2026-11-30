"""AgriSense AI FastAPI backend package."""

import sys
from pathlib import Path

# Ensure sibling modules inside api/ resolve when started from parent directory (e.g. `uvicorn api.main:app`).
_API_DIR = str(Path(__file__).resolve().parent)
if _API_DIR not in sys.path:
    sys.path.insert(0, _API_DIR)
