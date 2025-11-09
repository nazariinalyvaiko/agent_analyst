import sys
from pathlib import Path

import pytest

PROJECT_ROOT = Path(__file__).resolve().parents[2]
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from backend.core.config import setting

if not setting.GEMINI_API:
    pytest.skip("GEMINI_API environment variable is not set", allow_module_level=True)

from backend.services.gemini import gemini


def test_gemini():
    prompt = "Why is the sky blue?"
    response = gemini(prompt)
    assert response is not None
    assert response != ""
    assert response != "[No text returned by Gemini model]"
    print(response)
