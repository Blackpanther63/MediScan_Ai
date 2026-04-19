"""
MediScan AI — FastAPI Backend
Run with:  uvicorn main:app --reload --port 8000
"""

from __future__ import annotations
import os
import uuid
import logging
import asyncio
from datetime import datetime, timedelta
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, File, UploadFile, Form, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, EmailStr
from dotenv import load_dotenv

load_dotenv()
logging.basicConfig(level=logging.INFO, format="%(levelname)s  %(name)s  %(message)s")
logger = logging.getLogger("mediscan")

# ── Paths ─────────────────────────────────────────────────────
BASE_DIR     = Path(__file__).parent
UPLOADS_DIR  = BASE_DIR / "uploads"
REPORTS_DIR  = BASE_DIR / "reports"
UPLOADS_DIR.mkdir(exist_ok=True)
REPORTS_DIR.mkdir(exist_ok=True)

MAX_FILE_MB  = int(os.getenv("MAX_FILE_SIZE_MB", "20"))
SESSION_TTL  = int(os.getenv("SESSION_TTL_MINUTES", "60"))

# ── In-memory session store { session_id: {analysis, created_at} } ───
_sessions: dict[str, dict] = {}

# ── FastAPI app ───────────────────────────────────────────────
app = FastAPI(
    title="MediScan AI API",
    description="AI-powered medical report analysis",
    version="1.0.0",
)

# CORS — allow frontend on any localhost port
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5500",
        "http://127.0.0.1:5500",
        os.getenv("FRONTEND_URL", ""),
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Helpers ───────────────────────────────────────────────────

def _save_session(session_id: str, analysis: dict) -> None:
    _sessions[session_id] = {
        "analysis": analysis,
        "created_at": datetime.utcnow(),
    }


def _get_session(session_id: str) -> dict:
    record = _sessions.get(session_id)
    if not record:
        raise HTTPException(status_code=404, detail="Session not found or expired.")
    # TTL check
    age = datetime.utcnow() - record["created_at"]
    if age > timedelta(minutes=SESSION_TTL):
        del _sessions[session_id]
        raise HTTPException(status_code=410, detail="Session expired.")
    return record["analysis"]


def _pdf_path(session_id: str, lang: str = "en") -> Path:
    return REPORTS_DIR / f"{session_id}_{lang}.pdf"


async def _cleanup_old_files():
    """Remove upload and report files older than SESSION_TTL minutes."""
    cutoff = datetime.utcnow() - timedelta(minutes=SESSION_TTL)
    for directory in (UPLOADS_DIR, REPORTS_DIR):
        for f in directory.iterdir():
            try:
                mtime = datetime.utcfromtimestamp(f.stat().st_mtime)
                if mtime < cutoff:
                    f.unlink(missing_ok=True)
            except Exception:
                pass


# ── Request / Response Models ────────────────────────────────

class SendEmailRequest(BaseModel):
    session_id: str
    email: str
    language: str = "en"


class TranslateRequest(BaseModel):
    session_id: str
    target_language: str  # "en" | "hi"


# ── Routes ────────────────────────────────────────────────────

# NOTE: We mount static files at the end, but we need to remove or move the root route
# to allow index.html to be served by StaticFiles(html=True) or a custom route.

@app.get("/health", tags=["Health"])
async def health():
    return {"status": "ok"}


# ────────────────────────────────────────────────────────────────
# POST /api/upload-and-analyze
# ────────────────────────────────────────────────────────────────
@app.post("/api/upload-and-analyze", tags=["Analysis"])
async def upload_and_analyze(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(..., description="PDF or image medical report"),
    language: str = Form("en", description="'en' or 'hi'"),
    email: Optional[str] = Form(None, description="Optional email to send results"),
):
    # Validate file type
    allowed_types = {"application/pdf", "image/jpeg", "image/png", "image/jpg"}
    allowed_ext   = {".pdf", ".jpg", ".jpeg", ".png"}
    suffix = Path(file.filename or "").suffix.lower()

    if suffix not in allowed_ext:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type '{suffix}'. Allowed: PDF, JPG, PNG.",
        )

    # Read & check size
    content = await file.read()
    if len(content) > MAX_FILE_MB * 1024 * 1024:
        raise HTTPException(status_code=413, detail=f"File too large. Max is {MAX_FILE_MB} MB.")

    # Persist file
    session_id = uuid.uuid4().hex
    upload_path = UPLOADS_DIR / f"{session_id}{suffix}"
    upload_path.write_bytes(content)
    logger.info("Saved upload → %s (%d bytes)", upload_path.name, len(content))

    # Analyze — pass language so OpenAI prompt is chosen correctly
    from services.analyzer import analyze_report
    analysis = analyze_report(upload_path, session_id, language)

    # If AI was not available (mock result), fall back to translator for Hindi
    if language == "hi" and not analysis.get("ai_powered", False):
        from services.translator import translate_analysis
        analysis = translate_analysis(analysis, "hi")

    # Persist in session
    _save_session(session_id, analysis)

    # If email provided, send in background
    if email:
        background_tasks.add_task(_send_email_task, session_id, email, language)

    # Schedule cleanup
    background_tasks.add_task(_cleanup_old_files)

    return JSONResponse({
        "success": True,
        "session_id": session_id,
        "data": analysis,
    })


# ────────────────────────────────────────────────────────────────
# GET /api/result/{session_id}
# ────────────────────────────────────────────────────────────────
@app.get("/api/result/{session_id}", tags=["Analysis"])
async def get_result(session_id: str):
    analysis = _get_session(session_id)
    return JSONResponse({"success": True, "data": analysis})


# ────────────────────────────────────────────────────────────────
# POST /api/translate
# ────────────────────────────────────────────────────────────────
@app.post("/api/translate", tags=["Translation"])
async def translate_result(req: TranslateRequest):
    if req.target_language not in ("en", "hi"):
        raise HTTPException(status_code=400, detail="Supported languages: 'en', 'hi'.")

    analysis = _get_session(req.session_id)

    if analysis.get("language") == req.target_language:
        return JSONResponse({"success": True, "data": analysis})

    from services.translator import translate_analysis
    translated = translate_analysis(analysis, req.target_language)
    _save_session(req.session_id, translated)

    return JSONResponse({"success": True, "data": translated})


# ────────────────────────────────────────────────────────────────
# GET /api/download-pdf/{session_id}
# ────────────────────────────────────────────────────────────────
@app.get("/api/download-pdf/{session_id}", tags=["PDF"])
async def download_pdf(session_id: str, language: str = "en"):
    analysis = _get_session(session_id)
    pdf_path = _pdf_path(session_id, language)

    if not pdf_path.exists():
        # Translate if needed and generate
        if language == "hi" and analysis.get("language") != "hi":
            from services.translator import translate_analysis
            analysis_for_pdf = translate_analysis(analysis, "hi")
        else:
            analysis_for_pdf = analysis

        from services.pdf_service import generate_pdf
        generate_pdf(analysis_for_pdf, pdf_path)

    return FileResponse(
        path=str(pdf_path),
        media_type="application/pdf",
        filename=f"MediScan_Report_{session_id[:8].upper()}.pdf",
    )


# ────────────────────────────────────────────────────────────────
# POST /api/send-email
# ────────────────────────────────────────────────────────────────
@app.post("/api/send-email", tags=["Email"])
async def send_email_endpoint(req: SendEmailRequest):
    analysis = _get_session(req.session_id)
    result = await asyncio.get_event_loop().run_in_executor(
        None, _send_email_sync, req.session_id, req.email, req.language, analysis
    )
    if not result["success"]:
        raise HTTPException(status_code=502, detail=result["message"])
    return JSONResponse({"success": True, "message": result["message"]})


# ────────────────────────────────────────────────────────────────
# Background helpers
# ────────────────────────────────────────────────────────────────

def _send_email_sync(session_id: str, email: str, language: str, analysis: dict) -> dict:
    """Generate PDF then send email. Runs in thread executor."""
    pdf_path = _pdf_path(session_id, language)
    if not pdf_path.exists():
        if language == "hi" and analysis.get("language") != "hi":
            from services.translator import translate_analysis
            analysis_for_pdf = translate_analysis(analysis, "hi")
        else:
            analysis_for_pdf = analysis
        try:
            from services.pdf_service import generate_pdf
            generate_pdf(analysis_for_pdf, pdf_path)
        except Exception as exc:
            logger.error("PDF generation failed: %s", exc)
            return {"success": False, "message": "PDF generation failed."}

    from services.email_service import send_report_email
    return send_report_email(email, analysis, pdf_path)


async def _send_email_task(session_id: str, email: str, language: str) -> None:
    """Background task wrapper."""
    try:
        analysis = _get_session(session_id)
        loop = asyncio.get_event_loop()
        result = await loop.run_in_executor(
            None, _send_email_sync, session_id, email, language, analysis
        )
        if result["success"]:
            logger.info("Background email sent to %s", email)
        else:
            logger.warning("Background email failed: %s", result["message"])
    except Exception as exc:
        logger.error("Background email task error: %s", exc)


# ── Startup ───────────────────────────────────────────────────
@app.on_event("startup")
async def startup_event():
    logger.info("MediScan AI API starting on port %s", os.getenv("APP_PORT", "8000"))
    logger.info("Uploads dir: %s", UPLOADS_DIR)
    logger.info("Reports dir: %s", REPORTS_DIR)
    openai_key = os.getenv("OPENAI_API_KEY", "")
    logger.info("OpenAI: %s", "configured" if openai_key else "not configured — using mock analysis")
    # Verify SMTP at startup so misconfiguration is caught immediately, not on first send
    from services.email_service import verify_smtp_config
    await asyncio.get_event_loop().run_in_executor(None, verify_smtp_config)


# ── Static Files (Frontend) ──────────────────────────────────
# Mount the root directory to serve HTML/CSS/JS
# This should be at the end so it doesn't override /api routes
app.mount("/", StaticFiles(directory=str(BASE_DIR.parent), html=True), name="frontend")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host=os.getenv("APP_HOST", "0.0.0.0"),
        port=int(os.getenv("APP_PORT", "8000")),
        reload=True,
    )
