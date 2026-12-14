/**
 * Scroll-driven "Magic Writing Letter":
 * Progressively reveals heartfelt prose word-by-word as the user scrolls,
 * keeping a glowing ivory writing caret at the tip of the newest word.
 */

const DEFAULT_PARAGRAPHS = [
  'I am writing this little note just because you have been on my mind all day long.',
  'Before you, love was just a quiet idea I only saw in passing songs and midnight movies. Then you walked into my life as my very first love, and suddenly every soft lyric started sounding like your laugh.',
  'With you, even the smallest ordinary days feel safe and sacred. You are my favorite person to tell good news to, my gentlest peace at the end of a heavy day, and my absolute dream come true.',
  'No matter how fast the seasons change, a part of my heart will always belong to the very first moment I knew it was you. I love you, endlessly.',
];

export function initMagicLetter({
  runwayEl,
  greetingEl,
  bodyEl,
  signoffEl,
  signFromEl,
  progressBarEl,
  revealAllBtn,
}) {
  let wordSpans = [];
  let caretEl = null;
  let forceComplete = false;
  let customParagraphs = [...DEFAULT_PARAGRAPHS];

  function buildLetterDOM() {
    bodyEl.innerHTML = '';
    wordSpans = [];

    caretEl = document.createElement('span');
    caretEl.className = 'magic-caret';
    caretEl.setAttribute('aria-hidden', 'true');

    customParagraphs.forEach((para) => {
      const p = document.createElement('p');
      p.className = 'magic-para';

      const tokens = para.split(/\s+/).filter(Boolean);
      tokens.forEach((word) => {
        const span = document.createElement('span');
        span.className = 'magic-word';
        span.textContent = word + ' ';
        p.appendChild(span);
        wordSpans.push(span);
      });

      bodyEl.appendChild(p);
    });

    if (wordSpans.length > 0) {
      wordSpans[0].after(caretEl);
    }
  }

  function updateWordsByProgress(p) {
    const total = wordSpans.length;
    if (total === 0) return;

    const writeProgress = forceComplete ? 1 : Math.min(1, Math.max(0, p / 0.84));
    const visibleCount = Math.max(1, Math.round(writeProgress * total));

    for (let i = 0; i < total; i++) {
      wordSpans[i].classList.toggle('is-written', i < visibleCount);
    }

    const lastVisible = wordSpans[Math.min(total - 1, visibleCount - 1)];
    if (lastVisible && caretEl) {
      lastVisible.after(caretEl);
      caretEl.classList.toggle('is-done', visibleCount >= total);
    }

    if (progressBarEl) {
      progressBarEl.style.width = `${Math.round(writeProgress * 100)}%`;
    }

    const showSignoff = forceComplete || p >= 0.82;
    signoffEl.classList.toggle('is-visible', showSignoff);
  }

  function computeProgress() {
    const rect = runwayEl.getBoundingClientRect();
    const scrollable = Math.max(1, rect.height - window.innerHeight);
    return Math.min(1, Math.max(0, -rect.top / scrollable));
  }

  function onScroll() {
    updateWordsByProgress(computeProgress());
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  if (revealAllBtn) {
    revealAllBtn.addEventListener('click', () => {
      forceComplete = !forceComplete;
      revealAllBtn.textContent = forceComplete ? 'Sync With Scroll' : 'Reveal Complete Letter';
      updateWordsByProgress(computeProgress());
    });
  }

  buildLetterDOM();
  updateWordsByProgress(0);

  return {
    setPersonalization({ recipient, sender, note }) {
      greetingEl.textContent = recipient ? `To My Dearest ${recipient},` : 'To My Dearest,';
      signFromEl.textContent = sender ? `From, your forever \u2014 ${sender}` : 'From, your forever';

      if (note && note.trim().length > 0) {
        customParagraphs = [DEFAULT_PARAGRAPHS[0], note.trim(), DEFAULT_PARAGRAPHS[3]];
      } else {
        customParagraphs = [...DEFAULT_PARAGRAPHS];
      }
      buildLetterDOM();
      onScroll();
    },
  };
}
