/* ==========================================================================
   3D Double-Helix Particle Canvas for #tools (Publications slot)
   ========================================================================== */
import * as THREE from '../vendor/three.module.min.js';
import {
  supportsWebGL,
  isDarkTheme,
  onThemeChange,
  getAnimationMode,
  onAnimationModeChange,
  prefersReducedMotion,
  onReducedMotionChange,
  isCoarsePointer,
  damp,
  createPointerTracker
} from './core.js';

const TWO_PI = Math.PI * 2;
const TOTAL_NODES = 220;
const RADIUS = 1.6;
const HEIGHT = 6;
const TURNS = 3.5;
const BASE_PT_SIZE = 55;
const DRIFT_SPEED = 0.06;
const ROT_SPEED = 0.18;
const PUSH_STRENGTH = 0.28;
const PUSH_DAMP = 5.5;

const HELIX_NODE_VERT = `
  uniform float uTime;
  uniform float uDrift;
  uniform vec2  uPointer;
  uniform float uPointerPower;
  uniform float uNodeCount;
  uniform float uPixelRatio;

  attribute float aIndex;
  attribute float aArm;
  attribute float aSeed;

  varying float vBrightness;
  varying float vAlpha;

  #define TWO_PI 6.2831853

  vec3 helixPos(float t, float arm) {
    float angle = t * ${(TURNS * TWO_PI).toFixed(4)} + arm * ${Math.PI.toFixed(4)};
    float x = cos(angle) * ${RADIUS.toFixed(3)};
    float z = sin(angle) * ${RADIUS.toFixed(3)};
    float y = (t - 0.5) * ${HEIGHT.toFixed(3)};
    return vec3(x, y, z);
  }

  void main() {
    float t = mod((aIndex / uNodeCount) + uDrift, 1.0);
    vec3 pos = helixPos(t, aArm);
    pos.y += sin(uTime * 0.7 + aSeed * TWO_PI) * 0.06;

    vec4 clip = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    vec2 ndc = clip.xy / clip.w;
    float dist = length(ndc - uPointer);
    float push = uPointerPower * smoothstep(0.6, 0.0, dist) * ${PUSH_STRENGTH.toFixed(3)};

    vec2 dir = normalize(ndc - uPointer + 0.0001);
    pos.x += dir.x * push * 0.4;
    pos.z -= dir.y * push * 0.4;

    vBrightness = 0.55 + push * 2.8 + aSeed * 0.25;
    float edgeFade = smoothstep(0.0, 0.08, t) * smoothstep(1.0, 0.92, t);
    vAlpha = edgeFade * (0.55 + aSeed * 0.35 + push * 1.8);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = ((${BASE_PT_SIZE.toFixed(1)} + aSeed * 28.0 + push * 60.0) / max(-mvPosition.z, 0.5)) * uPixelRatio;
    gl_PointSize = clamp(gl_PointSize, 2.0, 22.0);
  }
`;

const HELIX_STRAND_A_FRAG = `
  uniform vec3 uColorA;
  varying float vBrightness;
  varying float vAlpha;
  void main() {
    vec2 uv = gl_PointCoord * 2.0 - 1.0;
    float r = dot(uv, uv);
    if (r > 1.0) discard;
    float soft = 1.0 - smoothstep(0.3, 1.0, r);
    gl_FragColor = vec4(uColorA * vBrightness, vAlpha * soft);
  }
`;

const HELIX_STRAND_B_FRAG = `
  uniform vec3 uColorB;
  varying float vBrightness;
  varying float vAlpha;
  void main() {
    vec2 uv = gl_PointCoord * 2.0 - 1.0;
    float r = dot(uv, uv);
    if (r > 1.0) discard;
    float soft = 1.0 - smoothstep(0.3, 1.0, r);
    gl_FragColor = vec4(uColorB * vBrightness, vAlpha * soft);
  }
`;

const HELIX_RUNG_VERT = `
  uniform float uTime;
  uniform float uDrift;
  uniform float uNodeCount;
  attribute float aIndex;
  attribute float aArm;
  attribute float aSeed;

  #define TWO_PI 6.2831853

  vec3 helixPos(float t, float arm) {
    float angle = t * ${(TURNS * TWO_PI).toFixed(4)} + arm * ${Math.PI.toFixed(4)};
    float x = cos(angle) * ${RADIUS.toFixed(3)};
    float z = sin(angle) * ${RADIUS.toFixed(3)};
    float y = (t - 0.5) * ${HEIGHT.toFixed(3)};
    return vec3(x, y, z);
  }

  varying float vAlpha;

  void main() {
    float t = mod((aIndex / uNodeCount) + uDrift, 1.0);
    vec3 pos = helixPos(t, aArm);
    pos.y += sin(uTime * 0.7 + aSeed * TWO_PI) * 0.06;

    float edgeFade = smoothstep(0.0, 0.06, t) * smoothstep(1.0, 0.94, t);
    vAlpha = edgeFade * 0.22;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const HELIX_RUNG_FRAG = `
  uniform vec3 uColorA;
  varying float vAlpha;
  void main() {
    gl_FragColor = vec4(uColorA, vAlpha);
  }
`;

export function createToolsScene(container) {
  if (!supportsWebGL() || !container) return () => {};

  let reduced = prefersReducedMotion();
  const coarse = isCoarsePointer();
  const maxDpr = Math.min(window.devicePixelRatio || 1, coarse ? 1.25 : 1.5);

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: maxDpr < 1.5 && !coarse });
  renderer.setPixelRatio(maxDpr);
  renderer.setClearColor(0x000000, 0);

  const canvas = renderer.domElement;
  Object.assign(canvas.style, {
    position: 'absolute',
    inset: '0',
    width: '100%',
    height: '100%',
    display: 'block',
    pointerEvents: 'none'
  });
  container.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 50);
  camera.position.set(0, 0, 7);

  const perStrand = Math.ceil(TOTAL_NODES / 2);
  const idxA = new Float32Array(perStrand);
  const armA = new Float32Array(perStrand);
  const seedA = new Float32Array(perStrand);

  const idxB = new Float32Array(perStrand);
  const armB = new Float32Array(perStrand);
  const seedB = new Float32Array(perStrand);

  const rungIdx = new Float32Array(perStrand * 2);
  const rungArm = new Float32Array(perStrand * 2);
  const rungSeed = new Float32Array(perStrand * 2);

  for (let i = 0; i < perStrand; i++) {
    idxA[i] = i;
    armA[i] = 0;
    seedA[i] = Math.random();

    idxB[i] = i;
    armB[i] = 1;
    seedB[i] = Math.random();

    rungIdx[i * 2] = i;
    rungArm[i * 2] = 0;
    rungSeed[i * 2] = seedA[i];
    rungIdx[i * 2 + 1] = i;
    rungArm[i * 2 + 1] = 1;
    rungSeed[i * 2 + 1] = seedB[i];
  }

  const uniforms = {
    uTime: { value: 0 },
    uDrift: { value: 0 },
    uPointer: { value: new THREE.Vector2(0, 0) },
    uPointerPower: { value: 0 },
    uNodeCount: { value: perStrand },
    uPixelRatio: { value: maxDpr },
    uColorA: { value: new THREE.Color() },
    uColorB: { value: new THREE.Color() }
  };

  const geoA = new THREE.BufferGeometry();
  geoA.setAttribute('position', new THREE.BufferAttribute(new Float32Array(perStrand * 3), 3));
  geoA.setAttribute('aIndex', new THREE.BufferAttribute(idxA, 1));
  geoA.setAttribute('aArm', new THREE.BufferAttribute(armA, 1));
  geoA.setAttribute('aSeed', new THREE.BufferAttribute(seedA, 1));

  const matA = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: HELIX_NODE_VERT,
    fragmentShader: HELIX_STRAND_A_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const ptsA = new THREE.Points(geoA, matA);
  ptsA.frustumCulled = false;
  scene.add(ptsA);

  const geoB = new THREE.BufferGeometry();
  geoB.setAttribute('position', new THREE.BufferAttribute(new Float32Array(perStrand * 3), 3));
  geoB.setAttribute('aIndex', new THREE.BufferAttribute(idxB, 1));
  geoB.setAttribute('aArm', new THREE.BufferAttribute(armB, 1));
  geoB.setAttribute('aSeed', new THREE.BufferAttribute(seedB, 1));

  const matB = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: HELIX_NODE_VERT,
    fragmentShader: HELIX_STRAND_B_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const ptsB = new THREE.Points(geoB, matB);
  ptsB.frustumCulled = false;
  scene.add(ptsB);

  const geoRung = new THREE.BufferGeometry();
  geoRung.setAttribute('position', new THREE.BufferAttribute(new Float32Array(perStrand * 2 * 3), 3));
  geoRung.setAttribute('aIndex', new THREE.BufferAttribute(rungIdx, 1));
  geoRung.setAttribute('aArm', new THREE.BufferAttribute(rungArm, 1));
  geoRung.setAttribute('aSeed', new THREE.BufferAttribute(rungSeed, 1));
  const indices = new Uint16Array(perStrand * 2);
  for (let i = 0; i < perStrand * 2; i++) indices[i] = i;
  geoRung.setIndex(new THREE.BufferAttribute(indices, 1));

  const matRung = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: HELIX_RUNG_VERT,
    fragmentShader: HELIX_RUNG_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const rungs = new THREE.LineSegments(geoRung, matRung);
  rungs.frustumCulled = false;
  scene.add(rungs);

  let isSketch = getAnimationMode() === 'sketch';
  canvas.style.display = isSketch ? 'none' : 'block';

  const applyTheme = (dark) => {
    const blend = dark ? THREE.AdditiveBlending : THREE.NormalBlending;
    const isWez = getAnimationMode() === 'wezapps';
    if (isWez) {
      uniforms.uColorA.value.setStyle(dark ? '#4de2ff' : '#2a1fd1');
      uniforms.uColorB.value.setStyle(dark ? '#ff1f6e' : '#db1a5e');
    } else if (dark) {
      uniforms.uColorA.value.setStyle('#38bdf8');
      uniforms.uColorB.value.setStyle('#818cf8');
    } else {
      uniforms.uColorA.value.setStyle('#2563eb');
      uniforms.uColorB.value.setStyle('#6366f1');
    }
    for (const m of [matA, matB, matRung]) {
      m.blending = blend;
    }
    if (reduced && !isSketch) renderer.render(scene, camera);
  };
  applyTheme(isDarkTheme());
  const unsubTheme = onThemeChange(applyTheme);

  const pointer = createPointerTracker();
  let pointerPower = 0;
  let cDocLeft = 0;
  let cDocTop = 0;
  let cWidth = 1;
  let cHeight = 1;

  const measureRect = () => {
    const r = container.getBoundingClientRect();
    cDocLeft = r.left + window.scrollX;
    cDocTop = r.top + window.scrollY;
    cWidth = Math.max(1, r.width);
    cHeight = Math.max(1, r.height);
  };

  const resize = () => {
    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, Math.min(container.clientHeight, window.innerHeight));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    measureRect();
    if (reduced && !isSketch) renderer.render(scene, camera);
  };
  resize();

  const ro = new ResizeObserver(resize);
  ro.observe(container);

  let rafId = 0;
  let lastTs = 0;
  let drift = 0;
  let running = false;
  let inView = false;
  let ctxLost = false;

  const loop = (ts) => {
    rafId = requestAnimationFrame(loop);
    const dt = Math.min((ts - lastTs) * 0.001, 0.05);
    lastTs = ts;
    const sec = ts * 0.001;

    scene.rotation.y += ROT_SPEED * dt;
    drift = (drift + DRIFT_SPEED * dt) % 1;
    uniforms.uTime.value = sec;
    uniforms.uDrift.value = drift;

    if (pointer.active) {
      const left = cDocLeft - window.scrollX;
      const top = cDocTop - window.scrollY;
      const ndcX = ((pointer.x - left) / cWidth - 0.5) * 2;
      const ndcY = (-(pointer.y - top) / cHeight + 0.5) * 2;
      const inside =
        pointer.x >= left && pointer.x <= left + cWidth && pointer.y >= top && pointer.y <= top + cHeight ? 1 : 0;
      pointerPower = damp(pointerPower, inside, PUSH_DAMP, dt);
      uniforms.uPointer.value.set(ndcX, ndcY);
      uniforms.uPointerPower.value = pointerPower;
    } else if (pointerPower > 0.001) {
      pointerPower = damp(pointerPower, 0, PUSH_DAMP, dt);
      uniforms.uPointerPower.value = pointerPower;
    }

    renderer.render(scene, camera);
  };

  const start = () => {
    if (running || reduced || !inView || document.hidden || ctxLost || isSketch) return;
    running = true;
    lastTs = performance.now();
    rafId = requestAnimationFrame(loop);
  };

  const stop = () => {
    running = false;
    cancelAnimationFrame(rafId);
  };

  const syncPlay = () => {
    if (inView && !document.hidden && !ctxLost && !isSketch && !reduced) start();
    else stop();
  };

  const unsubMode = onAnimationModeChange((mode) => {
    isSketch = mode === 'sketch';
    canvas.style.display = isSketch ? 'none' : 'block';
    applyTheme(isDarkTheme());
    syncPlay();
  });

  const unsubReduced = onReducedMotionChange((nextReduced) => {
    reduced = nextReduced;
    if (reduced) {
      stop();
      if (!isSketch) renderer.render(scene, camera);
    } else {
      syncPlay();
    }
  });

  const sectionParent = container.parentElement || container;
  const io = new IntersectionObserver(
    ([entry]) => {
      inView = entry.isIntersecting;
      if (inView) measureRect();
      if (reduced && inView && !isSketch) renderer.render(scene, camera);
      syncPlay();
    },
    { threshold: 0 }
  );
  io.observe(sectionParent);

  const onVis = () => syncPlay();
  document.addEventListener('visibilitychange', onVis);
  window.addEventListener('resize', resize, { passive: true });

  const onContextLost = (e) => {
    e.preventDefault();
    ctxLost = true;
    stop();
  };
  const onContextRestored = () => {
    ctxLost = false;
    syncPlay();
  };
  canvas.addEventListener('webglcontextlost', onContextLost);
  canvas.addEventListener('webglcontextrestored', onContextRestored);

  if (reduced && !isSketch) {
    renderer.render(scene, camera);
  }

  return () => {
    stop();
    unsubTheme();
    unsubMode();
    unsubReduced();
    pointer.dispose();
    ro.disconnect();
    io.disconnect();
    document.removeEventListener('visibilitychange', onVis);
    window.removeEventListener('resize', resize);
    canvas.removeEventListener('webglcontextlost', onContextLost);
    canvas.removeEventListener('webglcontextrestored', onContextRestored);
    geoA.dispose();
    geoB.dispose();
    geoRung.dispose();
    matA.dispose();
    matB.dispose();
    matRung.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  };
}
