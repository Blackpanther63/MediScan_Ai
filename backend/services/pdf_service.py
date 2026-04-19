"""
MediScan AI — PDF Generation Service
Generates a professional medical report PDF using ReportLab.
"""

from __future__ import annotations
import logging
from datetime import datetime
from pathlib import Path

logger = logging.getLogger(__name__)

# ── Color palette ─────────────────────────────────────────────
C_BLUE        = (37 / 255,  99 / 255, 235 / 255)   # #2563EB
C_GREEN       = (22 / 255, 163 / 255,  74 / 255)   # #16A34A
C_RED         = (220 / 255, 38 / 255,  38 / 255)   # #DC2626
C_ORANGE      = (217 / 255, 119 / 255,  6 / 255)   # #D97706
C_SLATE_DARK  = (15 / 255,  23 / 255,  42 / 255)   # #0F172A
C_SLATE       = (71 / 255,  85 / 255, 105 / 255)   # #475569
C_SLATE_LIGHT = (148 / 255, 163 / 255, 184 / 255)  # #94A3B8
C_BG          = (248 / 255, 250 / 255, 252 / 255)  # #F8FAFC
C_WHITE       = (1.0, 1.0, 1.0)
C_BORDER      = (226 / 255, 232 / 255, 240 / 255)  # #E2E8F0


def _status_color(status: str):
    return {
        "high":       C_RED,
        "low":        C_RED,
        "borderline": C_ORANGE,
        "normal":     C_GREEN,
    }.get(status.lower(), C_SLATE)


def generate_pdf(analysis: dict, output_path: Path) -> Path:
    """Render analysis dict to a PDF at output_path. Returns output_path."""
    try:
        from reportlab.lib.pagesizes import A4
        from reportlab.lib.units import mm
        from reportlab.lib import colors
        from reportlab.platypus import (
            SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
            HRFlowable, KeepTogether,
        )
        from reportlab.lib.styles import ParagraphStyle
        from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT
        from reportlab.pdfbase import pdfmetrics
        from reportlab.pdfbase.ttfonts import TTFont
    except ImportError:
        logger.error("reportlab is not installed. Cannot generate PDF.")
        raise

    lang = analysis.get("language", "en")

    # ── Register Unicode font for Hindi (optional) ────────────
    font_name = "Helvetica"
    font_bold = "Helvetica-Bold"
    font_paths = [
        Path("fonts/NotoSans-Regular.ttf"),
        Path("/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf"),
        Path("C:/Windows/Fonts/arial.ttf"),
    ]
    if lang == "hi":
        for fp in font_paths:
            if fp.exists():
                try:
                    pdfmetrics.registerFont(TTFont("NotoSans", str(fp)))
                    font_name = "NotoSans"
                    font_bold = "NotoSans"  # Bold variant optional
                    break
                except Exception:
                    pass

    # ── Document ──────────────────────────────────────────────
    W, H = A4
    doc = SimpleDocTemplate(
        str(output_path),
        pagesize=A4,
        leftMargin=20 * mm,
        rightMargin=20 * mm,
        topMargin=22 * mm,
        bottomMargin=22 * mm,
        title="MediScan AI Report",
        author="MediScan AI",
    )

    def rgb(*c): return colors.Color(*c)
    def para(text, style): return Paragraph(str(text), style)

    # ── Styles ────────────────────────────────────────────────
    base = dict(fontName=font_name, fontSize=10, leading=14, textColor=rgb(*C_SLATE_DARK))

    S = {
        "title":      ParagraphStyle("title",      **{**base, "fontName": font_bold, "fontSize": 22, "leading": 28, "textColor": rgb(*C_WHITE), "alignment": TA_LEFT}),
        "subtitle":   ParagraphStyle("subtitle",   **{**base, "fontSize": 11, "textColor": rgb(*C_BLUE), "fontName": font_bold}),
        "body":       ParagraphStyle("body",        **{**base, "leading": 16}),
        "body_small": ParagraphStyle("body_small",  **{**base, "fontSize": 9, "textColor": rgb(*C_SLATE), "leading": 13}),
        "tag":        ParagraphStyle("tag",         **{**base, "fontSize": 8, "fontName": font_bold, "textColor": rgb(*C_BLUE)}),
        "section":    ParagraphStyle("section",     **{**base, "fontName": font_bold, "fontSize": 12, "textColor": rgb(*C_SLATE_DARK)}),
        "cell":       ParagraphStyle("cell",        **{**base, "fontSize": 9, "leading": 12}),
        "cell_hdr":   ParagraphStyle("cell_hdr",    **{**base, "fontName": font_bold, "fontSize": 9, "leading": 12, "textColor": rgb(*C_SLATE_LIGHT)}),
        "normal_val": ParagraphStyle("normal_val",  **{**base, "fontSize": 9, "textColor": rgb(*C_GREEN), "fontName": font_bold}),
        "high_val":   ParagraphStyle("high_val",    **{**base, "fontSize": 9, "textColor": rgb(*C_RED), "fontName": font_bold}),
        "border_val": ParagraphStyle("border_val",  **{**base, "fontSize": 9, "textColor": rgb(*C_ORANGE), "fontName": font_bold}),
        "disclaimer": ParagraphStyle("disclaimer",  **{**base, "fontSize": 8, "textColor": rgb(*C_SLATE_LIGHT), "leading": 12}),
        "center":     ParagraphStyle("center",      **{**base, "alignment": TA_CENTER}),
        "right":      ParagraphStyle("right",       **{**base, "alignment": TA_RIGHT}),
        "advice_item":ParagraphStyle("advice_item", **{**base, "leftIndent": 12, "leading": 15}),
    }

    story = []
    usable_w = W - 40 * mm

    def sp(h=6): return Spacer(1, h)
    def hr(): return HRFlowable(width="100%", thickness=0.5, color=rgb(*C_BORDER), spaceAfter=4, spaceBefore=4)

    # ── HEADER BANNER ────────────────────────────────────────
    now_str = datetime.now().strftime("%B %d, %Y %H:%M")
    session_id = analysis.get("session_id", "")
    report_type = analysis.get("report_type", "Medical Report")

    header_data = [[
        para("MediScan AI", S["title"]),
        para(f"Report: {report_type}\nDate: {now_str}\nID: {session_id[:8].upper()}", S["body_small"]),
    ]]
    header_table = Table(header_data, colWidths=[usable_w * 0.6, usable_w * 0.4])
    header_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), rgb(*C_BLUE)),
        ("TEXTCOLOR",  (0, 0), (-1, -1), rgb(*C_WHITE)),
        ("TOPPADDING",    (0, 0), (-1, -1), 14),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 14),
        ("LEFTPADDING",   (0, 0), (0,  -1), 16),
        ("RIGHTPADDING",  (-1, 0), (-1, -1), 14),
        ("VALIGN",    (0, 0), (-1, -1), "MIDDLE"),
        ("ROUNDEDCORNERS", [8, 8, 8, 8]),
    ]))
    story.append(header_table)
    story.append(sp(14))

    # ── STAT CARDS (Health Score + Risk Level) ────────────────
    risk = analysis.get("risk_level", "Unknown")
    score = analysis.get("health_score", "N/A")
    risk_color = rgb(*_status_color(
        "normal" if risk in ("Low", "Low-Moderate") else
        "borderline" if risk == "Moderate" else "high"
    ))

    stats_data = [[
        para("HEALTH SCORE", S["cell_hdr"]),
        para("RISK LEVEL",   S["cell_hdr"]),
        para("REPORT TYPE",  S["cell_hdr"]),
    ], [
        para(f"{score}/100", ParagraphStyle("sc", fontName=font_bold, fontSize=20, textColor=rgb(*C_BLUE), leading=24)),
        para(risk,           ParagraphStyle("ri", fontName=font_bold, fontSize=16, textColor=risk_color,   leading=20)),
        para(report_type,    ParagraphStyle("rt", fontName=font_name, fontSize=10, textColor=rgb(*C_SLATE_DARK), leading=14)),
    ]]
    stats_table = Table(stats_data, colWidths=[usable_w / 3] * 3)
    stats_table.setStyle(TableStyle([
        ("BACKGROUND",    (0, 0), (-1, -1), rgb(*C_BG)),
        ("GRID",          (0, 0), (-1, -1), 0.5, rgb(*C_BORDER)),
        ("TOPPADDING",    (0, 0), (-1, -1), 10),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 10),
        ("LEFTPADDING",   (0, 0), (-1, -1), 12),
        ("VALIGN",        (0, 0), (-1, -1), "MIDDLE"),
        ("FONTNAME",      (0, 0), (-1, 0),  font_bold),
        ("ROUNDEDCORNERS", [6, 6, 6, 6]),
    ]))
    story.append(stats_table)
    story.append(sp(16))

    # ── SUMMARY ───────────────────────────────────────────────
    story.append(para("Summary", S["section"]))
    story.append(sp(4))
    story.append(hr())
    story.append(sp(4))
    story.append(para(analysis.get("summary", ""), S["body"]))
    story.append(sp(16))

    # ── KEY FINDINGS TABLE ────────────────────────────────────
    story.append(para("Key Findings", S["section"]))
    story.append(sp(4))
    story.append(hr())
    story.append(sp(4))

    hdr = [
        para("Marker",     S["cell_hdr"]),
        para("Value",      S["cell_hdr"]),
        para("Reference",  S["cell_hdr"]),
        para("Unit",       S["cell_hdr"]),
        para("Status",     S["cell_hdr"]),
        para("Note",       S["cell_hdr"]),
    ]
    rows = [hdr]

    for f in analysis.get("findings", []):
        st = f.get("status", "normal").lower()
        val_style = S.get(f"{st}_val", S["normal_val"])
        status_label = f.get("status_label", st.capitalize())
        rows.append([
            para(f.get("name", ""), S["cell"]),
            para(str(f.get("value", "")), val_style),
            para(str(f.get("ref", "")), S["cell"]),
            para(str(f.get("unit", "")), S["cell"]),
            para(status_label, val_style),
            para(f.get("note", ""), S["cell"]),
        ])

    col_w = [usable_w * w for w in [0.21, 0.10, 0.14, 0.09, 0.13, 0.33]]
    tbl = Table(rows, colWidths=col_w, repeatRows=1)

    row_styles = [
        ("BACKGROUND",    (0, 0), (-1, 0),  rgb(*C_BG)),
        ("GRID",          (0, 0), (-1, -1), 0.4, rgb(*C_BORDER)),
        ("TOPPADDING",    (0, 0), (-1, -1), 7),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
        ("LEFTPADDING",   (0, 0), (-1, -1), 8),
        ("VALIGN",        (0, 0), (-1, -1), "MIDDLE"),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [rgb(*C_WHITE), rgb(*C_BG)]),
    ]
    # Highlight abnormal rows
    for i, f in enumerate(analysis.get("findings", []), start=1):
        if f.get("status") in ("high", "low"):
            row_styles.append(("BACKGROUND", (0, i), (-1, i), colors.Color(1, 0.94, 0.94)))
        elif f.get("status") == "borderline":
            row_styles.append(("BACKGROUND", (0, i), (-1, i), colors.Color(1, 0.98, 0.93)))

    tbl.setStyle(TableStyle(row_styles))
    story.append(tbl)
    story.append(sp(16))

    # ── POSSIBLE CONDITIONS ───────────────────────────────────
    conditions = analysis.get("conditions", [])
    if conditions:
        story.append(para("Possible Conditions", S["section"]))
        story.append(sp(4))
        story.append(hr())
        story.append(sp(4))
        for cond in conditions:
            story.append(para(f"• {cond}", S["body"]))
            story.append(sp(3))
        story.append(sp(10))

    # ── ADVICE ────────────────────────────────────────────────
    advice = analysis.get("advice", [])
    if advice:
        story.append(para("Recommendations & Advice", S["section"]))
        story.append(sp(4))
        story.append(hr())
        story.append(sp(4))
        for i, item in enumerate(advice, 1):
            story.append(para(f"{i}.  {item}", S["advice_item"]))
            story.append(sp(4))
        story.append(sp(10))

    # ── DISCLAIMER ────────────────────────────────────────────
    disc_text = analysis.get("disclaimer", (
        "This report is generated by an AI system for informational purposes only. "
        "It is NOT a medical diagnosis. Please consult a qualified healthcare professional."
    ))
    disc_data = [[para(f"⚕  {disc_text}", S["disclaimer"])]]
    disc_tbl = Table(disc_data, colWidths=[usable_w])
    disc_tbl.setStyle(TableStyle([
        ("BACKGROUND",    (0, 0), (-1, -1), rgb(*C_BG)),
        ("GRID",          (0, 0), (-1, -1), 0.5, rgb(*C_BORDER)),
        ("TOPPADDING",    (0, 0), (-1, -1), 10),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 10),
        ("LEFTPADDING",   (0, 0), (-1, -1), 12),
        ("ROUNDEDCORNERS", [6, 6, 6, 6]),
    ]))
    story.append(disc_tbl)

    # ── Build ─────────────────────────────────────────────────
    def _footer(canvas, doc):
        canvas.saveState()
        canvas.setFont(font_name, 8)
        canvas.setFillColorRGB(*C_SLATE_LIGHT)
        canvas.drawString(20 * mm, 12 * mm, "MediScan AI  —  mediscanai.com")
        canvas.drawRightString(W - 20 * mm, 12 * mm, f"Page {doc.page}")
        canvas.restoreState()

    doc.build(story, onFirstPage=_footer, onLaterPages=_footer)
    logger.info("PDF generated at %s", output_path)
    return output_path
