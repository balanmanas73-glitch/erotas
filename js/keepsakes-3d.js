import * as THREE from 'three';
import {
  createPaletteMaterials,
  createHeartGeometry,
  createInteractiveStage,
  buildIvoryParticleHeart,
  getIvoryParticleTexture,
  pickIvoryColor,
} from './shared-3d.js?v=10';

/**
 * Generates a delicate hollow 3D heart filament outline (TubeGeometry along heart perimeter).
 */
function createHeartOutlineMesh(scale = 0.85, tubeRadius = 0.022, material) {
  const pts = [];
  const segs = 64;
  for (let i = 0; i < segs; i++) {
    const t = (i / segs) * Math.PI * 2;
    const rawX = 16 * Math.pow(Math.sin(t), 3);
    const rawY =
      13 * Math.cos(t) -
      5 * Math.cos(2 * t) -
      2 * Math.cos(3 * t) -
      Math.cos(4 * t);
    pts.push(new THREE.Vector3((rawX / 16) * scale, ((rawY + 2.2) / 16) * scale, 0));
  }
  const curve = new THREE.CatmullRomCurve3(pts, true);
  const geo = new THREE.TubeGeometry(curve, 80, tubeRadius, 10, true);
  return new THREE.Mesh(geo, material);
}

/**
 * Animates gentle breathing + optional burst dispersion on an ivory particle heart.
 */
function updateParticleHeart(points, time, bloomFactor = 0, spinY = 0) {
  const { basePositions, phases, count } = points.userData;
  const attr = points.geometry.attributes.position;
  const arr = attr.array;
  const beat = 1 + Math.sin(time * 2.5) * 0.035;

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const ph = phases[i];
    const expand = beat + bloomFactor * (0.28 + 0.45 * Math.sin(ph));
    arr[i3] = basePositions[i3] * expand + Math.sin(time * 2.1 + ph) * 0.015;
    arr[i3 + 1] = basePositions[i3 + 1] * expand + Math.cos(time * 1.9 + ph) * 0.015;
    arr[i3 + 2] = basePositions[i3 + 2] * expand + Math.sin(time * 1.7 + ph * 1.3) * 0.015;
  }
  attr.needsUpdate = true;
  if (spinY !== 0) points.rotation.y = spinY;
}

/**
 * Creates a procedural warm ivory letter paper texture with subtle burgundy ink lines.
 */
function createLetterTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fdf7eb';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(110, 15, 37, 0.25)';
  ctx.lineWidth = 4;
  ctx.strokeRect(14, 14, 228, 228);

  ctx.strokeStyle = 'rgba(83, 9, 26, 0.35)';
  ctx.lineWidth = 2.5;
  for (let y = 58; y <= 198; y += 22) {
    const endX = y === 198 ? 156 : 210;
    ctx.beginPath();
    ctx.moveTo(42, y);
    ctx.lineTo(endX, y);
    ctx.stroke();
  }

  ctx.fillStyle = '#7a0c23';
  ctx.font = '24px Georgia, serif';
  ctx.fillText('\u2665', 194, 214);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function initKeepsakes3D({
  locketCanvas,
  envelopeCanvas,
  eternityCanvas,
  finaleCanvas,
  onLocketToggle,
  onEnvelopeToggle,
  onFinalePulse,
}) {
  const mats = createPaletteMaterials();
  let scrollBoost = 0;
  let lastScrollY = window.scrollY;

  window.addEventListener(
    'scroll',
    () => {
      const dy = Math.abs(window.scrollY - lastScrollY);
      lastScrollY = window.scrollY;
      scrollBoost = Math.min(0.14, scrollBoost + dy * 0.00045);
    },
    { passive: true }
  );

  // ==========================================================================
  // 1. First-Love Filigree & Warm-Ivory Particle Locket Heart
  // ==========================================================================
  let locketOpen = false;
  let locketOpenLerp = 0;

  const locketStage = createInteractiveStage(locketCanvas, {
    cameraPos: [0, 0.05, 4.4],
    onTap: () => {
      locketOpen = !locketOpen;
      onLocketToggle?.(locketOpen);
    },
  });

  const locketGroup = new THREE.Group();
  locketGroup.scale.setScalar(0.92);
  locketStage.root.add(locketGroup);

  // Slender bail stem + pendant ring seated at heart cleft
  const bailStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.032, 0.18, 12),
    mats.champagneIvoryMetal
  );
  bailStem.position.set(0, 0.56, -0.05);
  locketGroup.add(bailStem);

  const bail = new THREE.Mesh(
    new THREE.TorusGeometry(0.14, 0.028, 14, 32),
    mats.champagneIvoryMetal
  );
  bail.position.set(0, 0.74, -0.05);
  locketGroup.add(bail);

  // Back delicate filigree heart frame
  const backFrame = createHeartOutlineMesh(0.95, 0.026, mats.champagneIvoryMetal);
  backFrame.position.z = -0.08;
  locketGroup.add(backFrame);

  // Luminous 3D warm-ivory particle heart nestled inside the locket
  const locketParticles = buildIvoryParticleHeart(780, 0.84, 0.28, 0.062);
  locketParticles.position.set(0, -0.02, 0);
  locketGroup.add(locketParticles);

  // Hinged front filigree frame swinging open on left edge
  const lidPivot = new THREE.Group();
  lidPivot.position.set(-0.92, 0, 0.05);
  locketGroup.add(lidPivot);

  const frontFrame = createHeartOutlineMesh(0.95, 0.024, mats.ivoryPorcelain);
  frontFrame.position.set(0.92, 0, 0.05);
  lidPivot.add(frontFrame);

  // ==========================================================================
  // 2. Wax-Sealed 3D Love Envelope (sleek ivory with petite seal)
  // ==========================================================================
  let envelopeOpen = false;
  let envelopeLerp = 0;

  const envelopeStage = createInteractiveStage(envelopeCanvas, {
    cameraPos: [0, 0.1, 4.5],
    onTap: () => {
      envelopeOpen = !envelopeOpen;
      onEnvelopeToggle?.(envelopeOpen);
    },
  });

  const envGroup = new THREE.Group();
  envGroup.rotation.x = 0.14;
  envelopeStage.root.add(envGroup);

  const envBody = new THREE.Mesh(
    new THREE.BoxGeometry(2.35, 1.54, 0.14),
    mats.ivoryPorcelain
  );
  envGroup.add(envBody);

  // Diagonal front pocket fold seams
  const seamMat = mats.champagneIvoryMetal;
  const leftSeam = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.024, 0.024), seamMat);
  leftSeam.position.set(-0.58, -0.34, 0.075);
  leftSeam.rotation.z = 0.56;
  const rightSeam = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.024, 0.024), seamMat);
  rightSeam.position.set(0.58, -0.34, 0.075);
  rightSeam.rotation.z = -0.56;
  envGroup.add(leftSeam, rightSeam);

  const envPocketTrim = new THREE.Mesh(
    new THREE.BoxGeometry(2.26, 0.05, 0.155),
    mats.velvetCrimson
  );
  envPocketTrim.position.set(0, 0.75, 0);
  envGroup.add(envPocketTrim);

  const letterMat = new THREE.MeshStandardMaterial({
    map: createLetterTexture(),
    roughness: 0.45,
    metalness: 0.04,
  });
  const letterSheet = new THREE.Mesh(
    new THREE.BoxGeometry(1.96, 1.32, 0.03),
    letterMat
  );
  letterSheet.position.set(0, 0.06, 0.02);
  envGroup.add(letterSheet);

  const flapPivot = new THREE.Group();
  flapPivot.position.set(0, 0.77, 0.075);
  envGroup.add(flapPivot);

  const flapShape = new THREE.Shape();
  flapShape.moveTo(-1.17, 0);
  flapShape.lineTo(1.17, 0);
  flapShape.lineTo(0, -0.84);
  flapShape.closePath();

  const flapGeo = new THREE.ExtrudeGeometry(flapShape, {
    depth: 0.04,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 4,
  });
  const flapMesh = new THREE.Mesh(flapGeo, mats.champagneIvoryMetal);
  flapPivot.add(flapMesh);

  // Petite wax seal on flap tip
  const waxSeal = new THREE.Mesh(
    createHeartGeometry(0.16, 0.08, 0.035),
    mats.velvetCrimson
  );
  waxSeal.position.set(0, -0.68, 0.07);
  flapPivot.add(waxSeal);

  // ==========================================================================
  // 3. "In Every Lifetime" Celestial Gyroscope & Twin Ivory Particle Hearts
  // ==========================================================================
  let orbitAlignedTimer = 0;

  const eternityStage = createInteractiveStage(eternityCanvas, {
    cameraPos: [0, 0, 4.7],
    onTap: () => {
      orbitAlignedTimer = 1.6;
    },
  });

  const gyroGroup = new THREE.Group();
  eternityStage.root.add(gyroGroup);

  const gRing1 = new THREE.Mesh(
    new THREE.TorusGeometry(1.42, 0.018, 12, 80),
    mats.champagneIvoryMetal
  );
  const gRing2 = new THREE.Mesh(
    new THREE.TorusGeometry(1.14, 0.016, 12, 72),
    mats.ivoryPorcelain
  );
  const gRing3 = new THREE.Mesh(
    new THREE.TorusGeometry(0.86, 0.014, 12, 64),
    mats.champagneIvoryMetal
  );
  gyroGroup.add(gRing1, gRing2, gRing3);

  const coreHeartA = buildIvoryParticleHeart(420, 0.44, 0.16, 0.052);
  coreHeartA.position.set(-0.22, 0.04, 0.05);
  coreHeartA.rotation.z = 0.16;

  const coreHeartB = buildIvoryParticleHeart(380, 0.38, 0.15, 0.05);
  coreHeartB.position.set(0.24, -0.06, -0.05);
  coreHeartB.rotation.z = -0.18;

  gyroGroup.add(coreHeartA, coreHeartB);

  // ==========================================================================
  // 4. Act V Finale — Warm-Ivory Twin-Heart Particle Sculpture
  // ==========================================================================
  let finalePulse = 0;
  const finaleStage = createInteractiveStage(finaleCanvas, {
    cameraPos: [0, 0.05, 4.5],
    onTap: () => {
      finalePulse = 1;
      const rect = finaleCanvas.getBoundingClientRect();
      onFinalePulse?.(rect.left + rect.width * 0.5, rect.top + rect.height * 0.45);
    },
  });

  const finaleGroup = new THREE.Group();
  finaleStage.root.add(finaleGroup);

  const bigHeartA = buildIvoryParticleHeart(980, 0.86, 0.32, 0.064);
  bigHeartA.position.set(-0.28, 0.06, 0.08);
  bigHeartA.rotation.z = 0.16;

  const bigHeartB = buildIvoryParticleHeart(820, 0.72, 0.28, 0.058);
  bigHeartB.position.set(0.38, -0.08, -0.08);
  bigHeartB.rotation.z = -0.18;

  // Delicate particle halo ring around finale twin hearts
  const haloSamples = 200;
  const hPos = new Float32Array(haloSamples * 3);
  const hCol = new Float32Array(haloSamples * 3);
  const tmpC = new THREE.Color();
  for (let i = 0; i < haloSamples; i++) {
    const a = (i / haloSamples) * Math.PI * 2;
    const r = 1.42 + (Math.random() - 0.5) * 0.05;
    hPos[i * 3] = Math.cos(a) * r;
    hPos[i * 3 + 1] = Math.sin(a) * r;
    hPos[i * 3 + 2] = (Math.random() - 0.5) * 0.04;
    pickIvoryColor(tmpC, i);
    hCol[i * 3] = tmpC.r;
    hCol[i * 3 + 1] = tmpC.g;
    hCol[i * 3 + 2] = tmpC.b;
  }
  const hGeo = new THREE.BufferGeometry();
  hGeo.setAttribute('position', new THREE.BufferAttribute(hPos, 3));
  hGeo.setAttribute('color', new THREE.BufferAttribute(hCol, 3));
  const finaleHalo = new THREE.Points(
    hGeo,
    new THREE.PointsMaterial({
      size: 0.045,
      map: getIvoryParticleTexture(),
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  finaleHalo.rotation.x = 1.16;
  finaleGroup.add(bigHeartA, bigHeartB, finaleHalo);

  // ==========================================================================
  // Animation Loop
  // ==========================================================================
  let t = 0;
  function animate() {
    requestAnimationFrame(animate);
    t += 0.016;
    scrollBoost *= 0.93;

    // 1. Locket
    if (locketStage.isVisible()) {
      locketOpenLerp = THREE.MathUtils.lerp(locketOpenLerp, locketOpen ? 1 : 0, 0.1);
      lidPivot.rotation.y = -locketOpenLerp * 1.15;
      locketGroup.position.x = locketOpenLerp * 0.36;
      locketGroup.position.y = Math.sin(t * 1.5) * 0.05;
      updateParticleHeart(locketParticles, t, locketOpenLerp * 0.38);
      locketStage.updateDrag(0.0045 + scrollBoost * 0.4);
      locketStage.renderer.render(locketStage.scene, locketStage.camera);
    }

    // 2. Envelope
    if (envelopeStage.isVisible()) {
      envelopeLerp = THREE.MathUtils.lerp(envelopeLerp, envelopeOpen ? 1 : 0, 0.09);
      flapPivot.rotation.x = -envelopeLerp * 2.15;
      letterSheet.position.y = 0.06 + envelopeLerp * 0.88;
      letterSheet.position.z = 0.02 + envelopeLerp * 0.09;
      waxSeal.position.z = 0.07 + envelopeLerp * 0.05;
      envGroup.position.y = Math.cos(t * 1.4) * 0.05;
      envGroup.rotation.y = Math.sin(t * 0.75) * 0.24;
      envelopeStage.updateDrag(0);
      envelopeStage.renderer.render(envelopeStage.scene, envelopeStage.camera);
    }

    // 3. Celestial Gyroscope
    if (eternityStage.isVisible()) {
      if (orbitAlignedTimer > 0) {
        orbitAlignedTimer = Math.max(0, orbitAlignedTimer - 0.016);
        gRing1.rotation.set(
          THREE.MathUtils.lerp(gRing1.rotation.x, 0.45, 0.1),
          THREE.MathUtils.lerp(gRing1.rotation.y, 0, 0.1),
          0
        );
        gRing2.rotation.set(
          THREE.MathUtils.lerp(gRing2.rotation.x, 0.45, 0.1),
          THREE.MathUtils.lerp(gRing2.rotation.y, 0, 0.1),
          0
        );
        gRing3.rotation.set(
          THREE.MathUtils.lerp(gRing3.rotation.x, 0.45, 0.1),
          THREE.MathUtils.lerp(gRing3.rotation.y, 0, 0.1),
          0
        );
      } else {
        const spin = 0.011 + scrollBoost * 0.8;
        gRing1.rotation.x += spin * 0.8;
        gRing1.rotation.y += spin * 0.5;
        gRing2.rotation.y -= spin * 1.1;
        gRing2.rotation.z += spin * 0.6;
        gRing3.rotation.x -= spin * 1.3;
        gRing3.rotation.z -= spin * 0.9;
      }
      updateParticleHeart(coreHeartA, t, 0);
      updateParticleHeart(coreHeartB, t + 1.2, 0);
      coreHeartA.position.y = 0.04 + Math.sin(t * 2.2) * 0.05;
      coreHeartB.position.y = -0.06 - Math.sin(t * 2.2) * 0.05;
      eternityStage.updateDrag(0.0035 + scrollBoost * 0.45);
      eternityStage.renderer.render(eternityStage.scene, eternityStage.camera);
    }

    // 4. Finale Twin-Heart Particle Sculpture
    if (finaleStage.isVisible()) {
      finalePulse = Math.max(0, finalePulse - 0.022);
      const scatterWave = Math.sin(finalePulse * Math.PI) * 0.85;
      updateParticleHeart(bigHeartA, t, scatterWave);
      updateParticleHeart(bigHeartB, t + 1.1, scatterWave);
      finaleHalo.rotation.z += 0.008 + finalePulse * 0.05;
      finaleStage.updateDrag(0.0055 + finalePulse * 0.04);
      finaleStage.renderer.render(finaleStage.scene, finaleStage.camera);
    }
  }
  requestAnimationFrame(animate);

  return {
    setLocketOpen(open) {
      locketOpen = open;
    },
    isLocketOpen: () => locketOpen,
    setEnvelopeOpen(open) {
      envelopeOpen = open;
    },
    isEnvelopeOpen: () => envelopeOpen,
    pulseOrbit() {
      orbitAlignedTimer = 1.6;
    },
    pulseFinale() {
      finalePulse = 1;
    },
  };
}
