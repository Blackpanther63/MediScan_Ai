/**
 * MediScan AI — Authentication & UI Logic
 */

import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged 
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { auth } from "./firebase-config.js";

// ── Auth State Listener ───────────────────────────────────────
onAuthStateChanged(auth, (user) => {
  if (user) {
    console.log("User is signed in:", user.email);
    localStorage.setItem("user", JSON.stringify({ email: user.email, uid: user.uid }));
    updateUIForLoggedInUser(user);
  } else {
    console.log("No user is signed in.");
    localStorage.removeItem("user");
    updateUIForLoggedOutUser();
  }
});

// ── Simple Auth Check ─────────────────────────────────────────
// Uses auth.currentUser as the authoritative source. Falls back to localStorage
// only during the brief window before Firebase's onAuthStateChanged fires, so
// UI elements don't flash incorrectly on page load.
export function isLoggedIn() {
  return auth.currentUser !== null || !!localStorage.getItem("user");
}
window.isLoggedIn = isLoggedIn;

/**
 * Global Reports Click Handler
 * Redirects to signin.html or reports.html based on auth state
 */
export function handleReportsClick(e) {
  if (e) e.preventDefault();
  
  if (isLoggedIn()) {
    window.location.href = "reports.html";
  } else {
    if (window.showToast) window.showToast("Please sign in to access your reports");
    setTimeout(() => {
      window.location.href = "signin.html";
    }, 1000);
  }
}
window.handleReportsClick = handleReportsClick;

// ── UI Update Functions ───────────────────────────────────────
function updateUIForLoggedInUser(user) {
  // Show logout buttons, hide login buttons
  document.querySelectorAll(".auth-only").forEach(el => el.style.display = "block");
  document.querySelectorAll(".guest-only").forEach(el => el.style.display = "none");
  
  // Update user profile displays if any
  const userEmails = document.querySelectorAll(".user-email-display");
  userEmails.forEach(el => {
    el.textContent = user.email;
  });

  // Remove lock icons from sidebar/dashboard if they were added
  document.querySelectorAll(".lock-icon").forEach(el => el.style.display = "none");
  
  // Show the real history container
  const historyMsg = document.getElementById("login-to-save-msg");
  if (historyMsg) historyMsg.style.display = "none";
  
  const historyList = document.getElementById("report-history-list");
  if (historyList) historyList.style.display = "block";

  // Dispatch global event for other scripts (dashboard.js, upload.js)
  window.dispatchEvent(new CustomEvent("authChanged", { detail: { user } }));
}

function updateUIForLoggedOutUser() {
  document.querySelectorAll(".auth-only").forEach(el => el.style.display = "none");
  document.querySelectorAll(".guest-only").forEach(el => el.style.display = "block");
  
  // Show lock icons
  document.querySelectorAll(".lock-icon").forEach(el => el.style.display = "inline");

  // Show login reminder for history
  const historyMsg = document.getElementById("login-to-save-msg");
  if (historyMsg) historyMsg.style.display = "flex";
  
  const historyList = document.getElementById("report-history-list");
  if (historyList) historyList.style.display = "none";

  window.dispatchEvent(new CustomEvent("authChanged", { detail: { user: null } }));
}

// ── Core Auth Actions ─────────────────────────────────────────

export async function handleSignUp(email, password) {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    showToast("Account created successfully!");
    return userCredential.user;
  } catch (error) {
    console.error("Signup error:", error.code, error.message);
    showToast(`Signup failed: ${error.message}`);
    throw error;
  }
}

export async function handleLogin(email, password) {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    showToast("Signed in successfully!");
    return userCredential.user;
  } catch (error) {
    console.error("Login error:", error.code, error.message);
    showToast(`Login failed: ${error.message}`);
    throw error;
  }
}

export async function handleLogout() {
  try {
    await signOut(auth);
    showToast("Signed out successfully.");
  } catch (error) {
    console.error("Logout error:", error.message);
    showToast("Error signing out.");
  }
}

// ── Toast Helper (internal) ───────────────────────────────────
function showToast(message) {
  // Try to use the project's existing showToast if available globally
  if (window.showToast) {
    window.showToast(message);
  } else {
    const toast = document.getElementById('toast');
    if (toast) {
      toast.textContent = message;
      toast.classList.add('show');
      setTimeout(() => toast.classList.remove('show'), 3500);
    } else {
      alert(message);
    }
  }
}

// ── Expose to Window for inline onclick ───────────────────────
window.handleLogout = handleLogout;
