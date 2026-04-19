"""
MediScan AI — Analysis Engine
Extracts text from uploaded files and generates structured medical analysis.
Supports two modes:
  • Mock mode  — realistic demo analysis (no API key required)
  • AI mode    — OpenAI GPT-4o for real analysis (requires OPENAI_API_KEY)
"""

from __future__ import annotations
import os
import json
import logging
from pathlib import Path

logger = logging.getLogger(__name__)

# ── Mock report templates ─────────────────────────────────────

_MOCK_REPORTS: list[dict] = [
    {
        "report_type": "Complete Blood Count (CBC)",
        "summary": (
            "Your Complete Blood Count shows mostly normal values. "
            "White blood cell count is mildly elevated, which may indicate a minor infection "
            "or inflammation. Blood glucose is in the pre-diabetic range and warrants follow-up. "
            "All other markers including hemoglobin, RBC, and platelets are within healthy limits."
        ),
        "findings": [
            {"name": "Hemoglobin",       "value": 14.2,  "unit": "g/dL",   "ref": "12.0 – 17.5", "ref_low": 12.0, "ref_high": 17.5, "status": "normal",   "note": "Within healthy range"},
            {"name": "WBC Count",        "value": 11.8,  "unit": "K/µL",   "ref": "4.5 – 11.0",  "ref_low": 4.5,  "ref_high": 11.0, "status": "high",     "note": "Mildly elevated — possible infection"},
            {"name": "RBC Count",        "value": 5.1,   "unit": "M/µL",   "ref": "4.7 – 6.1",   "ref_low": 4.7,  "ref_high": 6.1,  "status": "normal",   "note": "Normal red blood cell count"},
            {"name": "Platelets",        "value": 310,   "unit": "K/µL",   "ref": "150 – 400",   "ref_low": 150,  "ref_high": 400,  "status": "normal",   "note": "Good clotting function"},
            {"name": "Blood Glucose",    "value": 142,   "unit": "mg/dL",  "ref": "70 – 99",     "ref_low": 70,   "ref_high": 99,   "status": "high",     "note": "Pre-diabetic range — consult doctor"},
            {"name": "Cholesterol (LDL)","value": 118,   "unit": "mg/dL",  "ref": "< 100",       "ref_low": 0,    "ref_high": 100,  "status": "borderline","note": "Slightly above optimal"},
            {"name": "Creatinine",       "value": 0.9,   "unit": "mg/dL",  "ref": "0.7 – 1.3",   "ref_low": 0.7,  "ref_high": 1.3,  "status": "normal",   "note": "Kidney function normal"},
            {"name": "Sodium",           "value": 139,   "unit": "mEq/L",  "ref": "136 – 145",   "ref_low": 136,  "ref_high": 145,  "status": "normal",   "note": "Electrolytes balanced"},
        ],
        "risk_level": "Low-Moderate",
        "health_score": 72,
        "conditions": [
            "Mild leukocytosis (elevated WBC — possible infection)",
            "Pre-diabetes (borderline fasting glucose)",
            "Mild dyslipidemia (LDL slightly above optimal)",
        ],
        "advice": [
            "Consult your physician about the elevated WBC and glucose levels",
            "Schedule an HbA1c test to assess your 3-month blood sugar average",
            "Reduce refined carbohydrates, sugary beverages, and processed foods",
            "Increase physical activity to at least 30 minutes of aerobic exercise daily",
            "Retest fasting glucose in 3 months",
            "Reduce saturated fat intake to help lower LDL cholesterol",
        ],
    },
    {
        "report_type": "Lipid Panel",
        "summary": (
            "Your lipid panel shows elevated LDL (bad) cholesterol and triglycerides, "
            "while HDL (good) cholesterol is below the optimal level. "
            "This combination raises cardiovascular risk and requires dietary and lifestyle changes. "
            "Total cholesterol is borderline high."
        ),
        "findings": [
            {"name": "Total Cholesterol", "value": 228, "unit": "mg/dL", "ref": "< 200",      "ref_low": 0,   "ref_high": 200,  "status": "high",      "note": "Borderline high — lifestyle changes needed"},
            {"name": "LDL Cholesterol",   "value": 152, "unit": "mg/dL", "ref": "< 100",      "ref_low": 0,   "ref_high": 100,  "status": "high",      "note": "High — cardiovascular risk factor"},
            {"name": "HDL Cholesterol",   "value": 38,  "unit": "mg/dL", "ref": "> 40 (M)",   "ref_low": 40,  "ref_high": 999,  "status": "low",       "note": "Below optimal — increases heart risk"},
            {"name": "Triglycerides",     "value": 198, "unit": "mg/dL", "ref": "< 150",      "ref_low": 0,   "ref_high": 150,  "status": "borderline","note": "Borderline high"},
            {"name": "Non-HDL Chol.",     "value": 190, "unit": "mg/dL", "ref": "< 130",      "ref_low": 0,   "ref_high": 130,  "status": "high",      "note": "Significantly elevated"},
        ],
        "risk_level": "Moderate",
        "health_score": 62,
        "conditions": [
            "Hypercholesterolemia (high LDL)",
            "Low HDL — reduced cardioprotection",
            "Hypertriglyceridemia (borderline)",
        ],
        "advice": [
            "Reduce saturated and trans fat consumption significantly",
            "Increase omega-3 fatty acids (oily fish, flaxseed, walnuts)",
            "Add more soluble fiber to your diet (oats, legumes, vegetables)",
            "Exercise at least 150 minutes per week — cardiovascular activity",
            "Avoid smoking and limit alcohol intake",
            "Discuss statin therapy options with your cardiologist",
        ],
    },
    {
        "report_type": "Diabetes / Metabolic Panel",
        "summary": (
            "Your metabolic panel indicates well-controlled blood sugar levels at this time. "
            "Kidney and liver function markers are within normal limits. "
            "Electrolyte balance is healthy. Minor elevation in uric acid noted — "
            "ensure adequate hydration and moderate purine-rich food intake."
        ),
        "findings": [
            {"name": "Fasting Glucose",  "value": 92,   "unit": "mg/dL",   "ref": "70 – 99",     "ref_low": 70,   "ref_high": 99,   "status": "normal",    "note": "Normal fasting glucose"},
            {"name": "HbA1c",            "value": 5.4,  "unit": "%",        "ref": "< 5.7",       "ref_low": 0,    "ref_high": 5.7,  "status": "normal",    "note": "Good 3-month glucose control"},
            {"name": "Insulin (fasting)","value": 12.8, "unit": "µIU/mL",   "ref": "2.6 – 24.9",  "ref_low": 2.6,  "ref_high": 24.9, "status": "normal",    "note": "Within normal range"},
            {"name": "BUN",              "value": 14,   "unit": "mg/dL",    "ref": "7 – 20",      "ref_low": 7,    "ref_high": 20,   "status": "normal",    "note": "Kidney filtration normal"},
            {"name": "Creatinine",       "value": 1.0,  "unit": "mg/dL",    "ref": "0.7 – 1.3",   "ref_low": 0.7,  "ref_high": 1.3,  "status": "normal",    "note": "Normal"},
            {"name": "ALT",              "value": 28,   "unit": "U/L",      "ref": "7 – 40",      "ref_low": 7,    "ref_high": 40,   "status": "normal",    "note": "Liver function normal"},
            {"name": "Uric Acid",        "value": 7.2,  "unit": "mg/dL",    "ref": "3.5 – 7.2",   "ref_low": 3.5,  "ref_high": 7.2,  "status": "borderline","note": "At upper limit — monitor"},
        ],
        "risk_level": "Low",
        "health_score": 83,
        "conditions": [
            "No active diabetes — well-controlled glucose",
            "Borderline uric acid — gout risk if untreated",
        ],
        "advice": [
            "Maintain current diet and exercise routine — glucose is well controlled",
            "Increase daily water intake to help manage uric acid",
            "Limit red meat, shellfish, and alcohol to keep uric acid in check",
            "Retest metabolic panel in 6 months",
            "Continue regular physical activity",
        ],
    },
]


# ── Text extraction ───────────────────────────────────────────

def extract_text_from_file(file_path: Path) -> str:
    """Try to extract text from a PDF or image file."""
    suffix = file_path.suffix.lower()

    if suffix == ".pdf":
        try:
            from pypdf import PdfReader
            reader = PdfReader(str(file_path))
            pages = [page.extract_text() or "" for page in reader.pages]
            return "\n".join(pages).strip()
        except Exception as exc:
            logger.warning("PDF extraction failed: %s", exc)

    elif suffix in (".jpg", ".jpeg", ".png", ".bmp", ".webp"):
        try:
            import pytesseract
            from PIL import Image
            img = Image.open(file_path)
            return pytesseract.image_to_string(img).strip()
        except ImportError:
            logger.info("pytesseract package not installed — falling back to mock analysis.")
        except pytesseract.TesseractNotFoundError:
            logger.warning(
                "Tesseract OCR engine not found on this system. "
                "Install it from https://github.com/UB-Mannheim/tesseract/wiki (Windows) "
                "or 'brew install tesseract' (macOS) — falling back to mock analysis."
            )
        except Exception as exc:
            logger.warning("OCR failed: %s", exc)

    return ""


# ── AI analysis via OpenAI ────────────────────────────────────

_ANALYSIS_PROMPT_EN = """
You are a medical assistant.

Analyze the given medical report and explain it in very simple, clear language so that a normal person can understand.

IMPORTANT:
- Use very simple, everyday language — like you are explaining to a friend
- Avoid complex medical terms; if you must use one, explain it simply right after
- Keep sentences short and clear
- Clearly highlight any abnormal values
- Give basic, practical advice
- End the advice list with exactly: "This is not a medical diagnosis. Please consult a doctor."

Return a JSON object with exactly these keys:

  report_type  (string — simple name of the report, e.g. "Blood Count Report")
  summary      (string — 3-4 short sentences, plain English, easy for anyone to understand)
  findings     (array of objects, each with:
                  name   : simple name of the test,
                  value  : numeric value,
                  unit   : unit string,
                  ref    : normal range string,
                  status : one of ["normal"|"high"|"low"|"borderline"],
                  note   : 1 short plain-English sentence, e.g. "Looks good" or "A bit high — keep an eye on this")
  risk_level   (one of: "Low" | "Low-Moderate" | "Moderate" | "Moderate-High" | "High")
  health_score (integer 0-100)
  conditions   (array of strings — possible issues explained simply,
                e.g. "Blood sugar is a bit high — this could lead to diabetes if not managed")
  advice       (array of 4-6 short, practical suggestions,
                last item must be exactly: "This is not a medical diagnosis. Please consult a doctor.")

Output rules:
- Simple, human-friendly language throughout
- Short sentences only
- Return ONLY valid JSON — no markdown, no code fences

Report text:
"""

_ANALYSIS_PROMPT_HI = """
You are a medical assistant.

Analyze the given medical report and explain it in simple, easy Hinglish (mix of spoken Hindi + common English words).

IMPORTANT RULES:
- Write ALL section titles and JSON keys in English only
- Write explanations in Hinglish (spoken Hindi + English mix) — like daily conversation
- Do NOT use pure Devanagari script in the content
- Do NOT use difficult words
- Use simple words like: "normal hai", "thoda high hai", "thoda low hai", "problem ho sakti hai", "dhyan rakhein", "doctor se milo"
- Keep sentences short and natural

Return a JSON object with exactly these keys:

  report_type  (string — simple English name, e.g. "Blood Count Report")
  summary      (string — 3-4 short Hinglish sentences, friendly and easy to understand)
  findings     (array of objects, each with:
                  name   : test name in simple English,
                  value  : numeric value,
                  unit   : unit string,
                  ref    : normal range string,
                  status : one of ["normal"|"high"|"low"|"borderline"],
                  note   : 1 short Hinglish sentence, e.g. "Bilkul normal hai" or "Thoda high hai, dhyan do")
  risk_level   (one of: "Low" | "Low-Moderate" | "Moderate" | "Moderate-High" | "High")
  health_score (integer 0-100)
  conditions   (array of Hinglish strings describing possible problems,
                e.g. "Blood sugar thoda high hai — aage diabetes ho sakti hai")
  advice       (array of 4-6 short Hinglish suggestions,
                last item must be exactly: "This is not a medical diagnosis. Please consult a doctor.")

Output rules:
- Titles/keys in English, content in Hinglish
- Short conversational sentences
- Return ONLY valid JSON — no markdown, no code fences

Report text:
"""


def _analyze_with_openai(text: str, language: str = "en") -> dict | None:
    api_key = os.getenv("OPENAI_API_KEY", "").strip()
    if not api_key:
        return None

    prompt = _ANALYSIS_PROMPT_HI if language == "hi" else _ANALYSIS_PROMPT_EN
    system_msg = (
        "आप एक मेडिकल AI सहायक हैं। केवल हिंदी में जवाब दें।"
        if language == "hi"
        else "You are a clinical medical report analyzer."
    )

    try:
        from openai import OpenAI
        client = OpenAI(api_key=api_key)
        response = client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {"role": "system", "content": system_msg},
                {"role": "user",   "content": prompt + text[:4000]},
            ],
            temperature=0.2,
            max_tokens=2000,
        )
        raw = response.choices[0].message.content.strip()
        return json.loads(raw)
    except json.JSONDecodeError as exc:
        logger.warning("OpenAI returned non-JSON: %s", exc)
        return None
    except Exception as exc:
        logger.warning("OpenAI analysis failed: %s", exc)
        return None


# ── Mock selector ─────────────────────────────────────────────

def _pick_mock(extracted_text: str) -> dict:
    """Choose the most relevant mock report based on keywords in extracted text."""
    text_lower = extracted_text.lower()
    if any(w in text_lower for w in ("cholesterol", "ldl", "hdl", "triglyceride", "lipid")):
        return _MOCK_REPORTS[1]
    if any(w in text_lower for w in ("hba1c", "diabetes", "insulin", "glucose", "metabolic")):
        return _MOCK_REPORTS[2]
    return _MOCK_REPORTS[0]  # Default to CBC


# ── Public API ────────────────────────────────────────────────

def analyze_report(file_path: Path, session_id: str, language: str = "en") -> dict:
    """
    Main entry point. Returns a structured analysis dict.
    Tries OpenAI first (if key set), falls back to mock.
    When language='hi', OpenAI is prompted to respond entirely in Hindi.
    """
    extracted_text = extract_text_from_file(file_path)
    logger.info("Extracted %d chars from %s", len(extracted_text), file_path.name)

    # Try AI analysis — pass language so prompt is chosen correctly
    ai_result = None
    if extracted_text:
        ai_result = _analyze_with_openai(extracted_text, language)

    if ai_result:
        analysis = ai_result
        analysis["ai_powered"] = True
        logger.info("Using OpenAI analysis (%s) for session %s", language, session_id)
    else:
        # Use mock — pick best match based on extracted text
        import copy
        analysis = copy.deepcopy(_pick_mock(extracted_text))
        analysis["ai_powered"] = False
        logger.info("Using mock analysis for session %s", session_id)

    # Enrich with status labels (bilingual)
    status_label_map_en = {"normal": "Normal", "high": "High", "low": "Low", "borderline": "Borderline"}
    status_label_map_hi = {"normal": "सामान्य", "high": "असामान्य", "low": "असामान्य", "borderline": "सीमा रेखा"}
    label_map = status_label_map_hi if language == "hi" else status_label_map_en

    for f in analysis.get("findings", []):
        f["status_label"] = label_map.get(f.get("status", "normal"), "Normal")

    # Add metadata
    analysis["session_id"] = session_id
    analysis["language"] = language
    analysis["disclaimer"] = (
        "This report is generated by an AI system for informational purposes only. "
        "It is NOT a medical diagnosis. Please consult a qualified healthcare professional "
        "before making any health decisions."
    )

    return analysis
