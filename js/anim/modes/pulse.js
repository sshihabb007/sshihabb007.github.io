/* ==========================================================================
   Mode: Pulse — Hexagonal Dot Grid with Ambient Swell, Cursor Lens & Ripples
   ========================================================================== */
import * as THREE from '../../vendor/three.module.min.js';
import { easeOutCubic } from '../core.js';
import { ResourceBag, ThemePalette, AVOID_MASK_GLSL, copyAvoidToVec4 } from '../scene-utils.js';

const PALETTE = {
  dark: { base: '#3b82f6', hot: '#e0f2fe', warm: '#a78bfa' },
  light: { base: '#2563eb', hot: '#0f172a', warm: '#7c3aed' }
};
const OPACITY = { dark: 1, light: 0.9 };
const MAX_RIPPLES = 8;

const PULSE_VERT = `
  ${AVOID_MASK_GLSL}
  uniform float uAvoidMin;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uReveal;
  uniform float uAmp;
  uniform float uWide;
  uniform vec2  uPointer;
  uniform float uPointerPower;
  uniform vec3  uRip[${MAX_RIPPLES}]; // xy = origin (px), z = start time
  uniform vec3  uBase;
  uniform vec3  uHot;
  uniform vec3  uWarm;
  attribute vec3 aG; // xy = home position (px), z = seed
  varying float vAlpha;
  varying vec3  vColor;

  void main() {
    vec2 home = aG.xy;
    vec2 pos = home;
    float energy = 0.0;

    // slow ambient swell so the grid is never static
    float amb = sin(home.x * 0.009 + uTime * 0.7) * sin(home.y * 0.011 - uTime * 0.55);
    energy += (0.5 + 0.5 * amb) * 0.14;

    // expanding ripples (cursor trail, clicks, idle drops, scroll splashes)
    for (int i = 0; i < ${MAX_RIPPLES}; i++) {
      vec3 r = uRip[i];
      float age = uTime - r.z;
      if (age > 0.0 && age < 3.4) {
        vec2 dv = home - r.xy;
        float d = length(dv);
        float radius = age * 430.0;
        float width = 46.0 + age * 34.0;
        float k = (d - radius) / width;
        float ring = exp(-k * k) * exp(-age * 0.85);
        pos += dv / max(d, 1.0) * ring * uAmp;
        energy += ring;
      }
    }

    // cursor lens: dots lean toward the pointer and glow
    vec2 pv = home - uPointer;
    float pd = length(pv);
    float lens = exp(-(pd * pd) / (2.0 * 150.0 * 150.0)) * uPointerPower;
    pos -= pv / max(pd, 1.0) * lens * 16.0;
    energy += lens * 0.95;

    gl_Position = projectionMatrix * viewMatrix * vec4(pos, 0.0, 1.0);
    float e = clamp(energy, 0.0, 1.6);
    gl_PointSize = (2.2 + aG.z * 1.0 + e * 4.6) * uPixelRatio;
    vAlpha = (0.55 + e * 0.65) * uReveal * avoidMask(pos, uAvoidMin);

    float across = clamp(home.x / max(uWide, 1.0) + 0.5, 0.0, 1.0);
    vec3 base = mix(uBase, uWarm, across * 0.6);
    vColor = mix(base, uHot, clamp(e, 0.0, 1.0));
  }
`;

const PULSE_FRAG = `
  uniform float uOpacity;
  varying float vAlpha;
  varying vec3  vColor;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    if (d > 1.0) discard;
    gl_FragColor = vec4(vColor, pow(1.0 - d, 1.3) * vAlpha * uOpacity);
    #include <colorspace_fragment>
  }
`;

function createPulse(ctx, opts, heroCtx) {
  const bag = new ResourceBag();
  const palette = new ThemePalette(PALETTE, ctx.dark);
  let opacity = OPACITY[ctx.dark ? 'dark' : 'light'];
  const { size, scene } = ctx;

  const ripples = Array.from({ length: MAX_RIPPLES }, () => new THREE.Vector3(0, 0, -1e4));

  const uniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: ctx.dpr },
    uReveal: { value: 0 },
    uAmp: { value: 22 },
    uWide: { value: size.width },
    uPointer: { value: new THREE.Vector2(-1e4, -1e4) },
    uPointerPower: { value: 0 },
    uRip: { value: ripples },
    uBase: { value: palette.cur.base },
    uHot: { value: palette.cur.hot },
    uWarm: { value: palette.cur.warm },
    uOpacity: { value: opacity },
    uAvoid: { value: new THREE.Vector4(-1e4, -1e4, -1e4, -1e4) },
    uAvoidMin: { value: opts.hero ? 0.3 : 1 }
  };

  const mat = bag.shader({ vertexShader: PULSE_VERT, fragmentShader: PULSE_FRAG, uniforms }, ctx.dark);
  let geo = new THREE.BufferGeometry();
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  bag.mount(scene, points);
  bag.track({ dispose: () => geo.dispose() });

  let builtW = 0;
  let builtH = 0;

  const rebuildGrid = () => {
    const sp = opts.spacing;
    const cols = Math.min(110, Math.ceil(size.width / sp) + 2);
    const rows = Math.min(70, Math.ceil(size.height / (sp * 0.866)) + 2);
    const data = new Float32Array(cols * rows * 3);
    let idx = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = (c - (cols - 1) / 2 + (r % 2 ? 0.25 : -0.25)) * sp;
        const y = (r - (rows - 1) / 2) * sp * 0.866;
        data.set([x, y, Math.random()], idx);
        idx += 3;
      }
    }
    const nextGeo = new THREE.BufferGeometry();
    nextGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(cols * rows * 3), 3));
    nextGeo.setAttribute('aG', new THREE.BufferAttribute(data, 3));
    const prevGeo = geo;
    geo = nextGeo;
    points.geometry = nextGeo;
    prevGeo.dispose();
    builtW = size.width;
    builtH = size.height;
    uniforms.uWide.value = cols * sp;
  };

  rebuildGrid();

  let ripIdx = 0;
  let curElapsed = 0;
  const emitRipple = (x, y, time) => {
    ripples[ripIdx].set(x, y, time);
    ripIdx = (ripIdx + 1) % MAX_RIPPLES;
  };

  let lastTrailX = 0;
  let lastTrailY = 0;
  let lastTrailT = -1;
  let nextIdleDrop = 1.2;
  let nextScrollSplash = 0;

  return {
    update(frame) {
      const { dt, elapsed, fade, scrollSpeed, pointer } = frame;
      curElapsed = elapsed;
      ctx.camera.position.set(0, 0, ctx.camZ());
      ctx.camera.lookAt(0, 0, 0);
      palette.update(dt);

      if (
        pointer.power > 0.35 &&
        (lastTrailT < 0 || (Math.hypot(pointer.x - lastTrailX, pointer.y - lastTrailY) > 150 && elapsed - lastTrailT > 0.12))
      ) {
        emitRipple(pointer.x, pointer.y, elapsed);
        lastTrailX = pointer.x;
        lastTrailY = pointer.y;
        lastTrailT = elapsed;
      }

      if (elapsed > nextIdleDrop) {
        emitRipple((Math.random() - 0.5) * size.width * 0.9, (Math.random() - 0.5) * size.height * 0.9, elapsed);
        nextIdleDrop = elapsed + 2.4 + Math.random() * 2.2;
      }

      if (!opts.hero && scrollSpeed > 350 && elapsed > nextScrollSplash) {
        emitRipple((Math.random() - 0.5) * size.width, (Math.random() - 0.5) * size.height, elapsed);
        nextScrollSplash = elapsed + Math.max(0.12, 0.6 - scrollSpeed / 5000);
      }

      uniforms.uTime.value = elapsed;
      uniforms.uPointer.value.set(pointer.x, pointer.y);
      uniforms.uPointerPower.value = pointer.power;
      uniforms.uReveal.value = easeOutCubic(elapsed / 2.2) * fade;
      uniforms.uOpacity.value = opacity;

      if (heroCtx) {
        copyAvoidToVec4(uniforms.uAvoid.value, heroCtx.avoid);
      } else {
        uniforms.uHot.value = frame.tint;
      }
    },

    resize() {
      if (Math.abs(size.width - builtW) > 24 || Math.abs(size.height - builtH) > 24) {
        rebuildGrid();
      }
    },

    setTheme(dark) {
      opacity = OPACITY[dark ? 'dark' : 'light'];
      palette.setTheme(dark);
      if (ctx.reduced) palette.snap();
      bag.setBlending(dark);
    },

    pointerDown(x, y) {
      emitRipple(x, y, curElapsed);
      emitRipple(x, y, curElapsed + 0.16);
    },

    dispose() {
      bag.dispose();
    }
  };
}

export const hero = (ctx) => createPulse(ctx, { spacing: ctx.compact ? 40 : 32, hero: true }, ctx);
export const background = (ctx) => createPulse(ctx, { spacing: ctx.compact ? 46 : 38, hero: false }, null);
