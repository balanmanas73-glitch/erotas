import * as THREE from 'three';
import {
  getIvoryParticleTexture,
  pickIvoryColor,
  buildIvoryParticleHeart,
  sampleCurveParticles,
} from './shared-3d.js?v=10';

/**
 * Helper: builds a THREE.Points object from an array of { x, y, z, r, g, b } samples
 * and preserves basePositions + random phases for organic 3D particle shimmer.
 */
function pointsFromSamples(samples, size = 0.055, opacity = 0.92) {
  const count = samples.length;
  const pos = new Float32Array(count * 3);
  const base = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const phases = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const s = samples[i];
    const i3 = i * 3;
    pos[i3] = base[i3] = s.x;
    pos[i3 + 1] = base[i3 + 1] = s.y;
    pos[i3 + 2] = base[i3 + 2] = s.z;
    col[i3] = s.r;
    col[i3 + 1] = s.g;
    col[i3 + 2] = s.b;
    phases[i] = Math.random() * Math.PI * 2;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));

  const mat = new THREE.PointsMaterial({
    size,
    map: getIvoryParticleTexture(),
    vertexColors: true,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  });

  const points = new THREE.Points(geo, mat);
  points.userData = { basePositions: base, phases, count };
  return points;
}

/**
 * Applies gentle 3D floating shimmer to a particle cloud's positions.
 */
function animateParticleShimmer(points, time, amp = 0.016, speed = 2.0) {
  const { basePositions, phases, count } = points.userData;
  const attr = points.geometry.attributes.position;
  const arr = attr.array;
  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const ph = phases[i];
    arr[i3] = basePositions[i3] + Math.sin(time * speed + ph) * amp;
    arr[i3 + 1] = basePositions[i3 + 1] + Math.cos(time * (speed * 0.85) + ph * 1.3) * amp;
    arr[i3 + 2] = basePositions[i3 + 2] + Math.sin(time * (speed * 0.7) + ph * 0.7) * amp;
  }
  attr.needsUpdate = true;
}

/**
 * Act I: Pure 3D Particle Motion Cupid, Bow, Bowstring, Flying Arrow & Heart.
 * All particles rendered strictly in warm ivory cream tones over deep crimson burgundy.
 */
export function initCupidScene(canvas, runwayEl, callbacks = {}) {
  const {
    onProgressChange = () => {},
    onStrike = () => {},
  } = callbacks;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 100);
  camera.position.set(0, 0.35, 7.8);

  const diorama = new THREE.Group();
  diorama.position.y = 0.78;
  scene.add(diorama);

  const tmpColor = new THREE.Color();

  // --------------------------------------------------------------------------
  // 0. Atmospheric 3D Ivory Stardust Depth Cloud
  // --------------------------------------------------------------------------
  const ambientSamples = [];
  for (let i = 0; i < 360; i++) {
    pickIvoryColor(tmpColor, i);
    ambientSamples.push({
      x: (Math.random() - 0.5) * 11.5,
      y: (Math.random() - 0.5) * 6.2,
      z: (Math.random() - 0.5) * 5.2,
      r: tmpColor.r,
      g: tmpColor.g,
      b: tmpColor.b,
    });
  }
  const ambientCloud = pointsFromSamples(ambientSamples, 0.045, 0.48);
  diorama.add(ambientCloud);

  // --------------------------------------------------------------------------
  // 1. Ethereal 3D Particle Cupid Archer (left at x = -2.25)
  // --------------------------------------------------------------------------
  const cupidGroup = new THREE.Group();
  cupidGroup.position.set(-2.25, 0.2, 0.06);
  diorama.add(cupidGroup);

  const bodySamples = [];

  // Head particle shell (poised spherical outline)
  for (let i = 0; i < 190; i++) {
    const u = Math.random();
    const v = Math.random();
    const theta = u * Math.PI * 2;
    const phi = Math.acos(2 * v - 1);
    const rad = 0.24 * (Math.random() < 0.72 ? 0.96 + Math.random() * 0.08 : Math.random() * 0.85);
    pickIvoryColor(tmpColor, i);
    bodySamples.push({
      x: 0.02 + rad * Math.sin(phi) * Math.cos(theta),
      y: 0.52 + rad * Math.cos(phi),
      z: rad * Math.sin(phi) * Math.sin(theta),
      r: tmpColor.r,
      g: tmpColor.g,
      b: tmpColor.b,
    });
  }

  // Halo ring above head
  for (let i = 0; i < 110; i++) {
    const a = (i / 110) * Math.PI * 2;
    const rx = 0.25 + (Math.random() - 0.5) * 0.025;
    const rz = 0.22 + (Math.random() - 0.5) * 0.025;
    pickIvoryColor(tmpColor, i);
    bodySamples.push({
      x: Math.cos(a) * rx,
      y: 0.92 + Math.sin(a) * 0.04,
      z: Math.sin(a) * rz,
      r: tmpColor.r,
      g: tmpColor.g,
      b: tmpColor.b,
    });
  }

  // Graceful draped torso & trailing stardust lower silhouette
  for (let i = 0; i < 360; i++) {
    const h = Math.random(); // 0 bottom .. 1 shoulder
    const y = -0.68 + h * 0.98;
    const radiusAtY = 0.34 - h * 0.14 + Math.sin(h * Math.PI) * 0.08;
    const ang = Math.random() * Math.PI * 2;
    const radial = Math.random() < 0.68 ? 0.88 + Math.random() * 0.16 : Math.random() * 0.85;
    pickIvoryColor(tmpColor, i);
    bodySamples.push({
      x: Math.cos(ang) * radiusAtY * radial * 0.82,
      y,
      z: Math.sin(ang) * radiusAtY * radial * 0.75,
      r: tmpColor.r,
      g: tmpColor.g,
      b: tmpColor.b,
    });
  }

  // Outstretched bow arm & drawing arm streams
  const bowArmCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.14, 0.18, 0.08),
    new THREE.Vector3(0.42, 0.14, 0.04),
    new THREE.Vector3(0.76, 0.1, 0),
  ]);
  sampleCurveParticles(bowArmCurve, 95, 0.045, bodySamples);

  const drawArmCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.08, 0.16, -0.1),
    new THREE.Vector3(0.14, 0.12, -0.08),
    new THREE.Vector3(0.36, 0.1, -0.02),
  ]);
  sampleCurveParticles(drawArmCurve, 85, 0.042, bodySamples);

  const cupidBodyPoints = pointsFromSamples(bodySamples, 0.056, 0.94);
  cupidGroup.add(cupidBodyPoints);

  // Sweeping Feathered Particle Angel Wings (left & right wings animate!)
  function buildParticleWing(sideSign) {
    const wingSamples = [];
    const plumeCurves = [
      [
        new THREE.Vector3(0, 0.04, 0),
        new THREE.Vector3(-0.42, 0.48, sideSign * 0.12),
        new THREE.Vector3(-0.96, 0.72, sideSign * 0.22),
      ],
      [
        new THREE.Vector3(0, 0.0, 0),
        new THREE.Vector3(-0.46, 0.3, sideSign * 0.11),
        new THREE.Vector3(-0.98, 0.42, sideSign * 0.18),
      ],
      [
        new THREE.Vector3(0, -0.04, 0),
        new THREE.Vector3(-0.44, 0.12, sideSign * 0.09),
        new THREE.Vector3(-0.88, 0.16, sideSign * 0.14),
      ],
      [
        new THREE.Vector3(0, -0.08, 0),
        new THREE.Vector3(-0.38, -0.05, sideSign * 0.08),
        new THREE.Vector3(-0.74, -0.1, sideSign * 0.11),
      ],
      [
        new THREE.Vector3(0, -0.12, 0),
        new THREE.Vector3(-0.3, -0.2, sideSign * 0.06),
        new THREE.Vector3(-0.56, -0.3, sideSign * 0.08),
      ],
    ];

    plumeCurves.forEach((pts, idx) => {
      const curve = new THREE.CatmullRomCurve3(pts);
      sampleCurveParticles(curve, 68 - idx * 6, 0.038, wingSamples, idx * 3);
    });

    const wingPts = pointsFromSamples(wingSamples, 0.05, 0.88);
    const pivot = new THREE.Group();
    pivot.position.set(-0.16, 0.18, sideSign * 0.14);
    pivot.add(wingPts);
    pivot.userData.points = wingPts;
    return pivot;
  }

  const leftWing = buildParticleWing(-1);
  const rightWing = buildParticleWing(1);
  cupidGroup.add(leftWing, rightWing);

  // Recurve Particle Bow + Dynamic Particle Bowstring
  const bowGroup = new THREE.Group();
  bowGroup.position.set(0.58, 0.1, 0);
  cupidGroup.add(bowGroup);

  const bowCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.22, 0.94, 0),
    new THREE.Vector3(0.06, 0.64, 0),
    new THREE.Vector3(0.18, 0.26, 0),
    new THREE.Vector3(0.22, 0.0, 0),
    new THREE.Vector3(0.18, -0.26, 0),
    new THREE.Vector3(0.06, -0.64, 0),
    new THREE.Vector3(-0.22, -0.94, 0),
  ]);
  const bowSamples = sampleCurveParticles(bowCurve, 260, 0.032);
  const bowPoints = pointsFromSamples(bowSamples, 0.055, 0.95);
  bowGroup.add(bowPoints);

  // Bowstring particle line (100 particles interpolated dynamically between tips & nock)
  const STRING_COUNT = 100;
  const stringPos = new Float32Array(STRING_COUNT * 3);
  const stringCol = new Float32Array(STRING_COUNT * 3);
  for (let i = 0; i < STRING_COUNT; i++) {
    pickIvoryColor(tmpColor, i);
    stringCol[i * 3] = tmpColor.r;
    stringCol[i * 3 + 1] = tmpColor.g;
    stringCol[i * 3 + 2] = tmpColor.b;
  }
  const stringGeo = new THREE.BufferGeometry();
  stringGeo.setAttribute('position', new THREE.BufferAttribute(stringPos, 3));
  stringGeo.setAttribute('color', new THREE.BufferAttribute(stringCol, 3));
  const bowStringPoints = new THREE.Points(
    stringGeo,
    new THREE.PointsMaterial({
      size: 0.04,
      map: getIvoryParticleTexture(),
      vertexColors: true,
      transparent: true,
      opacity: 0.86,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  bowGroup.add(bowStringPoints);

  // --------------------------------------------------------------------------
  // 2. 3D Particle Arrow & Shimmering Particle Flight Ribbon
  // --------------------------------------------------------------------------
  const arrowGroup = new THREE.Group();
  diorama.add(arrowGroup);

  const arrowSamples = [];
  // Luminous shaft
  sampleCurveParticles(
    new THREE.LineCurve3(new THREE.Vector3(-0.68, 0, 0), new THREE.Vector3(0.62, 0, 0)),
    130,
    0.02,
    arrowSamples
  );

  // Particle heart tip pointing +X
  for (let i = 0; i < 110; i++) {
    const t = (i / 110) * Math.PI * 2;
    const hx = 16 * Math.pow(Math.sin(t), 3);
    const hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    // Rotate +90deg around Z so pointed tip faces +X
    const px = 0.72 - ((hy + 2.2) / 16) * 0.22;
    const py = (hx / 16) * 0.18;
    pickIvoryColor(tmpColor, i);
    arrowSamples.push({
      x: px,
      y: py,
      z: (Math.random() - 0.5) * 0.04,
      r: tmpColor.r,
      g: tmpColor.g,
      b: tmpColor.b,
    });
  }

  // Feathered particle fletching tail
  for (let f = 0; f < 3; f++) {
    const ang = (f * Math.PI * 2) / 3;
    const ny = Math.cos(ang) * 0.095;
    const nz = Math.sin(ang) * 0.095;
    sampleCurveParticles(
      new THREE.LineCurve3(new THREE.Vector3(-0.66, ny, nz), new THREE.Vector3(-0.44, ny * 0.2, nz * 0.2)),
      26,
      0.018,
      arrowSamples,
      f
    );
  }

  const arrowPoints = pointsFromSamples(arrowSamples, 0.056, 0.98);
  arrowGroup.add(arrowPoints);

  const flightCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.55, 0.3, 0.08),
    new THREE.Vector3(-0.25, 0.96, 0.48),
    new THREE.Vector3(1.1, 0.76, 0.36),
    new THREE.Vector3(1.94, 0.28, 0.08),
  ]);

  // Arrow stardust trail particle pool
  const TRAIL_COUNT = 120;
  const trailPos = new Float32Array(TRAIL_COUNT * 3);
  const trailCol = new Float32Array(TRAIL_COUNT * 3);
  for (let i = 0; i < TRAIL_COUNT; i++) {
    pickIvoryColor(tmpColor, i);
    const fade = 1 - i / TRAIL_COUNT;
    trailCol[i * 3] = tmpColor.r * fade;
    trailCol[i * 3 + 1] = tmpColor.g * fade;
    trailCol[i * 3 + 2] = tmpColor.b * fade;
  }
  const trailGeo = new THREE.BufferGeometry();
  trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3));
  trailGeo.setAttribute('color', new THREE.BufferAttribute(trailCol, 3));
  const trailPoints = new THREE.Points(
    trailGeo,
    new THREE.PointsMaterial({
      size: 0.068,
      map: getIvoryParticleTexture(),
      vertexColors: true,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  diorama.add(trailPoints);

  // --------------------------------------------------------------------------
  // 3. Ethereal 3D Warm-Ivory Particle Heart Target + Swirling Particle Rings
  // --------------------------------------------------------------------------
  const targetGroup = new THREE.Group();
  targetGroup.position.set(2.25, 0.24, 0.05);
  diorama.add(targetGroup);

  const heartParticles = buildIvoryParticleHeart(1800, 1.04, 0.42, 0.064);
  targetGroup.add(heartParticles);

  // Two delicate orbiting particle rings around the heart
  function buildParticleRing(radius, count, tiltX, tiltZ) {
    const samples = [];
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const r = radius + (Math.random() - 0.5) * 0.05;
      pickIvoryColor(tmpColor, i);
      samples.push({
        x: Math.cos(a) * r,
        y: Math.sin(a) * r,
        z: (Math.random() - 0.5) * 0.04,
        r: tmpColor.r,
        g: tmpColor.g,
        b: tmpColor.b,
      });
    }
    const ringPts = pointsFromSamples(samples, 0.042, 0.72);
    ringPts.rotation.x = tiltX;
    ringPts.rotation.z = tiltZ;
    return ringPts;
  }

  const ring1 = buildParticleRing(1.34, 220, 1.08, 0.34);
  const ring2 = buildParticleRing(1.54, 200, -0.82, -0.45);
  targetGroup.add(ring1, ring2);

  // Impact dispersion particle burst (pure warm ivory stardust)
  const BURST_COUNT = 160;
  const burstPos = new Float32Array(BURST_COUNT * 3);
  const burstDirs = [];
  const burstCol = new Float32Array(BURST_COUNT * 3);
  for (let i = 0; i < BURST_COUNT; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const spd = 0.7 + Math.random() * 1.9;
    burstDirs.push({
      x: Math.sin(phi) * Math.cos(theta) * spd,
      y: Math.sin(phi) * Math.sin(theta) * spd,
      z: Math.cos(phi) * spd,
    });
    pickIvoryColor(tmpColor, i);
    burstCol[i * 3] = tmpColor.r;
    burstCol[i * 3 + 1] = tmpColor.g;
    burstCol[i * 3 + 2] = tmpColor.b;
  }
  const burstGeo = new THREE.BufferGeometry();
  burstGeo.setAttribute('position', new THREE.BufferAttribute(burstPos, 3));
  burstGeo.setAttribute('color', new THREE.BufferAttribute(burstCol, 3));
  const burstMat = new THREE.PointsMaterial({
    size: 0.075,
    map: getIvoryParticleTexture(),
    vertexColors: true,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const burstPoints = new THREE.Points(burstGeo, burstMat);
  targetGroup.add(burstPoints);

  // --------------------------------------------------------------------------
  // Drag Orbit + Cursor Ripple + Scroll / Auto Flight
  // --------------------------------------------------------------------------
  const drag = {
    active: false,
    lastX: 0,
    lastY: 0,
    rotY: 0,
    rotX: 0.04,
    velX: 0,
    velY: 0,
  };

  canvas.addEventListener('pointerdown', (e) => {
    drag.active = true;
    drag.lastX = e.clientX;
    drag.lastY = e.clientY;
  });

  window.addEventListener('pointermove', (e) => {
    if (!drag.active) return;
    const dx = e.clientX - drag.lastX;
    const dy = e.clientY - drag.lastY;
    drag.lastX = e.clientX;
    drag.lastY = e.clientY;
    drag.velY = dx * 0.0065;
    drag.velX = dy * 0.0045;
    drag.rotY = THREE.MathUtils.clamp(drag.rotY + drag.velY, -1.15, 1.15);
    drag.rotX = THREE.MathUtils.clamp(drag.rotX + drag.velX, -0.45, 0.55);
  });

  window.addEventListener('pointerup', () => {
    drag.active = false;
  });

  let progress = 0;
  let autoAnimating = false;
  let holdAtImpact = false;
  let autoStartTime = 0;
  let autoCompleteCb = null;
  let strikeFired = false;
  let strikeAnimClock = 0;

  function computeScrollProgress() {
    const rect = runwayEl.getBoundingClientRect();
    const scrollable = Math.max(0, rect.height - window.innerHeight);
    if (scrollable <= 10) return 0;
    return THREE.MathUtils.clamp(-rect.top / scrollable, 0, 1);
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.floor(rect.width));
    const h = Math.max(1, Math.floor(rect.height));
    if (canvas.width !== w || canvas.height !== h) {
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const scaleFactor =
        camera.aspect < 1.05 ? THREE.MathUtils.clamp(camera.aspect * 0.88, 0.52, 0.92) : 1;
      diorama.scale.setScalar(scaleFactor);
      camera.updateProjectionMatrix();
    }
  }
  resize();
  window.addEventListener('resize', resize);

  let isVisible = true;
  const io = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? true;
    },
    { threshold: 0.01 }
  );
  io.observe(runwayEl);

  function getHeartScreenCoords() {
    const worldPos = new THREE.Vector3();
    targetGroup.getWorldPosition(worldPos);
    worldPos.project(camera);
    const rect = canvas.getBoundingClientRect();
    return {
      x: rect.left + ((worldPos.x + 1) * 0.5) * rect.width,
      y: rect.top + ((-worldPos.y + 1) * 0.5) * rect.height,
    };
  }

  function playArrowFlight(onFinish) {
    holdAtImpact = false;
    autoAnimating = true;
    autoStartTime = performance.now();
    autoCompleteCb = onFinish || null;
  }

  function resetArrow() {
    autoAnimating = false;
    holdAtImpact = false;
    strikeFired = false;
    strikeAnimClock = 0;
    progress = 0;
    onProgressChange(0);
  }

  // --------------------------------------------------------------------------
  // Animation Loop
  // --------------------------------------------------------------------------
  let clock = 0;
  function animate(now) {
    requestAnimationFrame(animate);
    if (!isVisible && !autoAnimating) return;

    clock += 0.016;

    if (autoAnimating) {
      const elapsed = (now - autoStartTime) / 1700;
      if (elapsed >= 1) {
        progress = 1;
        autoAnimating = false;
        holdAtImpact = true;
        if (typeof autoCompleteCb === 'function') {
          const cb = autoCompleteCb;
          autoCompleteCb = null;
          cb();
        }
      } else {
        progress =
          elapsed < 0.5
            ? 4 * elapsed * elapsed * elapsed
            : 1 - Math.pow(-2 * elapsed + 2, 3) / 2;
      }
    } else if (holdAtImpact) {
      progress = 1;
      if (computeScrollProgress() >= 0.72) {
        holdAtImpact = false;
      }
    } else {
      progress = computeScrollProgress();
      if (progress < 0.65 && strikeFired) {
        strikeFired = false;
        strikeAnimClock = 0;
      }
    }

    onProgressChange(progress);

    // 1. Particle shimmer on Cupid, wings, bow, and ambient stardust
    animateParticleShimmer(ambientCloud, clock, 0.04, 0.6);
    animateParticleShimmer(cupidBodyPoints, clock, 0.012, 2.2);
    animateParticleShimmer(bowPoints, clock, 0.008, 2.4);
    animateParticleShimmer(leftWing.userData.points, clock, 0.018, 2.6);
    animateParticleShimmer(rightWing.userData.points, clock, 0.018, 2.6);
    animateParticleShimmer(arrowPoints, clock, 0.006, 3.0);

    cupidGroup.position.y = 0.2 + Math.sin(clock * 1.8) * 0.07;
    const flap = Math.sin(clock * 3.4) * 0.18;
    leftWing.rotation.y = 0.2 + flap;
    rightWing.rotation.y = -0.2 - flap;

    // 2. Bowstring particle interpolation during Draw (0..0.26) -> Release (0.26+)
    const drawT = progress < 0.26 ? progress / 0.26 : Math.max(0, 1 - (progress - 0.26) * 8);
    const pullBack = drawT * 0.54;
    const topTipX = -0.22 - drawT * 0.05;
    const topTipY = 0.94 - drawT * 0.04;
    const nockX = -0.22 - pullBack;
    const botTipY = -0.94 + drawT * 0.04;

    const sArr = bowStringPoints.geometry.attributes.position.array;
    for (let i = 0; i < STRING_COUNT; i++) {
      const f = i / (STRING_COUNT - 1);
      const i3 = i * 3;
      if (f < 0.5) {
        const k = f * 2;
        sArr[i3] = THREE.MathUtils.lerp(topTipX, nockX, k);
        sArr[i3 + 1] = THREE.MathUtils.lerp(topTipY, 0, k);
      } else {
        const k = (f - 0.5) * 2;
        sArr[i3] = THREE.MathUtils.lerp(nockX, topTipX, k);
        sArr[i3 + 1] = THREE.MathUtils.lerp(0, botTipY, k);
      }
      sArr[i3 + 2] = Math.sin(clock * 4 + i) * 0.005;
    }
    bowStringPoints.geometry.attributes.position.needsUpdate = true;
    bowGroup.rotation.z = -0.05 + drawT * 0.07;

    // 3. Arrow trajectory & swirling particle ribbon trail
    if (progress <= 0.26) {
      arrowGroup.position.set(-1.55 - pullBack * 0.95, 0.3 + Math.sin(clock * 1.8) * 0.07, 0.08);
      arrowGroup.rotation.set(0, 0, 0.14);
      trailPoints.material.opacity = 0;
    } else if (progress < 0.72) {
      const u = (progress - 0.26) / (0.72 - 0.26);
      const pos = flightCurve.getPointAt(u);
      const tangent = flightCurve.getTangentAt(u).normalize();
      arrowGroup.position.copy(pos);
      arrowGroup.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), tangent);
      arrowGroup.rotateX(u * Math.PI * 5);

      const tArr = trailPoints.geometry.attributes.position.array;
      for (let i = 0; i < TRAIL_COUNT; i++) {
        const tu = Math.max(0, u - (i / TRAIL_COUNT) * 0.32);
        const tp = flightCurve.getPointAt(tu);
        const spread = (i / TRAIL_COUNT) * 0.11;
        const i3 = i * 3;
        tArr[i3] = tp.x + Math.sin(clock * 10 + i * 0.7) * spread;
        tArr[i3 + 1] = tp.y + Math.cos(clock * 9 + i * 0.5) * spread;
        tArr[i3 + 2] = tp.z + Math.sin(clock * 7 + i * 0.9) * spread;
      }
      trailPoints.geometry.attributes.position.needsUpdate = true;
      trailPoints.material.opacity = 0.88;
    } else {
      const settle = Math.min(1, (progress - 0.72) / 0.15);
      const wobble = Math.sin(clock * 22) * 0.035 * (1 - settle);
      const endPos = flightCurve.getPointAt(1);
      const endTan = flightCurve.getTangentAt(1).normalize();
      arrowGroup.position.copy(endPos);
      arrowGroup.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), endTan);
      arrowGroup.rotateZ(wobble);

      trailPoints.material.opacity *= 0.91;

      if (!strikeFired) {
        strikeFired = true;
        strikeAnimClock = 0;
        onStrike(getHeartScreenCoords());
      }
    }

    // 4. Target 3D Particle Heart beat + strike shockwave dispersion
    targetGroup.position.y = 0.24 + Math.cos(clock * 1.6) * 0.07;
    ring1.rotation.z += 0.008;
    ring2.rotation.y -= 0.009;
    ring2.rotation.z += 0.004;

    const hData = heartParticles.userData;
    const hArr = heartParticles.geometry.attributes.position.array;
    const hBase = hData.basePositions;
    const hPh = hData.phases;

    let disperseAmt = 0;
    let heartbeat = 1 + Math.sin(clock * 2.8) * 0.035;

    if (strikeFired) {
      strikeAnimClock += 0.018;
      // Smooth shockwave flare then re-condense cleanly into beating heart
      if (strikeAnimClock < 1.1) {
        disperseAmt = Math.sin((strikeAnimClock / 1.1) * Math.PI) * 0.42;
      }
      heartbeat = 1 + Math.max(0, Math.sin(clock * 4.4)) * 0.055;

      const burstLife = Math.min(1.4, strikeAnimClock * 1.05);
      const bArr = burstPoints.geometry.attributes.position.array;
      for (let i = 0; i < BURST_COUNT; i++) {
        const d = burstDirs[i];
        const i3 = i * 3;
        bArr[i3] = d.x * burstLife * 1.6;
        bArr[i3 + 1] = d.y * burstLife * 1.6;
        bArr[i3 + 2] = d.z * burstLife * 1.6;
      }
      burstPoints.geometry.attributes.position.needsUpdate = true;
      burstMat.opacity = Math.max(0, (1 - burstLife / 1.4) * 0.95);
    } else {
      burstMat.opacity = 0;
    }

    for (let i = 0; i < hData.count; i++) {
      const i3 = i * 3;
      const ph = hPh[i];
      const bx = hBase[i3];
      const by = hBase[i3 + 1];
      const bz = hBase[i3 + 2];
      const expand = heartbeat + disperseAmt * (0.6 + 0.8 * Math.sin(ph));

      hArr[i3] = bx * expand + Math.sin(clock * 2.1 + ph) * 0.018;
      hArr[i3 + 1] = by * expand + Math.cos(clock * 1.9 + ph) * 0.018;
      hArr[i3 + 2] = bz * expand + Math.sin(clock * 1.7 + ph * 1.2) * 0.018;
    }
    heartParticles.geometry.attributes.position.needsUpdate = true;
    heartParticles.rotation.y = Math.sin(clock * 0.85) * 0.26;

    // 5. Drag inertia & camera sweep tracking arrow
    if (!drag.active) {
      drag.rotY = THREE.MathUtils.clamp(drag.rotY + drag.velY, -1.15, 1.15);
      drag.rotX = THREE.MathUtils.clamp(drag.rotX + drag.velX, -0.45, 0.55);
      drag.velX *= 0.92;
      drag.velY *= 0.92;
    }
    diorama.rotation.y = THREE.MathUtils.lerp(diorama.rotation.y, drag.rotY, 0.14);
    diorama.rotation.x = THREE.MathUtils.lerp(diorama.rotation.x, drag.rotX, 0.14);

    const camTargetX =
      progress < 0.26
        ? -0.25
        : progress < 0.72
          ? THREE.MathUtils.lerp(-0.25, 1.45, (progress - 0.26) / 0.46)
          : 1.45;
    const camTargetZ =
      progress < 0.26
        ? 7.8 - (progress / 0.26) * 0.65
        : progress < 0.72
          ? THREE.MathUtils.lerp(7.15, 6.05, (progress - 0.26) / 0.46)
          : 6.15;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, camTargetX, 0.09);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, camTargetZ, 0.09);
    camera.lookAt(camTargetX * 0.75, 0.16, 0.08);

    renderer.render(scene, camera);
  }
  requestAnimationFrame(animate);

  return {
    playArrowFlight,
    resetArrow,
    getHeartScreenCoords,
  };
}
