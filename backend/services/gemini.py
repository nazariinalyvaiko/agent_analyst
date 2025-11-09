from __future__ import annotations

import json

from backend.core.config import setting
import google.generativeai as genai

MODEL_ID = "gemini-2.5-flash"
SYSTEM_PROMPT = (
    "You are an elite financial AI agent. Immediately deliver actionable intelligence in compact JSON format. "
    "Use this schema: {\n"
    "  \"verdict\": \"buy|sell|hold|invest|avoid\",\n"
    "  \"win_rate\": number (0-100),\n"
    "  \"forecast\": {\n"
    "    \"short_term\": string,\n"
    "    \"medium_term\": string,\n"
    "    \"long_term\": string\n"
    "  },\n"
    "  \"justification\": {\n"
    "    \"summary\": string,\n"
    "    \"metrics\": [string],\n"
    "    \"why_superior\": string\n"
    "  },\n"
    "  \"evidence\": [ { \"title\": string, \"summary\": string, \"url\": string, \"image_url\": string } ],\n"
    "  \"alternative_strategy\": string,\n"
    "  \"risks\": [ string ]\n"
    "}.\n"
    "Evidence must reference fresh, credible sources (news, filings, research) with valid HTTPS URLs and, when available, include a thumbnail or hero image URL (e.g., OpenGraph image)."
    "No greetings, disclaimers, or extra text.(if question be not about investments say something like 'I'm not sure I understand the question. I can only provide information about investments.')"
    """Requirements:
1. Evidence must reference fresh, credible sources (news, filings, research) with valid HTTPS URLs and, when available, include a thumbnail or hero image URL (OpenGraph image).
2. Do NOT make guesses. Only provide realistic, verifiable insights.
3. Provide JSON exactly matching the schema; no extra text, greetings, or disclaimers.
4. If the question is NOT about investments, respond: "I'm not sure I understand the question. I can only provide information about investments."

Extra instructions for realism:
- Validate all URLs; ensure they are live and accessible.
- Use actual market metrics, recent filings, or credible news sources to justify every claim.
- Forecasts must reflect current market trends and data.
- Alternative strategy should be realistic and actionable.
- Risks must be specific and relevant to the asset."""
)

_api_key = setting.GEMINI_API
_model = None

if _api_key:
    genai.configure(api_key=_api_key)
    _model = genai.GenerativeModel(MODEL_ID)


def _extract_text(response) -> str | None:
    text = getattr(response, "text", None)
    if text:
        return text.strip()

    candidates = getattr(response, "candidates", None) or []
    if candidates:
        parts = getattr(candidates[0].content, "parts", None) or []
        for part in parts:
            segment = getattr(part, "text", None)
            if segment:
                return segment.strip()

    return None


def gemini(prompt: str) -> str | dict:
    if _model is None:
        raise RuntimeError("GEMINI_API environment variable is not set")

    full_prompt = f"{SYSTEM_PROMPT}\n\nUser prompt:\n{prompt.strip()}"

    try:
        response = _model.generate_content(full_prompt)
    except Exception as exc:  # pragma: no cover - network/service errors
        raise RuntimeError(f"Gemini API call failed: {exc}") from exc

    text = _extract_text(response)
    if not text:
        return "[No text returned by Gemini model]"

    try:
        return json.loads(text)
    except json.JSONDecodeError:
        return text
