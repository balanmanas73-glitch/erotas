/**
 * Cursor Flashlight Mode controller:
 * - Smooth spring-lerped global & sanctuary-local spotlight coordinates
 * - Proximity illumination + discovery tracking on confession cards
 * - Global scope cycling: Sanctuary -> Everywhere -> Off
 */
export function initFlashlightSystem({
  sanctuaryEl,
  cards,
  countEl,
  toggleRoomBtn,
  headerModeBtn,
  headerModeLabel,
  onCursorMove = () => {},
}) {
  const rootStyle = document.documentElement.style;

  let targetX = window.innerWidth * 0.5;
  let targetY = window.innerHeight * 0.45;
  let smoothX = targetX;
  let smoothY = targetY;
  let hasPointerMoved = false;

  // Scope modes: 'sanctuary' (default), 'everywhere', 'off'
  let scope = 'sanctuary';
  const discoveredSet = new Set();

  function applyScope(newScope) {
    scope = newScope;
    document.body.dataset.flashlightScope = scope;

    if (scope === 'sanctuary') {
      sanctuaryEl.classList.add('flashlight-active');
      headerModeBtn.setAttribute('aria-pressed', 'true');
      headerModeLabel.textContent = 'Flashlight: Sanctuary';
      toggleRoomBtn.textContent = 'Keep Room Lit';
    } else if (scope === 'everywhere') {
      sanctuaryEl.classList.add('flashlight-active');
      headerModeBtn.setAttribute('aria-pressed', 'true');
      headerModeLabel.textContent = 'Flashlight: Everywhere';
      toggleRoomBtn.textContent = 'Keep Room Lit';
    } else {
      sanctuaryEl.classList.remove('flashlight-active');
      headerModeBtn.setAttribute('aria-pressed', 'false');
      headerModeLabel.textContent = 'Flashlight: Off';
      toggleRoomBtn.textContent = 'Turn On Flashlight';
    }
  }

  function updateDiscoveryUI() {
    const n = discoveredSet.size;
    const total = cards.length;
    countEl.textContent =
      n >= total
        ? `All ${total} confessions illuminated \u2764`
        : `${n} / ${total} confessions lit`;
  }

  function handlePointer(clientX, clientY) {
    if (!hasPointerMoved) {
      hasPointerMoved = true;
      document.body.classList.add('has-pointer');
    }
    targetX = clientX;
    targetY = clientY;
    onCursorMove(clientX, clientY);
  }

  window.addEventListener('pointermove', (e) => {
    handlePointer(e.clientX, e.clientY);
  });

  window.addEventListener(
    'touchmove',
    (e) => {
      if (e.touches[0]) {
        handlePointer(e.touches[0].clientX, e.touches[0].clientY);
      }
    },
    { passive: true }
  );

  // Tapping a card also spotlights & discovers it cleanly (great on touch devices)
  cards.forEach((card, idx) => {
    card.addEventListener('click', () => {
      const r = card.getBoundingClientRect();
      handlePointer(r.left + r.width * 0.5, r.top + r.height * 0.5);
      if (!discoveredSet.has(idx)) {
        discoveredSet.add(idx);
        card.classList.add('is-discovered');
        updateDiscoveryUI();
      }
    });
  });

  toggleRoomBtn.addEventListener('click', () => {
    if (scope === 'off') {
      applyScope('sanctuary');
    } else {
      applyScope('off');
    }
  });

  headerModeBtn.addEventListener('click', () => {
    const next =
      scope === 'sanctuary'
        ? 'everywhere'
        : scope === 'everywhere'
          ? 'off'
          : 'sanctuary';
    applyScope(next);
  });

  // Smooth spring animation loop updating CSS beam vars & card proximity
  function tick() {
    smoothX += (targetX - smoothX) * 0.22;
    smoothY += (targetY - smoothY) * 0.22;

    rootStyle.setProperty('--gx', `${smoothX.toFixed(1)}px`);
    rootStyle.setProperty('--gy', `${smoothY.toFixed(1)}px`);

    const sRect = sanctuaryEl.getBoundingClientRect();
    const localX = smoothX - sRect.left;
    const localY = smoothY - sRect.top;
    sanctuaryEl.style.setProperty('--sx', `${localX.toFixed(1)}px`);
    sanctuaryEl.style.setProperty('--sy', `${localY.toFixed(1)}px`);

    // Check if cursor beam is currently inside or near the sanctuary
    const inSanctuary =
      smoothY >= sRect.top - 120 && smoothY <= sRect.bottom + 120;

    const isBeamActive =
      hasPointerMoved &&
      (scope === 'everywhere' || (scope === 'sanctuary' && inSanctuary));
    document.body.classList.toggle('flashlight-lit', isBeamActive);

    if (inSanctuary && hasPointerMoved) {
      cards.forEach((card, idx) => {
        const cr = card.getBoundingClientRect();
        card.style.setProperty('--lx', `${(smoothX - cr.left).toFixed(1)}px`);
        card.style.setProperty('--ly', `${(smoothY - cr.top).toFixed(1)}px`);

        // Distance from flashlight center to closest point inside card
        const cx = Math.max(cr.left, Math.min(smoothX, cr.right));
        const cy = Math.max(cr.top, Math.min(smoothY, cr.bottom));
        const dist = Math.hypot(smoothX - cx, smoothY - cy);

        const isHit = dist < 130;
        card.classList.toggle('is-lit', isHit);

        if (dist < 85 && !discoveredSet.has(idx)) {
          discoveredSet.add(idx);
          card.classList.add('is-discovered');
          updateDiscoveryUI();
        }
      });
    } else {
      cards.forEach((card) => card.classList.remove('is-lit'));
    }

    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  applyScope('sanctuary');
  updateDiscoveryUI();

  return {
    applyScope,
    spotlightPoint(x, y) {
      handlePointer(x, y);
    },
  };
}
