/* ============================================================
   MediScan AI — Main Script
   ============================================================ */

/* ---- Navbar scroll shadow ---- */
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
  if (window.scrollY > 10) {
    navbar.style.boxShadow = '0 2px 16px rgba(0,0,0,0.08)';
  } else {
    navbar.style.boxShadow = '0 1px 8px rgba(0,0,0,0.04)';
  }
});

/* ---- Mobile menu toggle ---- */
function toggleMenu() {
  const navLinks = document.getElementById('navLinks');
  const hamburger = document.getElementById('hamburger');
  const isOpen = navLinks.classList.toggle('open');
  hamburger.setAttribute('aria-expanded', isOpen);
}

// Close menu when a nav link is clicked
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    document.getElementById('navLinks').classList.remove('open');
  });
});

// Close menu on outside click
document.addEventListener('click', (e) => {
  const navLinks = document.getElementById('navLinks');
  const hamburger = document.getElementById('hamburger');
  if (navLinks.classList.contains('open') &&
      !navLinks.contains(e.target) &&
      !hamburger.contains(e.target)) {
    navLinks.classList.remove('open');
  }
});

/* ---- Active nav link on scroll ---- */
const sections = document.querySelectorAll('section[id]');
const navItems = document.querySelectorAll('.nav-link');

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.getAttribute('id');
      navItems.forEach(item => {
        item.classList.toggle('active', item.getAttribute('href') === `#${id}`);
      });
    }
  });
}, { threshold: 0.35 });

sections.forEach(section => observer.observe(section));

/* ---- Scroll Reveal ---- */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('revealed');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('.reveal-on-scroll').forEach(el => {
  revealObserver.observe(el);
});

/* ---- Upload Modal ---- */
const uploadModal = document.getElementById('uploadModal');

function openUploadModal() {
  uploadModal.classList.add('open');
  document.body.style.overflow = 'hidden';
  // Focus trap: focus modal close button
  setTimeout(() => {
    document.querySelector('.modal-close').focus();
  }, 50);
}

function closeUploadModal() {
  uploadModal.classList.remove('open');
  document.body.style.overflow = '';
  removeFile();
}

function handleModalOverlayClick(e) {
  if (e.target === uploadModal) {
    closeUploadModal();
  }
}

// Close on Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && uploadModal.classList.contains('open')) {
    closeUploadModal();
  }
});

/* ---- File Input ---- */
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
    uploadBox.innerHTML = `<div style="padding: 32px; color: #2563EB; font-weight: 700; font-size: 1rem;">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" style="display:block; margin: 0 auto 10px;"><rect x="4" y="2" width="16" height="20" rx="3" stroke="currentColor" stroke-width="2"/><path d="M8 9h8M8 13h5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
      Selected: ${file.name}
    </div>`;
  }

  // 6. STORE FILE TEMPORARILY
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
  const continueBtn = document.getElementById('continueBtn');
  if (continueBtn) continueBtn.disabled = true;
  document.getElementById('fileInput').value = '';
  document.getElementById('uploadSelected').style.display = 'none';
  document.getElementById('uploadZone').style.display = 'block';
  document.getElementById('analyzeBtn').disabled = true;
}

function formatFileSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

/* ---- Analyze button ---- */
function handleAnalyze() {
  const btn = document.getElementById('analyzeBtn');
  const originalText = btn.textContent;

  btn.disabled = true;
  btn.innerHTML = `
    <svg class="spin" width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M8 2a6 6 0 1 1-4.24 1.76" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    </svg>
    Analyzing...
  `;

  // Simulate analysis (UI demo only — no backend)
  setTimeout(() => {
    closeUploadModal();
    showToast('Analysis complete! Your results are ready.');
    btn.disabled = false;
    btn.textContent = originalText;
    scrollToResults();
  }, 2500);
}

function scrollToResults() {
  const results = document.getElementById('results');
  if (results) {
    results.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

/* ---- Contact Form ---- */
function handleContactSubmit(event) {
  event.preventDefault();
  const btn = event.target.querySelector('button[type="submit"]');
  btn.disabled = true;
  btn.textContent = 'Sending...';

  // Simulate form submission (UI demo only)
  setTimeout(() => {
    event.target.reset();
    btn.disabled = false;
    btn.textContent = 'Send Message';
    showToast('Message sent! We\'ll get back to you within 24 hours.');
  }, 1400);
}

/* ---- Toast Notification ---- */
let toastTimer = null;

function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');

  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 3500);
}

/* ---- Smooth scroll for anchor links ---- */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

/* ---- CSS for spinner (injected so script.js is self-contained) ---- */
const spinStyle = document.createElement('style');
spinStyle.textContent = `
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
  .spin {
    animation: spin 0.8s linear infinite;
    flex-shrink: 0;
  }
`;
document.head.appendChild(spinStyle);

/* ---- Hero Image Slider Logic ---- */
function initHeroSlider() {
  const slider = document.getElementById('heroSlider');
  const track = document.getElementById('sliderTrack');
  const slides = Array.from(track.children);
  const dotsContainer = document.getElementById('sliderDots');
  const nextBtn = document.getElementById('nextBtn');
  const prevBtn = document.getElementById('prevBtn');
  
  if (!slider || !track || !dotsContainer) return;

  let currentIndex = 0;
  let slideInterval;
  const intervalTime = 3000; // 3 seconds

  // Create dots
  slides.forEach((_, index) => {
    const dot = document.createElement('div');
    dot.classList.add('dot');
    if (index === 0) dot.classList.add('active');
    dot.addEventListener('click', () => {
      goToSlide(index);
      resetAutoSlide();
    });
    dotsContainer.appendChild(dot);
  });

  const dots = Array.from(dotsContainer.children);

  function updateDots() {
    dots.forEach((dot, index) => {
      dot.classList.toggle('active', index === currentIndex);
    });
  }

  function goToSlide(index) {
    if (index < 0) index = slides.length - 1;
    if (index >= slides.length) index = 0;
    if (index === currentIndex) return;

    const oldSlide = slides[currentIndex];
    const newSlide = slides[index];

    // Move old slide to exit (left)
    oldSlide.classList.remove('active');
    oldSlide.classList.add('exit');

    // Move new slide to active (center)
    // It starts at translateX(100%) naturally from CSS
    newSlide.classList.remove('exit');
    newSlide.classList.add('active');

    // Update index
    currentIndex = index;
    updateDots();

    // Clean up exit class after animation
    setTimeout(() => {
      slides.forEach((s, i) => {
        if (i !== currentIndex) s.classList.remove('exit');
      });
    }, 800);
  }

  function nextSlide() {
    goToSlide(currentIndex + 1);
  }

  function prevSlide() {
    goToSlide(currentIndex - 1);
  }

  function startAutoSlide() {
    slideInterval = setInterval(nextSlide, intervalTime);
  }

  function stopAutoSlide() {
    clearInterval(slideInterval);
  }

  function resetAutoSlide() {
    stopAutoSlide();
    startAutoSlide();
  }

  // Pause on hover
  slider.addEventListener('mouseenter', stopAutoSlide);
  slider.addEventListener('mouseleave', startAutoSlide);

  // Initialize
  startAutoSlide();
}


/* ---- Initializer ---- */
document.addEventListener('DOMContentLoaded', () => {
    // Hero Slider
    initHeroSlider();

    // Upload Modal Triggers
    const uploadZone = document.getElementById('uploadZone');
    const fileInput = document.getElementById('fileInput');
    const removeFileBtn = document.getElementById('removeFileBtn');
    const continueBtn = document.getElementById('continueBtn');
    const cancelUploadBtn = document.getElementById('cancelUploadBtn');
    const closeUploadModalBtn = document.getElementById('closeUploadModalBtn');
    const uploadModal = document.getElementById('uploadModal');
    const hamburger = document.getElementById('hamburger');

    if (uploadZone) {
        // click is handled natively by the .upload-zone-label wrapper
        uploadZone.addEventListener('dragover', handleDragOver);
        uploadZone.addEventListener('dragleave', handleDragLeave);
        uploadZone.addEventListener('drop', handleDrop);
    }

    if (fileInput) {
        fileInput.addEventListener('change', handleFileSelect);
    }

    if (removeFileBtn) {
        removeFileBtn.addEventListener('click', removeFile);
    }

    if (continueBtn) {
        continueBtn.addEventListener('click', handleAnalyze);
    }

    if (cancelUploadBtn) {
        cancelUploadBtn.addEventListener('click', closeUploadModal);
    }

    if (closeUploadModalBtn) {
        closeUploadModalBtn.addEventListener('click', closeUploadModal);
    }

    if (uploadModal) {
        uploadModal.addEventListener('click', handleModalOverlayClick);
    }

    if (hamburger) {
        hamburger.addEventListener('click', toggleMenu);
    }
});
