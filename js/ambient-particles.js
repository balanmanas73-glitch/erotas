/**
 * Ambient 2D canvas particle field: warm ivory stardust motes & burst hearts
 * reacting softly to cursor position and Cupid / Finale celebrations.
 */
export function initAmbientParticles(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return { burstHearts: () => {}, setCursor: () => {} };

  let width = 0;
  let height = 0;
  let dpr = 1;
  let cursorX = window.innerWidth * 0.5;
  let cursorY = window.innerHeight * 0.5;

  const ambientMotes = [];
  const burstParticles = [];
  const MOTE_COUNT = 54;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  for (let i = 0; i < MOTE_COUNT; i++) {
    ambientMotes.push({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.9 + Math.random() * 2.1,
      vy: -(0.12 + Math.random() * 0.32),
      vx: (Math.random() - 0.5) * 0.18,
      alpha: 0.14 + Math.random() * 0.42,
      phase: Math.random() * Math.PI * 2,
      isHeart: i % 9 === 0,
    });
  }

  function drawMiniHeart(x, y, size, rotation, alpha, fillStyle, glow = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    if (glow) {
      ctx.shadowColor = 'rgba(253, 247, 235, 0.72)';
      ctx.shadowBlur = 10;
    }
    ctx.fillStyle = fillStyle;
    ctx.beginPath();
    const s = size;
    ctx.moveTo(0, s * 0.35);
    ctx.bezierCurveTo(s * 0.25, -s * 0.4, s * 1.15, -s * 0.2, s * 1.0, s * 0.48);
    ctx.bezierCurveTo(s * 0.9, s * 0.9, s * 0.3, s * 1.15, 0, s * 1.45);
    ctx.bezierCurveTo(-s * 0.3, s * 1.15, -s * 0.9, s * 0.9, -s * 1.0, s * 0.48);
    ctx.bezierCurveTo(-s * 1.15, -s * 0.2, -s * 0.25, -s * 0.4, 0, s * 0.35);
    ctx.fill();
    ctx.restore();
  }

  function burstHearts(originX, originY, count = 48) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const speed = 2.1 + Math.random() * 5.8;
      burstParticles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.6,
        size: 5.5 + Math.random() * 6.2,
        rotation: (Math.random() - 0.5) * 0.8,
        vRot: (Math.random() - 0.5) * 0.05,
        life: 1,
        decay: 0.0055 + Math.random() * 0.006,
        isHeart: Math.random() > 0.2,
        color: Math.random() > 0.25 ? '#fdf7eb' : '#ecd6b3',
      });
    }
  }

  let tick = 0;
  function animate() {
    tick += 0.016;
    ctx.clearRect(0, 0, width, height);

    // Ambient warm ivory motes gently pulled/illuminated near cursor
    for (const m of ambientMotes) {
      m.y += m.vy;
      m.x += m.vx + Math.sin(tick + m.phase) * 0.14;

      if (m.y < -20) m.y = height + 20;
      if (m.x < -20) m.x = width + 20;
      if (m.x > width + 20) m.x = -20;

      const dist = Math.hypot(m.x - cursorX, m.y - cursorY);
      const nearBoost = dist < 240 ? (1 - dist / 240) * 0.55 : 0;
      const alpha = Math.min(0.92, m.alpha + nearBoost);

      if (m.isHeart) {
        drawMiniHeart(m.x, m.y, m.r * 2.1, Math.sin(tick + m.phase) * 0.18, alpha * 0.8, '#f3e6cf');
      } else {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#fdf7eb';
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r + nearBoost * 1.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Burst hearts & sparks
    for (let i = burstParticles.length - 1; i >= 0; i--) {
      const p = burstParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.045; // soft gravity
      p.vx *= 0.988;
      p.rotation += p.vRot;
      p.life -= p.decay;

      if (p.life <= 0) {
        burstParticles.splice(i, 1);
        continue;
      }

      if (p.isHeart) {
        drawMiniHeart(p.x, p.y, p.size, p.rotation, Math.min(1, p.life * 1.05), p.color, true);
      } else {
        ctx.save();
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.42, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);

  return {
    burstHearts,
    setCursor(x, y) {
      cursorX = x;
      cursorY = y;
    },
  };
}
