// Instagram Feed & Live Post Creator Studio Component

const initialPosts = [
  {
    id: 'post-1',
    author: 'paul.design.studio',
    type: 'reels',
    badge: 'VIRAL REEL 🎬',
    title: '5 Design Rules for 10x Instagram Conversions',
    caption: 'Stop creating posts that get scrolled past. Here is how we engineered a 480% engagement boost for our tech startup client.',
    likes: 4210,
    comments: 184,
    hashtags: '#InstagramMarketing #DesignAgency #ViralGrowth',
    gradient: 'linear-gradient(135deg, #6366f1, #a855f7, #ec4899)',
    sticker: '🚀'
  },
  {
    id: 'post-2',
    author: 'paul.design.studio',
    type: 'branding',
    badge: 'BRANDING 🎨',
    title: 'Aura Luxury Identity Case Study',
    caption: 'Modern luxury is minimalistic, sharp, and confident. Swipe to explore the custom typography & vector system built for Aura.',
    likes: 2890,
    comments: 92,
    hashtags: '#BrandIdentity #Typography #LogoDesign',
    gradient: 'linear-gradient(135deg, #0f172a, #334155, #1e293b)',
    sticker: '💎'
  },
  {
    id: 'post-3',
    author: 'paul.design.studio',
    type: 'campaigns',
    badge: 'GAMIFIED CAMPAIGN 🎮',
    title: 'Interactive Web Arcade for Lead Gen',
    caption: 'Why run standard ads when you can build a branded runner game that converts 34% of players into qualified business leads?',
    likes: 5820,
    comments: 310,
    hashtags: '#GamifiedMarketing #WebArcade #ConversionRate',
    gradient: 'linear-gradient(135deg, #10b981, #06b6d4, #3b82f6)',
    sticker: '🎮'
  },
  {
    id: 'post-4',
    author: 'paul.design.studio',
    type: 'reels',
    badge: 'VIRAL REEL 🎬',
    title: 'Algorithm Secrets Revealed for 2026',
    caption: 'The Instagram algorithm prioritizes watch time & saves over simple likes. Here is the framework we use to max out reach.',
    likes: 6730,
    comments: 420,
    hashtags: '#Algorithm2026 #OrganicReach #ContentStrategy',
    gradient: 'linear-gradient(135deg, #f97316, #ef4444, #ec4899)',
    sticker: '🔥'
  }
];

let statePosts = [...initialPosts];
let activeFilter = 'all';

export function initInstagramFeed(showToast) {
  const gridContainer = document.getElementById('instaGrid');
  const filtersContainer = document.getElementById('instaFilters');

  function renderFeed() {
    if (!gridContainer) return;
    gridContainer.innerHTML = '';

    const filtered = statePosts.filter(post => {
      if (activeFilter === 'all') return true;
      return post.type === activeFilter;
    });

    filtered.forEach(post => {
      const card = document.createElement('div');
      card.className = 'insta-post-card';
      card.innerHTML = `
        <div class="insta-card-header">
          <div class="insta-author">
            <div class="author-avatar">P</div>
            <span class="author-name">${post.author}</span>
          </div>
          <span style="font-size: 0.75rem; color: var(--brand-neon); font-weight: 700;">● Active</span>
        </div>

        <div class="insta-card-media" style="background: ${post.gradient}">
          <div class="insta-overlay-badge">${post.badge}</div>
          <div style="text-align: center; color: white; padding: 2rem;">
            <div style="font-size: 3.5rem; margin-bottom: 0.8rem;">${post.sticker}</div>
            <h4 style="font-size: 1.2rem; font-family: var(--font-heading); text-shadow: 0 4px 10px rgba(0,0,0,0.5);">${post.title}</h4>
          </div>
        </div>

        <div class="insta-card-body">
          <div class="insta-actions-row">
            <div class="action-btn-group">
              <button class="insta-act-btn btn-like" data-id="${post.id}">
                ❤️ <span class="likes-count">${post.likes}</span>
              </button>
              <button class="insta-act-btn btn-comment" data-id="${post.id}">
                💬 <span style="font-size: 0.88rem;">${post.comments}</span>
              </button>
            </div>
            <button class="insta-act-btn btn-share" data-id="${post.id}">🔖</button>
          </div>

          <p class="insta-caption"><strong>${post.author}</strong> ${post.caption}</p>
          <div class="insta-hashtags">${post.hashtags}</div>
        </div>
      `;

      gridContainer.appendChild(card);
    });

    // Wire Like Buttons
    gridContainer.querySelectorAll('.btn-like').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = btn.getAttribute('data-id');
        const post = statePosts.find(p => p.id === id);
        if (post) {
          post.likes += 1;
          btn.classList.add('liked');
          btn.querySelector('.likes-count').textContent = post.likes;
          showToast(`❤️ Liked post by ${post.author}!`);
        }
      });
    });

    // Wire Share/Bookmark
    gridContainer.querySelectorAll('.btn-share').forEach(btn => {
      btn.addEventListener('click', () => {
        showToast(`🔖 Post saved to your strategy collection!`);
      });
    });
  }

  // Filter click handlers
  if (filtersContainer) {
    filtersContainer.addEventListener('click', (e) => {
      if (e.target.classList.contains('filter-chip')) {
        filtersContainer.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
        e.target.classList.add('active');
        activeFilter = e.target.getAttribute('data-filter');
        renderFeed();
      }
    });
  }

  renderFeed();
  initStudioEngine(showToast, renderFeed);
}

// Interactive Live Post Creator Studio Engine
function initStudioEngine(showToast, refreshFeed) {
  const canvas = document.getElementById('customPostCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const inputTitle = document.getElementById('studioTitle');
  const inputSubtitle = document.getElementById('studioSubtitle');
  const selectTheme = document.getElementById('studioTheme');
  const stickerGroup = document.getElementById('stickerOptions');
  const btnDownload = document.getElementById('btnDownloadPost');
  const btnPublish = document.getElementById('btnPublishPost');

  let currentSticker = '🚀';

  // Sticker Selector
  if (stickerGroup) {
    stickerGroup.addEventListener('click', (e) => {
      if (e.target.classList.contains('sticker-btn')) {
        stickerGroup.querySelectorAll('.sticker-btn').forEach(b => b.classList.remove('selected'));
        e.target.classList.add('selected');
        currentSticker = e.target.getAttribute('data-sticker');
        drawCanvas();
      }
    });
  }

  function drawCanvas() {
    const width = canvas.width;
    const height = canvas.height;

    // 1. Draw Background Gradient
    let grad;
    const theme = selectTheme.value;

    if (theme === 'insta') {
      grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, '#f09433');
      grad.addColorStop(0.3, '#e6683c');
      grad.addColorStop(0.6, '#dc2743');
      grad.addColorStop(0.8, '#cc2366');
      grad.addColorStop(1, '#bc1888');
    } else if (theme === 'cyber') {
      grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, '#0f172a');
      grad.addColorStop(0.5, '#0284c7');
      grad.addColorStop(1, '#10b981');
    } else if (theme === 'gold') {
      grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, '#090d16');
      grad.addColorStop(0.5, '#1e293b');
      grad.addColorStop(1, '#d97706');
    } else {
      // Coral
      grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, '#4c1d95');
      grad.addColorStop(0.5, '#db2777');
      grad.addColorStop(1, '#f97316');
    }

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // 2. Draw Decorative Glass Ring / Glow
    ctx.save();
    ctx.beginPath();
    ctx.arc(width / 2, height / 2, 220, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.stroke();
    ctx.restore();

    // 3. Draw Header Brand Bar
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.fillRect(0, 0, width, 70);

    ctx.font = 'bold 22px Outfit, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.fillText('PAUL.STUDIO', 30, 44);

    ctx.font = '16px Plus Jakarta Sans, sans-serif';
    ctx.fillStyle = '#10b981';
    ctx.textAlign = 'right';
    ctx.fillText('● Verified Brand', width - 30, 44);

    // 4. Draw Sticker Icon
    ctx.font = '80px sans-serif';
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    ctx.shadowBlur = 15;
    ctx.fillText(currentSticker, width / 2, 230);
    ctx.shadowBlur = 0;

    // 5. Draw Title
    ctx.font = 'bold 36px Outfit, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';

    const titleText = inputTitle.value || 'Your Headline Here';
    wrapText(ctx, titleText, width / 2, 320, width - 80, 44);

    // 6. Draw Subtitle
    ctx.font = '20px Plus Jakarta Sans, sans-serif';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';

    const subText = inputSubtitle.value || 'Your Subtitle Tagline';
    wrapText(ctx, subText, width / 2, 460, width - 100, 28);

    // 7. Draw Watermark Footer
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.fillRect(0, height - 50, width, 50);

    ctx.font = '14px JetBrains Mono, monospace';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.textAlign = 'center';
    ctx.fillText('CREATED WITH PAUL DESIGN STUDIO CANVASES', width / 2, height - 20);
  }

  function wrapText(context, text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    let currentY = y;

    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + ' ';
      const metrics = context.measureText(testLine);
      const testWidth = metrics.width;
      if (testWidth > maxWidth && n > 0) {
        context.fillText(line, x, currentY);
        line = words[n] + ' ';
        currentY += lineHeight;
      } else {
        line = testLine;
      }
    }
    context.fillText(line, x, currentY);
  }

  // Event Listeners for Live Updates
  [inputTitle, inputSubtitle, selectTheme].forEach(el => {
    if (el) el.addEventListener('input', drawCanvas);
  });

  // Download Post
  if (btnDownload) {
    btnDownload.addEventListener('click', () => {
      const link = document.createElement('a');
      link.download = `paul-studio-post-${Date.now()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      showToast('📥 Custom Instagram post downloaded!');
    });
  }

  // Publish to Active Feed
  if (btnPublish) {
    btnPublish.addEventListener('click', () => {
      const newPost = {
        id: `post-${Date.now()}`,
        author: 'community.creator',
        type: 'branding',
        badge: 'STUDIO CREATION 🎨',
        title: inputTitle.value || 'Custom Instagram Post',
        caption: inputSubtitle.value || 'Created using Paul Studio Live Post Creator.',
        likes: 1,
        comments: 0,
        hashtags: '#PaulStudio #CustomContent #InstagramDesign',
        gradient: selectTheme.value === 'cyber' ? 'linear-gradient(135deg, #0284c7, #10b981)' : 'linear-gradient(135deg, #f09433, #dc2743)',
        sticker: currentSticker
      };

      statePosts.unshift(newPost);
      refreshFeed();
      showToast('🚀 Published custom post to active Instagram Feed!');
      document.getElementById('instagram').scrollIntoView({ behavior: 'smooth' });
    });
  }

  // Initial draw
  drawCanvas();
}
