/* ============================================================
   MediScan AI — Result Page Script
   ============================================================ */

import { doc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { auth, db } from "./firebase-config.js";

const API_BASE = "";

// ── State ─────────────────────────────────────────────────────
let currentAnalysis = null;
let currentLang = "en";
let currentSessionId = null;
let cachedTranslations = {}; // { "en": {...}, "hi": {...} }

// ── Built-in Hindi mock (fallback for demo sessions with no backend) ──
const _DEMO_HI = {
  language: "hi",
  report_type: "Blood Count Report (CBC)",
  ai_powered: false,
  summary: "Teri blood report mostly normal hai. Bas WBC (white blood cells) thoda zyada hai — koi chhoti infection ho sakti hai. Blood sugar bhi thoda borderline hai, isliye dhyan rakhna zaroori hai.",
  findings: [
    { name: "Hemoglobin",        value: 14.2, unit: "g/dL",  ref: "12.0 – 17.5", status: "normal",    status_label: "Normal",     note: "Bilkul normal hai, koi tension nahi" },
    { name: "WBC (White Cells)", value: 11.8, unit: "K/µL",  ref: "4.5 – 11.0",  status: "high",      status_label: "Thoda High", note: "Thoda zyada hai — body mein koi infection ho sakti hai" },
    { name: "RBC (Red Cells)",   value: 5.1,  unit: "M/µL",  ref: "4.7 – 6.1",   status: "normal",    status_label: "Normal",     note: "Normal range mein hai" },
    { name: "Platelets",         value: 310,  unit: "K/µL",  ref: "150 – 400",   status: "normal",    status_label: "Normal",     note: "Blood clotting sahi hai" },
    { name: "Blood Sugar",       value: 142,  unit: "mg/dL", ref: "70 – 99",     status: "high",      status_label: "High",       note: "Thoda zyada hai — pre-diabetes ho sakta hai, doctor se milo" },
    { name: "Cholesterol (LDL)", value: 118,  unit: "mg/dL", ref: "< 100",       status: "borderline",status_label: "Borderline", note: "Thoda borderline hai, khana thoda control karo" },
    { name: "Creatinine",        value: 0.9,  unit: "mg/dL", ref: "0.7 – 1.3",   status: "normal",    status_label: "Normal",     note: "Kidney sahi kaam kar rahi hai" },
    { name: "Sodium",            value: 139,  unit: "mEq/L", ref: "136 – 145",   status: "normal",    status_label: "Normal",     note: "Body ka balance theek hai" },
  ],
  risk_level: "Low-Moderate",
  health_score: 72,
  conditions: [
    "WBC thoda zyada hai — chhoti infection ya inflammation ho sakti hai",
    "Blood sugar thoda high hai — aage diabetes ho sakti hai agar dhyan na rakha",
    "LDL cholesterol borderline hai — dil ki problem ka thoda risk hai",
  ],
  advice: [
    "Doctor se milo aur WBC aur blood sugar ke baare mein baat karo",
    "HbA1c test karwao — 3 mahine ka blood sugar average pata chalega",
    "Meetha, maida aur fried cheezein kam karo",
    "Roz 30 minute walk ya exercise karo",
    "3 mahine baad dobara blood sugar test karwao",
    "Yeh medical advice nahi hai, doctor se consult zaroor karein.",
  ],
  disclaimer: "Yeh report sirf information ke liye AI ne banai hai. Yeh koi medical diagnosis nahi hai. Koi bhi health decision lene se pehle apne doctor se zaroor milein.",
};

// ── Init ──────────────────────────────────────────────────────
window.addEventListener("DOMContentLoaded", () => {
  if (document.documentElement.classList.contains("translated-ltr")) {
    location.reload();
  }

  const params = new URLSearchParams(window.location.search);
  currentSessionId = params.get("id") || "";
  currentLang = params.get("lang") || "en";

  setDateLabel();
  loadResults();
  
  // Map global language system handlers
  const btnEN = document.getElementById("btnEN");
  const btnHI = document.getElementById("btnHI");

  if (btnEN && btnHI) {
    btnEN.addEventListener("click", () => translatePage("en"));
    btnHI.addEventListener("click", () => translatePage("hi"));
  }
});

function setDateLabel() {
  document.getElementById("reportDate").textContent = new Date().toLocaleDateString("en-US", {
    month: "long", day: "numeric", year: "numeric",
  });
}

window.translatePage = function(lang) {
  currentLang = lang;
  const elements = document.querySelectorAll("[data-en]");

  elements.forEach(el => {
    if (el.hasAttribute("data-no-translate")) return;

    el.innerText = (lang === "hi")
      ? el.getAttribute("data-hi")
      : el.getAttribute("data-en");
  });

  const btnEN = document.getElementById("btnEN");
  const btnHI = document.getElementById("btnHI");
  if (btnEN && btnHI) {
    btnEN.classList.toggle("active", lang === "en");
    btnHI.classList.toggle("active", lang === "hi");
  }

  localStorage.setItem("lang", lang);
}

// ── Load results ──────────────────────────────────────────────
async function loadResults() {
  // Try sessionStorage first (fastest path)
  const cached = sessionStorage.getItem("mediscan_result");
  if (cached) {
    try {
      const data = JSON.parse(cached);
      // Load pre-stored translations (set by upload.js for demo mode)
      const cachedEn = sessionStorage.getItem("mediscan_result_en");
      const cachedHi = sessionStorage.getItem("mediscan_result_hi");
      if (cachedEn) cachedTranslations["en"] = JSON.parse(cachedEn);
      else          cachedTranslations["en"] = data;
      if (cachedHi) cachedTranslations["hi"] = JSON.parse(cachedHi);
      else if (!currentSessionId || currentSessionId.startsWith("demo_")) cachedTranslations["hi"] = _DEMO_HI;

      currentAnalysis = cachedTranslations["en"];
      localStorage.setItem("mediscan_last_report", JSON.stringify(currentAnalysis));
      renderResults();

      const savedLang = localStorage.getItem("lang") || currentLang;
      translatePage(savedLang);
      return;
    } catch (_) {/* fall through */}
  }

  // Fetch from backend
  if (!currentSessionId) {
    showError();
    return;
  }
  try {
    const res = await fetch(`${API_BASE}/api/result/${currentSessionId}`);
    if (!res.ok) { showError(); return; }
    const json = await res.json();
    currentAnalysis = json.data;
    cachedTranslations["en"] = json.data;
    localStorage.setItem("mediscan_last_report", JSON.stringify(json.data));
    renderResults();

    const savedLang = localStorage.getItem("lang") || currentLang;
    translatePage(savedLang);
  } catch (err) {
    console.error("Load Error:", err);
    showError();
  }
}

// ── AUTH INTEGRATION ──────────────────────────────────────────
window.addEventListener("authChanged", (e) => {
  const user = e.detail.user;
  if (user && currentAnalysis && currentSessionId) {
    saveReportToFirestore(user.uid, currentSessionId, currentAnalysis);
  }
});

async function saveReportToFirestore(userId, sessionId, data) {
  if (sessionId.startsWith("demo_")) return; // Don't save demo reports permanently unless desired
  
  try {
    await setDoc(doc(db, "users", userId, "reports", sessionId), {
      ...data,
      timestamp: serverTimestamp(),
      report_id: sessionId
    }, { merge: true });
    console.log("Report saved to Firestore from Result page.");
  } catch (error) {
    console.error("Error saving to Firestore:", error);
  }
}

function showError() {
  document.getElementById("resultLoading").style.display = "none";
  document.getElementById("resultError").style.display = "block";
}

// ── Render ────────────────────────────────────────────────────
function renderResults() {
  const enData = cachedTranslations["en"] || {};
  const hiData = stripDevanagari(cachedTranslations["hi"] || enData, enData);

  document.getElementById("resultLoading").style.display = "none";
  document.getElementById("resultContent").style.display = "flex";
  document.getElementById("resultContent").style.flexDirection = "column";
  document.getElementById("resultContent").style.gap = "20px";

  // Report title (always English — data-no-translate in HTML)
  document.getElementById("reportTypeTitle").setAttribute("data-en", enData.report_type || "Medical Report Analysis");
  document.getElementById("reportTypeTitle").setAttribute("data-hi", enData.report_type || "Medical Report Analysis");

  // Summary text — set from actual loaded data (not static HTML placeholder)
  const summaryEl = document.getElementById("summaryText");
  if (summaryEl) {
    summaryEl.setAttribute("data-en", enData.summary || "No summary available.");
    summaryEl.setAttribute("data-hi", hiData.summary || enData.summary || "No summary available.");
  }

  // AI badge
  const badge = document.getElementById("aiSourceBadge");
  if (enData.ai_powered) {
    badge.innerHTML = `<svg width="13" height="13" viewBox="0 0 13 13" fill="none"><circle cx="6.5" cy="6.5" r="5.5" stroke="#2563EB" stroke-width="1.3"/><path d="M4 6.5l2 2L9 4.5" stroke="#2563EB" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg> <span data-en="Powered by OpenAI GPT-4o" data-hi="Powered by OpenAI GPT-4o">Powered by OpenAI GPT-4o</span>`;
  } else {
    badge.innerHTML = `<svg width="13" height="13" viewBox="0 0 13 13" fill="none"><circle cx="6.5" cy="6.5" r="5.5" stroke="#2563EB" stroke-width="1.3"/><path d="M4 6.5l2 2L9 4.5" stroke="#2563EB" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg> <span data-en="Analyzed by MediScan AI" data-hi="MediScan AI dwara analyzed">Analyzed by MediScan AI</span>`;
  }

  // Summary cards
  const score = enData.health_score || 0;
  document.getElementById("healthScoreVal").textContent = `${score}/100`;
  document.getElementById("healthScoreBar").style.width = `${score}%`;

  const riskEl = document.getElementById("riskLevelVal");
  riskEl.setAttribute("data-en", enData.risk_level || "—");
  riskEl.setAttribute("data-hi", hiData.risk_level || "—");
  riskEl.className = "result-stat-value " + riskColor(enData.risk_level);

  const findingsEn = enData.findings || [];
  const findingsHi = hiData.findings || [];
  document.getElementById("markersCount").textContent = findingsEn.length;

  const abnormal = findingsEn.filter(f => f.status !== "normal").length;
  const abnEl = document.getElementById("abnormalCount");
  abnEl.textContent = abnormal;
  abnEl.className = "result-stat-value " + (abnormal > 0 ? "warn" : "green");

  // Findings
  renderFindings(findingsEn, findingsHi, "all");

  // Conditions
  renderConditions(enData.conditions || [], hiData.conditions || []);

  // Advice
  renderAdvice(enData.advice || [], hiData.advice || []);

  // Disclaimer
  document.getElementById("disclaimerText").setAttribute("data-en", enData.disclaimer || "This is not a medical diagnosis. Please consult a qualified doctor.");
  document.getElementById("disclaimerText").setAttribute("data-hi", hiData.disclaimer || "Yeh report sirf information ke liye AI ne banai hai. Yeh koi medical diagnosis nahi hai.");

  // Save findings for Health Tips page
  if (enData.findings) {
    sessionStorage.setItem('mediscan_findings', JSON.stringify(enData.findings));
  }

  // Trigger language swap for newly built DOM elements
  const savedLang = localStorage.getItem("lang") || "en";
  translatePage(savedLang);
}

function riskColor(risk) {
  const map = {
    "Low": "green", "Low-Moderate": "green",
    "Moderate": "warn", "Moderate-High": "red", "High": "red"
  };
  return map[risk] || "";
}

// Replace any Devanagari text with its English fallback so nothing renders as □□□□
function stripDevanagari(hiData, enData) {
  const hasDevanagari = s => /[\u0900-\u097F]/.test(s || "");
  const safe = (hi, en) => (typeof hi === "string" && hasDevanagari(hi)) ? en : (hi || en);
  const safeArr = (arr, fallback) =>
    (arr || []).map((item, i) =>
      typeof item === "string" ? safe(item, (fallback || [])[i] || item) : item
    );
  return {
    ...hiData,
    summary:    safe(hiData.summary,    enData.summary),
    risk_level: safe(hiData.risk_level, enData.risk_level),
    disclaimer: safe(hiData.disclaimer, enData.disclaimer),
    conditions: safeArr(hiData.conditions, enData.conditions),
    advice:     safeArr(hiData.advice,     enData.advice),
    findings: (hiData.findings || []).map((f, i) => {
      const en = (enData.findings || [])[i] || f;
      return {
        ...f,
        note:         safe(f.note,         en.note),
        status_label: safe(f.status_label, en.status_label),
      };
    }),
  };
}

// ── Findings ──────────────────────────────────────────────────
let allFindingsEn = [];
let allFindingsHi = [];

function renderFindings(findingsEn, findingsHi, filter) {
  allFindingsEn = findingsEn;
  allFindingsHi = findingsHi;
  const grid = document.getElementById("findingsGrid");
  grid.innerHTML = "";

  const filteredEn = filter === "all"
    ? findingsEn
    : filter === "normal"
      ? findingsEn.filter(f => f.status === "normal")
      : findingsEn.filter(f => f.status !== "normal");

  filteredEn.forEach((fEn, index) => {
    // Attempt to match finding in Hindi array
    let fHi = findingsHi[index];
    if (!fHi || fHi.name !== fEn.name) {
      fHi = findingsHi.find(h => h.name === fEn.name) || fEn; 
    }

    const st = fEn.status || "normal";
    const valClass = `val-${st}`;
    const stripeClass = `stripe-${st}`;
    const badgeClass = `badge-${st}`;
    
    // Labels
    const labelEn = fEn.status_label || st.charAt(0).toUpperCase() + st.slice(1);
    const labelHi = fHi.status_label || labelEn;

    const card = document.createElement("div");
    card.className = `finding-card status-${st}`;
    card.dataset.status = st;
    card.innerHTML = `
      <div class="finding-card-stripe ${stripeClass}"></div>
      <div class="finding-card-body">
        <div class="finding-card-name" data-no-translate="true">${escHtml(fEn.name)}</div>
        <div class="finding-card-value-row">
          <span class="finding-card-value ${valClass}">${escHtml(String(fEn.value))}</span>
          <span class="finding-card-unit">${escHtml(fEn.unit || "")}</span>
        </div>
        <div class="finding-card-ref">Ref: ${escHtml(fEn.ref || "")}</div>
        <div class="finding-card-note" data-en="${escHtml(fEn.note || "")}" data-hi="${escHtml(fHi.note || "")}">${escHtml(fEn.note || "")}</div>
        <span class="finding-card-badge ${badgeClass}" data-en="${escHtml(labelEn)}" data-hi="${escHtml(labelHi)}">${escHtml(labelEn)}</span>
      </div>`;
    grid.appendChild(card);
  });

  if (filteredEn.length === 0) {
    grid.innerHTML = `<div style="grid-column:1/-1;color:#94A3B8;font-size:.85rem;padding:16px 0;" data-en="No markers match this filter." data-hi="Is filter se match karne wale koi markers nahi hain.">No markers match this filter.</div>`;
  }
}

function filterFindings(filter, btn) {
  document.querySelectorAll(".filter-pill").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  renderFindings(allFindingsEn, allFindingsHi, filter);
  const savedLang = localStorage.getItem("lang") || "en";
  translatePage(savedLang);
}

// ── Conditions ────────────────────────────────────────────────
function renderConditions(conditionsEn, conditionsHi) {
  const list = document.getElementById("conditionsList");
  list.innerHTML = "";
  if (!conditionsEn.length) {
    const section = document.getElementById("conditionsSection");
    if (section) section.style.display = "none";
    return;
  }
  conditionsEn.forEach((cEn, i) => {
    const cHi = conditionsHi[i] || cEn;
    const item = document.createElement("div");
    item.className = "condition-item";
    item.innerHTML = `
      <div class="condition-icon">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="7" cy="7" r="5.5" stroke="#7C3AED" stroke-width="1.3"/><path d="M7 4.5v3l2 2" stroke="#7C3AED" stroke-width="1.2" stroke-linecap="round"/></svg>
      </div>
      <span class="condition-text" data-en="${escHtml(cEn)}" data-hi="${escHtml(cHi)}">${escHtml(cEn)}</span>`;
    list.appendChild(item);
  });
}

// ── Advice ────────────────────────────────────────────────────
function renderAdvice(adviceEn, adviceHi) {
  const list = document.getElementById("adviceList");
  list.innerHTML = "";
  adviceEn.forEach((aEn, i) => {
    const aHi = adviceHi[i] || aEn;
    const li = document.createElement("li");
    li.className = "advice-item";
    li.innerHTML = `
      <span class="advice-num">${i + 1}</span>
      <span class="advice-text" data-en="${escHtml(aEn)}" data-hi="${escHtml(aHi)}">${escHtml(aEn)}</span>`;
    list.appendChild(li);
  });
}

// ── PDF Download ──────────────────────────────────────────────
window.downloadPDF = async function() {
  if (!currentAnalysis) { showToast("No results to export yet."); return; }

  const btn   = document.getElementById("downloadBtn");
  const SVG   = `<svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M3 11v2h9v-2M7.5 2v7M5 7l2.5 3L10 7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const reset = () => { if (btn) { btn.disabled = false; btn.innerHTML = `${SVG} Download PDF`; } };

  if (btn) { btn.disabled = true; btn.textContent = "Generating..."; }

  // 1. Try backend (real sessions with server running)
  if (currentSessionId && !currentSessionId.startsWith("demo_")) {
    try {
      const res = await fetch(`${API_BASE}/api/download-pdf/${currentSessionId}?language=${currentLang}`, { method: "GET" });
      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `MediScan_Report_${currentSessionId.slice(0,8).toUpperCase()}.pdf`;
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast("Downloading PDF...");
        reset(); return;
      }
    } catch (_) { /* fall through */ }
  }

  // 2. html2pdf client-side — browser uses Noto Sans, renders every char correctly
  if (window.html2pdf) {
    try {
      // Wait for all fonts including Noto Sans to be fully loaded
      await document.fonts.ready;
      await Promise.allSettled([
        document.fonts.load('400 16px "Noto Sans"'),
        document.fonts.load('600 16px "Noto Sans"'),
        document.fonts.load('700 16px "Noto Sans"'),
      ]);

      const printEl = buildReportPrintEl(currentAnalysis);
      printEl.style.cssText = "position:absolute;left:-9999px;top:0;width:794px;background:#fff;font-family:'Noto Sans',Arial,sans-serif;";
      document.body.appendChild(printEl);

      // Replace invalid/non-Latin1 characters so html2canvas never renders □□□□
      sanitizeTextForPDF(printEl);

      // Temporarily remove CSS transforms on live page containers that can distort capture
      const savedTransforms = [];
      document.querySelectorAll("#resultContent, .result-main, .result-layout, .container").forEach(container => {
        const t = container.style.transform;
        if (t && t !== "" && t !== "none") {
          savedTransforms.push([container, t]);
          container.style.transform = "none";
        }
      });

      await window.html2pdf()
        .set({
          margin:      [10, 14, 10, 14],
          filename:    "MediScan_Report.pdf",
          image:       { type: "jpeg", quality: 0.97 },
          html2canvas: { scale: 3, useCORS: true, letterRendering: true, logging: false, backgroundColor: "#ffffff" },
          jsPDF:       { unit: "mm", format: "a4", orientation: "portrait" },
          pagebreak:   { mode: ["avoid-all", "css", "legacy"] },
        })
        .from(printEl)
        .save();

      savedTransforms.forEach(([el, t]) => (el.style.transform = t));
      document.body.removeChild(printEl);
      showToast("PDF downloaded successfully.");
      reset(); return;
    } catch (err) {
      console.error("html2pdf error:", err);
    }
  }

  // 3. jsPDF text fallback
  generateClientPDF();
  reset();
};

// ── Build a self-contained print DOM for html2pdf capture ─────
function buildReportPrintEl(data) {
  const d   = data || {};
  const F   = (d.findings   || []);
  const C   = (d.conditions || []);
  const A   = (d.advice     || []);
  const date = new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

  const stStyle = (st) => {
    const s = (st || "").toLowerCase();
    if (s === "high" || s === "low") return "background:#FEE2E2;color:#DC2626;";
    if (s === "borderline")           return "background:#FEF3C7;color:#D97706;";
    return "background:#DCFCE7;color:#16A34A;";
  };

  const rows = F.map(f => `
    <tr style="border-bottom:1px solid #E2E8F0;">
      <td style="padding:7px 8px;font-weight:600;color:#0F172A;">${f.name || ""}</td>
      <td style="padding:7px 8px;text-align:center;font-weight:700;color:${(f.status||"").toLowerCase()==="high"||"low"?"#DC2626":(f.status||"").toLowerCase()==="borderline"?"#D97706":"#16A34A"};">${f.value || ""}</td>
      <td style="padding:7px 8px;text-align:center;color:#64748B;">${f.unit || ""}</td>
      <td style="padding:7px 8px;color:#64748B;">${f.ref || ""}</td>
      <td style="padding:7px 8px;text-align:center;">
        <span style="padding:2px 8px;border-radius:12px;font-size:11px;font-weight:700;${stStyle(f.status)}">${f.status_label || f.status || ""}</span>
      </td>
      <td style="padding:7px 8px;font-size:12px;color:#64748B;">${f.note || ""}</td>
    </tr>`).join("");

  const el = document.createElement("div");
  el.innerHTML = `<div style="font-family:'Noto Sans','Inter',Arial,sans-serif;font-size:13px;color:#1E293B;background:#fff;">

    <div style="background:#2563EB;color:#fff;padding:22px 28px 18px;">
      <div style="font-size:22px;font-weight:700;">MediScan AI</div>
      <div style="font-size:11px;opacity:0.85;margin-top:5px;">${d.report_type || "Medical Report"} &nbsp;|&nbsp; ${date} &nbsp;|&nbsp; ID: ${(d.session_id||"DEMO").slice(0,8).toUpperCase()}</div>
    </div>

    <div style="display:flex;gap:12px;padding:18px 28px 0;">
      ${[
        [`${d.health_score||0}/100`, "Health Score", "#2563EB"],
        [d.risk_level||"N/A", "Risk Level", "#16A34A"],
        [d.report_type||"Report", "Report Type", "#475569"]
      ].map(([v,l,c])=>`<div style="flex:1;border:1px solid #E2E8F0;border-radius:8px;padding:14px;text-align:center;">
        <div style="font-size:18px;font-weight:700;color:${c};">${v}</div>
        <div style="font-size:11px;color:#94A3B8;margin-top:3px;">${l}</div>
      </div>`).join("")}
    </div>

    <div style="padding:18px 28px 0;">
      <div style="font-weight:700;color:#0F172A;border-bottom:2px solid #E2E8F0;padding-bottom:6px;margin-bottom:12px;">Summary</div>
      <p style="line-height:1.75;color:#374151;margin:0;">${d.summary || "No summary available."}</p>
    </div>

    <div style="padding:18px 28px 0;">
      <div style="font-weight:700;color:#0F172A;border-bottom:2px solid #E2E8F0;padding-bottom:6px;margin-bottom:12px;">Key Findings</div>
      <table style="width:100%;border-collapse:collapse;font-size:12px;">
        <thead>
          <tr style="background:#2563EB;color:#fff;">
            <th style="padding:8px;text-align:left;">Marker</th>
            <th style="padding:8px;text-align:center;">Value</th>
            <th style="padding:8px;text-align:center;">Unit</th>
            <th style="padding:8px;text-align:left;">Reference</th>
            <th style="padding:8px;text-align:center;">Status</th>
            <th style="padding:8px;text-align:left;">Notes</th>
          </tr>
        </thead>
        <tbody>${rows || "<tr><td colspan='6' style='padding:12px;color:#94A3B8;'>No findings available.</td></tr>"}</tbody>
      </table>
    </div>

    ${C.length ? `<div style="padding:18px 28px 0;">
      <div style="font-weight:700;color:#0F172A;border-bottom:2px solid #E2E8F0;padding-bottom:6px;margin-bottom:12px;">Possible Conditions</div>
      <ul style="margin:0;padding-left:18px;line-height:1.9;">${C.map(c=>`<li style="color:#374151;">${c}</li>`).join("")}</ul>
    </div>` : ""}

    ${A.length ? `<div style="padding:18px 28px 0;">
      <div style="font-weight:700;color:#0F172A;border-bottom:2px solid #E2E8F0;padding-bottom:6px;margin-bottom:12px;">Recommendations &amp; Advice</div>
      <ol style="margin:0;padding-left:18px;line-height:1.9;">${A.map((a,i)=>`<li style="color:#374151;margin-bottom:6px;">${a}</li>`).join("")}</ol>
    </div>` : ""}

    <div style="padding:18px 28px 28px;">
      <div style="background:#EFF6FF;border:1px solid #BFDBFE;border-radius:8px;padding:12px 16px;font-size:11px;color:#64748B;line-height:1.65;">
        <strong>Disclaimer:</strong> ${d.disclaimer || "This is not a medical diagnosis. Please consult a qualified healthcare professional before making any health decisions."}
      </div>
    </div>

  </div>`;
  return el;
}



// Walk all text nodes and replace characters that have no glyph in the PDF font
function sanitizeTextForPDF(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    node.nodeValue = node.nodeValue
      .replace(/\u2014/g, "--")
      .replace(/\u2013/g, "-")
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/\u2026/g, "...")
      .replace(/\u2022/g, "*")
      .replace(/\u00B7/g, "*")
      .replace(/\u2212/g, "-")
      .replace(/\u00A0/g, " ")
      .replace(/[^\x09\x0A\x0D\x20-\x7E\xA0-\xFF]/g, "?");
  }
}

function generateClientPDF() {
  if (!window.jspdf) { showToast("PDF library not loaded. Try again."); return; }
  if (!currentAnalysis) { showToast("No results to export."); return; }

  const { jsPDF } = window.jspdf;
  const doc  = new jsPDF({ unit: "mm", format: "a4", compress: true });
  const data = currentAnalysis;
  const PW = 210, M = 16, CW = PW - M * 2;
  let y = 0;

  // ── Local helpers (self-contained, no closure over removed outer helpers) ────
  const sf  = (size, style = "normal") => { doc.setFont("helvetica", style); doc.setFontSize(size); };
  const sc  = (r, g, b) => doc.setTextColor(r, g, b);
  const sfl = (r, g, b) => doc.setFillColor(r, g, b);
  const sd  = (r, g, b) => doc.setDrawColor(r, g, b);

  // ── Unicode → ASCII sanitizer (prevents □□□□ boxes in Helvetica PDF) ────────
  function clean(str) {
    return String(str || "")
      .replace(/\u2014/g, "--")   // em-dash  —
      .replace(/\u2013/g, "-")    // en-dash  –
      .replace(/\u2022/g, "*")    // bullet   •
      .replace(/\u2026/g, "...")  // ellipsis …
      .replace(/[\u2018\u2019]/g, "'")  // curly single quotes ' '
      .replace(/[\u201C\u201D]/g, '"')  // curly double quotes " "
      .replace(/\u00B7/g, "*")    // middle dot  ·
      .replace(/\u2212/g, "-")    // minus sign  −
      .replace(/[^\x00-\xFF]/g, "?");  // any other non-Latin-1 → ?
  }

  function statusClr(st) {
    const s = (st || "").toLowerCase();
    if (s === "high"  || s === "low") return [220, 38, 38];
    if (s === "borderline")            return [217, 119, 6];
    return [22, 163, 74];
  }

  function pb(need = 10) {
    if (y + need > 272) { doc.addPage(); y = 20; }
  }

  function sectionTitle(title) {
    pb(14);
    sc(15, 23, 42); sf(11, "bold");
    doc.text(title, M, y);
    sd(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.line(M, y + 2.5, M + CW, y + 2.5);
    y += 10;
  }

  function bodyText(text, indent = 0) {
    sc(71, 85, 105); sf(9.5, "normal");
    const lines = doc.splitTextToSize(clean(text), CW - indent);
    lines.forEach(line => { pb(6); doc.text(line, M + indent, y); y += 5.5; });
    y += 1;
  }

  // ── Blue header ───────────────────────────────────────────────
  sfl(37, 99, 235);
  doc.rect(0, 0, PW, 30, "F");
  sc(255, 255, 255); sf(20, "bold");
  doc.text("MediScan AI", M, 13);
  sf(9, "normal");
  doc.text(
    clean(`${data.report_type || "Medical Report"}  |  ${new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}  |  ID: ${(data.session_id || "").slice(0, 8).toUpperCase() || "DEMO"}`),
    M, 23
  );
  y = 38;

  // ── Stats row ─────────────────────────────────────────────────
  const score    = data.health_score || 0;
  const risk     = data.risk_level   || "N/A";
  const riskMap  = { Low:[22,163,74],"Low-Moderate":[22,163,74], Moderate:[217,119,6],"Moderate-High":[220,38,38], High:[220,38,38] };
  const riskClr  = riskMap[risk] || [71, 85, 105];
  const boxW     = CW / 3;

  [
    [`${score}/100`, "Health Score",  [37, 99, 235]],
    [risk,           "Risk Level",    riskClr],
    [data.report_type || "Report",    "Report Type", [71, 85, 105]],
  ].forEach(([val, lbl, clr], i) => {
    const bx = M + i * boxW;
    sfl(248, 250, 252); sd(226, 232, 240);
    doc.roundedRect(bx, y, boxW - 3, 22, 2.5, 2.5, "FD");
    sc(...clr); sf(13, "bold");
    doc.text(clean(String(val)), bx + (boxW - 3) / 2, y + 11, { align: "center", maxWidth: boxW - 8 });
    sc(148, 163, 184); sf(8, "normal");
    doc.text(clean(lbl), bx + (boxW - 3) / 2, y + 18, { align: "center" });
  });
  y += 30;

  // ── Summary ───────────────────────────────────────────────────
  sectionTitle("Summary");
  sc(30, 41, 59); sf(10, "normal");
  const sumLines = doc.splitTextToSize(clean(data.summary || "No summary available."), CW);
  sumLines.forEach(line => { pb(6); doc.text(line, M, y); y += 5.8; });
  y += 6;

  // ── Key Findings (AutoTable) ───────────────────────────────────
  sectionTitle("Key Findings");

  const tableBody = (data.findings || []).map(f => {
    const clr = statusClr(f.status);
    return [
      { content: clean(f.name  || ""),              styles: { fontStyle: "bold", textColor: [15, 23, 42] } },
      { content: clean(String(f.value || "")),      styles: { textColor: clr, fontStyle: "bold", halign: "center" } },
      { content: clean(f.unit  || ""),              styles: { halign: "center", textColor: [100, 116, 139] } },
      { content: clean(f.ref   || ""),              styles: { textColor: [100, 116, 139] } },
      { content: clean(f.status_label || f.status || ""), styles: { textColor: clr, fontStyle: "bold", halign: "center" } },
      { content: clean(f.note  || ""),              styles: { fontSize: 8, textColor: [100, 116, 139] } },
    ];
  });

  if (typeof doc.autoTable === "function") {
    doc.autoTable({
      startY: y,
      margin: { left: M, right: M },
      head: [["Marker", "Value", "Unit", "Reference", "Status", "Notes"]],
      body: tableBody,
      headStyles: { fillColor: [37, 99, 235], textColor: 255, fontStyle: "bold", fontSize: 9, cellPadding: 3 },
      bodyStyles: { fontSize: 9, cellPadding: 2.8, textColor: [71, 85, 105] },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      columnStyles: {
        0: { cellWidth: 38 },
        1: { cellWidth: 18 },
        2: { cellWidth: 14 },
        3: { cellWidth: 28 },
        4: { cellWidth: 22 },
        5: { cellWidth: "auto" },
      },
      rowPageBreak: "avoid",
    });
    y = doc.lastAutoTable.finalY + 8;
  } else {
    // Plain text fallback
    (data.findings || []).forEach(f => {
      const clr = statusClr(f.status);
      pb(8);
      sc(15, 23, 42); sf(9, "bold");
      doc.text(clean(f.name || ""), M, y);
      sc(...clr); sf(9, "bold");
      doc.text(clean(`${f.value} ${f.unit}`), M + 50, y);
      sc(71, 85, 105); sf(8.5, "normal");
      doc.text(clean(`Ref: ${f.ref}`), M + 80, y);
      doc.text(clean(`[${f.status_label || f.status}]`), M + 125, y);
      y += 6.5;
    });
    y += 4;
  }

  // ── Possible Conditions ───────────────────────────────────────
  const conds = data.conditions || [];
  if (conds.length) {
    pb(16); sectionTitle("Possible Conditions");
    conds.forEach(c => bodyText(`*  ${clean(c)}`, 3));
    y += 2;
  }

  // ── Recommendations & Advice ──────────────────────────────────
  const advs = data.advice || [];
  if (advs.length) {
    pb(16); sectionTitle("Recommendations & Advice");
    advs.forEach((a, i) => bodyText(`${i + 1}.  ${clean(a)}`, 3));
    y += 2;
  }

  // ── Disclaimer box ────────────────────────────────────────────
  const disc = data.disclaimer || "This is not a medical diagnosis. Please consult a qualified healthcare professional.";
  pb(20);
  sfl(239, 246, 255); sd(191, 219, 254);
  const dLines = doc.splitTextToSize(clean(`Disclaimer: ${disc}`), CW - 8);
  const dH = dLines.length * 5.2 + 9;
  doc.roundedRect(M, y, CW, dH, 2, 2, "FD");
  sc(100, 116, 139); sf(8, "normal");
  dLines.forEach((line, i) => doc.text(line, M + 4, y + 6 + i * 5.2));

  // ── Per-page footer ───────────────────────────────────────────
  const pageCount = doc.internal.getNumberOfPages();
  for (let p = 1; p <= pageCount; p++) {
    doc.setPage(p);
    sfl(248, 250, 252);
    doc.rect(0, 284, PW, 13, "F");
    sd(226, 232, 240); doc.setLineWidth(0.2);
    doc.line(M, 284.5, PW - M, 284.5);
    sc(148, 163, 184); sf(7.5, "normal");
    doc.text("MediScan AI  -  mediscanai.com", M, 290);
    doc.text(`Page ${p} of ${pageCount}`, PW - M, 290, { align: "right" });
  }

  doc.save("MediScan_Report.pdf");
  showToast("PDF downloaded successfully.");
}

// ── Email Modal ───────────────────────────────────────────────
window.openEmailModal = function() {
  document.getElementById("emailModal").classList.add("open");
  document.body.style.overflow = "hidden";
  setTimeout(() => document.getElementById("modalEmail").focus(), 50);
};

window.closeEmailModal = function() {
  document.getElementById("emailModal").classList.remove("open");
  document.body.style.overflow = "";
};

window.handleEmailOverlayClick = function(e) {
  if (e.target === document.getElementById("emailModal")) window.closeEmailModal();
};

document.addEventListener("keydown", e => {
  if (e.key === "Escape") window.closeEmailModal();
});

window.sendEmail = async function() {
  const email = document.getElementById("modalEmail").value.trim();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showToast("Please enter a valid email address.");
    return;
  }

  const btn = document.getElementById("sendEmailBtn");
  btn.disabled = true;
  btn.textContent = "Sending...";

  // Demo / backend offline: generate PDF locally and instruct user to attach manually
  if (!currentSessionId || currentSessionId.startsWith("demo_")) {
    window.closeEmailModal();
    btn.disabled = false;
    btn.textContent = "Send Report";
    showToast("Backend offline — downloading PDF so you can email it manually.");
    setTimeout(generateClientPDF, 400);
    return;
  }

  try {
    const res = await fetch(`${API_BASE}/api/send-email`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ session_id: currentSessionId, email, language: currentLang }),
    });
    const json = await res.json();
    window.closeEmailModal();
    showToast(res.ok ? `✓ Report sent to ${email}` : json.detail || "Failed to send email.");
  } catch (_) {
    // Backend unreachable — fall back to client PDF
    window.closeEmailModal();
    showToast("Server unreachable — downloading PDF so you can email it manually.");
    setTimeout(generateClientPDF, 400);
  } finally {
    btn.disabled = false;
    btn.textContent = "Send Report";
  }
};

// ── Navbar toggle ─────────────────────────────────────────────
window.toggleMenu = function() {
  document.getElementById("navLinks").classList.toggle("open");
};

window.filterFindings = function(filter, btn) {
  document.querySelectorAll(".filter-pill").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  renderFindings(allFindingsEn, allFindingsHi, filter);
  const savedLang = localStorage.getItem("lang") || "en";
  translatePage(savedLang);
};

// ── Utilities ─────────────────────────────────────────────────
function escHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 3800);
}

window.goToUpload = function() {
  window.location.href = "upload.html";
};
