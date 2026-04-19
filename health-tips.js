/* ============================================================
   MediScan AI — Health Tips Logic
   ============================================================ */

let currentSelectedPart = 'heart';
let currentSelectedTab = 'blogs';

function initHealthTips() {
  const grid = document.querySelector('.body-parts-grid');
  if (!grid) return;

  // Add event listeners to cards
  document.querySelectorAll('.body-part-card').forEach(card => {
    card.addEventListener('click', () => {
      const part = card.dataset.part;
      selectBodyPart(part);
    });
  });

  // Add event listeners to tabs
  document.querySelectorAll('.tips-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      selectTab(tab);
    });
  });

  // Initial render
  selectBodyPart('heart');
}

function selectBodyPart(part) {
  currentSelectedPart = part;
  
  // Update UI
  document.querySelectorAll('.body-part-card').forEach(card => {
    card.classList.toggle('active', card.dataset.part === part);
  });

  renderActiveContent();
}

function selectTab(tab) {
  currentSelectedTab = tab;
  
  // Update UI
  document.querySelectorAll('.tips-tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tab);
  });

  document.getElementById('blogsTab').style.display = tab === 'blogs' ? 'block' : 'none';
  document.getElementById('videosTab').style.display = tab === 'videos' ? 'block' : 'none';
}

function renderActiveContent() {
  const data = HEALTH_TIPS_DATA[currentSelectedPart];
  const lang = window.currentLang || 'en';
  
  // Update Header
  const titleEl = document.getElementById('tipsContentTitle');
  if (titleEl) {
    titleEl.textContent = lang === 'hi' ? `${data.name_hi} - विशेष स्वास्थ्य टिप्स` : `${data.name} Health Insights`;
  }

  // Render Blogs
  const blogsList = document.getElementById('blogsList');
  blogsList.innerHTML = '';
  data.blogs.forEach(blog => {
    const card = document.createElement('div');
    card.className = 'blog-card';
    const imageUrl = blog.image || 'assets/images/default-health.jpg';
    card.innerHTML = `
      <div class="blog-thumb">
        <img src="${imageUrl}" alt="${blog.title}" loading="lazy">
      </div>
      <div class="blog-main">
        <h4 class="blog-title">${blog.title}</h4>
        <p class="blog-desc">${blog.desc}</p>
        <div class="blog-actions">
          <a href="blog.html?id=${blog.id}" class="read-more-btn">Read More</a>
        </div>
      </div>
    `;
    blogsList.appendChild(card);
  });

  // Render Videos
  const videosList = document.getElementById('videosList');
  videosList.innerHTML = '';
  data.videos.forEach(video => {
    const card = document.createElement('div');
    card.className = 'video-card';
    card.innerHTML = `
      <div class="video-wrap">
        <iframe src="https://www.youtube.com/embed/${video.id}" allowfullscreen></iframe>
      </div>
      <div class="video-info">
        <h4 class="video-title">${video.title}</h4>
      </div>
    `;
    videosList.appendChild(card);
  });
}

// ── Recommendation Logic ────────────────────────────────────
function autoSelectHealthTips(findings) {
  if (!findings || !findings.length) return;

  let recommendation = null;

  // Check specific markers for auto-selection
  for (const f of findings) {
    const name = f.name.toLowerCase();
    const isAbnormal = f.status !== 'normal';

    if (isAbnormal) {
      if (name.includes('glucose') || name.includes('sugar') || name.includes('hba1c')) {
        recommendation = 'diabetes';
        break;
      }
      if (name.includes('cholesterol') || name.includes('ldl') || name.includes('triglyceride')) {
        recommendation = 'heart';
        break;
      }
      if (name.includes('hemoglobin') || name.includes('wbc') || name.includes('platelet')) {
        recommendation = 'blood';
        break;
      }
      if (name.includes('creatinine') || name.includes('urea')) {
        // Could be related to blood/hydration
        recommendation = 'blood';
      }
    }
  }

  if (recommendation) {
    const card = document.querySelector(`.body-part-card[data-part="${recommendation}"]`);
    if (card) {
      card.classList.add('recommended');
      selectBodyPart(recommendation);
      
      // Auto scroll to tips section
      setTimeout(() => {
        document.getElementById('healthTipsSection').scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 500);
    }
  }
}

// Attach to window for global access
window.initHealthTips = initHealthTips;
window.autoSelectHealthTips = autoSelectHealthTips;
