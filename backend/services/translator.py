"""
MediScan AI — Translation Service
Translates analysis results between English and Hindi using deep-translator.
Falls back gracefully if the library is unavailable.
"""

from __future__ import annotations
import logging

logger = logging.getLogger(__name__)

# ── Supported languages ───────────────────────────────────────
SUPPORTED = {"en": "English", "hi": "Hindi"}

# Pre-built Hindi translations for common medical terms
# (used as fast-path lookup before hitting the API)
TERM_MAP_EN_HI: dict[str, str] = {
    "Normal": "सामान्य",
    "Abnormal": "असामान्य",
    "Borderline": "सीमा रेखा",
    "High": "उच्च",
    "Low": "निम्न",
    "Risk Level": "जोखिम स्तर",
    "Health Score": "स्वास्थ्य स्कोर",
    "Summary": "सारांश",
    "Key Findings": "मुख्य निष्कर्ष",
    "Advice": "सलाह",
    "Possible Conditions": "संभावित स्थितियाँ",
    "Disclaimer": "अस्वीकरण",
    "Download PDF": "PDF डाउनलोड करें",
    "Send to Email": "ईमेल पर भेजें",
    "Low-Moderate": "निम्न-मध्यम",
    "Moderate": "मध्यम",
    "Moderate-High": "मध्यम-उच्च",
}


def translate_text(text: str, target_lang: str) -> str:
    """Translate a string to target_lang ('en' or 'hi').

    Falls back to the original text if translation fails.
    """
    if target_lang == "en":
        return text
    if not text or not text.strip():
        return text

    # Check fast-path lookup first
    if text in TERM_MAP_EN_HI and target_lang == "hi":
        return TERM_MAP_EN_HI[text]

    try:
        from deep_translator import GoogleTranslator
        translated = GoogleTranslator(source="en", target="hi").translate(text)
        return translated or text
    except ImportError:
        logger.warning("deep-translator not installed; returning original text.")
        return text
    except Exception as exc:
        logger.warning("Translation failed for %r: %s", text[:40], exc)
        return text


def translate_analysis(analysis: dict, target_lang: str) -> dict:
    """Return a deep copy of the analysis dict with all text fields translated."""
    if target_lang == "en":
        return analysis

    import copy
    result = copy.deepcopy(analysis)
    result["language"] = target_lang

    # Translate top-level text fields
    for field in ("report_type", "summary", "risk_level", "disclaimer"):
        if result.get(field):
            result[field] = translate_text(result[field], target_lang)

    # Translate findings (name, note, status_label)
    for finding in result.get("findings", []):
        if finding.get("name"):
            finding["name"] = translate_text(finding["name"], target_lang)
        if finding.get("note"):
            finding["note"] = translate_text(finding["note"], target_lang)
        finding["status_label"] = translate_text(
            finding.get("status_label") or finding.get("status", "normal").capitalize(),
            target_lang,
        )

    # Translate list fields
    for field in ("conditions", "advice"):
        result[field] = [translate_text(item, target_lang) for item in result.get(field, [])]

    return result
