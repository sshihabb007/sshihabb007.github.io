/* ==========================================================================
   Mode: Thunderstorm — FBM Storm Clouds, Slanted Rain, Branching Lightning
   ========================================================================== */
import * as THREE from '../../vendor/three.module.min.js';
import { damp, easeOutCubic } from '../core.js';
import {
  ResourceBag,
  ThemePalette,
  NOISE_GLSL,
  FULLSCREEN_VERT,
  mountFullscreenQuad,
  ImpactBurst
} from '../scene-utils.js';

const PALETTE = {
  dark: {
    rain: '#a5c8ff',
    bolt: '#ffffff',
    glow: '#7cb0ff',
    cloud: '#0a1124',
    flash: '#c9deff',
    spark: '#e8f1ff',
    cool: '#4f86ff'
  },
  light: {
    rain: '#334b6b',
    bolt: '#fffef7',
    glow: '#3156c8',
    cloud: '#53647b',
    flash: '#eaf4ff',
    spark: '#f4f8ff',
    cool: '#3568d4'
  }
};
const OPACITY = { dark: 1, light: 0.96 };
const MAX_BOLT_PTS = 4200;
const BOLT_POOL_SIZE = 3;

const RAIN_VERT = `
  uniform float uRainT;
  uniform float uW;
  uniform float uH;
  uniform float uWind;
  uniform float uDensity;
  uniform float uAlpha;
  uniform float uReveal;
  attribute vec4 aD; // x = lane (0..1), y = phase, z = seed, w = 0 head / 1 tail
  varying float vA;

  void main() {
    float fall = fract(aD.y + uRainT * (0.7 + aD.z * 0.6));
    float y = uH * 0.5 + 80.0 - fall * (uH + 160.0);
    float x = (aD.x - 0.5) * (uW + uH * 0.55) - uWind * y;
    vec2 head = vec2(x, y);
    vec2 v = normalize(vec2(uWind, -1.0));
    float len = 16.0 + aD.z * 34.0 + abs(uWind) * 18.0;
    vec2 p = head - v * len * aD.w;
    gl_Position = projectionMatrix * viewMatrix * vec4(p, 0.0, 1.0);
    float shown = step(aD.z, uDensity);
    vA = shown * (1.0 - aD.w * 0.85) * (0.28 + 0.5 * aD.z) * uAlpha * uReveal;
  }
`;

const RAIN_FRAG = `
  uniform vec3  uColor;
  uniform float uOpacity;
  varying float vA;
  void main() {
    gl_FragColor = vec4(uColor, vA * uOpacity);
    #include <colorspace_fragment>
  }
`;

const CLOUD_FRAG = `
  ${NOISE_GLSL}
  uniform float uTime;
  uniform float uAspect;
  uniform float uCloud;
  uniform float uFlash;
  uniform vec2  uFlashAt;
  uniform float uReveal;
  uniform float uOpacity;
  uniform vec3  uCloudCol;
  uniform vec3  uFlashCol;
  varying vec2 vUv;

  void main() {
    vec2 p = vec2(vUv.x * uAspect, vUv.y) * 1.7;
    float n = fbm(p * 1.3 + vec2(uTime * 0.035, uTime * 0.012));
    float m = fbm(p * 2.9 - vec2(uTime * 0.05, 0.0) + 7.0);
    float c = smoothstep(0.32, 0.82, n * 0.72 + m * 0.5);
    float top = smoothstep(0.1, 1.0, vUv.y);
    float dens = c * mix(0.22, 1.0, top) * uCloud;

    vec2 d = (vUv - uFlashAt) * vec2(uAspect, 1.0);
    float glow = exp(-dot(d, d) * 1.6);
    float lit = uFlash * (0.25 + 0.75 * c) * (0.45 + 0.55 * glow);

    vec3 col = mix(uCloudCol, uFlashCol, clamp(lit * 1.4, 0.0, 1.0));
    float a = dens * 0.55 + uFlash * (0.1 + 0.2 * glow) * (0.4 + 0.6 * c);
    gl_FragColor = vec4(col, a * uReveal * uOpacity);
    #include <colorspace_fragment>
  }
`;

const BOLT_VERT = `
  uniform float uAge;
  uniform float uSize;
  uniform float uAlpha;
  uniform float uPixelRatio;
  attribute vec3 aB; // x = growth position (0..1), y = brightness, z = seed
  varying float vA;

  void main() {
    gl_Position = projectionMatrix * viewMatrix * vec4(position.xy, 0.0, 1.0);
    float grow = clamp(uAge / 0.11, 0.0, 1.0);
    float shown = step(aB.x, grow) * step(0.0, uAge);
    float flick = 0.78 + 0.22 * sin(uAge * 12.0 + aB.z * 6.2831);
    float fade = 1.0 - smoothstep(0.3, 1.15, uAge);
    float tip = 1.0 + 1.4 * smoothstep(0.1, 0.0, abs(aB.x - grow)) * step(uAge, 0.12);
    gl_PointSize = uSize * (0.55 + 0.45 * aB.y) * tip * uPixelRatio;
    vA = shown * aB.y * flick * fade * uAlpha;
  }
`;

const BOLT_FRAG = `
  uniform vec3  uColor;
  uniform float uOpacity;
  varying float vA;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    if (d > 1.0) discard;
    gl_FragColor = vec4(uColor, pow(1.0 - d, 1.15) * vA * uOpacity);
    #include <colorspace_fragment>
  }
`;

function subdivideBolt(x0, y0, x1, y1, jitter, depth) {
  if (depth === 0) return [[x0, y0], [x1, y1]];
  const mx = (x0 + x1) / 2;
  const my = (y0 + y1) / 2;
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const off = (Math.random() - 0.5) * 2 * jitter;
  const px = mx + (-dy / len) * off;
  const py = my + (dx / len) * off;
  const left = subdivideBolt(x0, y0, px, py, jitter / 2, depth - 1);
  const right = subdivideBolt(px, py, x1, y1, jitter / 2, depth - 1);
  return left.concat(right.slice(1));
}

function generateBoltGeometry(x0, y0, x1, y1, pos, info) {
  let count = 0;

  const pushPt = (x, y, progress, brightness) => {
    if (count >= MAX_BOLT_PTS) return;
    pos[count * 3] = x;
    pos[count * 3 + 1] = y;
    info[count * 3] = progress;
    info[count * 3 + 1] = brightness;
    info[count * 3 + 2] = Math.random();
    count++;
  };

  const rasterize = (pts, startP, endP, brightness, stepPx) => {
    let totalLen = 0;
    for (let i = 1; i < pts.length; i++) {
      totalLen += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    }
    let walked = 0;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1];
      const [bx, by] = pts[i];
      const segLen = Math.hypot(bx - ax, by - ay);
      const steps = Math.max(1, Math.round(segLen / stepPx));
      for (let s = 0; s < steps; s++) {
        const f = s / steps;
        const t = (walked + segLen * f) / (totalLen || 1);
        pushPt(ax + (bx - ax) * f, ay + (by - ay) * f, startP + (endP - startP) * t, brightness);
      }
      walked += segLen;
    }
  };

  const trunk = subdivideBolt(x0, y0, x1, y1, Math.hypot(x1 - x0, y1 - y0) * 0.16, 7);
  rasterize(trunk, 0, 1, 1, 3);

  let total = 0;
  const dists = [0];
  for (let i = 1; i < trunk.length; i++) {
    total += Math.hypot(trunk[i][0] - trunk[i - 1][0], trunk[i][1] - trunk[i - 1][1]);
    dists.push(total);
  }

  for (let i = 4; i < trunk.length - 6; i++) {
    if (Math.random() > 0.075) continue;
    const [bx, by] = trunk[i];
    const startP = dists[i] / (total || 1);
    const side = Math.random() < 0.5 ? -1 : 1;
    const angle = Math.PI / 2 + side * (0.35 + Math.random() * 0.75);
    const len = 70 + Math.random() * 230;
    const branch = subdivideBolt(
      bx,
      by,
      bx + Math.cos(angle - Math.PI) * len * -1,
      by - Math.abs(Math.sin(angle)) * len,
      len * 0.2,
      5
    );
    rasterize(branch, startP, Math.min(1, startP + 0.18), 0.55, 4);
    if (Math.random() < 0.5) {
      const [sx, sy] = branch[Math.floor(branch.length * 0.55)];
      const twig = subdivideBolt(sx, sy, sx + side * (30 + Math.random() * 90), sy - (40 + Math.random() * 90), 24, 4);
      rasterize(twig, Math.min(1, startP + 0.1), Math.min(1, startP + 0.22), 0.35, 4);
    }
  }

  return { pos, info, count };
}

function createThunder(ctx, opts) {
  const bag = new ResourceBag();
  const palette = new ThemePalette(PALETTE, ctx.dark);
  let opacity = OPACITY[ctx.dark ? 'dark' : 'light'];
  const { size, scene } = ctx;

  const shared = {
    uPixelRatio: { value: ctx.dpr },
    uOpacity: { value: opacity },
    uReveal: { value: 0 }
  };

  const cloudMat = bag.shader(
    {
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: CLOUD_FRAG,
      uniforms: {
        uTime: { value: 0 },
        uAspect: { value: size.width / size.height },
        uCloud: { value: opts.hero ? 1 : 0.6 },
        uFlash: { value: 0 },
        uFlashAt: { value: new THREE.Vector2(0.5, 0.85) },
        uReveal: shared.uReveal,
        uOpacity: shared.uOpacity,
        uCloudCol: { value: palette.cur.cloud },
        uFlashCol: { value: palette.cur.flash }
      }
    },
    ctx.dark
  );
  const cloudQuad = mountFullscreenQuad(bag, scene, cloudMat);
  cloudQuad.fit(size);

  const dropCount = opts.drops;
  const rainData = new Float32Array(dropCount * 2 * 4);
  for (let i = 0; i < dropCount; i++) {
    const lane = Math.random();
    const phase = Math.random();
    const seed = Math.random();
    rainData.set([lane, phase, seed, 0], i * 8);
    rainData.set([lane, phase, seed, 1], i * 8 + 4);
  }
  const rainGeo = bag.track(new THREE.BufferGeometry());
  rainGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(dropCount * 2 * 3), 3));
  rainGeo.setAttribute('aD', new THREE.BufferAttribute(rainData, 4));
  const rainMat = bag.shader(
    {
      vertexShader: RAIN_VERT,
      fragmentShader: RAIN_FRAG,
      uniforms: {
        uRainT: { value: 0 },
        uW: { value: size.width },
        uH: { value: size.height },
        uWind: { value: 0.3 },
        uDensity: { value: 0.5 },
        uAlpha: { value: 1 },
        uReveal: shared.uReveal,
        uOpacity: shared.uOpacity,
        uColor: { value: palette.cur.rain }
      }
    },
    ctx.dark
  );
  const rainLines = new THREE.LineSegments(rainGeo, rainMat);
  rainLines.frustumCulled = false;
  bag.mount(scene, rainLines);

  const bolts = [];
  for (let i = 0; i < BOLT_POOL_SIZE; i++) {
    const geo = bag.track(new THREE.BufferGeometry());
    const posAttr = new THREE.BufferAttribute(new Float32Array(MAX_BOLT_PTS * 3), 3);
    const infoAttr = new THREE.BufferAttribute(new Float32Array(MAX_BOLT_PTS * 3), 3);
    posAttr.setUsage(THREE.DynamicDrawUsage);
    infoAttr.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('position', posAttr);
    geo.setAttribute('aB', infoAttr);
    geo.setDrawRange(0, 0);

    const makeUniforms = (colUniform, ptSize, alpha) => ({
      uAge: { value: -1 },
      uSize: { value: ptSize },
      uAlpha: { value: alpha },
      uPixelRatio: shared.uPixelRatio,
      uOpacity: shared.uOpacity,
      uColor: colUniform
    });

    const isLight = !ctx.dark;
    const glowMat = bag.shader(
      {
        vertexShader: BOLT_VERT,
        fragmentShader: BOLT_FRAG,
        uniforms: makeUniforms({ value: palette.cur.glow }, isLight ? 28 : 22, isLight ? 0.78 : 0.5)
      },
      ctx.dark
    );
    const coreMat = bag.shader(
      {
        vertexShader: BOLT_VERT,
        fragmentShader: BOLT_FRAG,
        uniforms: makeUniforms({ value: palette.cur.bolt }, isLight ? 8 : 6.5, isLight ? 1.15 : 1)
      },
      ctx.dark
    );

    const meshes = [];
    for (const mat of [glowMat, coreMat]) {
      const pts = new THREE.Points(geo, mat);
      pts.frustumCulled = false;
      pts.visible = false;
      meshes.push(pts);
      bag.mount(scene, pts);
    }
    bolts.push({ geo, posAttr, infoAttr, coreMat, glowMat, meshes, age: 1e9 });
  }

  const bursts = [];
  for (let i = 0; i < BOLT_POOL_SIZE; i++) {
    bursts.push(
      new ImpactBurst(bag, scene, ctx.dark, {
        count: opts.hero ? 150 : 110,
        gravity: -520,
        drag: 2.2,
        speed: [160, 720],
        life: [0.45, 1.15],
        size: 7,
        ringSpeed: 760,
        coreSize: 260,
        hot: palette.cur.spark,
        cool: palette.cur.cool,
        ring: palette.cur.glow,
        shared
      })
    );
  }

  let rainT = 0;
  let boltIdx = 0;
  let burstIdx = 0;
  let flashAge = 1e9;
  let sheetAge = 1e9;
  let flashX = 0.5;
  let shake = 0;
  let gust = 0;
  let nextBolt = opts.hero ? 1.6 : 4.2;
  let nextSheet = 2.5;
  let curElapsed = 0;
  const scheduled = [];

  const strike = (tx, ty, power = 1) => {
    const bolt = bolts[boltIdx];
    const burst = bursts[burstIdx];
    boltIdx = (boltIdx + 1) % BOLT_POOL_SIZE;
    burstIdx = (burstIdx + 1) % BOLT_POOL_SIZE;

    const topY = size.height / 2 + 40;
    const startX = tx + (Math.random() - 0.5) * Math.min(size.width * 0.35, 320);
    const data = generateBoltGeometry(startX, topY, tx, ty, bolt.posAttr.array, bolt.infoAttr.array);

    bolt.posAttr.clearUpdateRanges?.();
    bolt.posAttr.addUpdateRange?.(0, data.count * 3);
    bolt.infoAttr.clearUpdateRanges?.();
    bolt.infoAttr.addUpdateRange?.(0, data.count * 3);
    bolt.posAttr.needsUpdate = true;
    bolt.infoAttr.needsUpdate = true;
    bolt.geo.setDrawRange(0, data.count);
    bolt.age = 0;
    for (const m of bolt.meshes) m.visible = true;

    if (opts.hero || power >= 0.7) {
      burst.fire(tx, ty);
    }

    flashAge = 0;
    flashX = Math.min(1, Math.max(0, tx / size.width + 0.5));
    shake = Math.max(shake, (opts.hero ? 0.55 : 0.12) + (opts.hero ? 0.45 : 0.12) * power);
    gust = Math.max(gust, power);
  };

  return {
    update(frame) {
      const { dt, elapsed, scrollSpeed } = frame;
      curElapsed = elapsed;
      palette.update(dt);

      for (let i = scheduled.length - 1; i >= 0; i--) {
        if (curElapsed >= scheduled[i].at) {
          const item = scheduled.splice(i, 1)[0];
          strike(item.x, item.y, item.power);
        }
      }

      if (!ctx.reduced && elapsed > nextBolt) {
        const power = opts.hero ? 0.6 : 0.42;
        strike(
          (Math.random() - 0.5) * size.width * (opts.hero ? 0.85 : 0.7),
          -size.height * (0.02 + Math.random() * 0.4),
          power
        );
        nextBolt = elapsed + (opts.hero ? 2.6 + Math.random() * 3.2 : 5.5 + Math.random() * 4.5);
      }

      if (!ctx.reduced && elapsed > nextSheet) {
        sheetAge = 0;
        flashX = Math.random();
        nextSheet = elapsed + (opts.hero ? 4 : 5.5) + Math.random() * 4;
      }

      flashAge += dt;
      sheetAge += dt;
      shake = damp(shake, 0, 3.4, dt);
      gust = damp(gust, 0, 1.1, dt);

      // Smooth non-strobing flash envelope (< 2 Hz, WCAG 2.3.1 safe)
      const directFlash = Math.exp(-flashAge * 4.2);
      const sheetFlash = 0.45 * Math.exp(-sheetAge * 2.8);
      const flash = ctx.reduced ? 0 : Math.min(0.95, Math.max(directFlash, sheetFlash));

      const wind = 0.26 + 0.1 * Math.sin(elapsed * 0.45) + Math.min(scrollSpeed / 6000, 0.25);
      rainT += dt * (0.55 + gust * 0.5);

      rainMat.uniforms.uRainT.value = rainT;
      rainMat.uniforms.uW.value = size.width;
      rainMat.uniforms.uH.value = size.height;
      rainMat.uniforms.uWind.value = wind;
      rainMat.uniforms.uDensity.value = Math.min(1, (opts.hero ? 0.74 : 0.5) + gust * 0.35);
      rainMat.uniforms.uAlpha.value = 1 + flash * 0.5;

      cloudMat.uniforms.uTime.value = elapsed;
      cloudMat.uniforms.uAspect.value = size.width / size.height;
      cloudMat.uniforms.uFlash.value = flash * (ctx.dark ? 1 : 0.95);
      cloudMat.uniforms.uFlashAt.value.set(flashX, 0.82);

      for (const bolt of bolts) {
        if (bolt.age >= 1.6) continue;
        bolt.age += dt;
        const alive = bolt.age < 1.6;
        const ageVal = alive ? bolt.age : -1;
        bolt.coreMat.uniforms.uAge.value = ageVal;
        bolt.glowMat.uniforms.uAge.value = ageVal;
        if (!alive) {
          bolt.geo.setDrawRange(0, 0);
          for (const m of bolt.meshes) m.visible = false;
        }
      }
      for (const burst of bursts) burst.update(dt);

      const shakeAmp = ctx.reduced ? 0 : shake * shake * 12;
      ctx.camera.position.set((Math.random() - 0.5) * shakeAmp, (Math.random() - 0.5) * shakeAmp, ctx.camZ());
      ctx.camera.lookAt(ctx.camera.position.x, ctx.camera.position.y, 0);

      shared.uReveal.value = easeOutCubic(elapsed / 1.2);
      shared.uOpacity.value = opacity;
    },

    resize() {
      rainMat.uniforms.uW.value = size.width;
      rainMat.uniforms.uH.value = size.height;
      cloudQuad.fit(size);
    },

    setTheme(dark) {
      opacity = OPACITY[dark ? 'dark' : 'light'];
      palette.setTheme(dark);
      if (ctx.reduced) palette.snap();
      bag.setBlending(dark);
      for (const bolt of bolts) {
        bolt.glowMat.uniforms.uSize.value = dark ? 22 : 28;
        bolt.glowMat.uniforms.uAlpha.value = dark ? 0.5 : 0.78;
        bolt.coreMat.uniforms.uSize.value = dark ? 6.5 : 8;
        bolt.coreMat.uniforms.uAlpha.value = dark ? 1 : 1.15;
      }
    },

    pointerDown(x, y) {
      strike(x, y, 1);
      const side = Math.random() < 0.5 ? -1 : 1;
      scheduled.push({
        at: curElapsed + 0.14,
        x: x + side * (120 + Math.random() * 200),
        y: y - Math.random() * 120,
        power: 0.7
      });
    },

    dispose() {
      scheduled.length = 0;
      bag.dispose();
    }
  };
}

export const hero = (ctx) => createThunder(ctx, { drops: ctx.compact ? 950 : 2100, hero: true });
export const background = (ctx) => createThunder(ctx, { drops: ctx.compact ? 480 : 1000, hero: false });
export const heroDpr = 1.25;
export const backgroundDpr = 1;
