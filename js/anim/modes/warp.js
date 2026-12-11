/* ==========================================================================
   Mode 5: Warp — Hyperspace Star Streaks (Hero + Background)
   ========================================================================== */
import * as THREE from '../../vendor/three.module.min.js';
import { damp, easeOutCubic } from '../core.js';
import { AVOID_MASK_GLSL, ResourceBag, ThemePalette, copyAvoidToVec4 } from '../scene-utils.js';

const COLORS = {
  dark: { line: '#a5d8ff', head: '#ffffff' },
  light: { line: '#2563eb', head: '#1e3a8a' }
};

const OPACITY = {
  dark: { line: 1, head: 1 },
  light: { line: 0.85, head: 0.9 }
};

const WARP_COMMON = `
  ${AVOID_MASK_GLSL}
  uniform float uAvoidMin;
  uniform float uTravel;
  uniform float uStreak;
  uniform float uPixelRatio;
  uniform float uF;
  uniform float uD;
  uniform float uReveal;
  uniform vec2  uCenter;
  attribute vec4 aStar;

  vec3 starAt(float tail) {
    float z = fract(aStar.z + uTravel * (0.35 + aStar.w * 0.65));
    float Z = mix(-uD, 0.93 * uF, z);
    float len = uD * (0.008 + uStreak * 0.07) * (0.5 + aStar.w);
    float zz = Z - tail * len;
    float scale = uF / (uF - zz);
    return vec3(uCenter + aStar.xy * scale, z);
  }
`;

const LINE_VERT = `
  ${WARP_COMMON}
  attribute float aEnd;
  varying float vAlpha;

  void main() {
    vec3 s = starAt(1.0 - aEnd);
    gl_Position = projectionMatrix * viewMatrix * vec4(s.xy, 0.0, 1.0);
    float z = s.z;
    float life = smoothstep(0.0, 0.12, z) * (1.0 - smoothstep(0.9, 1.0, z));
    vAlpha = life * (0.2 + 0.8 * z) * aEnd * uReveal * avoidMask(s.xy, uAvoidMin);
  }
`;

const HEAD_VERT = `
  ${WARP_COMMON}
  varying float vAlpha;

  void main() {
    vec3 s = starAt(0.0);
    gl_Position = projectionMatrix * viewMatrix * vec4(s.xy, 0.0, 1.0);
    float z = s.z;
    float life = smoothstep(0.0, 0.12, z) * (1.0 - smoothstep(0.9, 1.0, z));
    gl_PointSize = (1.2 + 3.4 * z) * (0.6 + aStar.w * 0.8) * uPixelRatio;
    vAlpha = life * (0.25 + 0.75 * z) * uReveal * avoidMask(s.xy, uAvoidMin);
  }
`;

const LINE_FRAG = `
  uniform vec3  uColor;
  uniform float uOpacity;
  varying float vAlpha;
  void main() {
    gl_FragColor = vec4(uColor, vAlpha * uOpacity);
    #include <colorspace_fragment>
  }
`;

const HEAD_FRAG = `
  uniform vec3  uColor;
  uniform float uOpacity;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    if (d > 1.0) discard;
    gl_FragColor = vec4(uColor, pow(1.0 - d, 1.4) * vAlpha * uOpacity);
    #include <colorspace_fragment>
  }
`;

function createWarp(ctx, cfg, heroCtx) {
  const bag = new ResourceBag();
  const pal = new ThemePalette(COLORS, ctx.dark);
  let opac = OPACITY[ctx.dark ? 'dark' : 'light'];
  const { size, scene } = ctx;
  const count = cfg.count;
  const spread = Math.max(size.width, size.height, 900) * 0.5;

  const stars = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    const r = 28 + Math.sqrt(Math.random()) * spread;
    const a = Math.random() * Math.PI * 2;
    stars.set([Math.cos(a) * r, Math.sin(a) * r, Math.random(), Math.random()], i * 4);
  }

  const lineStars = new Float32Array(count * 8);
  const lineEnds = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    const slice = stars.subarray(i * 4, i * 4 + 4);
    lineStars.set(slice, i * 8);
    lineStars.set(slice, i * 8 + 4);
    lineEnds[i * 2] = 0;
    lineEnds[i * 2 + 1] = 1;
  }

  const lineGeo = bag.track(new THREE.BufferGeometry());
  lineGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 6), 3));
  lineGeo.setAttribute('aStar', new THREE.BufferAttribute(lineStars, 4));
  lineGeo.setAttribute('aEnd', new THREE.BufferAttribute(lineEnds, 1));

  const headGeo = bag.track(new THREE.BufferGeometry());
  headGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  headGeo.setAttribute('aStar', new THREE.BufferAttribute(stars, 4));

  const centerVec = new THREE.Vector2(0, 0);
  const avoidVec = new THREE.Vector4(-1e4, -1e4, -1e4, -1e4);

  const shared = {
    uPixelRatio: { value: ctx.dpr },
    uTravel: { value: 0 },
    uStreak: { value: 0 },
    uF: { value: ctx.camZ() },
    uD: { value: 2600 },
    uReveal: { value: 0 },
    uCenter: { value: centerVec },
    uAvoid: { value: avoidVec },
    uAvoidMin: { value: cfg.hero ? 0.3 : 1 }
  };

  const lineMat = bag.shader({ vertexShader: LINE_VERT, fragmentShader: LINE_FRAG, uniforms: { ...shared, uColor: { value: pal.cur.line }, uOpacity: { value: opac.line } } }, ctx.dark);
  const headMat = bag.shader({ vertexShader: HEAD_VERT, fragmentShader: HEAD_FRAG, uniforms: { ...shared, uColor: { value: pal.cur.head }, uOpacity: { value: opac.head } } }, ctx.dark);

  const segs = new THREE.LineSegments(lineGeo, lineMat);
  const pts = new THREE.Points(headGeo, headMat);
  segs.frustumCulled = false;
  pts.frustumCulled = false;
  bag.mount(scene, segs);
  bag.mount(scene, pts);

  let travel = 0;
  let streak = 0;
  let boost = 0;
  let offX = 0;
  let offY = 0;

  return {
    update(frame) {
      const { dt, elapsed, fade, progress, scrollSpeed } = frame;
      const sx = Math.sin(elapsed * (cfg.hero ? 0.17 : 0.13)) * (cfg.hero ? 0.24 : 0.18);
      const sy = Math.cos(elapsed * (cfg.hero ? 0.12 : 0.1)) * (cfg.hero ? 0.18 : 0.14);
      ctx.camera.position.set(-sx * 10, -sy * 7, ctx.camZ());
      ctx.camera.lookAt(0, 0, 0);
      pal.update(dt);

      boost = damp(boost, 0, 1.6, dt);
      const scrollFactor = cfg.hero ? progress * 0.6 : Math.min(scrollSpeed / 1800, 1.2);
      streak = damp(streak, 0.2 + boost * 0.9 + scrollFactor, 3, dt);
      travel += dt * (0.06 + boost * 0.25 + scrollFactor * 0.12);

      shared.uTravel.value = travel;
      shared.uStreak.value = streak;
      shared.uReveal.value = easeOutCubic(elapsed / 2.2) * fade;
      lineMat.uniforms.uOpacity.value = opac.line;
      headMat.uniforms.uOpacity.value = opac.head;

      const cx = heroCtx ? heroCtx.rig.position.x : -sx * 40;
      const cy = heroCtx ? heroCtx.rig.position.y : sy * 26;
      offX = damp(offX, Math.sin(elapsed * 0.19) * (cfg.hero ? 12 : 8), 3.2, dt);
      offY = damp(offY, Math.cos(elapsed * 0.16) * (cfg.hero ? 9 : 6), 3.2, dt);
      centerVec.set(cx + offX, cy + offY);

      if (heroCtx) {
        copyAvoidToVec4(avoidVec, heroCtx.avoid);
      } else {
        lineMat.uniforms.uColor.value = frame.tint;
      }
    },
    resize() {
      shared.uF.value = ctx.camZ();
    },
    setTheme(dark) {
      opac = OPACITY[dark ? 'dark' : 'light'];
      pal.setTheme(dark);
      if (ctx.reduced) pal.snap();
      bag.setBlending(dark);
    },
    pointerDown() {
      boost = 1;
    },
    dispose() {
      bag.dispose();
    }
  };
}

export const hero = (ctx) => createWarp(ctx, { count: ctx.compact ? 700 : 1500, hero: true }, ctx);
export const background = (ctx) => createWarp(ctx, { count: ctx.compact ? 300 : 620, hero: false });
