/**
 * app.js — Mother's Day Interactive Logic
 * ─────────────────────────────────────────
 * Sections:
 *  1. Confetti Engine
 *  2. Ambient Petals
 *  3. Ambient Balloons
 *  4. Card Reveal / Close
 *  5. Heart Shower
 *  6. Balloon Burst
 *  7. Sparkle Trail
 *  8. Scroll Reveal (IntersectionObserver)
 *  9. Init
 */

'use strict';

/* ══════════════════════════════
   1. CONFETTI ENGINE
══════════════════════════════ */
const ConfettiEngine = (() => {
  const canvas = document.getElementById('confetti-canvas');
  const ctx    = canvas.getContext('2d');
  let pieces   = [];
  let frameId  = null;

  const COLORS = [
    '#b8304f', '#f2a0ba', '#b8832a',
    '#7a9e6e', '#f5d5df', '#e05c7a',
    '#ffd6e0', '#a8d8a8'
  ];

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function spawn(count, cx, cy) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 4 + Math.random() * 9;
      pieces.push({
        x:        cx ?? canvas.width  / 2,
        y:        cy ?? canvas.height / 3,
        vx:       Math.cos(angle) * speed,
        vy:       Math.sin(angle) * speed - 5,
        w:        8  + Math.random() * 9,
        h:        4  + Math.random() * 5,
        color:    COLORS[Math.floor(Math.random() * COLORS.length)],
        rot:      Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.26,
        alpha:    1,
        gravity:  0.28 + Math.random() * 0.14,
        life:     1
      });
    }
    if (!frameId) tick();
  }

  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces = pieces.filter(p => p.alpha > 0.01);

    for (const p of pieces) {
      p.vy  += p.gravity;
      p.x   += p.vx;
      p.y   += p.vy;
      p.rot += p.rotSpeed;
      p.life -= 0.013;
      p.alpha = Math.min(1, p.life * 2);

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }

    if (pieces.length > 0) {
      frameId = requestAnimationFrame(tick);
    } else {
      frameId = null;
    }
  }

  resize();
  window.addEventListener('resize', resize);

  return { spawn };
})();


/* ══════════════════════════════
   2. AMBIENT PETALS
══════════════════════════════ */
(function spawnAmbientPetals() {
  const layer  = document.getElementById('petalLayer');
  const colors = ['#f2a0ba', '#f5d5df', '#fce4ec', '#ffd6e0', '#ffb3c6'];

  for (let i = 0; i < 20; i++) {
    const petal = document.createElement('div');
    petal.className = 'petal';
    petal.style.left            = `${Math.random() * 100}%`;
    petal.style.background      = colors[Math.floor(Math.random() * colors.length)];
    petal.style.animationDuration  = `${7 + Math.random() * 9}s`;
    petal.style.animationDelay     = `${Math.random() * 11}s`;
    petal.style.transform       = `rotate(${Math.random() * 360}deg)`;
    petal.style.width           = `${8  + Math.random() * 10}px`;
    petal.style.height          = `${12 + Math.random() * 10}px`;
    layer.appendChild(petal);
  }
})();


/* ══════════════════════════════
   3. AMBIENT BALLOONS
══════════════════════════════ */
(function spawnAmbientBalloons() {
  const layer  = document.getElementById('balloonLayer');
  const colors = ['#b8304f', '#f2a0ba', '#b8832a', '#7a9e6e', '#e05c7a', '#ffd6e0'];

  for (let i = 0; i < 9; i++) {
    const balloon = document.createElement('div');
    balloon.className = 'balloon';
    const color = colors[Math.floor(Math.random() * colors.length)];
    balloon.style.left              = `${5 + Math.random() * 90}%`;
    balloon.style.background        = color;
    balloon.style.color             = color;
    balloon.style.animationDuration = `${12 + Math.random() * 11}s`;
    balloon.style.animationDelay    = `${Math.random() * 15}s`;
    balloon.style.width             = `${36 + Math.random() * 22}px`;
    balloon.style.height            = `${48 + Math.random() * 26}px`;
    layer.appendChild(balloon);
  }
})();


/* ══════════════════════════════
   4. CARD REVEAL / CLOSE
══════════════════════════════ */
const CardReveal = (() => {
  function revealCard(card) {
    if (card.classList.contains('revealed')) return;
    card.classList.add('revealed');

    const rect   = card.getBoundingClientRect();
    const cx     = rect.left + rect.width  / 2;
    const cy     = rect.top  + rect.height / 2;
    const effect = card.dataset.effect;

    switch (effect) {
      case 'confetti': ConfettiEngine.spawn(90, cx, cy); break;
      case 'hearts':   HeartShower.burst(cx, cy, 20);   break;
      case 'balloons': BalloonBurst.spawn(cx, cy);       break;
    }
  }

  function closeCard(cardId) {
    const card = document.getElementById(cardId);
    if (card) card.classList.remove('revealed');
  }

  // Wire up all phrase cards (click + keyboard)
  document.querySelectorAll('.phrase-card').forEach(card => {
    card.addEventListener('click', () => revealCard(card));
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        revealCard(card);
      }
    });
  });

  // Wire up all close buttons
  document.querySelectorAll('.reveal-close').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      closeCard(btn.dataset.card);
    });
  });
})();


/* ══════════════════════════════
   5. LIGHTBOX
══════════════════════════════ */
const Lightbox = (() => {
  // Build the overlay DOM once
  const overlay = document.createElement('div');
  overlay.className = 'lightbox-overlay';
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-label', 'Photo lightbox');

  const img = document.createElement('img');
  img.className = 'lightbox-img';
  img.alt = '';

  const closeBtn = document.createElement('button');
  closeBtn.className = 'lightbox-close';
  closeBtn.setAttribute('aria-label', 'Close photo');
  closeBtn.textContent = '✕';

  overlay.appendChild(img);
  overlay.appendChild(closeBtn);
  document.body.appendChild(overlay);

  function open(src, alt) {
    img.src = src;
    img.alt = alt || '';
    overlay.classList.add('lightbox-overlay--visible');
    document.body.classList.add('lightbox-open');
    closeBtn.focus();
  }

  function close() {
    overlay.classList.remove('lightbox-overlay--visible');
    document.body.classList.remove('lightbox-open');
    img.src = '';
  }

  // Close on overlay background click
  overlay.addEventListener('click', e => {
    if (e.target === overlay) close();
  });

  // Close button
  closeBtn.addEventListener('click', close);

  // Close on Escape
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') close();
  });

  // Wire up all reveal-img-wrapper images (delegated, works even after reveal)
  document.addEventListener('click', e => {
    const wrapper = e.target.closest('.reveal-img-wrapper');
    if (!wrapper) return;
    const photo = wrapper.querySelector('img');
    if (!photo) return;
    e.stopPropagation();
    open(photo.src, photo.alt);
  });

  return { open, close };
})();


/* ══════════════════════════════
   6. HEART SHOWER
══════════════════════════════ */
const HeartShower = (() => {
  const EMOJIS = ['❤️','🧡','💛','💚','💙','💜','🩷','🤍','💗','💖','💝'];

  function burst(x, y, count = 18) {
    ConfettiEngine.spawn(55, x, y);

    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const el = document.createElement('div');
        el.className   = 'floating-heart';
        el.textContent = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
        el.style.left           = `${x + (Math.random() - 0.5) * 110}px`;
        el.style.top            = `${y}px`;
        el.style.fontSize       = `${1 + Math.random()}rem`;
        el.style.animationDuration = `${1.5 + Math.random() * 1.2}s`;
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 2900);
      }, i * 65);
    }
  }

  // Wire up the hearts button
  const btn = document.getElementById('heartsBtn');
  if (btn) {
    btn.addEventListener('click', e => burst(e.clientX, e.clientY));
  }

  return { burst };
})();


/* ══════════════════════════════
   7. BALLOON BURST
══════════════════════════════ */
const BalloonBurst = (() => {
  const BALLOON_EMOJI = '🎈';

  function spawn(cx, cy) {
    for (let i = 0; i < 8; i++) {
      setTimeout(() => {
        const b = document.createElement('div');
        b.className   = 'floating-heart';          // reuses same float animation
        b.textContent = BALLOON_EMOJI;
        b.style.left            = `${cx + (Math.random() - 0.5) * 130}px`;
        b.style.top             = `${cy}px`;
        b.style.fontSize        = `${1.5 + Math.random() * 0.9}rem`;
        b.style.animationDuration = `${1.8 + Math.random()}s`;
        document.body.appendChild(b);
        setTimeout(() => b.remove(), 3100);
      }, i * 85);
    }
  }

  return { spawn };
})();


/* ══════════════════════════════
   7. SPARKLE TRAIL
══════════════════════════════ */
(function initSparkleTrail() {
  const COLORS = ['#b8304f', '#f2a0ba', '#b8832a', '#7a9e6e', '#ffd6e0'];
  let lastTime  = 0;
  const THROTTLE = 55; // ms

  document.addEventListener('mousemove', e => {
    const now = Date.now();
    if (now - lastTime < THROTTLE) return;
    lastTime = now;

    const s = document.createElement('div');
    s.className    = 'sparkle';
    s.style.left   = `${e.clientX}px`;
    s.style.top    = `${e.clientY}px`;
    s.style.background = COLORS[Math.floor(Math.random() * COLORS.length)];
    s.style.width  = `${4 + Math.random() * 6}px`;
    s.style.height = s.style.width;
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 920);
  });
})();


/* ══════════════════════════════
   8. SCROLL REVEAL
══════════════════════════════ */
(function initScrollReveal() {
  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );

  document.querySelectorAll('.reveal-on-scroll').forEach(el => observer.observe(el));
})();


/* ══════════════════════════════
   9. INIT — Opening confetti burst
══════════════════════════════ */
window.addEventListener('load', () => {
  setTimeout(() => {
    ConfettiEngine.spawn(130, window.innerWidth / 2, window.innerHeight / 4);
  }, 1900);
});