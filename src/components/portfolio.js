// Portfolio & Case Studies Component

const projectsData = [
  {
    id: 'proj-1',
    category: 'branding',
    title: 'Aura Luxury Apparel',
    tag: 'BRANDING & PACKAGING',
    summary: 'Full brand identity overhaul including typography, 3D product renders, and Instagram visual guidelines.',
    stats: '📈 +450% Engagement | 🚀 1.2M Reach',
    imageBg: 'linear-gradient(135deg, #4f46e5, #ec4899)',
    fullStory: `
      <h4>Client Challenge</h4>
      <p>Aura Apparel needed to transition from a generic e-commerce store into a high-end luxury fashion brand recognized across Instagram.</p>
      <h4>Our Solution</h4>
      <p>We crafted a bold dark-mode brand identity system, dynamic custom typography, and 12 high-converting Instagram reel templates.</p>
      <h4>Key Deliverables</h4>
      <ul>
        <li>Vector Logo System & Brand Book</li>
        <li>Custom 3D Product Mockups</li>
        <li>30-Day Instagram Content Calendar</li>
      </ul>
    `
  },
  {
    id: 'proj-2',
    category: 'instagram',
    title: 'Fintech NeoBank Viral Growth',
    tag: 'INSTAGRAM CAMPAIGN',
    summary: 'Viral infographics and reel campaign that generated over 2.4 Million organic views in 45 days.',
    stats: '🔥 2.4M Views | 💬 14k Comments',
    imageBg: 'linear-gradient(135deg, #10b981, #06b6d4)',
    fullStory: `
      <h4>Client Challenge</h4>
      <p>Fintech startup wanted to lower customer acquisition cost (CAC) through organic social channels instead of paid ads.</p>
      <h4>Our Solution</h4>
      <p>Designed motion-graphics reel series explaining complex financial topics in 15-second digestible clips.</p>
      <h4>Key Deliverables</h4>
      <ul>
        <li>15 High-Definition Motion Reels</li>
        <li>Hashtag & SEO Strategy Blueprint</li>
        <li>Community Growth Automation Setup</li>
      </ul>
    `
  },
  {
    id: 'proj-3',
    category: 'gamified',
    title: 'CyberRunner Product Launch',
    tag: 'GAMIFIED CAMPAIGN',
    summary: 'Branded web arcade mini-game built for a product launch, achieving a 38% conversion rate to email signup.',
    stats: '🎮 42k Game Plays | 📧 16k Leads',
    imageBg: 'linear-gradient(135deg, #f59e0b, #ef4444)',
    fullStory: `
      <h4>Client Challenge</h4>
      <p>Launching a new gaming accessory line required an unforgettable pre-launch campaign that engaged Gen-Z audiences.</p>
      <h4>Our Solution</h4>
      <p>Built a custom canvas runner game with instant score discounts. Players competed for top leaderboard positions.</p>
      <h4>Key Deliverables</h4>
      <ul>
        <li>HTML5 Canvas Mini-Game Engine</li>
        <li>Live Leaderboard & Discount API Integration</li>
        <li>Social Sharing Virality Loop</li>
      </ul>
    `
  }
];

export function initPortfolio(showToast) {
  const gridContainer = document.getElementById('portfolioGrid');
  const filterContainer = document.getElementById('portfolioFilters');
  const dialog = document.getElementById('portfolioDialog');
  const dialogBody = document.getElementById('portfolioDialogBody');

  let activeCategory = 'all';

  function renderPortfolio() {
    if (!gridContainer) return;
    gridContainer.innerHTML = '';

    const filtered = projectsData.filter(item => {
      if (activeCategory === 'all') return true;
      return item.category === activeCategory;
    });

    filtered.forEach(item => {
      const card = document.createElement('div');
      card.className = 'portfolio-card';
      card.innerHTML = `
        <div class="portfolio-thumb" style="background: ${item.imageBg}">
          <div class="portfolio-thumb-placeholder">🎨</div>
        </div>
        <div class="portfolio-info">
          <span class="portfolio-tag">${item.tag}</span>
          <h3 class="portfolio-title">${item.title}</h3>
          <p style="font-size: 0.9rem; color: var(--text-muted);">${item.summary}</p>
          <div class="portfolio-stats">${item.stats}</div>
        </div>
      `;

      card.addEventListener('click', () => {
        openProjectModal(item);
      });

      gridContainer.appendChild(card);
    });
  }

  function openProjectModal(item) {
    if (!dialog || !dialogBody) return;
    dialogBody.innerHTML = `
      <button class="modal-close-btn" id="btnClosePortModal">&times;</button>
      <span class="tag" style="color: var(--brand-neon);">${item.tag}</span>
      <h3 style="font-size: 2.2rem; margin: 0.4rem 0 1rem;">${item.title}</h3>
      <div style="font-weight: 700; color: var(--brand-primary); margin-bottom: 1.5rem;">${item.stats}</div>
      <div style="color: var(--text-muted); font-size: 1rem; line-height: 1.7;">
        ${item.fullStory}
      </div>
      <button class="btn btn-primary btn-lg" style="margin-top: 1.8rem; width: 100%;" id="btnBookSimilar">
        Book Similar Campaign 🚀
      </button>
    `;

    dialog.showModal();

    const btnClose = dialogBody.querySelector('#btnClosePortModal');
    if (btnClose) btnClose.addEventListener('click', () => dialog.close());

    const btnBook = dialogBody.querySelector('#btnBookSimilar');
    if (btnBook) {
      btnBook.addEventListener('click', () => {
        dialog.close();
        const briefDialog = document.getElementById('briefDialog');
        if (briefDialog) briefDialog.showModal();
      });
    }
  }

  if (filterContainer) {
    filterContainer.addEventListener('click', (e) => {
      if (e.target.classList.contains('filter-chip')) {
        filterContainer.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
        e.target.classList.add('active');
        activeCategory = e.target.getAttribute('data-filter');
        renderPortfolio();
      }
    });
  }

  renderPortfolio();
}
