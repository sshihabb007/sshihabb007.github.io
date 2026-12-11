/* ==========================================================================
   Mode 1: Galaxy — Orbiting Stardust Halo (Hero) + Constellation Net (BG)
   ========================================================================== */
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, clamp01, damp, easeOutCubic, randGaussian } from '../core.js';
import {
  ResourceBag,
  ThemePalette,
  applyCameraSway,
  cameraUniforms,
  createDustField
} from '../scene-utils.js';

const BG_THEME = {
  dark: { line: 0.42, node: 1, core: 0.5, blending: THREE.AdditiveBlending },
  light: { line: 0.56, node: 0.9, core: 0, blending: THREE.NormalBlending }
};

const NET_NODE_VERT = `
  attribute float aSize;
  attribute float aGlow;
  attribute float aFade;
  uniform float uPixelRatio;
  uniform float uScale;
  varying float vGlow;
  varying float vDepth;
  varying float vFade;

  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uPixelRatio * (1.0 + aGlow * 1.2) * (uScale / -mv.z);
    vGlow = aGlow;
    vFade = aFade;
    vDepth = clamp((position.z + 380.0) / 540.0, 0.0, 1.0);
  }
`;

const NET_NODE_FRAG = `
  uniform vec3  uColor;
  uniform float uOpacity;
  uniform float uCore;
  varying float vGlow;
  varying float vDepth;
  varying float vFade;

  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    if (d > 1.0) discard;
    float soft = pow(1.0 - d, 1.3);
    float core = pow(1.0 - d, 4.0);
    float a = (soft * 0.7 + core * 0.5) * (0.5 + 0.5 * vDepth) * (1.0 + vGlow * 0.9) * uOpacity * vFade;
    vec3 col = uColor + vec3(core * uCore * (0.4 + vGlow));
    gl_FragColor = vec4(col, min(a, 1.0));
    #include <colorspace_fragment>
  }
`;

const NET_EDGE_VERT = `
  attribute float aAlpha;
  varying float vAlpha;

  void main() {
    vAlpha = aAlpha;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const NET_EDGE_FRAG = `
  uniform vec3  uColor;
  uniform float uOpacity;
  varying float vAlpha;

  void main() {
    gl_FragColor = vec4(uColor, vAlpha * uOpacity);
    #include <colorspace_fragment>
  }
`;

const Z_MIN = -380;
const Z_MAX = 140;
const X_PAD = 1.08;
const Y_PAD = 1.16;
const WAVE_LIFE = 1.7;
const WAVE_SPEED = 560;
const WAVE_SLOTS = 3;

function createConstellationBackground(ctx, opts = {}) {
  const { pulses = 0, linkScale = 1, nodeScale = 1 } = opts;
  const { scene, camera, size, compact } = ctx;
  const bag = new ResourceBag();
  let dark = ctx.dark;
  let theme = BG_THEME[dark ? 'dark' : 'light'];
  const hiDprBoost = ctx.dpr >= 1.5 ? 1.3 : 1;
  const tintColor = new THREE.Color();
  const prevSize = { width: size.width, height: size.height };

  const areaPerNode = compact ? 17000 : 13000;
  const count = Math.round(clamp((size.width * size.height) / areaPerNode * nodeScale, 34, (compact ? 52 : 78) * nodeScale));

  const px = new Float32Array(count);
  const py = new Float32Array(count);
  const pz = new Float32Array(count);
  const vx = new Float32Array(count);
  const vy = new Float32Array(count);
  const vz = new Float32Array(count);
  const bvx = new Float32Array(count);
  const bvy = new Float32Array(count);
  const glow = new Float32Array(count);
  const fade = new Float32Array(count).fill(1);
  const sizes = new Float32Array(count);
  const projX = new Float32Array(count);
  const projY = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    px[i] = (Math.random() * 2 - 1) * (size.width / 2) * X_PAD;
    py[i] = (Math.random() * 2 - 1) * (size.height / 2) * Y_PAD;
    pz[i] = Z_MIN + Math.random() * (Z_MAX - Z_MIN);
    const ang = Math.random() * Math.PI * 2;
    const spd = 14 + Math.random() * 20;
    bvx[i] = Math.cos(ang) * spd;
    bvy[i] = Math.sin(ang) * spd;
    vx[i] = bvx[i];
    vy[i] = bvy[i];
    vz[i] = (Math.random() - 0.5) * 8;
    sizes[i] = 6 + Math.random() * 3.6;
  }

  const posAttr = new THREE.BufferAttribute(new Float32Array(count * 3), 3);
  const glowAttr = new THREE.BufferAttribute(glow, 1);
  const fadeAttr = new THREE.BufferAttribute(fade, 1);
  posAttr.setUsage(THREE.DynamicDrawUsage);
  glowAttr.setUsage(THREE.DynamicDrawUsage);
  fadeAttr.setUsage(THREE.DynamicDrawUsage);

  const nodeGeo = bag.track(new THREE.BufferGeometry());
  nodeGeo.setAttribute('position', posAttr);
  nodeGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  nodeGeo.setAttribute('aGlow', glowAttr);
  nodeGeo.setAttribute('aFade', fadeAttr);

  const makeNodeUniforms = () => ({
    ...cameraUniforms(ctx),
    uColor: { value: tintColor },
    uOpacity: { value: theme.node },
    uCore: { value: theme.core }
  });

  const nodeMat = bag.shader(
    { vertexShader: NET_NODE_VERT, fragmentShader: NET_NODE_FRAG, uniforms: makeNodeUniforms() },
    dark
  );
  const nodePts = new THREE.Points(nodeGeo, nodeMat);
  nodePts.frustumCulled = false;
  bag.mount(scene, nodePts);

  const maxLines = count * 9;
  const linePos = new THREE.BufferAttribute(new Float32Array(maxLines * 2 * 3), 3);
  const lineAlpha = new THREE.BufferAttribute(new Float32Array(maxLines * 2), 1);
  linePos.setUsage(THREE.DynamicDrawUsage);
  lineAlpha.setUsage(THREE.DynamicDrawUsage);

  const lineGeo = bag.track(new THREE.BufferGeometry());
  lineGeo.setAttribute('position', linePos);
  lineGeo.setAttribute('aAlpha', lineAlpha);
  lineGeo.setDrawRange(0, 0);

  const lineMat = bag.shader(
    { vertexShader: NET_EDGE_VERT, fragmentShader: NET_EDGE_FRAG, uniforms: { uColor: { value: tintColor }, uOpacity: { value: 1 } } },
    dark
  );
  const lines = new THREE.LineSegments(lineGeo, lineMat);
  lines.frustumCulled = false;
  bag.mount(scene, lines);

  // Click shockwave rings
  const ringVerts = [];
  for (let i = 0; i < 128; i++) {
    const a = (i / 128) * Math.PI * 2;
    ringVerts.push(Math.cos(a), Math.sin(a), 0);
  }
  const ringGeo = bag.track(new THREE.BufferGeometry());
  ringGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(ringVerts), 3));

  const waves = [];
  const waveMeshes = [];
  const waveMats = [];
  for (let i = 0; i < WAVE_SLOTS; i++) {
    const mat = bag.track(
      new THREE.LineBasicMaterial({
        color: tintColor,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: theme.blending
      })
    );
    const loop = new THREE.LineLoop(ringGeo, mat);
    loop.visible = false;
    loop.frustumCulled = false;
    bag.mount(scene, loop);
    waveMeshes.push(loop);
    waveMats.push(mat);
    waves.push({ x: 0, y: 0, t: 0, active: false });
  }

  const cam = { x: 0, y: 0 };
  const linkDist = () => clamp(size.width * 0.11, 105, 160) * linkScale;

  return {
    update(frame) {
      const { dt, progress, pointer, sway, scrollDelta } = frame;
      tintColor.copy(frame.tint);

      cam.x = damp(cam.x, Math.sin(progress * Math.PI * 2) * 60 - sway.x * 26, 2.5, dt);
      cam.y = damp(cam.y, (progress - 0.5) * 70 + sway.y * 18, 2.5, dt);
      camera.position.set(cam.x, cam.y, ctx.camZ());
      camera.lookAt(0, 0, 0);

      let activeWaves = 0;
      for (let i = 0; i < WAVE_SLOTS; i++) {
        const w = waves[i];
        const m = waveMeshes[i];
        if (!w.active) {
          m.visible = false;
          continue;
        }
        w.t += dt;
        if (w.t >= WAVE_LIFE) {
          w.active = false;
          m.visible = false;
          continue;
        }
        activeWaves++;
        const rem = 1 - w.t / WAVE_LIFE;
        const rad = 30 + w.t * WAVE_SPEED;
        m.visible = true;
        m.position.set(w.x, w.y, 0);
        m.scale.set(rad, rad, 1);
        waveMats[i].opacity = 0.32 * rem * rem * (dark ? 1 : 1.3);
      }

      const halfW = (size.width / 2) * X_PAD;
      const halfH = (size.height / 2) * Y_PAD;
      const drag = 1 - Math.exp(-1.6 * dt);
      const camZ = ctx.camZ();

      for (let i = 0; i < count; i++) {
        let g = 0;
        if (pointer.power > 0.01) {
          const dx = pointer.x - px[i];
          const dy = pointer.y - py[i];
          const dist = Math.hypot(dx, dy);
          if (dist < 230) {
            const p = (1 - dist / 230) * pointer.power;
            const inv = 1 / Math.max(dist, 1);
            vx[i] += dx * inv * p * 26 * dt;
            vy[i] += dy * inv * p * 26 * dt;
            g = Math.max(g, p);
          }
        }
        if (activeWaves > 0) {
          for (let j = 0; j < WAVE_SLOTS; j++) {
            const w = waves[j];
            if (!w.active) continue;
            const dx = px[i] - w.x;
            const dy = py[i] - w.y;
            const dist = Math.hypot(dx, dy);
            const band = (dist - (30 + w.t * WAVE_SPEED)) / 48;
            const force = Math.exp(-band * band) * (1 - w.t / WAVE_LIFE);
            if (force > 0.01) {
              const inv = 1 / Math.max(dist, 1);
              vx[i] += dx * inv * force * 900 * dt;
              vy[i] += dy * inv * force * 900 * dt;
              g = Math.max(g, force);
            }
          }
        }

        vx[i] += (bvx[i] - vx[i]) * drag;
        vy[i] += (bvy[i] - vy[i]) * drag;
        const depthNorm = clamp01((pz[i] - Z_MIN) / (Z_MAX - Z_MIN));
        px[i] += vx[i] * dt;
        py[i] += vy[i] * dt - scrollDelta * (0.05 + 0.16 * depthNorm);
        pz[i] += vz[i] * dt;

        if (px[i] < -halfW) {
          px[i] = -halfW;
          vx[i] = Math.abs(vx[i]);
          bvx[i] = Math.abs(bvx[i]);
        } else if (px[i] > halfW) {
          px[i] = halfW;
          vx[i] = -Math.abs(vx[i]);
          bvx[i] = -Math.abs(bvx[i]);
        }

        if (py[i] < -halfH) py[i] += 2 * halfH;
        else if (py[i] > halfH) py[i] -= 2 * halfH;

        if (pz[i] < Z_MIN) {
          pz[i] = Z_MIN;
          vz[i] = Math.abs(vz[i]);
        } else if (pz[i] > Z_MAX) {
          pz[i] = Z_MAX;
          vz[i] = -Math.abs(vz[i]);
        }

        glow[i] = damp(glow[i], g, 8, dt);
        const yFrac = Math.abs(py[i]) / (size.height / 2);
        fade[i] = 1 - clamp01((yFrac - 1) / 0.14);
        const persp = (camZ - pz[i]) / camZ;
        projX[i] = px[i] * persp;
        projY[i] = py[i] * persp;
        posAttr.setXYZ(i, projX[i], projY[i], pz[i]);
      }

      posAttr.needsUpdate = true;
      glowAttr.needsUpdate = true;
      fadeAttr.needsUpdate = true;

      const maxD = linkDist();
      const maxD2 = maxD * maxD;
      let segCount = 0;
      const lp = linePos.array;
      const la = lineAlpha.array;
      const pushSeg = (x1, y1, z1, x2, y2, z2, a1, a2) => {
        if (segCount >= maxLines) return;
        const o = segCount * 6;
        lp[o] = x1;
        lp[o + 1] = y1;
        lp[o + 2] = z1;
        lp[o + 3] = x2;
        lp[o + 4] = y2;
        lp[o + 5] = z2;
        la[segCount * 2] = a1;
        la[segCount * 2 + 1] = a2;
        segCount++;
      };

      const lineStrength = theme.line * hiDprBoost * (pulses > 0 ? 1.1 : 1);
      for (let i = 0; i < count; i++) {
        for (let j = i + 1; j < count; j++) {
          const dx = px[i] - px[j];
          const dy = py[i] - py[j];
          const dz = (pz[i] - pz[j]) * 0.35;
          const d2 = dx * dx + dy * dy + dz * dz;
          if (d2 >= maxD2) continue;
          const prox = 1 - Math.sqrt(d2) / maxD;
          const depthAvg = 0.45 + 0.55 * clamp01((pz[i] + pz[j] - 2 * Z_MIN) / (2 * (Z_MAX - Z_MIN)));
          const a = prox * lineStrength * depthAvg;
          pushSeg(projX[i], projY[i], pz[i], projX[j], projY[j], pz[j], a * fade[i], a * fade[j]);
        }
        if (pointer.power > 0.01) {
          const dist = Math.hypot(px[i] - pointer.x, py[i] - pointer.y);
          if (dist < 210) {
            const a = (1 - dist / 210) * lineStrength * 1.7 * pointer.power;
            pushSeg(projX[i], projY[i], pz[i], pointer.x, pointer.y, 0, a * fade[i], a);
          }
        }
      }

      lineGeo.setDrawRange(0, segCount * 2);
      linePos.needsUpdate = true;
      lineAlpha.needsUpdate = true;
      nodeMat.uniforms.uOpacity.value = theme.node;
      nodeMat.uniforms.uCore.value = theme.core;
      for (const m of waveMats) m.color.copy(tintColor);
    },
    resize() {
      const sx = prevSize.width > 0 ? size.width / prevSize.width : 1;
      const sy = prevSize.height > 0 ? size.height / prevSize.height : 1;
      for (let i = 0; i < count; i++) {
        px[i] *= sx;
        py[i] *= sy;
      }
      prevSize.width = size.width;
      prevSize.height = size.height;
      nodeMat.uniforms.uScale.value = ctx.camZ();
    },
    setTheme(nextDark) {
      dark = nextDark;
      theme = BG_THEME[dark ? 'dark' : 'light'];
      bag.setBlending(dark, waveMats);
    },
    pointerDown(x, y) {
      const slot = waves.find((w) => !w.active) ?? waves.reduce((a, b) => (a.t > b.t ? a : b));
      slot.x = x;
      slot.y = y;
      slot.t = 0;
      slot.active = true;
    },
    dispose() {
      bag.dispose();
    }
  };
}

/* ---------- Galaxy Hero Scene ---------- */

const HERO_COLORS = {
  dark: { a: '#7dd3fc', b: '#3b82f6', c: '#2dd4bf' },
  light: { a: '#0284c7', b: '#2563eb', c: '#0d9488' }
};

const HERO_OPACITY = {
  dark: { halo: 0.95, dust: 0.75, comet: 1, core: 0.5 },
  light: { halo: 0.8, dust: 0.6, comet: 0.95, core: 0 }
};

const HALO_VERT = `
  uniform float uTime;
  uniform float uSpin;
  uniform float uReveal;
  uniform float uPixelRatio;
  uniform float uScale;
  uniform float uRMin;
  uniform float uRMax;
  uniform vec2  uPointer;
  uniform float uPointerPower;

  attribute vec4  aParams;
  attribute float aSize;

  varying float vT;
  varying float vAlpha;
  varying float vTwinkle;

  void main() {
    float r = aParams.x;
    float seed = aParams.w;
    float t = clamp((r - uRMin) / (uRMax - uRMin), 0.0, 1.0);

    float rv = clamp(uReveal * 1.4 - seed * 0.4, 0.0, 1.0);
    rv = rv * rv * (3.0 - 2.0 * rv);

    float w = mix(1.0, inversesqrt(r / 260.0), 0.4);
    float ang = aParams.y + uSpin * w + (1.0 - rv) * 3.2;
    float rr = r * (1.0 + (1.0 - rv) * 1.7);

    vec3 p = vec3(cos(ang) * rr, aParams.z * rv, sin(ang) * rr);
    p.y += sin(ang * 3.0 + uTime * 0.7 + seed * 6.2831) * (2.5 + 6.0 * t);

    vec4 world = modelMatrix * vec4(p, 1.0);
    vec2 d = world.xy - uPointer;
    float dist = length(d);
    float push = smoothstep(150.0, 0.0, dist) * uPointerPower;
    world.xy += d / max(dist, 1.0) * push * 36.0;
    world.z += push * 60.0;

    vec4 mv = viewMatrix * world;
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uPixelRatio * (uScale / -mv.z) * (1.0 + push * 0.9);

    vT = t;
    vAlpha = smoothstep(0.0, 0.05, t) * (1.0 - smoothstep(0.7, 1.0, t)) * rv;
    vTwinkle = 0.6 + 0.4 * sin(uTime * (0.8 + seed * 1.6) + seed * 47.0);
  }
`;

const HALO_FRAG = `
  uniform vec3  uColA;
  uniform vec3  uColB;
  uniform vec3  uColC;
  uniform float uOpacity;
  uniform float uCore;

  varying float vT;
  varying float vAlpha;
  varying float vTwinkle;

  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    if (d > 1.0) discard;
    float soft = pow(1.0 - d, 1.6);
    float core = pow(1.0 - d, 6.0);

    vec3 col = mix(uColA, uColB, smoothstep(0.0, 0.45, vT));
    col = mix(col, uColC, smoothstep(0.45, 1.0, vT));
    col += vec3(core * uCore);

    float a = (soft * 0.95 + core * 0.65) * vAlpha * vTwinkle * uOpacity;
    gl_FragColor = vec4(col, a);
    #include <colorspace_fragment>
  }
`;

const COMET_VERT = `
  uniform float uPhase;
  uniform vec2  uRadii;
  uniform float uTrail;
  uniform float uDir;
  uniform float uPixelRatio;
  uniform float uScale;

  attribute float aK;
  varying float vK;

  void main() {
    float phi = uPhase - aK * uTrail * uDir;
    vec3 p = vec3(cos(phi) * uRadii.x, sin(phi * 2.0) * 7.0, sin(phi) * uRadii.y);

    vec4 mv = viewMatrix * modelMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    float head = 1.0 - aK;
    gl_PointSize = (1.6 + 11.0 * pow(head, 3.0)) * uPixelRatio * (uScale / -mv.z);
    vK = aK;
  }
`;

const COMET_FRAG = `
  uniform vec3  uHead;
  uniform vec3  uTail;
  uniform float uOpacity;
  uniform float uCore;
  varying float vK;

  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    if (d > 1.0) discard;
    float head = 1.0 - vK;
    float soft = pow(1.0 - d, 1.5);
    float core = pow(1.0 - d, 5.0);
    vec3 col = mix(uTail, uHead, pow(head, 2.0));
    col += vec3(core * uCore * pow(head, 3.0));
    float a = (soft * 0.8 + core * 0.7) * pow(head, 1.6) * uOpacity;
    gl_FragColor = vec4(col, a);
    #include <colorspace_fragment>
  }
`;

const R_MIN = 262;
const R_MAX = 440;

function buildSpiralHalo(count) {
  const params = new Float32Array(count * 4);
  const sizes = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const inner = Math.random() < 0.12;
    const t = inner ? Math.random() * 0.16 : Math.pow(Math.random(), 0.85);
    const radius = R_MIN + (R_MAX - R_MIN) * t;
    const inArm = !inner && Math.random() < 0.74;
    const arm = Math.floor(Math.random() * 3);
    const angle = inArm
      ? (arm / 3) * Math.PI * 2 + t * 2.6 + randGaussian() * (0.2 + 0.16 * (1 - t))
      : Math.random() * Math.PI * 2;
    const height = randGaussian() * (inner ? 3 : 5 + 16 * t);
    params.set([radius, angle, height, Math.random()], i * 4);
    sizes[i] = 1.3 + Math.pow(Math.random(), 4) * 4.8 + (inArm ? 0.25 : 0);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  geo.setAttribute('aParams', new THREE.BufferAttribute(params, 4));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  return geo;
}

function buildCometTrail(count) {
  const ks = new Float32Array(count);
  for (let i = 0; i < count; i++) ks[i] = i / (count - 1);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  geo.setAttribute('aK', new THREE.BufferAttribute(ks, 1));
  return geo;
}

function buildWireGlobe() {
  const verts = [];
  const addRing = (fn) => {
    for (let i = 0; i < 48; i++) {
      verts.push(...fn((i / 48) * Math.PI * 2), ...fn(((i + 1) / 48) * Math.PI * 2));
    }
  };
  for (const lat of [-1.1, -0.72, -0.34, 0, 0.34, 0.72, 1.1]) {
    addRing((lon) => [Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon)]);
  }
  for (let m = 0; m < 10; m++) {
    const lon = (m / 10) * Math.PI * 2;
    addRing((lat) => [Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon)]);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(verts), 3));
  return geo;
}

const COMET_SPECS = [
  { radii: [318, 292], tilt: [-0.95, 0.45], speed: 0.42, trail: 1.5, dir: 1, phase: 0.4 },
  { radii: [372, 340], tilt: [-0.78, -0.55], speed: 0.3, trail: 1.25, dir: -1, phase: 2.7 },
  { radii: [296, 268], tilt: [-1.1, 0.05], speed: 0.55, trail: 1.7, dir: 1, phase: 4.6 }
];

const POLY_SPECS = [
  { x: -410, y: 290, z: -90, radius: 34, detail: 0, speed: [0.12, 0.16] },
  { x: 360, y: 240, z: -150, radius: 66, detail: 1, speed: [-0.07, 0.1] }
];

export function hero(ctx) {
  const { rig, compact } = ctx;
  const bag = new ResourceBag();
  const pal = new ThemePalette(HERO_COLORS, ctx.dark);
  let opac = HERO_OPACITY[ctx.dark ? 'dark' : 'light'];

  const holder = bag.mount(rig, new THREE.Group());
  const globeScale = compact ? 24 : 36;
  const globeColor = '#31cfff';

  const sphereGeo = bag.track(new THREE.SphereGeometry(1, 32, 24));
  const wireGeo = bag.track(buildWireGlobe());
  const fillMat = bag.track(
    new THREE.MeshBasicMaterial({
      color: globeColor,
      blending: ctx.dark ? THREE.AdditiveBlending : THREE.NormalBlending,
      transparent: true,
      opacity: ctx.dark ? 0.22 : 0.12,
      depthWrite: false
    })
  );
  const wireMat = bag.track(
    new THREE.LineBasicMaterial({
      color: globeColor,
      blending: ctx.dark ? THREE.AdditiveBlending : THREE.NormalBlending,
      transparent: true,
      opacity: ctx.dark ? 0.95 : 0.82,
      depthWrite: false
    })
  );

  const globeGroup = bag.mount(holder, new THREE.Group());
  const globeMesh = new THREE.Mesh(sphereGeo, fillMat);
  globeMesh.scale.setScalar(globeScale);
  globeMesh.renderOrder = 2;
  const globeWire = new THREE.LineSegments(wireGeo, wireMat);
  globeWire.scale.setScalar(globeScale * 1.02);
  globeWire.rotation.set(0.5, 0.25, -0.3);
  globeWire.renderOrder = 3;
  globeGroup.add(globeMesh, globeWire);

  const polyMat = bag.track(
    new THREE.LineBasicMaterial({
      color: '#80d8ff',
      blending: ctx.dark ? THREE.AdditiveBlending : THREE.NormalBlending,
      transparent: true,
      opacity: 0,
      depthWrite: false
    })
  );
  const polys = POLY_SPECS.map((spec) => {
    const ico = new THREE.IcosahedronGeometry(1, spec.detail);
    const edges = bag.track(new THREE.EdgesGeometry(ico, 1));
    ico.dispose();
    const grp = bag.mount(rig, new THREE.Group());
    const seg = new THREE.LineSegments(edges, polyMat);
    seg.frustumCulled = false;
    grp.add(seg);
    grp.scale.setScalar(spec.radius * (compact ? 0.52 : 1));
    return { spec, form: grp };
  });

  const layoutProps = () => {
    const k = compact ? 0.75 : 1;
    for (const { spec, form } of polys) {
      form.position.set(spec.x * k, spec.y * k, spec.z);
    }
    globeGroup.position.set(compact ? -280 : -285, 0, -45);
  };
  layoutProps();

  const haloGeo = bag.track(buildSpiralHalo(compact ? 3000 : 7000));
  const pointerVec = new THREE.Vector2(1e5, 1e5);
  const haloMat = bag.shader(
    {
      vertexShader: HALO_VERT,
      fragmentShader: HALO_FRAG,
      uniforms: {
        ...cameraUniforms(ctx),
        uTime: { value: 0 },
        uSpin: { value: 0 },
        uReveal: { value: 0 },
        uRMin: { value: R_MIN },
        uRMax: { value: R_MAX },
        uPointer: { value: pointerVec },
        uPointerPower: { value: 0 },
        uColA: { value: pal.cur.a },
        uColB: { value: pal.cur.b },
        uColC: { value: pal.cur.c },
        uOpacity: { value: opac.halo },
        uCore: { value: opac.core }
      }
    },
    ctx.dark
  );
  const haloPts = new THREE.Points(haloGeo, haloMat);
  haloPts.frustumCulled = false;
  const haloGroup = bag.mount(holder, new THREE.Group());
  haloGroup.add(haloPts);

  const cometGeo = bag.track(buildCometTrail(compact ? 44 : 72));
  const comets = COMET_SPECS.map((spec) => {
    const mat = bag.shader(
      {
        vertexShader: COMET_VERT,
        fragmentShader: COMET_FRAG,
        uniforms: {
          ...cameraUniforms(ctx),
          uPhase: { value: spec.phase },
          uRadii: { value: new THREE.Vector2(spec.radii[0], spec.radii[1]) },
          uTrail: { value: spec.trail },
          uDir: { value: spec.dir },
          uHead: { value: pal.cur.a },
          uTail: { value: pal.cur.b },
          uOpacity: { value: 0 },
          uCore: { value: opac.core }
        }
      },
      ctx.dark
    );
    const pts = new THREE.Points(cometGeo, mat);
    pts.frustumCulled = false;
    const grp = bag.mount(holder, new THREE.Group());
    grp.rotation.set(spec.tilt[0], 0, spec.tilt[1]);
    grp.add(pts);
    return { spec, material: mat, phase: spec.phase };
  });

  const dust = createDustField(ctx, bag, { count: compact ? 260 : 640, color: pal.cur.a });
  let spin = 0;

  return {
    update(frame) {
      const { dt, elapsed, fade, progress, pointer, sway } = frame;
      applyCameraSway(ctx, sway, 46, 30);
      pal.update(dt);

      const haloRev = easeOutCubic(elapsed / 3.2);
      const dustRev = easeOutCubic(elapsed / 2.4);
      spin += dt * (0.085 + progress * 0.45);

      pointerVec.set(pointer.x, pointer.y);
      const u = haloMat.uniforms;
      u.uTime.value = elapsed;
      u.uSpin.value = spin;
      u.uReveal.value = haloRev;
      u.uOpacity.value = opac.halo * fade;
      u.uCore.value = opac.core;
      u.uPointerPower.value = pointer.power;

      haloGroup.rotation.x = -0.98 + Math.sin(elapsed * 0.21) * 0.04 + sway.y * 0.1;
      haloGroup.rotation.z = -0.32 + Math.cos(elapsed * 0.17) * 0.035 - sway.x * 0.08;
      haloGroup.rotation.y = sway.x * 0.06;

      globeGroup.position.y = Math.sin(elapsed * 0.45) * 8 + progress * 12;
      globeWire.rotation.y += dt * 0.16;

      const globeFade = easeOutCubic((elapsed - 0.45) / 1.4) * fade;
      fillMat.opacity = globeFade * (ctx.dark ? 0.22 : 0.12);
      wireMat.opacity = globeFade * (ctx.dark ? 0.95 : 0.82);

      const polyFade = easeOutCubic((elapsed - 0.7) / 1.5) * fade;
      polyMat.opacity = polyFade * (ctx.dark ? 0.62 : 0.46);
      for (const { spec, form } of polys) {
        form.rotation.x += dt * spec.speed[0];
        form.rotation.y += dt * spec.speed[1];
      }

      const cometFade = easeOutCubic((elapsed - 1.3) / 1.6);
      for (const c of comets) {
        c.phase += dt * c.spec.speed * c.spec.dir;
        c.material.uniforms.uPhase.value = c.phase;
        c.material.uniforms.uOpacity.value = opac.comet * cometFade * fade;
        c.material.uniforms.uCore.value = opac.core;
      }

      dust.update(elapsed, dustRev * fade, opac.dust);
      holder.position.y = progress * 40;
    },
    resize() {
      dust.resize();
      layoutProps();
      for (const mat of bag.materials) {
        if (mat.uniforms.uScale) mat.uniforms.uScale.value = ctx.camZ();
      }
    },
    setTheme(dark) {
      opac = HERO_OPACITY[dark ? 'dark' : 'light'];
      pal.setTheme(dark);
      if (ctx.reduced) pal.snap();
      bag.setBlending(dark, [fillMat, wireMat, polyMat]);
      fillMat.opacity = dark ? 0.22 : 0.12;
      wireMat.opacity = dark ? 0.95 : 0.82;
    },
    dispose() {
      bag.dispose();
    }
  };
}

export const background = (ctx) => createConstellationBackground(ctx, {});
