/* ============================================================
   MediScan AI — Upload Page Script
   ============================================================ */

import { doc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { auth, db } from "./firebase-config.js";

const API_BASE = "";

// ── State ─────────────────────────────────────────────────────
window.selectedFile = null;
window.selectedLang = "en";

// ── Navbar toggle ─────────────────────────────────────────────
function toggleMenu() {
  document.getElementById("navLinks").classList.toggle("open");
}

// ── File handling ─────────────────────────────────────────────
function triggerFileInput() {
  document.getElementById("fileInput").click();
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

  console.log("Selected file:", file.name);

  // 2. VALIDATE FILE TYPE
  const allowedTypes = ["application/pdf", "image/jpeg", "image/png"];
  if (!allowedTypes.includes(file.type)) {
    alert("Only PDF, JPG, PNG allowed");
    fileInput.value = "";
    return;
  }

  // 3. VALIDATE FILE SIZE
  if (file.size > 20 * 1024 * 1024) {
    alert("File too large (Max 20MB)");
    fileInput.value = "";
    return;
  }

  // 4. ENABLE CONTINUE BUTTON
  const continueBtn = document.getElementById("continueBtn");
  if (continueBtn) continueBtn.disabled = false;

  // 5. SHOW FILE NAME IN UI
  const uploadBox = document.querySelector(".upload-box");
  if (uploadBox) {
    const safeFileName = document.createTextNode(`Selected: ${file.name}`);
    const wrapper = document.createElement("div");
    wrapper.style.cssText = "padding: 40px; color: #2563EB; font-weight: 700; font-size: 1.1rem;";
    wrapper.innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" style="display:block; margin: 0 auto 12px;"><rect x="4" y="2" width="16" height="20" rx="3" stroke="currentColor" stroke-width="2"/><path d="M8 9h8M8 13h5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
    wrapper.appendChild(safeFileName);
    uploadBox.innerHTML = "";
    uploadBox.appendChild(wrapper);
  }

  // 6. STORE FILE TEMPORARILY
  window.selectedFile = file;
}

function handleDragOver(e) {
  e.preventDefault();
  const zone = document.getElementById("dropZone");
  if (zone) zone.classList.add("drag-over");
}

function handleDragLeave() {
  const zone = document.getElementById("dropZone");
  if (zone) zone.classList.remove("drag-over");
}

function handleDrop(e) {
  e.preventDefault();
  const zone = document.getElementById("dropZone");
  if (zone) zone.classList.remove("drag-over");
  handleFileSelect(e);
}

function removeFile() {
  window.selectedFile = null;
  document.getElementById("fileInput").value = "";
  document.getElementById("selectedFileCard").style.display = "none";
  document.getElementById("dropZone").style.opacity = "1";
  document.getElementById("dropZone").style.pointerEvents = "auto";
  const continueBtn = document.getElementById("continueBtn");
  if (continueBtn) continueBtn.disabled = true;
}

function formatFileSize(bytes) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / 1048576).toFixed(1) + " MB";
}

// ── Step navigation ───────────────────────────────────────────
function goToStep2() {
  if (!window.selectedFile) return;
  document.getElementById("formStep1").style.display = "none";
  document.getElementById("formStep2").style.display = "block";
  markStep(1, "done");
  markStep(2, "active");
}

function goToStep1() {
  document.getElementById("formStep2").style.display = "none";
  document.getElementById("formStep1").style.display = "block";
  markStep(2, "");
  markStep(1, "active");
}

function markStep(n, state) {
  const el = document.getElementById(`step${n}indicator`);
  el.classList.remove("active", "done");
  if (state) el.classList.add(state);
}

// ── Language selection ────────────────────────────────────────
function selectLanguage(btn) {
  document.querySelectorAll(".lang-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  window.selectedLang = btn.dataset.lang;
}

// ── Loading overlay steps ─────────────────────────────────────
const LOADING_STEPS = ["lstep1", "lstep2", "lstep3", "lstep4"];

function setLoadingStep(idx) {
  LOADING_STEPS.forEach((id, i) => {
    const el = document.getElementById(id);
    const dot = el.querySelector(".loading-step-dot");
    el.classList.remove("active-step", "done-step");
    dot.classList.remove("active", "done");
    if (i < idx) {
      el.classList.add("done-step");
      dot.classList.add("done");
    } else if (i === idx) {
      el.classList.add("active-step");
      dot.classList.add("active");
    }
  });
}

// ── Main: start analysis ──────────────────────────────────────
async function startAnalysis() {
  if (!window.selectedFile) { showToast("Please select a file first."); return; }

  const email = document.getElementById("emailInput").value.trim();

  // Show loading overlay
  document.getElementById("loadingOverlay").style.display = "flex";
  markStep(2, "done");
  markStep(3, "active");

  // Simulate step-by-step progress
  setLoadingStep(0);
  document.getElementById("loadingTitle").textContent = "Uploading Report...";
  document.getElementById("loadingSub").textContent = "Securely sending your file.";

  try {
    const formData = new FormData();
    formData.append("file", window.selectedFile);
    formData.append("language", window.selectedLang || "en");
    if (email) formData.append("email", email);

    // Step 1 → 2 after slight delay for UX
    await sleep(600);
    setLoadingStep(1);
    document.getElementById("loadingTitle").textContent = "Extracting Data...";
    document.getElementById("loadingSub").textContent = "Reading your medical report.";

    const response = await fetch(`${API_BASE}/api/upload-and-analyze`, {
      method: "POST",
      body: formData,
    });

    setLoadingStep(2);
    document.getElementById("loadingTitle").textContent = "AI Analysis Running...";
    document.getElementById("loadingSub").textContent = "Identifying findings and risk factors.";
    await sleep(500);

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.detail || `Server error ${response.status}`);
    }

    const result = await response.json();

    setLoadingStep(3);
    document.getElementById("loadingTitle").textContent = "Preparing Results...";
    document.getElementById("loadingSub").textContent = "Almost done!";
    await sleep(400);

    sessionStorage.setItem("mediscan_session_id", result.session_id);
    sessionStorage.setItem("mediscan_email", email);

    // If logged in, save to Firestore
    if (auth.currentUser) {
      await saveReportToFirestore(auth.currentUser.uid, result.session_id, result.data);
    }

    // Redirect
    window.location.href = `result.html?id=${result.session_id}&lang=${window.selectedLang || "en"}`;

  } catch (err) {
    document.getElementById("loadingOverlay").style.display = "none";
    markStep(3, "");

    // Check if it's a network error (backend not running)
    if (err instanceof TypeError && err.message.includes("fetch")) {
      useMockData(email);
    } else {
      showToast(`Error: ${err.message}`);
    }
  }
}

// ── Mock fallback when backend is offline ─────────────────────
function useMockData(email) {
  const sessionId = "demo_" + Math.random().toString(36).slice(2, 10);

  const mockEn = {
    session_id: sessionId,
    language: "en",
    report_type: "Complete Blood Count (CBC)",
    ai_powered: false,
    summary: "Your Complete Blood Count shows mostly normal values. White blood cell count is mildly elevated, which may indicate a minor infection. Blood glucose is in the pre-diabetic range and warrants follow-up.",
    findings: [
      { name: "Hemoglobin",        value: 14.2, unit: "g/dL",  ref: "12.0 – 17.5", status: "normal",    status_label: "Normal",     note: "Within healthy range" },
      { name: "WBC Count",         value: 11.8, unit: "K/µL",  ref: "4.5 – 11.0",  status: "high",      status_label: "High",       note: "Mildly elevated — possible infection" },
      { name: "RBC Count",         value: 5.1,  unit: "M/µL",  ref: "4.7 – 6.1",   status: "normal",    status_label: "Normal",     note: "Normal red blood cell count" },
      { name: "Platelets",         value: 310,  unit: "K/µL",  ref: "150 – 400",   status: "normal",    status_label: "Normal",     note: "Good clotting function" },
      { name: "Blood Glucose",     value: 142,  unit: "mg/dL", ref: "70 – 99",     status: "high",      status_label: "High",       note: "Pre-diabetic range — consult doctor" },
      { name: "Cholesterol (LDL)", value: 118,  unit: "mg/dL", ref: "< 100",       status: "borderline",status_label: "Borderline", note: "Slightly above optimal" },
      { name: "Creatinine",        value: 0.9,  unit: "mg/dL", ref: "0.7 – 1.3",   status: "normal",    status_label: "Normal",     note: "Kidney function normal" },
      { name: "Sodium",            value: 139,  unit: "mEq/L", ref: "136 – 145",   status: "normal",    status_label: "Normal",     note: "Electrolytes balanced" },
    ],
    risk_level: "Low-Moderate",
    health_score: 72,
    conditions: [
      "Mild leukocytosis (elevated WBC — possible infection)",
      "Pre-diabetes (borderline fasting glucose)",
      "Mild dyslipidemia (LDL slightly above optimal)",
    ],
    advice: [
      "Consult your physician about the elevated WBC and glucose levels",
      "Schedule an HbA1c test to assess 3-month blood sugar average",
      "Reduce refined carbohydrates and sugary beverages",
      "Increase physical activity to at least 30 minutes daily",
      "Retest fasting glucose in 3 months",
    ],
    disclaimer: "This report is generated by an AI system for informational purposes only. It is NOT a medical diagnosis. Please consult a qualified healthcare professional.",
  };

  const mockHi = {
    session_id: sessionId,
    language: "hi",
    report_type: "Blood Count Report (CBC)",
    ai_powered: false,
    summary: "Teri blood report mostly normal hai. Bas WBC (white blood cells) thoda zyada hai — koi chhoti infection ho sakti hai. Blood sugar bhi thoda borderline hai, isliye dhyan rakhna zaroori hai.",
    findings: [
      { name: "Hemoglobin",        value: 14.2, unit: "g/dL",  ref: "12.0 – 17.5", status: "normal",    status_label: "Normal",     note: "Sab normal range me hai" },
      { name: "WBC (White Cells)", value: 11.8, unit: "K/µL",  ref: "4.5 – 11.0",  status: "high",      status_label: "High",       note: "Thoda zyada hai — infection ho sakta hai" },
      { name: "RBC (Red Cells)",   value: 5.1,  unit: "M/µL",  ref: "4.7 – 6.1",   status: "normal",    status_label: "Normal",     note: "Sab normal range me hai" },
      { name: "Platelets",         value: 310,  unit: "K/µL",  ref: "150 – 400",   status: "normal",    status_label: "Normal",     note: "Sab normal range me hai" },
      { name: "Blood Sugar",       value: 142,  unit: "mg/dL", ref: "70 – 99",     status: "high",      status_label: "High",       note: "Thoda zyada hai — pre-diabetes ho sakta hai" },
      { name: "Cholesterol (LDL)", value: 118,  unit: "mg/dL", ref: "< 100",       status: "borderline",status_label: "Borderline", note: "Thoda borderline hai, dhyan rakhein" },
      { name: "Creatinine",        value: 0.9,  unit: "mg/dL", ref: "0.7 – 1.3",   status: "normal",    status_label: "Normal",     note: "Sab normal range me hai" },
      { name: "Sodium",            value: 139,  unit: "mEq/L", ref: "136 – 145",   status: "normal",    status_label: "Normal",     note: "Sab normal range me hai" },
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

  const initialData = window.selectedLang === "hi" ? mockHi : mockEn;

  // Store both language versions so the EN/HI toggle works without a backend
  sessionStorage.setItem("mediscan_result",    JSON.stringify(initialData));
  sessionStorage.setItem("mediscan_result_en", JSON.stringify(mockEn));
  sessionStorage.setItem("mediscan_result_hi", JSON.stringify(mockHi));
  sessionStorage.setItem("mediscan_session_id", sessionId);
  sessionStorage.setItem("mediscan_email", email);

  showToast("Backend not reachable — showing demo results.");
  
  // If logged in, save mock data to Firestore too
  if (auth.currentUser) {
    saveReportToFirestore(auth.currentUser.uid, sessionId, initialData);
  }

  setTimeout(() => {
    window.location.href = `result.html?id=${sessionId}&lang=${window.selectedLang || "en"}`;
  }, 1200);
}

// ── Firestore Helper ──────────────────────────────────────────
async function saveReportToFirestore(userId, sessionId, data) {
  try {
    await setDoc(doc(db, "users", userId, "reports", sessionId), {
      ...data,
      timestamp: serverTimestamp(),
      report_id: sessionId
    });
    console.log("Report saved to Firestore for user:", userId);
  } catch (error) {
    console.error("Error saving to Firestore:", error);
    showToast("Failed to save report to history.");
  }
}

// ── Utilities ─────────────────────────────────────────────────
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 3800);
}
// ── Event Listeners Setup ─────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  const dropZone = document.getElementById("dropZone");
  const fileInput = document.getElementById("fileInput");
  const removeFileBtn = document.getElementById("removeFileBtn");
  const continueBtn = document.getElementById("continueBtn");
  const step2Back = document.getElementById("step2Back");
  const startAnalysisBtn = document.getElementById("startAnalysisBtn");
  const langBtns = document.querySelectorAll(".lang-btn");

  if (dropZone) {
    // Note: click is handled natively by the .drop-zone-label wrapper
    dropZone.addEventListener("dragover", handleDragOver);
    dropZone.addEventListener("dragleave", handleDragLeave);
    dropZone.addEventListener("drop", handleDrop);
  }

  if (fileInput) {
    fileInput.addEventListener("change", handleFileSelect);
  }

  if (removeFileBtn) {
    removeFileBtn.addEventListener("click", removeFile);
  }

  if (continueBtn) {
    continueBtn.addEventListener("click", goToStep2);
  }

  if (step2Back) {
    step2Back.addEventListener("click", goToStep1);
  }

  if (startAnalysisBtn) {
    startAnalysisBtn.addEventListener("click", startAnalysis);
  }

  langBtns.forEach(btn => {
    btn.addEventListener("click", () => selectLanguage(btn));
  });

  // Mobile menu
  const hamburger = document.getElementById("hamburger");
  if (hamburger) {
    hamburger.addEventListener("click", toggleMenu);
  }
});

// ── Expose to Window for global access ────────────────────────
window.handleReportsClick = (e) => {
  if (e) e.preventDefault();
  if (auth.currentUser || localStorage.getItem("user")) {
    window.location.href = "reports.html";
  } else {
    showToast("Please sign in to access your reports");
    setTimeout(() => { window.location.href = "signin.html"; }, 1000);
  }
};
window.handleLogout = async () => {
    try {
        await signOut(auth);
        showToast("Signed out successfully.");
    } catch (error) {
        console.error("Logout error:", error.message);
        showToast("Error signing out.");
    }
};
