/* ==========================================================================
   Mode: Tunnel — Steerable 3D Wireframe Light Rings & Radial Spokes
   ========================================================================== */
import * as THREE from '../../vendor/three.module.min.js';
import { damp, easeOutCubic } from '../core.js';
import { ResourceBag, ThemePalette, AVOID_MASK_GLSL, copyAvoidToVec4 } from '../scene-utils.js';

const PALETTE = {
  dark: { a: '#38bdf8', b: '#a78bfa' },
  light: { a: '#2563eb', b: '#7c3aed' }
};
const OPACITY = { dark: 1, light: 0.85 };

const TUNNEL_VERT = `
  ${AVOID_MASK_GLSL}
  uniform float uAvoidMin;
  uniform float uTravel;
  uniform float uTime;
  uniform float uF;
  uniform float uD;
  uniform float uReveal;
  uniform float uRadius;
  uniform float uTwist;
  uniform float uRot;
  uniform float uBoost;
  uniform vec2  uCenter;
  uniform vec2  uSteer;
  uniform vec3  uColA;
  uniform vec3  uColB;
  attribute vec4 aR; // x = depth phase, y = angle, z = seed, w = 1 for static spokes
  varying float vAlpha;
  varying vec3  vColor;

  void main() {
    bool spoke = aR.w > 0.5;
    float z = spoke ? aR.x : fract(aR.x + uTravel);
    float Z = mix(-uD, 0.93 * uF, z);
    float scale = uF / (uF - Z);
    float near = 1.0 - z;

    float ang = aR.y + z * uTwist + uRot;
    float wob = spoke ? 1.0 : 1.0 + 0.07 * sin(aR.z * 6.2831 + uTime * 0.8 + z * 9.0);
    vec2 p = vec2(cos(ang), sin(ang)) * uRadius * wob * scale;
    vec2 scr = uCenter + uSteer * pow(near, 1.35) + p;
    gl_Position = projectionMatrix * viewMatrix * vec4(scr, 0.0, 1.0);

    float life = smoothstep(0.0, 0.1, z) * (1.0 - smoothstep(0.8, 1.0, z));
    float depthGlow = 0.3 + 0.7 * smoothstep(0.0, 0.65, z);
    float base = spoke ? 0.3 : 0.95;
    vAlpha = life * depthGlow * base * (1.0 + uBoost * 0.7) * uReveal * avoidMask(scr, uAvoidMin);
    vColor = mix(uColA, uColB, spoke ? 0.5 : fract(aR.z * 3.7 + z * 0.5));
  }
`;

const TUNNEL_FRAG = `
  uniform float uOpacity;
  varying float vAlpha;
  varying vec3  vColor;
  void main() {
    gl_FragColor = vec4(vColor, vAlpha * uOpacity);
    #include <colorspace_fragment>
  }
`;

function createTunnel(ctx, opts, heroCtx) {
  const bag = new ResourceBag();
  const palette = new ThemePalette(PALETTE, ctx.dark);
  let opacity = OPACITY[ctx.dark ? 'dark' : 'light'];
  const { size, scene } = ctx;
  const { rings, segments, spokes } = opts;

  const vertCount = (rings * segments + spokes * 12) * 2;
  const ringData = new Float32Array(vertCount * 4);
  let ptr = 0;
  const pushVert = (zPhase, angle, seed, isSpoke) => {
    ringData.set([zPhase, angle, seed, isSpoke], ptr * 4);
    ptr++;
  };

  for (let r = 0; r < rings; r++) {
    const zPhase = r / rings;
    const seed = Math.random();
    for (let s = 0; s < segments; s++) {
      pushVert(zPhase, (s / segments) * Math.PI * 2, seed, 0);
      pushVert(zPhase, ((s + 1) / segments) * Math.PI * 2, seed, 0);
    }
  }
  for (let s = 0; s < spokes; s++) {
    const angle = (s / spokes) * Math.PI * 2;
    for (let step = 0; step < 12; step++) {
      pushVert((step / 12) * 0.98, angle, s / spokes, 1);
      pushVert(((step + 1) / 12) * 0.98, angle, s / spokes, 1);
    }
  }

  const geo = bag.track(new THREE.BufferGeometry());
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(vertCount * 3), 3));
  geo.setAttribute('aR', new THREE.BufferAttribute(ringData, 4));

  const uniforms = {
    uTravel: { value: 0 },
    uTime: { value: 0 },
    uF: { value: ctx.camZ() },
    uD: { value: 2600 },
    uReveal: { value: 0 },
    uRadius: { value: 300 },
    uTwist: { value: 1.2 },
    uRot: { value: 0 },
    uBoost: { value: 0 },
    uCenter: { value: new THREE.Vector2() },
    uSteer: { value: new THREE.Vector2() },
    uColA: { value: palette.cur.a },
    uColB: { value: palette.cur.b },
    uOpacity: { value: opacity },
    uAvoid: { value: new THREE.Vector4(-1e4, -1e4, -1e4, -1e4) },
    uAvoidMin: { value: opts.hero ? 0.3 : 1 }
  };

  const mat = bag.shader({ vertexShader: TUNNEL_VERT, fragmentShader: TUNNEL_FRAG, uniforms }, ctx.dark);
  const lines = new THREE.LineSegments(geo, mat);
  lines.frustumCulled = false;
  bag.mount(scene, lines);

  let travel = 0;
  let rot = 0;
  let boost = 0;
  const steer = new THREE.Vector2();

  return {
    update(frame) {
      const { dt, elapsed, fade, progress, sway, scrollSpeed, pointer } = frame;
      ctx.camera.position.set(0, 0, ctx.camZ());
      ctx.camera.lookAt(0, 0, 0);
      palette.update(dt);

      const cx = heroCtx ? heroCtx.rig.position.x : 0;
      const cy = heroCtx ? heroCtx.rig.position.y : 0;
      const maxSpan = Math.min(size.width, size.height) * 0.42;

      const swayX = sway.x * size.width * 0.16;
      const swayY = -sway.y * size.height * 0.16;
      const ptrX = (pointer.x - cx) * 1.1;
      const ptrY = (pointer.y - cy) * 1.1;
      const mixX = swayX + (ptrX - swayX) * pointer.power;
      const mixY = swayY + (ptrY - swayY) * pointer.power;
      const len = Math.hypot(mixX, mixY);
      const clampScale = len > maxSpan * 2 ? (maxSpan * 2) / len : 1;

      steer.set(damp(steer.x, mixX * clampScale, 3, dt), damp(steer.y, mixY * clampScale, 3, dt));
      boost = damp(boost, 0, 1.4, dt);

      const speedFactor = opts.hero ? progress * 0.6 : Math.min(scrollSpeed / 1800, 1.4);
      travel += dt * (0.07 + boost * 0.4 + speedFactor * 0.2 + pointer.power * 0.03);
      rot += dt * (0.035 + boost * 0.5 + speedFactor * 0.12);

      uniforms.uTravel.value = travel;
      uniforms.uTime.value = elapsed;
      uniforms.uRot.value = rot;
      uniforms.uBoost.value = boost;
      uniforms.uRadius.value = Math.max(size.width, size.height) * 0.3;
      uniforms.uTwist.value = 1 + (steer.length() / Math.max(maxSpan, 1)) * 0.8;
      uniforms.uReveal.value = easeOutCubic(elapsed / 2.2) * fade;
      uniforms.uOpacity.value = opacity;
      uniforms.uCenter.value.set(cx, cy);
      uniforms.uSteer.value.copy(steer);

      if (heroCtx) {
        copyAvoidToVec4(uniforms.uAvoid.value, heroCtx.avoid);
      } else {
        uniforms.uColA.value = frame.tint;
      }
    },

    resize() {
      uniforms.uF.value = ctx.camZ();
    },

    setTheme(dark) {
      opacity = OPACITY[dark ? 'dark' : 'light'];
      palette.setTheme(dark);
      if (ctx.reduced) palette.snap();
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

export const hero = (ctx) =>
  createTunnel(
    ctx,
    { rings: ctx.compact ? 20 : 30, segments: ctx.compact ? 40 : 64, spokes: ctx.compact ? 12 : 20, hero: true },
    ctx
  );

export const background = (ctx) =>
  createTunnel(
    ctx,
    { rings: ctx.compact ? 12 : 18, segments: ctx.compact ? 32 : 48, spokes: ctx.compact ? 8 : 12, hero: false },
    null
  );
