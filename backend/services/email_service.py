"""
MediScan AI — Email Service
Sends the analysis PDF to the user's email address via SMTP.
"""

from __future__ import annotations
import os
import smtplib
import logging
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from email.mime.application import MIMEApplication
from pathlib import Path

logger = logging.getLogger(__name__)


def _get_smtp_config() -> dict:
    return {
        "host": os.getenv("SMTP_HOST", "smtp.gmail.com"),
        "port": int(os.getenv("SMTP_PORT", "587")),
        "user": os.getenv("SMTP_USER", ""),
        "password": os.getenv("SMTP_PASSWORD", ""),
        "from_name": os.getenv("EMAIL_FROM_NAME", "MediScan AI"),
    }


def _build_html_body(analysis: dict) -> str:
    risk = analysis.get("risk_level", "Unknown")
    score = analysis.get("health_score", "N/A")
    summary = analysis.get("summary", "")
    lang = analysis.get("language", "en")

    if lang == "hi":
        subject_line = "Aapki MediScan AI Report Taiyaar Hai"
        greeting = "Namaste,"
        intro = "Aapki medical report ka AI analysis ho gaya hai. Full PDF report is email ke saath attached hai."
        score_label = "Health Score"
        risk_label = "Risk Level"
        summary_label = "Summary"
        disclaimer = (
            "Yeh medical diagnosis nahi hai. Koi bhi health decision lene se "
            "pehle apne doctor se zaroor milein."
        )
        footer_note = "PDF report is email ke saath attached hai."
    else:
        subject_line = "Your MediScan AI Report is Ready"
        greeting = "Hello,"
        intro = "Your medical report has been analyzed by MediScan AI. Please find the full PDF report attached."
        score_label = "Health Score"
        risk_label = "Risk Level"
        summary_label = "Summary"
        disclaimer = (
            "This is not a medical diagnosis. Please consult a qualified doctor "
            "before making any health decisions."
        )
        footer_note = "The full PDF report is attached to this email."

    risk_color = {"Low": "#16A34A", "Low-Moderate": "#16A34A",
                  "Moderate": "#D97706", "Moderate-High": "#DC2626",
                  "High": "#DC2626"}.get(risk, "#475569")

    return f"""
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width">
  <style>
    body {{ font-family: 'Inter', Arial, sans-serif; background:#F1F5F9; margin:0; padding:24px; }}
    .card {{ background:#ffffff; border-radius:16px; max-width:560px; margin:0 auto;
             box-shadow:0 4px 20px rgba(0,0,0,0.08); overflow:hidden; }}
    .header {{ background:#2563EB; padding:28px 32px; text-align:center; }}
    .header h1 {{ color:#ffffff; font-size:22px; margin:0; font-weight:800; }}
    .header p {{ color:#BFDBFE; font-size:13px; margin:6px 0 0; }}
    .body {{ padding:28px 32px; }}
    .greeting {{ font-size:15px; color:#1E293B; margin-bottom:12px; }}
    .intro {{ font-size:14px; color:#475569; line-height:1.65; margin-bottom:24px; }}
    .stats {{ display:flex; gap:16px; margin-bottom:24px; }}
    .stat {{ flex:1; background:#F8FAFC; border:1px solid #E2E8F0; border-radius:10px;
             padding:14px 16px; text-align:center; }}
    .stat-label {{ font-size:11px; font-weight:600; color:#94A3B8;
                   text-transform:uppercase; letter-spacing:.05em; margin-bottom:4px; }}
    .stat-value {{ font-size:20px; font-weight:800; color:#0F172A; }}
    .risk-value {{ color:{risk_color}; }}
    .summary-box {{ background:#EFF6FF; border-radius:10px; padding:16px 18px; margin-bottom:20px; }}
    .summary-label {{ font-size:11px; font-weight:700; color:#2563EB;
                      text-transform:uppercase; letter-spacing:.06em; margin-bottom:6px; }}
    .summary-text {{ font-size:13px; color:#1E293B; line-height:1.65; }}
    .footer-note {{ font-size:13px; color:#475569; margin-bottom:20px; }}
    .disclaimer {{ font-size:11px; color:#94A3B8; background:#F8FAFC; border-radius:8px;
                   padding:12px 14px; line-height:1.6; border-left:3px solid #E2E8F0; }}
    .footer {{ background:#F8FAFC; border-top:1px solid #E2E8F0; padding:16px 32px;
               text-align:center; font-size:11px; color:#94A3B8; }}
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <h1>MediScan AI</h1>
      <p>{subject_line}</p>
    </div>
    <div class="body">
      <p class="greeting">{greeting}</p>
      <p class="intro">{intro}</p>
      <div class="stats">
        <div class="stat">
          <div class="stat-label">{score_label}</div>
          <div class="stat-value">{score}<span style="font-size:13px;color:#94A3B8;">/100</span></div>
        </div>
        <div class="stat">
          <div class="stat-label">{risk_label}</div>
          <div class="stat-value risk-value">{risk}</div>
        </div>
      </div>
      <div class="summary-box">
        <div class="summary-label">{summary_label}</div>
        <div class="summary-text">{summary}</div>
      </div>
      <p class="footer-note">{footer_note}</p>
      <div class="disclaimer">⚕️ {disclaimer}</div>
    </div>
    <div class="footer">
      © 2025 MediScan AI &nbsp;·&nbsp; mediscanai.com &nbsp;·&nbsp;
      This email was sent because you requested a report analysis.
    </div>
  </div>
</body>
</html>
"""


def send_report_email(to_email: str, analysis: dict, pdf_path: Path) -> dict:
    """Send the analysis PDF to to_email. Returns {success, message}."""
    config = _get_smtp_config()

    if not config["user"] or not config["password"]:
        logger.warning("SMTP credentials not configured — skipping email.")
        return {
            "success": False,
            "message": "Email service is not configured. "
                       "Set SMTP_USER and SMTP_PASSWORD in your .env file.",
        }

    lang = analysis.get("language", "en")
    subject = (
        "Aapki MediScan AI Report Taiyaar Hai"
        if lang == "hi"
        else "Your MediScan AI Analysis Report"
    )

    # "mixed" is required when combining HTML body with binary attachments.
    # "alternative" is only for plain-text vs HTML variants of the same content.
    msg = MIMEMultipart("mixed")
    msg["Subject"] = subject
    msg["From"] = f"{config['from_name']} <{config['user']}>"
    msg["To"] = to_email

    # HTML body
    html_body = _build_html_body(analysis)
    msg.attach(MIMEText(html_body, "html", "utf-8"))

    # Attach PDF
    if pdf_path.exists():
        with open(pdf_path, "rb") as f:
            pdf_part = MIMEApplication(f.read(), _subtype="pdf")
            pdf_part.add_header(
                "Content-Disposition",
                "attachment",
                filename=f"MediScan_Report_{analysis.get('session_id','')}.pdf",
            )
            msg.attach(pdf_part)

    try:
        with smtplib.SMTP(config["host"], config["port"]) as server:
            server.ehlo()
            server.starttls()
            server.ehlo()  # Re-send EHLO after STARTTLS upgrade (required by RFC)
            server.login(config["user"], config["password"])
            server.sendmail(config["user"], to_email, msg.as_string())
        logger.info("Email sent to %s", to_email)
        return {"success": True, "message": f"Report sent to {to_email}"}
    except smtplib.SMTPAuthenticationError as exc:
        logger.error(
            "SMTP authentication failed for user '%s': %s", config["user"], exc
        )
        return {
            "success": False,
            "message": (
                "Email authentication failed. "
                "Make sure SMTP_USER is your Gmail address and "
                "SMTP_PASSWORD is a Gmail App Password (not your normal password). "
                "Enable 2-Step Verification at myaccount.google.com/security, "
                "then generate an App Password under Security → App Passwords."
            ),
        }
    except smtplib.SMTPConnectError as exc:
        logger.error("SMTP connection error: %s", exc)
        return {"success": False, "message": f"Could not connect to SMTP server: {exc}"}
    except Exception as exc:
        logger.error("Failed to send email: %s", exc)
        return {"success": False, "message": f"Failed to send email: {exc}"}


def verify_smtp_config() -> None:
    """Test SMTP connection at startup and log the result. Does not raise."""
    config = _get_smtp_config()
    if not config["user"] or not config["password"]:
        logger.warning(
            "SMTP not configured — email sending disabled. "
            "Set SMTP_USER and SMTP_PASSWORD in .env to enable it."
        )
        return
    try:
        with smtplib.SMTP(config["host"], config["port"], timeout=10) as server:
            server.ehlo()
            server.starttls()
            server.ehlo()
            server.login(config["user"], config["password"])
        logger.info("SMTP connection verified — email sending ready (%s)", config["user"])
    except smtplib.SMTPAuthenticationError:
        logger.error(
            "SMTP authentication failed for '%s'. "
            "Use a Gmail App Password, not your normal password. "
            "See: myaccount.google.com/security → App Passwords",
            config["user"],
        )
    except Exception as exc:
        logger.error("SMTP connection test failed: %s", exc)
