/* ============================================================
   Uses Chart.js 4.x for all charts
   ============================================================ */

import { collection, query, orderBy, onSnapshot } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { auth, db } from "./firebase-config.js";

/* ---- Global Chart.js defaults ---- */
Chart.defaults.font.family = "'Inter', -apple-system, sans-serif";
Chart.defaults.font.size = 12;
Chart.defaults.color = '#94A3B8';
Chart.defaults.plugins.legend.display = false;
Chart.defaults.plugins.tooltip.backgroundColor = '#1E293B';
Chart.defaults.plugins.tooltip.titleColor = '#F1F5F9';
Chart.defaults.plugins.tooltip.bodyColor = '#CBD5E1';
Chart.defaults.plugins.tooltip.padding = 10;
Chart.defaults.plugins.tooltip.cornerRadius = 8;
Chart.defaults.plugins.tooltip.displayColors = true;
Chart.defaults.plugins.tooltip.boxPadding = 4;

/* ---- Lazy chart instances ---- */
let trendChart      = null;
let rangeChartInst  = null;
let doughnutChartInst = null;
let scoreChartInst  = null;
let _allReports     = [];

/* ============================================================
   CHART HELPERS
   ============================================================ */

function reportDateLabel(r) {
  if (!r.timestamp) return "?";
  return new Date(r.timestamp.seconds * 1000)
    .toLocaleDateString("en-US", { month: "short", year: "2-digit" });
}

function findMarkerVal(findings, keywords) {
  if (!findings) return null;
  const f = findings.find(f =>
    keywords.some(k => (f.name || "").toLowerCase().includes(k))
  );
  return f ? parseFloat(f.value) || null : null;
}

function parseRefUpper(ref) {
  if (!ref) return null;
  const m = String(ref).match(/[\d.]+/g);
  if (!m) return null;
  return m.length >= 2 ? parseFloat(m[1]) : parseFloat(m[0]);
}

function statusColor(status, alpha) {
  const s = (status || "normal").toLowerCase();
  if (s === "abnormal") return `rgba(239,68,68,${alpha})`;
  if (s === "borderline") return `rgba(245,158,11,${alpha})`;
  return `rgba(34,197,94,${alpha})`;
}

/* ============================================================
   initCharts — builds all 4 charts from real data
   ============================================================ */

function initCharts(reports, latest) {
  const sorted = [...reports].sort((a, b) =>
    (a.timestamp?.seconds || 0) - (b.timestamp?.seconds || 0)
  );

  /* 1. TREND LINE CHART */
  const trendCtx = document.getElementById('trendChart');
  if (trendCtx) {
    if (trendChart) trendChart.destroy();
    const tLabels = sorted.map(reportDateLabel);
    const hgb     = sorted.map(r => findMarkerVal(r.findings, ["hemoglobin", "hgb", "hb"]));
    const wbc     = sorted.map(r => findMarkerVal(r.findings, ["wbc", "leukocyte", "white blood"]));
    const plt     = sorted.map(r => {
      const v = findMarkerVal(r.findings, ["platelet", "plt"]);
      return v != null ? v / 10 : null;
    });
    trendChart = new Chart(trendCtx.getContext('2d'), {
      type: 'line',
      data: {
        labels: tLabels,
        datasets: [
          {
            label: 'Hemoglobin (g/dL)',
            data: hgb,
            borderColor: '#2563EB', backgroundColor: 'rgba(37,99,235,0.07)',
            pointBackgroundColor: '#2563EB', pointRadius: 4, pointHoverRadius: 6,
            borderWidth: 2.5, fill: true, tension: 0.35, spanGaps: true,
          },
          {
            label: 'WBC (K/uL)',
            data: wbc,
            borderColor: '#16A34A', backgroundColor: 'rgba(22,163,74,0.06)',
            pointBackgroundColor: '#16A34A', pointRadius: 4, pointHoverRadius: 6,
            borderWidth: 2.5, fill: false, tension: 0.35, spanGaps: true,
          },
          {
            label: 'Platelets (×10)',
            data: plt,
            borderColor: '#7C3AED', backgroundColor: 'rgba(124,58,237,0.05)',
            pointBackgroundColor: '#7C3AED', pointRadius: 4, pointHoverRadius: 6,
            borderWidth: 2.5, fill: false, tension: 0.35, borderDash: [5, 3], spanGaps: true,
          },
        ],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            display: true, position: 'bottom',
            labels: { boxWidth: 10, boxHeight: 10, padding: 16, font: { size: 11, weight: '500' }, color: '#64748B', usePointStyle: true, pointStyle: 'circle' },
          },
          tooltip: {
            callbacks: {
              label: ctx => {
                const label = ctx.dataset.label || '';
                const val = ctx.parsed.y;
                if (val == null) return ` ${label}: N/A`;
                if (label.includes('Platelets')) return ` Platelets: ${(val * 10).toFixed(0)} K/uL`;
                return ` ${label}: ${val}`;
              },
            },
          },
        },
        scales: {
          x: { grid: { color: '#F1F5F9', drawBorder: false }, border: { display: false }, ticks: { color: '#94A3B8', font: { size: 11 } } },
          y: { grid: { color: '#F1F5F9', drawBorder: false }, border: { display: false }, ticks: { color: '#94A3B8', font: { size: 11 }, padding: 8 } },
        },
      },
    });
  }

  /* 2. BAR CHART — Current vs Normal Range */
  const rangeCtx = document.getElementById('rangeChart');
  if (rangeCtx) {
    if (rangeChartInst) rangeChartInst.destroy();
    const findings = (latest.findings || []).slice(0, 6);
    const barLabels  = findings.map(f => f.name || "?");
    const barVals    = findings.map(f => {
      const upper = parseRefUpper(f.ref);
      return upper && f.value != null ? Math.round((parseFloat(f.value) / upper) * 100) : null;
    });
    const bgColors   = findings.map(f => statusColor(f.status, 0.75));
    const bdColors   = findings.map(f => statusColor(f.status, 1));

    rangeChartInst = new Chart(rangeCtx.getContext('2d'), {
      type: 'bar',
      data: {
        labels: barLabels,
        datasets: [
          {
            label: 'Your Value (% of upper limit)',
            data: barVals,
            backgroundColor: bgColors, borderColor: bdColors,
            borderWidth: 1.5, borderRadius: 6, borderSkipped: false,
          },
          {
            label: 'Upper Normal Limit',
            data: findings.map(() => 100),
            backgroundColor: 'rgba(226,232,240,0.5)', borderColor: '#CBD5E1',
            borderWidth: 1, borderRadius: 6, borderSkipped: false,
          },
        ],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: {
          legend: {
            display: true, position: 'bottom',
            labels: { boxWidth: 10, boxHeight: 10, padding: 12, font: { size: 10, weight: '500' }, color: '#64748B', usePointStyle: true, pointStyle: 'rect' },
          },
          tooltip: { callbacks: { label: ctx => ` ${ctx.dataset.label}: ${ctx.parsed.y ?? "N/A"}` } },
        },
        scales: {
          x: { grid: { display: false }, border: { display: false }, ticks: { color: '#94A3B8', font: { size: 10 } } },
          y: { grid: { color: '#F1F5F9', drawBorder: false }, border: { display: false }, ticks: { color: '#94A3B8', font: { size: 10 }, padding: 6 }, max: 160 },
        },
      },
    });
  }

  /* 3. DOUGHNUT CHART — Normal vs Abnormal */
  const doughnutCtx = document.getElementById('doughnutChart');
  if (doughnutCtx) {
    if (doughnutChartInst) doughnutChartInst.destroy();
    const allFindings = latest.findings || [];
    const normal     = allFindings.filter(f => (f.status || "normal").toLowerCase() === "normal").length;
    const borderline = allFindings.filter(f => (f.status || "").toLowerCase() === "borderline").length;
    const abnormal   = allFindings.filter(f => (f.status || "").toLowerCase() === "abnormal").length;
    const total      = allFindings.length || 1;
    const pctEl      = document.querySelector('.doughnut-pct');
    if (pctEl) pctEl.textContent = `${Math.round((normal / total) * 100)}%`;

    doughnutChartInst = new Chart(doughnutCtx.getContext('2d'), {
      type: 'doughnut',
      data: {
        labels: ['Normal', 'Borderline', 'Abnormal'],
        datasets: [{
          data: [normal || 0, borderline || 0, abnormal || 0],
          backgroundColor: ['#22C55E', '#F59E0B', '#EF4444'],
          borderColor: ['#ffffff', '#ffffff', '#ffffff'],
          borderWidth: 3, hoverOffset: 4,
        }],
      },
      options: {
        responsive: true, maintainAspectRatio: false, cutout: '72%',
        plugins: {
          legend: {
            display: true, position: 'bottom',
            labels: { boxWidth: 8, boxHeight: 8, padding: 12, font: { size: 11, weight: '500' }, color: '#64748B', usePointStyle: true, pointStyle: 'circle' },
          },
        },
      },
    });
  }

  /* 4. HEALTH SCORE LINE CHART */
  const scoreCtx = document.getElementById('scoreChart');
  if (scoreCtx) {
    if (scoreChartInst) scoreChartInst.destroy();
    const sLabels = sorted.map(reportDateLabel);
    const scores  = sorted.map(r => r.health_score || null);

    scoreChartInst = new Chart(scoreCtx.getContext('2d'), {
      type: 'line',
      data: {
        labels: sLabels,
        datasets: [{
          label: 'Health Score',
          data: scores,
          borderColor: '#2563EB',
          backgroundColor: ctx => {
            const chart = ctx.chart;
            const { ctx: c, chartArea } = chart;
            if (!chartArea) return 'rgba(37,99,235,0.08)';
            const gradient = c.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
            gradient.addColorStop(0, 'rgba(37,99,235,0.15)');
            gradient.addColorStop(1, 'rgba(37,99,235,0)');
            return gradient;
          },
          pointBackgroundColor: ctx => {
            const val = ctx.parsed?.y;
            if (val == null) return '#2563EB';
            if (val >= 75) return '#16A34A';
            if (val >= 60) return '#D97706';
            return '#DC2626';
          },
          pointRadius: 5, pointHoverRadius: 7,
          borderWidth: 2.5, fill: true, tension: 0.4, spanGaps: true,
        }],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: {
          tooltip: { callbacks: { label: ctx => ` Health Score: ${ctx.parsed.y ?? "N/A"}/100` } },
          annotation: {},
        },
        scales: {
          x: { grid: { color: '#F1F5F9', drawBorder: false }, border: { display: false }, ticks: { color: '#94A3B8', font: { size: 10 } } },
          y: { grid: { color: '#F1F5F9', drawBorder: false }, border: { display: false }, min: 40, max: 100, ticks: { color: '#94A3B8', font: { size: 10 }, padding: 6, stepSize: 20 } },
        },
      },
    });
  }

  _allReports = reports;
}

/* Filter handler */
function setChartFilter(btn, range) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  if (!_allReports.length) return;
  const sliced = range === '3m' ? _allReports.slice(-3) : _allReports.slice(-6);
  const latest = sliced[0] || _allReports[0];
  initCharts(sliced, latest);
}

/* ============================================================
   SIDEBAR — mobile open/close
   ============================================================ */
function openSidebar() {
  document.getElementById('sidebar').classList.add('open');
  document.getElementById('sidebarOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebarOverlay').classList.remove('open');
  document.body.style.overflow = '';
}

function scrollToSection(event, id, element) {
  if (event) event.preventDefault();
  const link = element;
  if (!link) return;

  if (id === 'reports-section' && !isLoggedIn()) {
    if (window.showToast) window.showToast("Please sign in to view your report history");
    setTimeout(() => { window.location.href = "signup.html"; }, 1000);
    return;
  }

  if (link.classList.contains('active')) return;

  const el = id === 'top' ? document.documentElement : document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    document.querySelectorAll('.sidebar-link').forEach(l => l.classList.remove('active'));
    link.classList.add('active');
    closeSidebar();
  }
}

// ── AUTH INTEGRATION ──────────────────────────────────────────
let unsubscribeHistory = null;

window.addEventListener("authChanged", (e) => {
  const user = e.detail.user;
  if (user) {
    loadUserDashboard(user);
  } else {
    clearUserDashboard();
  }
});

function loadUserDashboard(user) {
  if (unsubscribeHistory) unsubscribeHistory();

  const q = query(
    collection(db, "users", user.uid, "reports"),
    orderBy("timestamp", "desc")
  );

  unsubscribeHistory = onSnapshot(q, (snapshot) => {
    const reports = [];
    snapshot.forEach((doc) => {
      reports.push({ id: doc.id, ...doc.data() });
    });
    renderHistoryList(reports);

    if (reports.length === 0) {
      // Logged-in but no Firestore reports — try session data
      if (!loadFromSession()) {
        updateSummaryStats([]);
      }
    } else {
      updateSummaryStats(reports);
    }
  });
}

function clearUserDashboard() {
  if (unsubscribeHistory) {
    unsubscribeHistory();
    unsubscribeHistory = null;
  }
  const list = document.getElementById("report-history-list");
  if (list) list.innerHTML = "";
  // Try session/local data before showing guest empty state
  if (!loadFromSession()) {
    showEmptyState("guest");
  }
}

/* ============================================================
   loadFromSession — read sessionStorage / localStorage
   ============================================================ */
function loadFromSession() {
  const raw = sessionStorage.getItem("mediscan_result")
           || localStorage.getItem("mediscan_last_report");
  if (!raw) return false;
  try {
    const data = JSON.parse(raw);
    // Persist to localStorage so data survives page reload
    localStorage.setItem("mediscan_last_report", raw);
    const report = {
      ...data,
      id: data.session_id || "local_report",
      timestamp: { seconds: Math.floor(Date.now() / 1000) },
    };
    updateSummaryStats([report]);
    return true;
  } catch {
    return false;
  }
}

function renderHistoryList(reports) {
  const list = document.getElementById("report-history-list");
  if (!list) return;

  if (reports.length === 0) {
    list.innerHTML = `
      <div class="report-item" style="justify-content: center; color: #94A3B8; padding: 32px; text-align: center;">
        No reports found.<br/><small>Upload your first report to see it here.</small>
      </div>`;
    return;
  }

  list.innerHTML = "";
  reports.forEach((report, index) => {
    const reportDate = report.timestamp ? new Date(report.timestamp.seconds * 1000).toLocaleDateString() : "Recent";
    const item = document.createElement("div");
    item.className = `report-item ${index === 0 ? 'report-item-active' : ''}`;
    item.onclick = () => window.location.href = `result.html?id=${report.id}`;
    item.innerHTML = `
      <div class="report-icon-wrap icon-blue-bg">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="3" y="1" width="10" height="14" rx="2" stroke="#2563EB" stroke-width="1.4"/><path d="M5 5h6M5 8h4M5 11h5" stroke="#2563EB" stroke-width="1.2" stroke-linecap="round"/></svg>
      </div>
      <div class="report-info">
        <p class="report-name">${report.report_type || "Medical Report"}</p>
        <p class="report-date">${reportDate}</p>
      </div>
      <div class="report-right">
        <span class="risk-pill ${getRiskClass(report.risk_level)}">${report.risk_level || "Unknown"}</span>
        <span class="report-score">${report.health_score || "--"}</span>
      </div>
    `;
    list.appendChild(item);
  });
}

function getRiskClass(risk) {
  if (!risk) return "pill-low";
  const r = risk.toLowerCase();
  if (r.includes("high") || r.includes("उच्च")) return "pill-high";
  if (r.includes("moderate") || r.includes("मध्यम") || r.includes("warn")) return "pill-warn";
  return "pill-low";
}

function showEmptyState(variant) {
  const emptyState = document.getElementById("dashboardEmptyState");
  const detailArea = document.getElementById("dashboardDetailedArea");
  const msg        = document.getElementById("emptyStateMsg");
  const cta        = document.getElementById("emptyStateCTA");
  if (!emptyState) return;

  detailArea && (detailArea.style.display = "none");
  emptyState.style.display = "block";

  if (variant === "guest") {
    msg.textContent = "Sign in to view your saved reports and health trends over time.";
    cta.textContent = "Sign In";
    cta.onclick = () => window.location.href = "signin.html";
  } else {
    msg.textContent = "You haven't uploaded any reports yet. Upload your first medical report to see your personalized dashboard.";
    cta.textContent = "Upload Report";
    cta.onclick = () => window.location.href = "upload.html";
  }
}

function updateSummaryStats(reports) {
  const emptyState = document.getElementById("dashboardEmptyState");
  const detailArea = document.getElementById("dashboardDetailedArea");

  if (reports.length === 0) {
    showEmptyState("no-reports");
    return;
  }

  emptyState && (emptyState.style.display = "none");
  detailArea && (detailArea.style.display = "block");

  const latest = reports[0];

  const subtitle = document.getElementById("pageSubtitle");
  if (subtitle) {
    const dateStr = latest.timestamp
      ? new Date(latest.timestamp.seconds * 1000).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
      : "Recent";
    subtitle.innerHTML = `Overview of your latest report &mdash; <strong>${latest.report_type || "Medical Report"}</strong> &mdash; ${dateStr}`;
  }

  // Target the report history subtitle specifically to avoid grabbing wrong element
  const histSub = document.querySelector("#reports-section .section-card-sub");
  if (histSub) histSub.textContent = `${reports.length} report${reports.length !== 1 ? "s" : ""} analyzed to date`;

  const totalEl    = document.getElementById("stat-total-reports");
  const riskEl     = document.getElementById("stat-risk-level");
  const scoreEl    = document.getElementById("stat-health-score");
  const abnormalEl = document.getElementById("stat-abnormal");
  const totalMeta  = document.getElementById("stat-total-meta");
  const riskMeta   = document.getElementById("stat-risk-meta");
  const scoreMeta  = document.getElementById("stat-score-meta");
  const abnMeta    = document.getElementById("stat-abnormal-meta");

  if (totalEl)   totalEl.textContent = reports.length;
  if (totalMeta) totalMeta.className = "meta-up";

  if (riskEl) {
    riskEl.textContent = latest.risk_level || "N/A";
    const rc = getRiskClass(latest.risk_level);
    riskEl.className = "summary-value " + (rc === "pill-high" ? "risk-high" : rc === "pill-warn" ? "risk-warn" : "risk-low");
  }
  if (riskMeta) riskMeta.textContent = "";

  if (scoreEl)   scoreEl.innerHTML = `${latest.health_score || "--"}<span class="summary-value-unit">/100</span>`;
  if (scoreMeta) scoreMeta.textContent = "";

  const abnormalCount = (latest.findings || []).filter(f => f.status !== "normal").length;
  if (abnormalEl) {
    abnormalEl.textContent = abnormalCount;
    abnormalEl.className   = "summary-value " + (abnormalCount > 0 ? "risk-warn" : "risk-low");
  }
  if (abnMeta) abnMeta.textContent = `Out of ${(latest.findings || []).length} markers tested`;

  populateLatestReport(latest);
  initCharts(reports, latest);
}

function populateLatestReport(latest) {
  const insightsList = document.querySelector(".insights-list");
  if (insightsList) {
    if ((latest.conditions || []).length > 0) {
      insightsList.innerHTML = latest.conditions.map(c => `
        <div class="insight-item insight-warn">
          <div class="insight-icon">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M9 2l7.8 13.5H1.2L9 2z" stroke="#D97706" stroke-width="1.5" stroke-linejoin="round"/><path d="M9 8v3M9 12.5v.5" stroke="#D97706" stroke-width="1.5" stroke-linecap="round"/></svg>
          </div>
          <div class="insight-content">
            <p class="insight-text">${escDash(c)}</p>
          </div>
        </div>`).join("");
    } else {
      insightsList.innerHTML = `<p style="color:#94A3B8;padding:16px 0;text-align:center;">No conditions identified.</p>`;
    }
  }

  const tbody = document.querySelector(".findings-table tbody");
  if (tbody) {
    if ((latest.findings || []).length > 0) {
      const tableDate = latest.timestamp
        ? new Date(latest.timestamp.seconds * 1000).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
        : "Latest";
      const tableSub = document.querySelector("#findings-section .section-card-sub");
      if (tableSub) tableSub.textContent = `All clinical markers — ${tableDate}`;

      tbody.innerHTML = latest.findings.map(f => {
        const st  = (f.status || "normal").toLowerCase();
        const cls = st === "normal" ? "finding-normal" : st === "borderline" ? "finding-warn" : "finding-abnormal";
        const valC = st === "normal" ? "val-normal" : st === "borderline" ? "val-warn" : "val-abnormal";
        const pill = st === "normal" ? "pill-normal" : st === "borderline" ? "pill-warn" : "pill-abnormal";
        const lbl  = f.status_label || (st.charAt(0).toUpperCase() + st.slice(1));
        return `<tr class="${cls}">
          <td class="marker-name">${escDash(f.name)}</td>
          <td class="marker-val ${valC}">${f.value ?? "--"} <small style="font-weight:400;color:#94A3B8;">${escDash(f.unit || "")}</small></td>
          <td class="marker-ref">${escDash(f.ref || "--")}</td>
          <td><span class="status-pill ${pill}">${lbl}</span></td>
          <td class="marker-note ${st !== "normal" ? "marker-note-alert" : ""}">${escDash(f.note || "")}</td>
        </tr>`;
      }).join("");
    } else {
      tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:#94A3B8;padding:24px;">No findings data available.</td></tr>`;
    }
  }
}

function escDash(s) {
  return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// ── UPLOAD MODAL ──────────────────────────────────────────────
const uploadModal = document.getElementById('uploadModal');

function openUploadFromSidebar(event, element) {
  if (event) event.preventDefault();
  if (element) {
    document.querySelectorAll('.sidebar-link').forEach(l => l.classList.remove('active'));
    element.classList.add('active');
  }
  closeSidebar();
  openUploadModal();
}

function showUploadToast() { openUploadModal(); }

function openUploadModal() {
  uploadModal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeUploadModal() {
  uploadModal.classList.remove('open');
  document.body.style.overflow = '';
  removeFile();
}

function handleModalOverlayClick(e) {
  if (e.target === uploadModal) closeUploadModal();
}

document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && uploadModal.classList.contains('open')) closeUploadModal();
});

function triggerFileInput() {
  document.getElementById('fileInput').click();
}

function handleFileSelect(e) {
  const fileInput = document.getElementById("fileInput");
  let file;
  if (e.target && e.target.files) {
    file = e.target.files[0];
  } else if (e.dataTransfer && e.dataTransfer.files) {
    file = e.dataTransfer.files[0];
  }
  if (!file) return;

  const allowedTypes = ["application/pdf", "image/jpeg", "image/png"];
  if (!allowedTypes.includes(file.type)) {
    alert("Only PDF, JPG, PNG allowed");
    if (fileInput) fileInput.value = "";
    return;
  }
  if (file.size > 20 * 1024 * 1024) {
    alert("File too large (Max 20MB)");
    if (fileInput) fileInput.value = "";
    return;
  }

  const continueBtn = document.getElementById("continueBtn");
  if (continueBtn) continueBtn.disabled = false;

  const uploadBox = document.querySelector(".upload-box");
  if (uploadBox) {
    const safeFileName = document.createTextNode(`Selected: ${file.name}`);
    const wrapper = document.createElement("div");
    wrapper.style.cssText = "padding: 32px; color: #2563EB; font-weight: 700; font-size: 1rem;";
    wrapper.innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" style="display:block; margin: 0 auto 10px;"><rect x="4" y="2" width="16" height="20" rx="3" stroke="currentColor" stroke-width="2"/><path d="M8 9h8M8 13h5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
    wrapper.appendChild(safeFileName);
    uploadBox.innerHTML = "";
    uploadBox.appendChild(wrapper);
  }
  window.selectedFile = file;
}

function handleDragOver(e) {
  e.preventDefault();
  const zone = document.getElementById('uploadZone');
  if (zone) zone.classList.add('drag-over');
}

function handleDragLeave() {
  const zone = document.getElementById('uploadZone');
  if (zone) zone.classList.remove('drag-over');
}

function handleDrop(e) {
  e.preventDefault();
  const zone = document.getElementById('uploadZone');
  if (zone) zone.classList.remove('drag-over');
  handleFileSelect(e);
}

function removeFile() {
  window.selectedFile = null;
  const fi = document.getElementById('fileInput');
  if (fi) fi.value = '';
  const sel = document.getElementById('uploadSelected');
  if (sel) sel.style.display = 'none';
  const zone = document.getElementById('uploadZone');
  if (zone) zone.style.display = 'block';
  const continueBtn = document.getElementById('continueBtn');
  if (continueBtn) continueBtn.disabled = true;
}

function handleAnalyze() {
  if (!window.selectedFile) return;
  closeUploadModal();
  window.location.href = "upload.html";
}

/* ============================================================
   TOAST
   ============================================================ */
let toastTimer = null;

function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3500);
}

/* ============================================================
   DATE
   ============================================================ */
function setCurrentDate() {
  const el = document.getElementById('currentDate');
  if (!el) return;
  el.textContent = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
setCurrentDate();

/* ---- DOMContentLoaded ---- */
document.addEventListener('DOMContentLoaded', () => {
  // Try to load session data immediately (before auth resolves)
  loadFromSession();

  const uploadZone       = document.getElementById('uploadZone');
  const fileInput        = document.getElementById('fileInput');
  const removeFileBtn    = document.getElementById('removeFileBtn');
  const continueBtn      = document.getElementById('continueBtn');
  const cancelUploadBtn  = document.getElementById('cancelUploadBtn');
  const closeUploadModalBtn = document.getElementById('closeUploadModalBtn');
  const uploadModalEl    = document.getElementById('uploadModal');

  if (uploadZone) {
    uploadZone.addEventListener('dragover', handleDragOver);
    uploadZone.addEventListener('dragleave', handleDragLeave);
    uploadZone.addEventListener('drop', handleDrop);
  }
  if (fileInput)         fileInput.addEventListener('change', handleFileSelect);
  if (removeFileBtn)     removeFileBtn.addEventListener('click', removeFile);
  if (continueBtn)       continueBtn.addEventListener('click', handleAnalyze);
  if (cancelUploadBtn)   cancelUploadBtn.addEventListener('click', closeUploadModal);
  if (closeUploadModalBtn) closeUploadModalBtn.addEventListener('click', closeUploadModal);
  if (uploadModalEl)     uploadModalEl.addEventListener('click', handleModalOverlayClick);
});

/* ============================================================
   SPINNER CSS (injected)
   ============================================================ */
const spinStyle = document.createElement('style');
spinStyle.textContent = `
  @keyframes spin { to { transform: rotate(360deg); } }
  .spin { animation: spin 0.8s linear infinite; flex-shrink: 0; display:inline-block; }
`;
document.head.appendChild(spinStyle);

// Show guest empty state initially — auth listener or loadFromSession will replace it
if (!sessionStorage.getItem("mediscan_result") && !localStorage.getItem("mediscan_last_report")) {
  showEmptyState("guest");
}
