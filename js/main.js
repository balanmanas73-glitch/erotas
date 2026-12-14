import { initAmbientParticles } from './ambient-particles.js?v=10';
import { initCupidScene } from './cupid-scene.js?v=10';
import { initFlashlightSystem } from './flashlight.js?v=10';
import { initKeepsakes3D } from './keepsakes-3d.js?v=10';
import { initFloralBorders, playFloralEntrySequence } from './floral-border.js?v=10';
import { initMagicLetter } from './magic-letter.js?v=10';

// ============================================================================
// 1. Multi-Color Rose Borders, Ambient Particles & Flashlight System
// ============================================================================
initFloralBorders();
const ambientCanvas = document.getElementById('ambient-particles');
const particles = initAmbientParticles(ambientCanvas);

const sanctuaryEl = document.getElementById('flashlight-sanctuary');
const confessionCards = Array.from(document.querySelectorAll('.confession-card'));

const flashlight = initFlashlightSystem({
  sanctuaryEl,
  cards: confessionCards,
  countEl: document.getElementById('discovery-count'),
  toggleRoomBtn: document.getElementById('btn-toggle-room-light'),
  headerModeBtn: document.getElementById('btn-flashlight-mode'),
  headerModeLabel: document.getElementById('flashlight-btn-label'),
  onCursorMove(x, y) {
    particles.setCursor(x, y);
  },
});

// ============================================================================
// 2. Act I — Cupid's Bow & Arrow 3D Scene
// ============================================================================
const cupidCanvas = document.getElementById('cupid-canvas');
const cupidRunway = document.getElementById('cupid-act');
const flightFill = document.getElementById('flight-fill');
const flightCaption = document.getElementById('flight-caption');
const shootBtn = document.getElementById('btn-shoot-arrow');
const shootBtnText = document.getElementById('shoot-btn-text');
const replayBtn = document.getElementById('btn-replay-arrow');
const cupidHeadlineWrap = document.getElementById('cupid-headline-wrap');
const cupidScrollCue = document.getElementById('cupid-scroll-cue');

let isSiteUnlocked = false;
let isShooting = false;

function unlockRestOfSite() {
  if (isSiteUnlocked) return;
  isSiteUnlocked = true;
  document.body.classList.remove('cupid-locked');
  cupidScrollCue.hidden = false;
  // Trigger resize so newly visible 3D keepsake canvases compute exact dimensions
  window.dispatchEvent(new Event('resize'));
}

function lockToCupidOpening() {
  isSiteUnlocked = false;
  isShooting = false;
  document.body.classList.add('cupid-locked');
  cupidScrollCue.hidden = true;
  replayBtn.hidden = true;
  shootBtn.disabled = false;
  shootBtnText.textContent = 'Draw & Loose the Arrow';
  cupid.resetArrow();
}

const cupid = initCupidScene(cupidCanvas, cupidRunway, {
  onProgressChange(p) {
    flightFill.style.width = `${Math.round(p * 100)}%`;

    if (p < 0.08) {
      flightCaption.textContent = 'Drag to orbit 3D particles \u2022 Scroll or click to loose';
      cupidHeadlineWrap.style.opacity = '1';
      cupidHeadlineWrap.style.transform = 'translateY(0)';
    } else if (p < 0.26) {
      flightCaption.textContent = 'Drawing back the ivory bowstring...';
      cupidHeadlineWrap.style.opacity = String(Math.max(0.45, 1 - p * 1.5));
    } else if (p < 0.72) {
      flightCaption.textContent = 'Following the arrow across the dark...';
      cupidHeadlineWrap.style.opacity = '0.35';
    } else {
      flightCaption.textContent = 'Bullseye. Opening your light...';
      cupidHeadlineWrap.style.opacity = '0.92';
      replayBtn.hidden = false;
      shootBtnText.textContent = 'Enter Flashlight Sanctuary \u2193';
    }
  },
  onStrike(coords) {
    particles.burstHearts(coords.x, coords.y, 46);
  },
});

function triggerCupidShot() {
  if (isSiteUnlocked) {
    sanctuaryEl.scrollIntoView({ behavior: 'smooth' });
    return;
  }
  if (isShooting) return;
  isShooting = true;
  shootBtn.disabled = true;
  shootBtnText.textContent = 'Following the arrow...';

  cupid.playArrowFlight(() => {
    isShooting = false;

    // Where the reel has the mystery box opening into roses + wreath loader,
    // Cupid's arrow strike blooms the multi-colored radial roses & spins the wreath loader!
    playFloralEntrySequence({
      onUnlock() {
        unlockRestOfSite();
        shootBtn.disabled = false;
        shootBtnText.textContent = 'Enter Flashlight Sanctuary \u2193';
        replayBtn.hidden = false;
        sanctuaryEl.scrollIntoView({ behavior: 'auto' });
      },
      onComplete() {
        const sRect = sanctuaryEl.getBoundingClientRect();
        flashlight.spotlightPoint(window.innerWidth * 0.5, Math.max(200, sRect.top + 320));
      },
    });
  });
}

shootBtn.addEventListener('click', triggerCupidShot);

// Scrolling down while on the locked Cupid opening automatically looses the arrow
window.addEventListener(
  'wheel',
  (e) => {
    if (!isSiteUnlocked && !isShooting && e.deltaY > 14) {
      triggerCupidShot();
    }
  },
  { passive: true }
);

let touchStartY = 0;
window.addEventListener(
  'touchstart',
  (e) => {
    if (e.touches[0]) touchStartY = e.touches[0].clientY;
  },
  { passive: true }
);
window.addEventListener(
  'touchmove',
  (e) => {
    if (!isSiteUnlocked && !isShooting && e.touches[0]) {
      const dy = touchStartY - e.touches[0].clientY;
      if (dy > 28) triggerCupidShot();
    }
  },
  { passive: true }
);

replayBtn.addEventListener('click', () => {
  lockToCupidOpening();
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

document.getElementById('btn-back-to-cupid').addEventListener('click', (e) => {
  e.preventDefault();
  lockToCupidOpening();
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ============================================================================
// 3. Act III & V — Interactive 3D Keepsakes & Finale Sculpture
// ============================================================================
const locketSecretEl = document.getElementById('locket-secret');
const locketBtn = document.getElementById('btn-toggle-locket');
const letterDrawerEl = document.getElementById('letter-drawer');
const envelopeBtn = document.getElementById('btn-toggle-envelope');

function syncLocketUI(isOpen) {
  locketSecretEl.classList.toggle('is-open', isOpen);
  locketBtn.textContent = isOpen ? 'Close Locket' : 'Open Locket';
}

function syncEnvelopeUI(isOpen) {
  letterDrawerEl.classList.toggle('is-open', isOpen);
  envelopeBtn.textContent = isOpen ? 'Fold Letter' : 'Unseal Letter';
}

const keepsakes = initKeepsakes3D({
  locketCanvas: document.getElementById('locket-canvas'),
  envelopeCanvas: document.getElementById('envelope-canvas'),
  eternityCanvas: document.getElementById('eternity-canvas'),
  finaleCanvas: document.getElementById('finale-canvas'),
  onLocketToggle: syncLocketUI,
  onEnvelopeToggle: syncEnvelopeUI,
  onFinalePulse(x, y) {
    particles.burstHearts(x, y, 36);
  },
});

locketBtn.addEventListener('click', () => {
  const next = !keepsakes.isLocketOpen();
  keepsakes.setLocketOpen(next);
  syncLocketUI(next);
});

envelopeBtn.addEventListener('click', () => {
  const next = !keepsakes.isEnvelopeOpen();
  keepsakes.setEnvelopeOpen(next);
  syncEnvelopeUI(next);
});

document.getElementById('btn-pulse-orbit').addEventListener('click', () => {
  keepsakes.pulseOrbit();
});

document.getElementById('btn-heart-shower').addEventListener('click', (e) => {
  keepsakes.pulseFinale();
  const r = e.currentTarget.getBoundingClientRect();
  particles.burstHearts(r.left + r.width * 0.5, r.top - 40, 74);
});

// ============================================================================
// 4. Act III Couple Interaction, Act V Magic Letter & Act VI Poetry/Deck
// ============================================================================
const coupleStage = document.getElementById('couple-stage');
if (coupleStage) {
  const sendCoupleHearts = () => {
    const r = coupleStage.getBoundingClientRect();
    particles.burstHearts(r.left + r.width * 0.5, r.top + r.height * 0.3, 30);
  };
  coupleStage.addEventListener('click', sendCoupleHearts);
  coupleStage.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      sendCoupleHearts();
    }
  });
}

const magicLetter = initMagicLetter({
  runwayEl: document.getElementById('magic-letter'),
  greetingEl: document.getElementById('magic-greeting'),
  bodyEl: document.getElementById('magic-letter-body'),
  signoffEl: document.getElementById('magic-signoff'),
  signFromEl: document.getElementById('magic-sign-from'),
  progressBarEl: document.getElementById('magic-progress-fill'),
  revealAllBtn: document.getElementById('btn-reveal-letter'),
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
      }
    }
  },
  { threshold: 0.2 }
);

document.querySelectorAll('[data-reveal]').forEach((el) => revealObserver.observe(el));

const ADORATION_NOTES = [
  {
    tag: 'Reason 01 \u2022 Cute Truth',
    quote: 'The little smile you try to hide whenever you know you made me blush.',
    foot: 'still melts me every time',
  },
  {
    tag: 'Reason 02 \u2022 Cute Truth',
    quote: 'How even a five-minute errand feels like my favorite scene in a movie when you are beside me.',
    foot: 'my favorite company',
  },
  {
    tag: 'Reason 03 \u2022 Cute Truth',
    quote: 'That you were my very first real love — and somehow still feel brand new every morning.',
    foot: 'my first & my forever',
  },
  {
    tag: 'Reason 04 \u2022 Cute Truth',
    quote: 'How just hearing your voice turns a heavy day quiet again.',
    foot: 'instant safe place',
  },
  {
    tag: 'Reason 05 \u2022 Cute Truth',
    quote: 'Long story short: in every version of my life, my heart still runs straight to you.',
    foot: 'always, effortlessly you',
  },
];

const deckEl = document.getElementById('adoration-deck');
const deckCounterEl = document.getElementById('deck-counter');
let deckIndex = 0;

function renderDeck() {
  deckEl.innerHTML = '';
  const total = ADORATION_NOTES.length;
  deckCounterEl.textContent = `${deckIndex + 1} / ${total}`;

  // Render in reverse visual order so active top card sits last in DOM (highest layer)
  for (let offset = total - 1; offset >= 0; offset--) {
    const idx = (deckIndex + offset) % total;
    const item = ADORATION_NOTES[idx];

    const card = document.createElement('div');
    card.className = 'adoration-card';
    const scale = 1 - offset * 0.045;
    const ty = offset * 12;
    const rot = offset === 0 ? 0 : offset % 2 === 0 ? -2.2 : 2.2;
    const opacity = offset > 3 ? 0 : 1 - offset * 0.14;

    card.style.transform = `translate3d(0, ${ty}px, 0) scale(${scale}) rotate(${rot}deg)`;
    card.style.opacity = String(opacity);
    card.style.zIndex = String(total - offset);

    card.innerHTML = `
      <span class="adoration-card-tag">${item.tag}</span>
      <p class="adoration-card-quote">&ldquo;${item.quote}&rdquo;</p>
      <div class="adoration-card-foot">
        <span>${item.foot}</span>
        <span>&#10084;</span>
      </div>
    `;

    if (offset === 0) {
      attachCardDrag(card);
    }
    deckEl.appendChild(card);
  }
}

function stepDeck(delta) {
  const total = ADORATION_NOTES.length;
  deckIndex = (deckIndex + delta + total) % total;
  renderDeck();
}

function attachCardDrag(card) {
  let startX = 0;
  let dragging = false;
  let dx = 0;

  card.addEventListener('pointerdown', (e) => {
    dragging = true;
    startX = e.clientX;
    dx = 0;
    card.style.transition = 'none';
    card.setPointerCapture(e.pointerId);
  });

  card.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    dx = e.clientX - startX;
    card.style.transform = `translate3d(${dx}px, ${Math.abs(dx) * 0.06}px, 0) rotate(${dx * 0.045}deg)`;
  });

  card.addEventListener('pointerup', () => {
    if (!dragging) return;
    dragging = false;
    card.style.transition = '';

    if (Math.abs(dx) > 65) {
      const dir = dx > 0 ? 1 : -1;
      card.style.transform = `translate3d(${dir * 260}px, 18px, 0) rotate(${dir * 14}deg)`;
      card.style.opacity = '0';
      setTimeout(() => stepDeck(1), 170);
    } else if (Math.abs(dx) < 8) {
      stepDeck(1);
    } else {
      card.style.transform = 'translate3d(0, 0, 0) rotate(0deg)';
    }
  });
}

document.getElementById('btn-next-card').addEventListener('click', () => stepDeck(1));
document.getElementById('btn-prev-card').addEventListener('click', () => stepDeck(-1));
renderDeck();

// ============================================================================
// 5. Personalize Dedication Modal (Saved locally in localStorage)
// ============================================================================
const STORAGE_KEY = 'crimson_ivory_love_dedication_v1';
const modalBackdrop = document.getElementById('personalize-modal');
const inputRecipient = document.getElementById('input-recipient');
const inputSender = document.getElementById('input-sender');
const inputCustomNote = document.getElementById('input-custom-note');

const DEFAULTS = {
  recipient: '',
  sender: '',
  note: 'If you ever wonder how deeply you are loved on an ordinary day: before you, I wandered; with you, I arrived. Thank you for being my first love, and for making every heartbeat feel safe.',
};

function applyPersonalization(data) {
  const rec = (data.recipient || '').trim();
  const snd = (data.sender || '').trim();
  const note = (data.note || '').trim();

  document.getElementById('header-dedication').textContent = rec
    ? `For ${rec}`
    : 'To My First & Always';

  document.getElementById('hero-ribbon').textContent = rec
    ? `For ${rec} \u2014 the love of my life & my very first`
    : 'For the love of my life \u2014 my very first';

  document.getElementById('finale-recipient').textContent = rec || 'my love';
  document.getElementById('letter-body-text').textContent = note || DEFAULTS.note;
  document.getElementById('letter-signature').textContent = snd
    ? `\u2014 Forever yours, ${snd}`
    : '\u2014 Forever yours';

  magicLetter?.setPersonalization({
    recipient: rec,
    sender: snd,
    note: note === DEFAULTS.note ? '' : note,
  });
}

function loadPersonalization() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULTS };
    return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULTS };
  }
}

let currentPersonalization = loadPersonalization();
applyPersonalization(currentPersonalization);

function openModal() {
  inputRecipient.value = currentPersonalization.recipient || '';
  inputSender.value = currentPersonalization.sender || '';
  inputCustomNote.value =
    currentPersonalization.note === DEFAULTS.note ? '' : currentPersonalization.note || '';
  modalBackdrop.hidden = false;
}

function closeModal() {
  modalBackdrop.hidden = true;
}

document.getElementById('btn-personalize').addEventListener('click', openModal);
document.getElementById('btn-close-modal').addEventListener('click', closeModal);
modalBackdrop.addEventListener('click', (e) => {
  if (e.target === modalBackdrop) closeModal();
});

document.getElementById('personalize-form').addEventListener('submit', (e) => {
  e.preventDefault();
  currentPersonalization = {
    recipient: inputRecipient.value.trim(),
    sender: inputSender.value.trim(),
    note: inputCustomNote.value.trim() || DEFAULTS.note,
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(currentPersonalization));
  } catch {
    // Ignore storage quota errors cleanly
  }
  applyPersonalization(currentPersonalization);
  closeModal();
});

document.getElementById('btn-reset-personalize').addEventListener('click', () => {
  currentPersonalization = { ...DEFAULTS };
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
  applyPersonalization(currentPersonalization);
  closeModal();
});
