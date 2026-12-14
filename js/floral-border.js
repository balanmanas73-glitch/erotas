/**
 * Exact reel-inspired watercolor garden rose system:
 * - Entry sequence: expanding full-screen dense watercolor rose mandala -> rotating wreath loader -> dissolve
 * - Border system: individual, large, spaced-out, see-through single watercolor roses in all colors
 */

const SINGLE_ROSES = [
  './assets/flowers/single-mauve.png',
  './assets/flowers/single-blush.png',
  './assets/flowers/single-peach.png',
  './assets/flowers/single-ivory.png',
  './assets/flowers/single-crimson.png',
  './assets/flowers/single-gold.png',
];

const ENTRY_ASSETS = {
  burst: './assets/flowers/burst.png',
  wreath: './assets/flowers/wreath.png',
};

function preloadFloralImages() {
  [...SINGLE_ROSES, ENTRY_ASSETS.burst, ENTRY_ASSETS.wreath, './assets/couple.png'].forEach((src) => {
    const img = new Image();
    img.src = src;
  });
}

/**
 * Plays the exact Reel-inspired Watercolor Rose Mandala Burst + Rotating Wreath Loader
 * right when Cupid's arrow strikes the heart.
 */
export function playFloralEntrySequence({ onUnlock, onComplete } = {}) {
  const existing = document.getElementById('floral-entry-overlay');
  if (existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.id = 'floral-entry-overlay';
  overlay.className = 'floral-entry-overlay';
  overlay.setAttribute('aria-hidden', 'true');

  // Layer 1: Expanding concentric rose cushion filling the screen like the reel
  const burstLayer = document.createElement('div');
  burstLayer.className = 'floral-burst-layer';
  const burstImg = document.createElement('img');
  burstImg.src = ENTRY_ASSETS.burst;
  burstImg.alt = '';
  burstImg.className = 'floral-burst-img';
  burstLayer.appendChild(burstImg);

  // Layer 2: Rotating hollow rose wreath + LOADING label
  const wreathLayer = document.createElement('div');
  wreathLayer.className = 'floral-wreath-layer';
  const wreathSpin = document.createElement('div');
  wreathSpin.className = 'floral-wreath-spin';
  const wreathImg = document.createElement('img');
  wreathImg.src = ENTRY_ASSETS.wreath;
  wreathImg.alt = '';
  wreathSpin.appendChild(wreathImg);

  const wreathLabel = document.createElement('span');
  wreathLabel.className = 'floral-wreath-label';
  wreathLabel.textContent = 'LOADING OUR STORY...';

  wreathLayer.append(wreathSpin, wreathLabel);
  overlay.append(burstLayer, wreathLayer);
  document.body.appendChild(overlay);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      overlay.classList.add('phase-burst');
    });
  });

  // Dissolve burst downward into the spinning wreath & unlock site
  setTimeout(() => {
    overlay.classList.add('phase-wreath');
    onUnlock?.();
  }, 1350);

  // Fade wreath cleanly into the site
  setTimeout(() => {
    overlay.classList.add('phase-exit');
  }, 2450);

  setTimeout(() => {
    overlay.remove();
    onComplete?.();
  }, 3050);
}

/**
 * Places large, individual, spaced, see-through watercolor roses along all four borders.
 */
export function initFloralBorders() {
  preloadFloralImages();

  const frame = document.createElement('div');
  frame.className = 'floral-viewport-frame';
  frame.setAttribute('aria-hidden', 'true');

  // Hand-curated layout of individual big see-through roses around the viewport borders
  // Each rose sits softly along the edges without crowding or forming a solid strip.
  const borderPlacements = [
    // Four generous corner statement roses
    { top: '-28px', left: '-28px', size: 158, rot: -14, src: SINGLE_ROSES[4], opacity: 0.56 },
    { top: '-26px', right: '-26px', size: 156, rot: 16, src: SINGLE_ROSES[2], opacity: 0.56 },
    { bottom: '-28px', left: '-26px', size: 156, rot: 18, src: SINGLE_ROSES[0], opacity: 0.54 },
    { bottom: '-28px', right: '-28px', size: 160, rot: -16, src: SINGLE_ROSES[3], opacity: 0.54 },

    // Left border individual large roses (spaced cleanly between top & bottom corners)
    { top: '30%', left: '-46px', size: 132, rot: 12, src: SINGLE_ROSES[1], opacity: 0.44, hideMobile: true },
    { top: '57%', left: '-42px', size: 136, rot: -18, src: SINGLE_ROSES[5], opacity: 0.42, hideMobile: true },

    // Right border individual large roses
    { top: '29%', right: '-44px', size: 134, rot: -15, src: SINGLE_ROSES[0], opacity: 0.44, hideMobile: true },
    { top: '56%', right: '-46px', size: 132, rot: 20, src: SINGLE_ROSES[4], opacity: 0.42, hideMobile: true },

    // Top & bottom subtle single roses (tucked softly past navbar / cue)
    { top: '-54px', left: '28%', size: 118, rot: -8, src: SINGLE_ROSES[3], opacity: 0.36, hideMobile: true },
    { top: '-52px', right: '26%', size: 116, rot: 14, src: SINGLE_ROSES[5], opacity: 0.36, hideMobile: true },
    { bottom: '-52px', left: '30%', size: 120, rot: 10, src: SINGLE_ROSES[1], opacity: 0.38, hideMobile: true },
    { bottom: '-54px', right: '28%', size: 122, rot: -12, src: SINGLE_ROSES[4], opacity: 0.38, hideMobile: true },
  ];

  borderPlacements.forEach((cfg, idx) => {
    const el = document.createElement('div');
    el.className = `floral-single-rose${cfg.hideMobile ? ' floral-hide-mobile' : ''}`;
    el.style.setProperty('--rose-size', `${cfg.size}px`);
    el.style.setProperty('--rose-rot', `${cfg.rot}deg`);
    el.style.setProperty('--rose-opacity', String(cfg.opacity));
    el.style.animationDelay = `${(-idx * 1.1).toFixed(1)}s`;
    if (cfg.top !== undefined) el.style.top = cfg.top;
    if (cfg.bottom !== undefined) el.style.bottom = cfg.bottom;
    if (cfg.left !== undefined) el.style.left = cfg.left;
    if (cfg.right !== undefined) el.style.right = cfg.right;

    const img = document.createElement('img');
    img.src = cfg.src;
    img.alt = '';
    el.appendChild(img);
    frame.appendChild(el);
  });

  document.body.appendChild(frame);

  // Subtle single see-through corner roses on Magic Letter, Adoration Deck, and Modal
  const cardAccents = [
    { sel: '.adoration-deck-wrap', src: SINGLE_ROSES[4], pos: 'tl' },
    { sel: '.adoration-deck-wrap', src: SINGLE_ROSES[2], pos: 'br' },
    { sel: '.magic-paper-sheet', src: SINGLE_ROSES[1], pos: 'tl' },
    { sel: '.magic-paper-sheet', src: SINGLE_ROSES[3], pos: 'br' },
    { sel: '.modal-card', src: SINGLE_ROSES[0], pos: 'tl' },
  ];

  cardAccents.forEach((cfg) => {
    const target = document.querySelector(cfg.sel);
    if (!target) return;
    const badge = document.createElement('div');
    badge.className = `floral-card-accent floral-card-accent--${cfg.pos}`;
    const img = document.createElement('img');
    img.src = cfg.src;
    img.alt = '';
    badge.appendChild(img);
    target.appendChild(badge);
  });

  // Single centered see-through rose emblem along top border of each chapter
  const chapterSections = document.querySelectorAll(
    '.sanctuary-section, .from-me-section, .keepsakes-section, .magic-letter-runway, .poetry-section, .finale-section'
  );
  chapterSections.forEach((sec, idx) => {
    const crown = document.createElement('div');
    crown.className = 'floral-section-single';
    crown.setAttribute('aria-hidden', 'true');
    const img = document.createElement('img');
    img.src = SINGLE_ROSES[idx % SINGLE_ROSES.length];
    img.alt = '';
    crown.appendChild(img);
    sec.appendChild(crown);
  });
}
