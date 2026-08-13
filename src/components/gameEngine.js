// Canvas Mini-Game Engine: Instagram Content Rush
import confetti from 'canvas-confetti';

export function initGameEngine(showToast) {
  const canvas = document.getElementById('gameCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  // DOM Elements
  const hudScore = document.getElementById('hudScore');
  const hudHighScore = document.getElementById('hudHighScore');
  const hudLikes = document.getElementById('hudLikes');
  const hudCombo = document.getElementById('hudCombo');

  const startOverlay = document.getElementById('gameStartOverlay');
  const gameOverOverlay = document.getElementById('gameOverOverlay');
  const gameOverSummary = document.getElementById('gameOverSummary');
  const rewardCodeText = document.getElementById('rewardCodeText');

  const btnStart = document.getElementById('btnStartGame');
  const btnRestart = document.getElementById('btnRestartGame');
  const btnPlayAgain = document.getElementById('btnPlayAgain');
  const btnMobileJump = document.getElementById('btnMobileJump');
  const btnClaimReward = document.getElementById('btnClaimReward');
  const btnInstructions = document.getElementById('btnGameInstructions');
  const btnSoundToggle = document.getElementById('btnSoundToggle');

  // Web Audio Context Synthesizer
  let audioCtx = null;
  let sfxEnabled = true;

  function initAudio() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
  }

  function playTone(freq, type, duration) {
    if (!sfxEnabled) return;
    try {
      initAudio();
      if (!audioCtx) return;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

      gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (e) {
      console.warn('Audio play exception:', e);
    }
  }

  function playSound(name) {
    if (name === 'jump') {
      playTone(420, 'square', 0.12);
    } else if (name === 'collect') {
      playTone(880, 'sine', 0.15);
      setTimeout(() => playTone(1200, 'sine', 0.2), 60);
    } else if (name === 'gameover') {
      playTone(200, 'sawtooth', 0.3);
      setTimeout(() => playTone(140, 'sawtooth', 0.4), 200);
    } else if (name === 'win') {
      playTone(523, 'triangle', 0.15);
      setTimeout(() => playTone(659, 'triangle', 0.15), 150);
      setTimeout(() => playTone(784, 'triangle', 0.3), 300);
    }
  }

  // Audio Toggle
  if (btnSoundToggle) {
    btnSoundToggle.addEventListener('click', () => {
      sfxEnabled = !sfxEnabled;
      btnSoundToggle.textContent = sfxEnabled ? '🔊 SFX On' : '🔇 SFX Off';
      showToast(sfxEnabled ? '🔊 Sound FX enabled' : '🔇 Sound FX muted');
    });
  }

  // Canvas roundRect compatibility helper for maximum browser safety
  if (!CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r = 0) {
      if (typeof r === 'number') r = [r, r, r, r];
      const [tl, tr, br, bl] = r;
      this.beginPath();
      this.moveTo(x + tl, y);
      this.lineTo(x + w - tr, y);
      this.quadraticCurveTo(x + w, y, x + w, y + tr);
      this.lineTo(x + w, y + h - br);
      this.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
      this.lineTo(x + bl, y + h);
      this.quadraticCurveTo(x, y + h, x, y + h - bl);
      this.lineTo(x, y + tl);
      this.quadraticCurveTo(x, y, x + tl, y);
      this.closePath();
      return this;
    };
  }

  // Game Constants
  const CANVAS_WIDTH = 960;
  const CANVAS_HEIGHT = 380;
  const GROUND_Y = 320;

  // High Score persistence
  let highScore = parseInt(localStorage.getItem('paul_game_highscore') || '0', 10);
  if (hudHighScore) hudHighScore.textContent = highScore;

  // Game State Variables
  let isRunning = false;
  let isGameOver = false;
  let animFrameId = null;

  let score = 0;
  let likesCollected = 0;
  let comboMultiplier = 1;
  let distance = 0;
  let speed = 6;
  let frameCount = 0;

  // Player Object
  const player = {
    x: 100,
    y: GROUND_Y - 50,
    width: 44,
    height: 50,
    vy: 0,
    gravity: 0.7,
    jumpPower: -13.5,
    onGround: true,
    rotation: 0,
    trail: []
  };

  // Arrays for game entities
  let obstacles = [];
  let collectibles = [];
  let particles = [];
  let clouds = [
    { x: 100, y: 60, speed: 0.5, size: 40 },
    { x: 450, y: 90, speed: 0.8, size: 55 },
    { x: 800, y: 40, speed: 0.4, size: 45 }
  ];

  // Obstacle Types
  const obstacleTemplates = [
    { type: 'algorithm', label: '🤖 ALGORITHM', width: 45, height: 50, color: '#ef4444' },
    { type: 'spambot', label: '👾 SPAM BOT', width: 40, height: 45, color: '#ec4899' },
    { type: 'shadowban', label: '🛑 SHADOW BAN', width: 50, height: 55, color: '#f59e0b' },
    { type: 'hater', label: '💥 HATER', width: 38, height: 40, color: '#8b5cf6' }
  ];

  // Collectible Types
  const collectibleTemplates = [
    { type: 'heart', label: '❤️', points: 50, color: '#ef4444' },
    { type: 'star', label: '⭐️', points: 100, color: '#eab308' },
    { type: 'fire', label: '🔥', points: 150, color: '#f97316' }
  ];

  // Jump Action Trigger
  function triggerJump() {
    if (!isRunning || isGameOver) return;
    if (player.onGround) {
      player.vy = player.jumpPower;
      player.onGround = false;
      playSound('jump');
      createParticles(player.x + player.width / 2, player.y + player.height, '#6366f1', 8);
    }
  }

  // Particle System
  function createParticles(x, y, color, count = 6) {
    for (let i = 0; i < count; i++) {
      particles.push({
        x: x,
        y: y,
        vx: (Math.random() - 0.5) * 5,
        vy: (Math.random() - 0.5) * 5 - 2,
        radius: Math.random() * 4 + 2,
        color: color,
        life: 1,
        decay: Math.random() * 0.05 + 0.02
      });
    }
  }

  // Spawning logic
  function spawnEntities() {
    // Obstacles
    if (frameCount % Math.max(60, 110 - Math.floor(score / 100)) === 0) {
      const template = obstacleTemplates[Math.floor(Math.random() * obstacleTemplates.length)];
      obstacles.push({
        x: CANVAS_WIDTH + 20,
        y: GROUND_Y - template.height,
        width: template.width,
        height: template.height,
        type: template.type,
        label: template.label,
        color: template.color
      });
    }

    // Collectibles
    if (frameCount % 90 === 0 && Math.random() > 0.3) {
      const template = collectibleTemplates[Math.floor(Math.random() * collectibleTemplates.length)];
      const aerialY = GROUND_Y - 90 - Math.random() * 100;
      collectibles.push({
        x: CANVAS_WIDTH + 40,
        y: aerialY,
        width: 30,
        height: 30,
        type: template.type,
        label: template.label,
        points: template.points,
        color: template.color,
        floatOffset: Math.random() * Math.PI * 2
      });
    }
  }

  // Collision Detection Routine (AABB with inner padding for fair hitboxes)
  function checkCollisions() {
    const pBox = {
      left: player.x + 6,
      right: player.x + player.width - 6,
      top: player.y + 6,
      bottom: player.y + player.height
    };

    // Obstacle Collisions
    for (let i = 0; i < obstacles.length; i++) {
      const obs = obstacles[i];
      const oBox = {
        left: obs.x + 4,
        right: obs.x + obs.width - 4,
        top: obs.y + 4,
        bottom: obs.y + obs.height
      };

      if (
        pBox.left < oBox.right &&
        pBox.right > oBox.left &&
        pBox.top < oBox.bottom &&
        pBox.bottom > oBox.top
      ) {
        endGame();
        return;
      }
    }

    // Collectible Collisions
    for (let i = collectibles.length - 1; i >= 0; i--) {
      const col = collectibles[i];
      const cBox = {
        left: col.x,
        right: col.x + col.width,
        top: col.y,
        bottom: col.y + col.height
      };

      if (
        pBox.left < cBox.right &&
        pBox.right > cBox.left &&
        pBox.top < cBox.bottom &&
        pBox.bottom > cBox.top
      ) {
        // Collect sound and points!
        const earned = col.points * comboMultiplier;
        score += earned;
        likesCollected += 1;
        comboMultiplier = Math.min(5, comboMultiplier + 1);

        playSound('collect');
        createParticles(col.x + 15, col.y + 15, col.color, 10);
        collectibles.splice(i, 1);

        // Update HUD
        if (hudScore) hudScore.textContent = score;
        if (hudLikes) hudLikes.textContent = likesCollected;
        if (hudCombo) hudCombo.textContent = `x${comboMultiplier}`;
      }
    }
  }

  // Main Update Cycle
  function update() {
    if (!isRunning || isGameOver) return;
    frameCount++;

    // Speed progression
    speed = 6 + Math.floor(score / 300) * 0.5;

    // Player physics
    player.vy += player.gravity;
    player.y += player.vy;

    if (player.y >= GROUND_Y - player.height) {
      player.y = GROUND_Y - player.height;
      player.vy = 0;
      player.onGround = true;
    }

    // Player trail effect
    if (frameCount % 4 === 0) {
      player.trail.push({ x: player.x, y: player.y, alpha: 0.5 });
      if (player.trail.length > 5) player.trail.shift();
    }
    player.trail.forEach(t => t.alpha -= 0.08);

    // Update Distance
    distance += speed * 0.08;

    // Update Obstacles
    for (let i = obstacles.length - 1; i >= 0; i--) {
      obstacles[i].x -= speed;
      if (obstacles[i].x < -60) {
        obstacles.splice(i, 1);
        score += 10;
        if (hudScore) hudScore.textContent = score;
      }
    }

    // Update Collectibles
    for (let i = collectibles.length - 1; i >= 0; i--) {
      collectibles[i].x -= speed;
      collectibles[i].floatOffset += 0.05;
      if (collectibles[i].x < -40) {
        collectibles.splice(i, 1);
      }
    }

    // Update Particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= p.decay;
      if (p.life <= 0) particles.splice(i, 1);
    }

    // Update Clouds
    clouds.forEach(cloud => {
      cloud.x -= cloud.speed;
      if (cloud.x < -100) cloud.x = CANVAS_WIDTH + 50;
    });

    // Spawn entities & check collisions
    spawnEntities();
    checkCollisions();
  }

  // Main Render Cycle
  function render() {
    // Clear canvas
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // 1. Draw Clouds & Background Elements
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    clouds.forEach(cloud => {
      ctx.beginPath();
      ctx.arc(cloud.x, cloud.y, cloud.size, 0, Math.PI * 2);
      ctx.arc(cloud.x + 25, cloud.y - 10, cloud.size * 0.8, 0, Math.PI * 2);
      ctx.arc(cloud.x + 50, cloud.y, cloud.size * 0.9, 0, Math.PI * 2);
      ctx.fill();
    });

    // 2. Draw Ground Grid & Line
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, CANVAS_HEIGHT - GROUND_Y);

    ctx.strokeStyle = '#6366f1';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    ctx.lineTo(CANVAS_WIDTH, GROUND_Y);
    ctx.stroke();

    // Ground moving grid lines
    ctx.strokeStyle = 'rgba(99, 102, 241, 0.2)';
    ctx.lineWidth = 1;
    const gridOffset = (frameCount * speed) % 40;
    for (let x = -gridOffset; x < CANVAS_WIDTH; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y);
      ctx.lineTo(x - 60, CANVAS_HEIGHT);
      ctx.stroke();
    }

    // 3. Draw Player Trail
    player.trail.forEach(t => {
      if (t.alpha > 0) {
        ctx.fillStyle = `rgba(99, 102, 241, ${t.alpha})`;
        ctx.fillRect(t.x, t.y, player.width, player.height);
      }
    });

    // 4. Draw Player Avatar (Paul Mascot Rocket/Creator)
    ctx.save();
    ctx.translate(player.x + player.width / 2, player.y + player.height / 2);
    if (!player.onGround) {
      ctx.rotate(-0.15);
    }
    
    // Body Glass Card
    ctx.fillStyle = '#6366f1';
    ctx.beginPath();
    ctx.roundRect(-player.width / 2, -player.height / 2, player.width, player.height, 12);
    ctx.fill();

    // Border Glow
    ctx.strokeStyle = '#ec4899';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Mascot Emoji Face
    ctx.font = '24px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🚀', 0, 0);

    ctx.restore();

    // 5. Draw Obstacles
    obstacles.forEach(obs => {
      ctx.save();
      ctx.fillStyle = obs.color;
      ctx.beginPath();
      ctx.roundRect(obs.x, obs.y, obs.width, obs.height, 8);
      ctx.fill();

      // Border highlight
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Label Icon
      ctx.font = '20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(obs.label.split(' ')[0], obs.x + obs.width / 2, obs.y + obs.height / 2 + 6);
      ctx.restore();
    });

    // 6. Draw Collectibles
    collectibles.forEach(col => {
      ctx.save();
      const hoverY = col.y + Math.sin(col.floatOffset) * 6;
      ctx.font = '26px sans-serif';
      ctx.textAlign = 'center';
      ctx.shadowColor = col.color;
      ctx.shadowBlur = 12;
      ctx.fillText(col.label, col.x + col.width / 2, hoverY + col.height / 2);
      ctx.restore();
    });

    // 7. Draw Particles
    particles.forEach(p => {
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.life;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    });

    // 8. Distance HUD inside canvas
    ctx.font = 'bold 14px JetBrains Mono, monospace';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.textAlign = 'left';
    ctx.fillText(`DISTANCE: ${Math.floor(distance)}m`, 20, 30);
  }

  // Main Game Loop
  function gameLoop() {
    update();
    render();
    if (isRunning && !isGameOver) {
      animFrameId = requestAnimationFrame(gameLoop);
    }
  }

  // Start / Restart Engine
  function startGame() {
    initAudio();
    isRunning = true;
    isGameOver = false;

    score = 0;
    likesCollected = 0;
    comboMultiplier = 1;
    distance = 0;
    speed = 6;
    frameCount = 0;

    player.y = GROUND_Y - player.height;
    player.vy = 0;
    player.onGround = true;

    obstacles = [];
    collectibles = [];
    particles = [];

    if (hudScore) hudScore.textContent = '0';
    if (hudLikes) hudLikes.textContent = '0';
    if (hudCombo) hudCombo.textContent = 'x1';

    if (startOverlay) startOverlay.classList.add('hidden');
    if (gameOverOverlay) gameOverOverlay.classList.add('hidden');

    if (animFrameId) cancelAnimationFrame(animFrameId);
    animFrameId = requestAnimationFrame(gameLoop);
  }

  function endGame() {
    isGameOver = true;
    isRunning = false;
    playSound('gameover');

    // Calculate high score
    if (score > highScore) {
      highScore = score;
      localStorage.setItem('paul_game_highscore', highScore.toString());
      if (hudHighScore) hudHighScore.textContent = highScore;
      playSound('win');
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    }

    // Determine Discount Code
    let promoCode = 'STARTUP10';
    if (score >= 1500) {
      promoCode = 'VIRAL50';
    } else if (score >= 500) {
      promoCode = 'VIRAL25';
    }

    if (gameOverSummary) {
      gameOverSummary.textContent = `Distance: ${Math.floor(distance)}m | Score: ${score} | Likes Collected: ${likesCollected}`;
    }
    if (rewardCodeText) {
      rewardCodeText.textContent = promoCode;
    }

    if (gameOverOverlay) gameOverOverlay.classList.remove('hidden');
  }

  // Wire Controls & Input Listeners
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
      // Prevent page scrolling on Space/ArrowUp when game canvas is active
      const gameRect = canvas.getBoundingClientRect();
      if (gameRect.top < window.innerHeight && gameRect.bottom > 0) {
        e.preventDefault();
      }
      triggerJump();
    }
  });

  // Touch / Pointer controls directly on canvas
  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    triggerJump();
  });

  // Mobile Jump Button
  if (btnMobileJump) {
    const handleMobileJump = (e) => {
      e.preventDefault();
      triggerJump();
    };
    btnMobileJump.addEventListener('pointerdown', handleMobileJump);
    btnMobileJump.addEventListener('click', handleMobileJump);
  }

  // Overlay Buttons
  if (btnStart) btnStart.addEventListener('click', startGame);
  if (btnRestart) btnRestart.addEventListener('click', startGame);
  if (btnPlayAgain) btnPlayAgain.addEventListener('click', startGame);

  if (btnInstructions) {
    btnInstructions.addEventListener('click', () => {
      showToast('🎮 Space/Tap to Jump over Bots! Collect Hearts ❤️ for multipliers!');
    });
  }

  if (btnClaimReward) {
    btnClaimReward.addEventListener('click', () => {
      const code = rewardCodeText ? rewardCodeText.textContent : 'VIRAL25';
      const promoInput = document.getElementById('clientPromoCode');
      if (promoInput) promoInput.value = code;

      const briefDialog = document.getElementById('briefDialog');
      if (briefDialog) briefDialog.showModal();

      if (gameOverOverlay) gameOverOverlay.classList.add('hidden');
      showToast(`🎁 Reward code ${code} applied to your brief!`);
    });
  }

  // Initial draw to render background scene before start
  render();
}
