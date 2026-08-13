// ROI & Project Pricing Calculator Component

export function initEstimator(showToast) {
  const sliderPosts = document.getElementById('sliderPosts');
  const sliderReels = document.getElementById('sliderReels');
  const sliderGame = document.getElementById('sliderGame');

  const valPosts = document.getElementById('valPosts');
  const valReels = document.getElementById('valReels');
  const valGame = document.getElementById('valGame');

  const estPrice = document.getElementById('estPrice');
  const estReach = document.getElementById('estReach');
  const estGrowth = document.getElementById('estGrowth');

  const btnLockEstimate = document.getElementById('btnLockEstimate');

  function calculate() {
    if (!sliderPosts || !sliderReels || !sliderGame) return;

    const posts = parseInt(sliderPosts.value, 10);
    const reels = parseInt(sliderReels.value, 10);
    const game = parseInt(sliderGame.value, 10);

    // Update Slider Labels
    valPosts.textContent = `${posts} Posts`;
    valReels.textContent = `${reels} Reels`;
    valGame.textContent = game === 1 ? 'Included (Arcade Game)' : 'Excluded';

    // Calculation Logic
    const basePostCost = 90; // $90 per post
    const baseReelCost = 280; // $280 per reel
    const gameCost = game === 1 ? 750 : 0;

    const totalPrice = (posts * basePostCost) + (reels * baseReelCost) + gameCost;

    // Estimated Metrics
    const minReach = Math.floor((posts * 15000) + (reels * 45000) + (game * 120000));
    const maxReach = Math.floor(minReach * 1.6);

    const minGrowth = Math.floor(minReach * 0.008);
    const maxGrowth = Math.floor(maxReach * 0.012);

    // Update DOM
    if (estPrice) {
      estPrice.innerHTML = `$${totalPrice.toLocaleString()}<span style="font-size: 1rem; color: var(--text-muted);">/mo</span>`;
    }
    if (estReach) {
      estReach.textContent = `${(minReach / 1000).toFixed(0)}K - ${(maxReach / 1000).toFixed(0)}K / mo`;
    }
    if (estGrowth) {
      estGrowth.textContent = `+${minGrowth.toLocaleString()} - +${maxGrowth.toLocaleString()} / mo`;
    }
  }

  [sliderPosts, sliderReels, sliderGame].forEach(slider => {
    if (slider) slider.addEventListener('input', calculate);
  });

  if (btnLockEstimate) {
    btnLockEstimate.addEventListener('click', () => {
      const briefDialog = document.getElementById('briefDialog');
      if (briefDialog) briefDialog.showModal();
      showToast('🔒 Package estimate locked! Complete brief form to reserve slot.');
    });
  }

  calculate();
}
