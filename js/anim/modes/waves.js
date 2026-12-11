/* ==========================================================================
   Mode 4: Waves — Rippling Particle Ocean (Hero) + Aurora Curtain (BG)
   ========================================================================== */
import * as THREE from '../../vendor/three.module.min.js';
import { damp, easeOutCubic } from '../core.js';
import {
  AVOID_MASK_GLSL,
  NOISE_GLSL,
  ResourceBag,
  ThemePalette,
  copyAvoidToVec4
} from '../scene-utils.js';

const COLORS = {
  dark: { deep: '#2563eb', crest: '#7dd3fc', foam: '#f0f9ff' },
  light: { deep: '#1d4ed8', crest: '#0284c7', foam: '#0f766e' }
};

const OPACITY = { dark: 1, light: 0.85 };

const OCEAN_VERT = `
  ${AVOID_MASK_GLSL}
  uniform float uAvoidMin;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uCam;
  uniform float uHalfW;
  uniform float uGround;
  uniform float uAmp;
  uniform float uReveal;
  uniform vec2  uPointer;
  uniform float uPointerPower;
  uniform vec2  uRipple;
  uniform float uRippleT;

  attribute vec3 aGrid;
  varying float vAlpha;
  varying float vCrest;

  void main() {
    float v = aGrid.y;
    float z = mix(260.0, -1500.0, pow(v, 1.1));
    float g = (uCam - z) / uCam;
    float x = aGrid.x * uHalfW * g * 1.18;

    float t = uTime;
    float h = sin(x * 0.0105 + t * 0.9) * 0.9
            + sin(z * 0.0135 + t * 0.7 + x * 0.004) * 0.75
            + sin((x + z) * 0.0075 + t * 1.25) * 0.55
            + sin((x - z * 1.3) * 0.0042 - t * 0.5) * 0.7;

    vec2 scr = vec2(x / g, (uGround + h * uAmp) / g);
    float pd = distance(scr, uPointer);
    h += sin(pd * 0.055 - t * 5.5) * exp(-pd * 0.011) * 1.3 * uPointerPower;

    float rd = distance(scr, uRipple);
    float ring = exp(-pow((rd - uRippleT * 700.0) / 70.0, 2.0)) * (1.0 - clamp(uRippleT / 1.8, 0.0, 1.0));
    h += ring * 2.4;

    float y = uGround + h * uAmp;
    vec4 mv = viewMatrix * modelMatrix * vec4(x, y, z, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (3.0 + aGrid.z * 2.0 + max(h, 0.0) * 1.1) * uPixelRatio * (uCam / -mv.z);

    float far  = pow(1.0 - v, 0.85);
    float edge = 1.0 - smoothstep(0.86, 1.0, abs(aGrid.x));
    vCrest = clamp(h * 0.42 + 0.35 + ring * 0.6, 0.0, 1.0);
    vAlpha = far * edge * uReveal * (0.5 + 0.5 * vCrest) * avoidMask(scr, uAvoidMin);
  }
`;

const OCEAN_FRAG = `
  uniform vec3  uDeep;
  uniform vec3  uCrest;
  uniform vec3  uFoam;
  uniform float uOpacity;
  varying float vAlpha;
  varying float vCrest;

  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    if (d > 1.0) discard;
    vec3 col = mix(uDeep, uCrest, smoothstep(0.1, 0.65, vCrest));
    col = mix(col, uFoam, smoothstep(0.75, 1.0, vCrest));
    gl_FragColor = vec4(col, pow(1.0 - d, 1.5) * vAlpha * uOpacity);
    #include <colorspace_fragment>
  }
`;

const ORB_VERT = `
  uniform float uTime;
  uniform float uReveal;
  uniform vec2  uPointer;
  uniform float uPointerPower;
  attribute float aPhase;
  attribute float aRadius;
  attribute float aSpeed;
  attribute float aSize;
  varying float vAlpha;
  varying float vProximity;

  void main() {
    float t = uTime * aSpeed + aPhase;
    float x = position.x + cos(t * 0.7 + aPhase * 2.1) * aRadius * 0.35;
    float y = position.y + sin(t * 0.5 + aPhase * 1.7) * aRadius * 0.25
            + sin(uTime * aSpeed * 0.4 + aPhase) * aRadius * 0.15;
    float z = position.z;

    vec2 toPtr = vec2(x, y) - uPointer;
    float dist = length(toPtr);
    float push = smoothstep(200.0, 0.0, dist) * uPointerPower;
    vec2 repel = normalize(toPtr + vec2(0.001)) * push * 55.0;
    x += repel.x;
    y += repel.y;

    vec4 mv = viewMatrix * modelMatrix * vec4(x, y, z, 1.0);
    gl_Position = projectionMatrix * mv;

    float pulse = 0.7 + 0.3 * sin(uTime * aSpeed * 1.5 + aPhase * 3.0);
    gl_PointSize = aSize * pulse * (1.0 + push * 1.8);
    vProximity = push;
    vAlpha = uReveal * pulse * 0.85 * (1.0 + push * 0.5);
  }
`;

const ORB_FRAG = `
  uniform vec3  uColor;
  uniform vec3  uColorHot;
  varying float vAlpha;
  varying float vProximity;

  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    if (d > 1.0) discard;
    float core = exp(-d * 4.0);
    float halo = pow(1.0 - d, 2.5) * 0.4;
    vec3 col = mix(uColor, uColorHot, clamp(vProximity, 0.0, 1.0) * 0.75);
    gl_FragColor = vec4(col, (core + halo) * vAlpha);
    #include <colorspace_fragment>
  }
`;

const RING_VERT = `
  uniform float uTime;
  uniform float uReveal;
  uniform float uSpeed;
  uniform float uPhase;
  uniform vec2  uPointer;
  uniform float uPointerPower;

  varying float vAlpha;
  varying float vNear;

  void main() {
    float pulse = 1.0 + 0.06 * sin(uTime * uSpeed + uPhase);
    vec3 pos = position * pulse;
    vec2 toPtr = uPointer - pos.xy;
    float pDist = length(toPtr);
    float prox = smoothstep(500.0, 0.0, pDist) * uPointerPower;
    pos.xy += normalize(toPtr + vec2(0.001)) * prox * 28.0;

    vec4 mv = viewMatrix * modelMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = 2.5 + prox * 3.0;

    float fade = 0.5 + 0.5 * sin(uTime * uSpeed * 0.8 + uPhase + position.x * 0.02);
    vAlpha = uReveal * fade * (1.0 + prox * 1.2);
    vNear = prox;
  }
`;

const RING_FRAG = `
  uniform vec3  uColor;
  uniform vec3  uColorHot;
  varying float vAlpha;
  varying float vNear;

  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    if (d > 1.0) discard;
    vec3 col = mix(uColor, uColorHot, vNear * 0.8);
    gl_FragColor = vec4(col, pow(1.0 - d, 1.8) * vAlpha * 0.75);
    #include <colorspace_fragment>
  }
`;

function buildArcGeo(start, end, segments) {
  const geo = new THREE.BufferGeometry();
  const verts = [];
  const diff = new THREE.Vector3().subVectors(end, start);
  for (let i = 0; i <= segments; i++) {
    const f = i / segments;
    const jx = i > 0 && i < segments ? (Math.random() - 0.5) * 30 : 0;
    const jy = i > 0 && i < segments ? (Math.random() - 0.5) * 20 : 0;
    verts.push(start.x + diff.x * f + jx, start.y + diff.y * f + jy, start.z);
  }
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(verts), 3));
  return geo;
}

export function hero(ctx) {
  const bag = new ResourceBag();
  const pal = new ThemePalette(COLORS, ctx.dark);
  let opac = OPACITY[ctx.dark ? 'dark' : 'light'];
  const { size } = ctx;

  const cols = ctx.compact ? 70 : 130;
  const rows = ctx.compact ? 44 : 78;
  const total = cols * rows;
  const grid = new Float32Array(total * 3);
  let idx = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const jit = (Math.random() - 0.5) * 0.5;
      grid.set([((c + jit) / (cols - 1)) * 2 - 1, r / (rows - 1), Math.random()], idx * 3);
      idx++;
    }
  }
  const oceanGeo = bag.track(new THREE.BufferGeometry());
  oceanGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(total * 3), 3));
  oceanGeo.setAttribute('aGrid', new THREE.BufferAttribute(grid, 3));

  const pointerVec = new THREE.Vector2(1e5, 1e5);
  const rippleVec = new THREE.Vector2(0, 0);
  const avoidVec = new THREE.Vector4(-1e4, -1e4, -1e4, -1e4);

  const oceanU = {
    uTime: { value: 0 },
    uPixelRatio: { value: ctx.dpr },
    uCam: { value: ctx.camZ() },
    uHalfW: { value: size.width / 2 },
    uGround: { value: -size.height * 0.3 },
    uAmp: { value: 46 },
    uReveal: { value: 0 },
    uPointer: { value: pointerVec },
    uPointerPower: { value: 0 },
    uRipple: { value: rippleVec },
    uRippleT: { value: 9 },
    uAvoid: { value: avoidVec },
    uAvoidMin: { value: 0.5 },
    uDeep: { value: pal.cur.deep },
    uCrest: { value: pal.cur.crest },
    uFoam: { value: pal.cur.foam },
    uOpacity: { value: opac }
  };
  const oceanPts = new THREE.Points(
    oceanGeo,
    bag.shader({ vertexShader: OCEAN_VERT, fragmentShader: OCEAN_FRAG, uniforms: oceanU }, ctx.dark)
  );
  oceanPts.frustumCulled = false;
  bag.mount(ctx.scene, oceanPts);

  // Floating glowing orbs
  const orbCount = ctx.compact ? 18 : 32;
  const oPos = new Float32Array(orbCount * 3);
  const oPhase = new Float32Array(orbCount);
  const oRad = new Float32Array(orbCount);
  const oSpd = new Float32Array(orbCount);
  const oSize = new Float32Array(orbCount);
  for (let i = 0; i < orbCount; i++) {
    const side = Math.random() > 0.35 ? 1 : -1;
    oPos[i * 3] = (Math.random() * 0.6 + 0.1) * side * (size.width * 0.45);
    oPos[i * 3 + 1] = (Math.random() - 0.3) * size.height * 0.55;
    oPos[i * 3 + 2] = (Math.random() - 0.5) * 60;
    oPhase[i] = Math.random() * Math.PI * 2;
    oRad[i] = 40 + Math.random() * 80;
    oSpd[i] = 0.4 + Math.random() * 0.8;
    oSize[i] = ctx.dpr * (6 + Math.random() * 18);
  }
  const orbGeo = bag.track(new THREE.BufferGeometry());
  orbGeo.setAttribute('position', new THREE.BufferAttribute(oPos, 3));
  orbGeo.setAttribute('aPhase', new THREE.BufferAttribute(oPhase, 1));
  orbGeo.setAttribute('aRadius', new THREE.BufferAttribute(oRad, 1));
  orbGeo.setAttribute('aSpeed', new THREE.BufferAttribute(oSpd, 1));
  orbGeo.setAttribute('aSize', new THREE.BufferAttribute(oSize, 1));

  const orbU = {
    uTime: { value: 0 },
    uReveal: { value: 0 },
    uPointer: { value: pointerVec },
    uPointerPower: { value: 0 },
    uColor: { value: new THREE.Color('#7dd3fc') },
    uColorHot: { value: new THREE.Color('#f0f9ff') }
  };
  const orbPts = new THREE.Points(
    orbGeo,
    bag.shader({ vertexShader: ORB_VERT, fragmentShader: ORB_FRAG, uniforms: orbU }, ctx.dark)
  );
  orbPts.frustumCulled = false;
  bag.mount(ctx.scene, orbPts);

  // Warped elliptical particle rings
  const ringSpecs = ctx.compact
    ? [
        { r: 200, speed: 0.6, phase: 0, color: '#2563eb' },
        { r: 300, speed: 0.4, phase: 2.1, color: '#7dd3fc' }
      ]
    : [
        { r: 180, speed: 0.7, phase: 0, color: '#2563eb' },
        { r: 280, speed: 0.45, phase: 1.5, color: '#7dd3fc' },
        { r: 380, speed: 0.3, phase: 3, color: '#0ea5e9' },
        { r: 460, speed: 0.2, phase: 0.8, color: '#38bdf8' }
      ];

  const rings = ringSpecs.map((spec) => {
    const segs = ctx.compact ? 64 : 128;
    const verts = [];
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      verts.push(Math.cos(a) * spec.r, Math.sin(a) * spec.r * 0.28, 0);
    }
    const geo = bag.track(new THREE.BufferGeometry());
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(verts), 3));
    const mat = bag.shader(
      {
        vertexShader: RING_VERT,
        fragmentShader: RING_FRAG,
        uniforms: {
          uTime: { value: 0 },
          uReveal: { value: 0 },
          uSpeed: { value: spec.speed },
          uPhase: { value: spec.phase },
          uPointer: { value: pointerVec },
          uPointerPower: { value: 0 },
          uColor: { value: new THREE.Color(spec.color) },
          uColorHot: { value: new THREE.Color('#f0f9ff') }
        }
      },
      ctx.dark
    );
    const pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false;
    bag.mount(ctx.scene, pts);
    return mat;
  });

  // Ephemeral electric arcs (disposed cleanly on expiry!)
  const arcs = [];
  let arcTimer = 0;
  const nextInterval = () => 1.8 + Math.random() * 3.5;
  let arcInterval = nextInterval();

  const spawnArc = () => {
    const limit = ctx.compact ? 2 : 4;
    if (arcs.length >= limit) return;
    const hw = size.width * 0.5;
    const hh = size.height * 0.5;
    const x1 = (Math.random() - 0.5) * hw * 1.2;
    const y1 = hh * (0.2 + Math.random() * 0.5);
    const x2 = x1 + (Math.random() - 0.5) * hw * 0.7;
    const y2 = y1 - hh * (0.3 + Math.random() * 0.4);
    const geo = buildArcGeo(new THREE.Vector3(x1, y1, 0), new THREE.Vector3(x2, y2, 0), 10);
    const mat = new THREE.LineBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.9,
      blending: ctx.dark ? THREE.AdditiveBlending : THREE.NormalBlending,
      depthWrite: false
    });
    const line = new THREE.Line(geo, mat);
    line.frustumCulled = false;
    ctx.scene.add(line);
    arcs.push({ line, geo, mat, ttl: 0.18 + Math.random() * 0.22, life: 0 });
  };

  let waveT = 0;
  let rippleT = 9;

  return {
    update(frame) {
      const { dt, elapsed, fade, pointer, sway } = frame;
      ctx.camera.position.set(-sway.x * 26, -sway.y * 14, ctx.camZ());
      ctx.camera.lookAt(0, 0, 0);
      pal.update(dt);
      rippleT += dt;
      waveT += dt * (1 + frame.progress * 2);

      const rev = easeOutCubic(elapsed / 2.4) * fade;
      pointerVec.set(pointer.x, pointer.y);
      copyAvoidToVec4(avoidVec, ctx.avoid);

      oceanU.uTime.value = waveT;
      oceanU.uReveal.value = rev;
      oceanU.uOpacity.value = opac;
      oceanU.uPointerPower.value = damp(oceanU.uPointerPower.value, pointer.power * fade, 8, dt);
      oceanU.uRippleT.value = rippleT;

      orbU.uTime.value = waveT;
      orbU.uReveal.value = rev * 0.9;
      orbU.uPointerPower.value = damp(orbU.uPointerPower.value, pointer.power * fade, 8, dt);
      orbU.uColor.value.copy(pal.cur.crest);
      orbU.uColorHot.value.copy(pal.cur.foam);

      for (const mat of rings) {
        mat.uniforms.uTime.value = waveT;
        mat.uniforms.uReveal.value = rev;
        mat.uniforms.uPointerPower.value = damp(mat.uniforms.uPointerPower.value, pointer.power * fade, 8, dt);
      }

      arcTimer += dt;
      if (arcTimer >= arcInterval) {
        arcTimer = 0;
        arcInterval = nextInterval();
        spawnArc();
      }
      for (let i = arcs.length - 1; i >= 0; i--) {
        const a = arcs[i];
        a.life += dt;
        const f = a.life / a.ttl;
        a.mat.opacity = f < 0.4 ? (f / 0.4) * 0.9 : (1 - (f - 0.4) / 0.6) * 0.9 * (0.5 + 0.5 * Math.sin(waveT * 40));
        if (a.life >= a.ttl) {
          a.line.removeFromParent();
          a.geo.dispose();
          a.mat.dispose();
          arcs.splice(i, 1);
        }
      }
    },
    resize() {
      oceanU.uCam.value = ctx.camZ();
      oceanU.uHalfW.value = size.width / 2;
      oceanU.uGround.value = -size.height * 0.3;
    },
    setTheme(dark) {
      opac = OPACITY[dark ? 'dark' : 'light'];
      pal.setTheme(dark);
      if (ctx.reduced) pal.snap();
      bag.setBlending(dark, arcs.map((a) => a.mat));
    },
    pointerDown(x, y) {
      rippleVec.set(x, y);
      rippleT = 0;
    },
    dispose() {
      for (const a of arcs) {
        a.line.removeFromParent();
        a.geo.dispose();
        a.mat.dispose();
      }
      arcs.length = 0;
      bag.dispose();
    }
  };
}

/* ---------- Waves Background (FBM Aurora Particle Curtain) ---------- */

const AURORA_VERT = `
  ${NOISE_GLSL}
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uReveal;
  uniform float uHalfW;
  uniform float uHalfH;
  uniform vec2  uPointer;
  uniform float uPointerPower;

  attribute float aSeed;
  attribute float aColumn;
  attribute float aRow;
  attribute float aZDepth;

  varying float vAlpha;
  varying float vBand;
  varying float vProx;

  void main() {
    float col = aColumn;
    float row = aRow;

    float wave1 = sin(col * 6.28318 * 2.0 + uTime * 0.38 + aSeed * 2.1) * 0.022;
    float wave2 = sin(col * 6.28318 * 3.7 + uTime * 0.25 - aSeed * 1.3) * 0.015;
    float wave3 = sin(col * 6.28318 * 5.1 + uTime * 0.14 + aSeed * 0.9) * 0.008;
    float xOff = (wave1 + wave2 + wave3) * 1.5;

    float yShimmer = sin(uTime * 0.22 + col * 4.3 + aSeed) * 0.055
                   + sin(uTime * 0.11 + col * 7.1 - aSeed * 0.7) * 0.025;
    float noise = fbm(vec2(col * 5.0, row * 3.0 + uTime * 0.09));

    float nx = col + xOff + (noise - 0.5) * 0.04;
    float ny = row + yShimmer + (noise - 0.5) * 0.02;

    float x = (nx * 2.0 - 1.0) * uHalfW;
    float y = (ny * 2.0 - 1.0) * uHalfH;

    vec2 toPtr = vec2(x, y) - uPointer;
    float pDist = length(toPtr);
    float prox = smoothstep(320.0, 0.0, pDist) * uPointerPower;
    vec2 repel = normalize(toPtr + vec2(0.001)) * prox * 70.0;
    x += repel.x;
    y += repel.y;
    float liftZ = prox * 80.0;

    vec4 mv = viewMatrix * modelMatrix * vec4(x, y, aZDepth + liftZ, 1.0);
    gl_Position = projectionMatrix * mv;

    float baseSz = mix(5.5, 1.8, row);
    float pulse = 0.7 + 0.3 * sin(uTime * (0.6 + aSeed * 0.4) + col * 9.0 + row * 5.0);
    gl_PointSize = baseSz * pulse * uPixelRatio * (1.0 + prox * 1.5);

    float bandY = smoothstep(0.0, 0.30, 1.0 - row) * smoothstep(1.0, 0.50, 1.0 - row);
    float edgeX = smoothstep(0.0, 0.06, col) * smoothstep(1.0, 0.94, col);
    vBand = sin(col * 6.28318 * (2.0 + aSeed * 1.5) + uTime * 0.30 + aSeed * 3.7) * 0.5 + 0.5;
    vAlpha = bandY * edgeX * (0.55 + 0.45 * vBand) * uReveal * pulse * (1.0 + prox * 0.8);
    vProx = prox;
  }
`;

const AURORA_FRAG = `
  uniform vec3  uDeep;
  uniform vec3  uCrest;
  uniform vec3  uFoam;
  uniform float uOpacity;
  varying float vAlpha;
  varying float vBand;
  varying float vProx;

  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    if (d > 1.0) discard;
    vec3 col = mix(uDeep, uCrest, smoothstep(0.15, 0.60, vBand));
    col = mix(col, uFoam, smoothstep(0.65, 1.0, vBand) * 0.65);
    col = mix(col, uFoam, vProx * 0.7);
    float soft = pow(1.0 - d, 1.6);
    float core = pow(1.0 - d, 5.0) * 0.4;
    gl_FragColor = vec4(col, (soft + core) * vAlpha * uOpacity);
    #include <colorspace_fragment>
  }
`;

export function background(ctx) {
  const bag = new ResourceBag();
  const pal = new ThemePalette(COLORS, ctx.dark);
  let opac = OPACITY[ctx.dark ? 'dark' : 'light'];
  const { size } = ctx;

  const cols = ctx.compact ? 70 : 130;
  const rows = ctx.compact ? 50 : 90;
  const total = cols * rows;
  const seeds = new Float32Array(total);
  const aCol = new Float32Array(total);
  const aRow = new Float32Array(total);
  const aZ = new Float32Array(total);
  let idx = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      seeds[idx] = Math.random();
      aCol[idx] = (c + (Math.random() - 0.5) * 0.7) / (cols - 1);
      aRow[idx] = (r + (Math.random() - 0.5) * 0.7) / (rows - 1);
      aZ[idx] = -80 - Math.random() * 350;
      idx++;
    }
  }

  const geo = bag.track(new THREE.BufferGeometry());
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(total * 3), 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
  geo.setAttribute('aColumn', new THREE.BufferAttribute(aCol, 1));
  geo.setAttribute('aRow', new THREE.BufferAttribute(aRow, 1));
  geo.setAttribute('aZDepth', new THREE.BufferAttribute(aZ, 1));

  const pointerVec = new THREE.Vector2(1e5, 1e5);
  const u = {
    uTime: { value: 0 },
    uPixelRatio: { value: ctx.dpr },
    uReveal: { value: 0 },
    uHalfW: { value: size.width / 2 },
    uHalfH: { value: size.height / 2 },
    uPointer: { value: pointerVec },
    uPointerPower: { value: 0 },
    uDeep: { value: pal.cur.deep },
    uCrest: { value: pal.cur.crest },
    uFoam: { value: pal.cur.foam },
    uOpacity: { value: ctx.dark ? 1 : 1.2 }
  };

  const pts = new THREE.Points(
    geo,
    bag.shader({ vertexShader: AURORA_VERT, fragmentShader: AURORA_FRAG, uniforms: u }, ctx.dark)
  );
  pts.frustumCulled = false;
  bag.mount(ctx.scene, pts);

  let t = 0;
  return {
    update(frame) {
      const { dt, scrollSpeed, pointer } = frame;
      t += dt * (1 + Math.min(scrollSpeed / 600, 2.5));
      pal.update(dt);
      pointerVec.set(pointer.x, pointer.y);
      u.uTime.value = t;
      u.uReveal.value = easeOutCubic(Math.min(t / 2.8, 1));
      u.uOpacity.value = opac * (ctx.dark ? 1 : 1.4);
      u.uPointerPower.value = damp(u.uPointerPower.value, pointer.power, 7, dt);
    },
    resize() {
      u.uHalfW.value = size.width / 2;
      u.uHalfH.value = size.height / 2;
    },
    setTheme(dark) {
      opac = OPACITY[dark ? 'dark' : 'light'];
      pal.setTheme(dark);
      if (ctx.reduced) pal.snap();
      bag.setBlending(dark);
    },
    dispose() {
      bag.dispose();
    }
  };
}

export const heroDpr = 1.5;
export const backgroundDpr = 1.25;
