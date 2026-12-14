import * as THREE from 'three';

/**
 * Shared deep crimson burgundy & warm ivory cream 3D materials and particle helpers.
 */
export function createPaletteMaterials() {
  const velvetCrimson = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#7a0c23'),
    emissive: new THREE.Color('#28020a'),
    emissiveIntensity: 0.45,
    roughness: 0.32,
    metalness: 0.12,
    clearcoat: 0.72,
    clearcoatRoughness: 0.22,
  });

  const ivoryPorcelain = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#fbf3e4'),
    emissive: new THREE.Color('#4a3520'),
    emissiveIntensity: 0.14,
    roughness: 0.26,
    metalness: 0.08,
    clearcoat: 0.6,
    clearcoatRoughness: 0.18,
  });

  const champagneIvoryMetal = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ecd6b3'),
    emissive: new THREE.Color('#5a4227'),
    emissiveIntensity: 0.2,
    roughness: 0.24,
    metalness: 0.76,
  });

  return {
    velvetCrimson,
    ivoryPorcelain,
    champagneIvoryMetal,
  };
}

let cachedSpriteTex = null;

/**
 * Soft glowing warm-ivory circular sprite texture for 3D particle clouds.
 */
export function getIvoryParticleTexture() {
  if (cachedSpriteTex) return cachedSpriteTex;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255, 252, 245, 1)');
  g.addColorStop(0.28, 'rgba(253, 247, 235, 0.92)');
  g.addColorStop(0.62, 'rgba(243, 230, 207, 0.36)');
  g.addColorStop(1, 'rgba(243, 230, 207, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);

  cachedSpriteTex = new THREE.CanvasTexture(c);
  cachedSpriteTex.colorSpace = THREE.SRGBColorSpace;
  return cachedSpriteTex;
}

const IVORY_SHADES = [
  new THREE.Color('#fffaf0'),
  new THREE.Color('#fdf7eb'),
  new THREE.Color('#f3e6cf'),
  new THREE.Color('#e6d2b1'),
];

export function pickIvoryColor(targetColor, idx = 0) {
  const src = IVORY_SHADES[idx % IVORY_SHADES.length];
  targetColor.copy(src);
}

/**
 * Samples volumetric 3D heart surface & interior particles using warm ivory cream tones.
 */
export function buildIvoryParticleHeart(count = 1400, scale = 1, depth = 0.36, pointSize = 0.055) {
  const positions = new Float32Array(count * 3);
  const basePositions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const phases = new Float32Array(count);

  const tmpColor = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const t = Math.random() * Math.PI * 2;
    const rawX = 16 * Math.pow(Math.sin(t), 3);
    const rawY =
      13 * Math.cos(t) -
      5 * Math.cos(2 * t) -
      2 * Math.cos(3 * t) -
      Math.cos(4 * t);

    // Bias ~62% near the outline shell for crisp silhouette, rest smoothly inside
    const shell = Math.random() < 0.62 ? 0.9 + Math.random() * 0.12 : 0.35 + Math.random() * 0.6;
    const x = (rawX / 16) * scale * shell;
    const y = ((rawY + 2.2) / 16) * scale * shell;
    const zThickness = Math.sqrt(Math.max(0.05, 1 - shell * shell * 0.65)) * depth * scale;
    const z = (Math.random() * 2 - 1) * zThickness;

    const i3 = i * 3;
    positions[i3] = basePositions[i3] = x;
    positions[i3 + 1] = basePositions[i3 + 1] = y;
    positions[i3 + 2] = basePositions[i3 + 2] = z;

    pickIvoryColor(tmpColor, i);
    colors[i3] = tmpColor.r;
    colors[i3 + 1] = tmpColor.g;
    colors[i3 + 2] = tmpColor.b;

    phases[i] = Math.random() * Math.PI * 2;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.PointsMaterial({
    size: pointSize,
    map: getIvoryParticleTexture(),
    vertexColors: true,
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  });

  const points = new THREE.Points(geo, mat);
  points.userData = { basePositions, phases, count };
  return points;
}

/**
 * Samples volumetric particles along a 3D curve with radial scatter.
 */
export function sampleCurveParticles(curve, count, radius = 0.04, outArr = null, offsetIndex = 0) {
  const pts = outArr || [];
  const tmpColor = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const u = i / Math.max(1, count - 1);
    const p = curve.getPointAt(u);
    const theta = Math.random() * Math.PI * 2;
    const r = radius * Math.sqrt(Math.random());

    pickIvoryColor(tmpColor, i + offsetIndex);
    pts.push({
      x: p.x + Math.cos(theta) * r * 0.65,
      y: p.y + Math.sin(theta) * r * 0.65,
      z: p.z + (Math.random() - 0.5) * radius * 1.4,
      r: tmpColor.r,
      g: tmpColor.g,
      b: tmpColor.b,
    });
  }
  return pts;
}

/**
 * Creates a smooth extruded 3D heart geometry (used sparingly for small accent seals).
 */
export function createHeartGeometry(scale = 1, depth = 0.24, bevel = 0.1) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.32 * scale);
  shape.bezierCurveTo(
    0.18 * scale, 0.86 * scale,
    1.05 * scale, 0.78 * scale,
    1.02 * scale, 0.12 * scale
  );
  shape.bezierCurveTo(
    1.0 * scale, -0.36 * scale,
    0.42 * scale, -0.68 * scale,
    0, -1.02 * scale
  );
  shape.bezierCurveTo(
    -0.42 * scale, -0.68 * scale,
    -1.0 * scale, -0.36 * scale,
    -1.02 * scale, 0.12 * scale
  );
  shape.bezierCurveTo(
    -1.05 * scale, 0.78 * scale,
    -0.18 * scale, 0.86 * scale,
    0, 0.32 * scale
  );

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: depth * scale,
    bevelEnabled: true,
    bevelThickness: bevel * scale,
    bevelSize: bevel * 0.9 * scale,
    bevelSegments: 8,
    curveSegments: 32,
  });

  geo.center();
  geo.computeVertexNormals();
  return geo;
}

/**
 * Sets up a clean Three.js stage with consistent lighting,
 * inertia pointer drag-to-rotate, and offscreen IntersectionObserver pause.
 */
export function createInteractiveStage(canvas, options = {}) {
  const {
    fov = 42,
    cameraPos = [0, 0, 5.2],
    onTap = null,
  } = options;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 100);
  camera.position.set(...cameraPos);

  const ambient = new THREE.AmbientLight('#f3d9c6', 0.85);
  const keyLight = new THREE.DirectionalLight('#fff6e5', 2.2);
  keyLight.position.set(3.5, 4.2, 5.0);

  const rimLight = new THREE.PointLight('#f5dec0', 3.0, 18);
  rimLight.position.set(-3.4, 2.2, -2.5);

  const underCrimson = new THREE.PointLight('#9e1635', 2.4, 15);
  underCrimson.position.set(0, -3.5, 2.2);

  scene.add(ambient, keyLight, rimLight, underCrimson);

  const root = new THREE.Group();
  scene.add(root);

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.floor(rect.width));
    const h = Math.max(1, Math.floor(rect.height));
    if (canvas.width !== w || canvas.height !== h) {
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
  }
  resize();

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  window.addEventListener('resize', resize);

  const dragState = {
    active: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    movedDist: 0,
    velX: 0,
    velY: 0,
    rotX: 0,
    rotY: 0,
  };

  canvas.addEventListener('pointerdown', (e) => {
    dragState.active = true;
    dragState.startX = e.clientX;
    dragState.startY = e.clientY;
    dragState.lastX = e.clientX;
    dragState.lastY = e.clientY;
    dragState.movedDist = 0;
  });

  window.addEventListener('pointermove', (e) => {
    if (!dragState.active) return;
    const dx = e.clientX - dragState.lastX;
    const dy = e.clientY - dragState.lastY;
    dragState.lastX = e.clientX;
    dragState.lastY = e.clientY;
    dragState.movedDist += Math.hypot(dx, dy);

    dragState.velY = dx * 0.0095;
    dragState.velX = dy * 0.0075;
    dragState.rotY += dragState.velY;
    dragState.rotX = THREE.MathUtils.clamp(dragState.rotX + dragState.velX, -0.85, 0.85);
  });

  window.addEventListener('pointerup', () => {
    if (!dragState.active) return;
    const wasTap = dragState.movedDist < 7;
    dragState.active = false;
    if (wasTap && typeof onTap === 'function') {
      onTap();
    }
  });

  let isVisible = true;
  const io = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? true;
    },
    { threshold: 0.01 }
  );
  io.observe(canvas);

  return {
    renderer,
    scene,
    camera,
    root,
    dragState,
    resize,
    isVisible: () => isVisible,
    updateDrag(autoSpinSpeed = 0.004) {
      if (!dragState.active) {
        dragState.rotY += dragState.velY + autoSpinSpeed;
        dragState.rotX = THREE.MathUtils.clamp(dragState.rotX + dragState.velX, -0.85, 0.85);
        dragState.velX *= 0.92;
        dragState.velY *= 0.92;
      }
      root.rotation.y = dragState.rotY;
      root.rotation.x = THREE.MathUtils.lerp(root.rotation.x, dragState.rotX, 0.18);
    },
  };
}
