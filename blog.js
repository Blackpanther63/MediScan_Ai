/* ============================================================
   MediScan AI — Blog Detail Logic (Upgraded)
   ============================================================ */

let currentBlog = null;
let currentLang = 'en';
let synth = window.speechSynthesis;
let currentUtterance = null;
let isPaused = false;

document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const blogId = params.get('id');

  if (!blogId) {
    window.location.href = 'health-tips.html';
    return;
  }

  loadBlogData(blogId);
  initSpeaker();
});

function loadBlogData(id) {
  let foundBlog = null;
  let categoryName = "";

  for (const key in HEALTH_TIPS_DATA) {
    const category = HEALTH_TIPS_DATA[key];
    const blog = category.blogs.find(b => b.id === id);
    if (blog) {
      foundBlog = blog;
      foundBlog.categoryName = category.name;
      break;
    }
  }

  if (!foundBlog) {
    document.getElementById('blogTitle').textContent = "Article Not Found";
    document.getElementById('blogContent').innerHTML = "<p>Sorry, we couldn't find the article you're looking for.</p>";
    return;
  }

  currentBlog = foundBlog;
  renderBlog();
}

function renderBlog() {
  if (!currentBlog) return;

  const isHi = currentLang === 'hi';
  
  // Update Header Content
  document.title = `${isHi ? currentBlog.title_hi : currentBlog.title} — MediScan AI`;
  document.getElementById('blogTitle').textContent = isHi ? currentBlog.title_hi : currentBlog.title;
  document.getElementById('blogCategory').textContent = currentBlog.categoryName;
  
  // Inject Main Content
  document.getElementById('blogContent').innerHTML = isHi ? currentBlog.content_hi : currentBlog.content;
  
  // Inject Sidebar Images
  const sidebar = document.getElementById('blogSidebar');
  sidebar.innerHTML = '';
  
  if (currentBlog.image) {
    const caption = isHi ? (currentBlog.caption_hi || currentBlog.caption) : (currentBlog.caption || currentBlog.title);
    const card = document.createElement('div');
    card.className = 'visual-card';
    card.innerHTML = `
      <img src="${currentBlog.image}" alt="Visual aid for ${currentBlog.title}" onerror="this.src='assets/images/default-health.jpg'">
      <div class="visual-caption">${caption}</div>
    `;
    sidebar.appendChild(card);
  }

  // Update Toggle UI
  document.getElementById('btnEn').classList.toggle('active', !isHi);
  document.getElementById('btnHi').classList.toggle('active', isHi);

  // Stop current speech if language changes
  stopSpeaking();
}

function setBlogLang(lang) {
  if (currentLang === lang) return;
  currentLang = lang;
  renderBlog();
}

// ── Text to Speech (Upgraded with Play/Pause) ────────────────
function initSpeaker() {
  const speakerBtn = document.getElementById('speakerBtn');
  if (!speakerBtn) return;

  speakerBtn.addEventListener('click', () => {
    handleSpeechToggle();
  });
}

function handleSpeechToggle() {
  const speakerBtn = document.getElementById('speakerBtn');
  const speakerText = document.getElementById('speakerText');

  if (synth.speaking && !isPaused) {
    // Currently speaking -> Pause
    synth.pause();
    isPaused = true;
    updateSpeakerUI(true);
  } else if (isPaused) {
    // Currently paused -> Resume
    synth.resume();
    isPaused = false;
    updateSpeakerUI(false);
  } else {
    // Not speaking -> Start Fresh
    startSpeaking();
  }
}

function startSpeaking() {
  const content = document.getElementById('blogContent').innerText;
  const title = document.getElementById('blogTitle').innerText;
  const fullText = `${title}. ${content}`;

  stopSpeaking();

  currentUtterance = new SpeechSynthesisUtterance(fullText);
  
  // Set language/voice properties
  if (currentLang === 'hi') {
    currentUtterance.lang = 'hi-IN';
  } else {
    currentUtterance.lang = 'en-US';
  }

  currentUtterance.onstart = () => {
    updateSpeakerUI(false);
  };

  currentUtterance.onend = () => {
    resetSpeakerUI();
    currentUtterance = null;
    isPaused = false;
  };

  currentUtterance.onerror = () => {
    resetSpeakerUI();
  };

  synth.speak(currentUtterance);
}

function updateSpeakerUI(paused) {
  const btn = document.getElementById('speakerBtn');
  const text = document.getElementById('speakerText');
  
  btn.classList.add('playing');
  if (paused) {
    text.textContent = "Resume Reading";
    btn.style.opacity = "0.8";
  } else {
    text.textContent = "Pause Reading";
    btn.style.opacity = "1";
  }
}

function resetSpeakerUI() {
  const btn = document.getElementById('speakerBtn');
  const text = document.getElementById('speakerText');
  if (!btn) return;

  btn.classList.remove('playing');
  btn.style.opacity = "1";
  text.textContent = "Listen to Article";
}

function stopSpeaking() {
  synth.cancel();
  isPaused = false;
  resetSpeakerUI();
}

// Clean up voice if navigating away
window.addEventListener('beforeunload', () => {
  synth.cancel();
});
