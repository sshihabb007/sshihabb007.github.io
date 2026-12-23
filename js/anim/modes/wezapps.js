/* ==========================================================================
   Mode: WezApps — Cyber-HUD Grid, Cursor Spotlight, Radar Scan & Neon Web
   Clean-room 60fps Three.js implementation (Dark + Light, zero per-frame GC)
   ========================================================================== */
import * as THREE from '../../vendor/three.module.min.js';
import { easeOutCubic } from '../core.js';
import {
  ResourceBag,
  ThemePalette,
  AVOID_MASK_GLSL,
  FULLSCREEN_VERT,
  copyAvoidToVec4,
  mountFullscreenQuad
} from '../scene-utils.js';

const PALETTE = {
  dark: {
    cyan: '#4de2ff',
    violet: '#8f7bff',
    pink: '#ff1f6e',
    tether: '#ffffff',
    blueGlow: '#2a1fd1',
    gridHotCyan: '#4de2ff',
    gridHotPink: '#ff1f6e'
  },
  light: {
    cyan: '#2a1fd1',
    violet: '#6366f1',
    pink: '#db1a5e',
    tether: '#0f172a',
    blueGlow: '#3b82f6',
    gridHotCyan: '#0284c7',
    gridHotPink: '#db2777'
  }
};

const MAX_CLICK_RINGS = 4;
const MAX_PAIR_EDGES = 650;
const EDGE_DIST = 125;
const EDGE_DIST_SQ = EDGE_DIST * EDGE_DIST;
const REPEL_DIST = 140;
const REPEL_DIST_SQ = REPEL_DIST * REPEL_DIST;
const TETHER_DIST = 170;
const TETHER_DIST_SQ = TETHER_DIST * TETHER_DIST;

/* ---------- Layer 1: Fullscreen Cyber Backdrop (Orbs + 48px Grid + Spotlight + Scanline + Click Rings) ---------- */

const BACKDROP_FRAG = `
  ${AVOID_MASK_GLSL}
  uniform vec2  uSize;
  uniform float uTime;
  uniform float uReveal;
  uniform float uDark;
  uniform float uReduced;
  uniform float uAvoidMin;
  uniform float uTintMix;
  uniform vec2  uPointer;
  uniform float uPointerPower;
  uniform vec2  uSway;
  uniform vec3  uCyan;
  uniform vec3  uPink;
  uniform vec3  uBlueGlow;
  uniform vec3  uGridHotCyan;
  uniform vec3  uGridHotPink;
  uniform vec3  uTint;
  uniform vec3  uRings[${MAX_CLICK_RINGS}];
  varying vec2  vUv;

  void main() {
    vec2 p = (vUv - 0.5) * uSize;
    float w = max(uSize.x, 1.0);
    float h = max(uSize.y, 1.0);

    vec3 col = vec3(0.0);
    float alpha = 0.0;

    // 1. Dual soft ambient radial glow orbs (royal blue top-left, hot pink bottom-right)
    float breathe = 1.0 + 0.04 * sin(uTime * 0.85) * (1.0 - uReduced);
    vec2 orb1Pos = vec2(-0.36 * w, 0.26 * h) + uSway * 22.0;
    vec2 orb2Pos = vec2(0.38 * w, -0.30 * h) - uSway * 18.0;
    float r1 = max(260.0, min(w, h) * 0.44) * breathe;
    float r2 = max(230.0, min(w, h) * 0.39) * (2.0 - breathe);
    float g1 = exp(-dot(p - orb1Pos, p - orb1Pos) / (2.0 * r1 * r1 * 0.38));
    float g2 = exp(-dot(p - orb2Pos, p - orb2Pos) / (2.0 * r2 * r2 * 0.38));

    vec3 orb1Col = mix(uBlueGlow, uTint, uTintMix);
    float a1 = g1 * mix(0.10, 0.28, uDark);
    float a2 = g2 * mix(0.08, 0.20, uDark);
    col += orb1Col * a1 + uPink * a2;
    alpha += a1 + a2;

    // 2. Crisp 48x48px base cyber grid + vertical fade mask
    vec2 gridCoord = p + uSize * 0.5;
    vec2 cell = abs(fract(gridCoord / 48.0 - 0.5) - 0.5) * 48.0;
    float gx = 1.0 - smoothstep(0.4, 1.35, cell.x);
    float gy = 1.0 - smoothstep(0.4, 1.35, cell.y);
    float gridLine = max(gx, gy);
    float vFade = smoothstep(-0.5 * h, 0.35 * h, p.y);
    float aMask = avoidMask(p, uAvoidMin);

    float baseGridAlpha = gridLine * vFade * mix(0.085, 0.072, uDark) * aMask;
    col += uGridHotCyan * baseGridAlpha;
    alpha += baseGridAlpha;

    // 3. 220px cursor-illuminated hot grid (horizontal cyan + vertical pink)
    float distPtr = length(p - uPointer);
    float spot = pow(1.0 - clamp(distPtr / 220.0, 0.0, 1.0), 1.6) * uPointerPower;
    float hotH = gy * spot * mix(0.46, 0.55, uDark) * aMask;
    float hotV = gx * spot * mix(0.46, 0.55, uDark) * aMask;
    col += uGridHotCyan * hotH + uGridHotPink * hotV;
    alpha += max(hotH, hotV);

    // 4. Sweeping 7s cyan radar scanline (140px tall; disabled when prefers-reduced-motion)
    if (uReduced < 0.5) {
      float span = h + 280.0;
      float scanY = (0.5 * h + 140.0) - fract(uTime / 7.0) * span;
      float dy = abs(p.y - scanY);
      float scanBand = exp(-(dy * dy) / (2.0 * 44.0 * 44.0)) * step(dy, 140.0);
      vec3 scanCol = mix(uGridHotCyan, uTint, uTintMix);
      float scanA = scanBand * mix(0.06, 0.075, uDark) * aMask;
      col += scanCol * scanA;
      alpha += scanA;
    }

    // 5. Tactile click radar pulse rings (cyan -> pink, 0..280px over 0.85s)
    for (int i = 0; i < ${MAX_CLICK_RINGS}; i++) {
      float age = uTime - uRings[i].z;
      if (age > 0.0 && age < 0.85) {
        float t = age / 0.85;
        float rad = t * 280.0;
        float rd = abs(length(p - uRings[i].xy) - rad);
        float ringBand = exp(-(rd * rd) / (2.0 * 14.0 * 14.0)) * (1.0 - t) * (1.0 - t);
        vec3 ringCol = mix(uGridHotCyan, uGridHotPink, t);
        float ringA = ringBand * mix(0.42, 0.55, uDark);
        col += ringCol * ringA;
        alpha += ringA;
      }
    }

    float outA = clamp(alpha * uReveal, 0.0, 0.92);
    if (outA < 0.001) discard;
    vec3 outCol = col / max(alpha, 0.001);
    gl_FragColor = vec4(outCol, outA);
    #include <colorspace_fragment>
  }
`;

/* ---------- Layer 2: Tri-Color Neon Particles & Pre-Allocated Dynamic Edges / Tethers ---------- */

const NODE_VERT = `
  ${AVOID_MASK_GLSL}
  uniform float uPixelRatio;
  uniform float uReveal;
  uniform float uAvoidMin;
  uniform vec3  uCyan;
  uniform vec3  uViolet;
  uniform vec3  uPink;
  attribute float aSize;
  attribute float aColorIdx;
  varying float vAlpha;
  varying vec3  vColor;

  void main() {
    vec2 pos = position.xy;
    gl_Position = projectionMatrix * viewMatrix * vec4(pos, 0.0, 1.0);
    gl_PointSize = aSize * uPixelRatio;
    vAlpha = 0.92 * uReveal * avoidMask(pos, uAvoidMin);
    if (aColorIdx < 0.5) vColor = uCyan;
    else if (aColorIdx < 1.5) vColor = uViolet;
    else vColor = uPink;
  }
`;

const NODE_FRAG = `
  uniform float uOpacity;
  varying float vAlpha;
  varying vec3  vColor;

  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    if (d > 1.0) discard;
    float halo = pow(1.0 - d, 2.0) * 0.72;
    float core = smoothstep(0.42, 0.0, d);
    float a = clamp(halo + core, 0.0, 1.0) * vAlpha * uOpacity;
    gl_FragColor = vec4(mix(vColor, vec3(1.0), core * 0.35), a);
    #include <colorspace_fragment>
  }
`;

const EDGE_VERT = `
  ${AVOID_MASK_GLSL}
  uniform float uAvoidMin;
  attribute vec3  aColor;
  attribute float aAlpha;
  varying vec3  vColor;
  varying float vAlpha;

  void main() {
    gl_Position = projectionMatrix * viewMatrix * vec4(position.xy, 0.0, 1.0);
    vColor = aColor;
    vAlpha = aAlpha * avoidMask(position.xy, uAvoidMin);
  }
`;

const EDGE_FRAG = `
  varying vec3  vColor;
  varying float vAlpha;

  void main() {
    if (vAlpha < 0.004) discard;
    gl_FragColor = vec4(vColor, vAlpha);
    #include <colorspace_fragment>
  }
`;

/* ---------- Layer 3: Hero-Only Dashed Orbital Halo Ring Builder ---------- */

function createDashedRing(bag, radius, dashCount, color, opacity, dark) {
  const positions = new Float32Array(dashCount * 2 * 3);
  const step = (Math.PI * 2) / dashCount;
  const arc = step * 0.54;
  for (let i = 0; i < dashCount; i++) {
    const a0 = i * step;
    const a1 = a0 + arc;
    const base = i * 6;
    positions[base] = Math.cos(a0) * radius;
    positions[base + 1] = Math.sin(a0) * radius;
    positions[base + 2] = 0;
    positions[base + 3] = Math.cos(a1) * radius;
    positions[base + 4] = Math.sin(a1) * radius;
    positions[base + 5] = 0;
  }
  const geo = bag.track(new THREE.BufferGeometry());
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = bag.track(
    new THREE.LineBasicMaterial({
      color,
      transparent: true,
      opacity,
      depthTest: false,
      depthWrite: false,
      blending: dark ? THREE.AdditiveBlending : THREE.NormalBlending
    })
  );
  bag.materials.push(mat);
  const segs = new THREE.LineSegments(geo, mat);
  segs.frustumCulled = false;
  segs.renderOrder = 2;
  return { segs, mat };
}

/* ---------- Core Mode Factory (Hero & Global Ambient Background) ---------- */

function createWezApps(ctx, opts, heroCtx) {
  const bag = new ResourceBag();
  const palette = new ThemePalette(PALETTE, ctx.dark);
  const { size, scene } = ctx;
  let dark = ctx.dark;

  const clickRings = Array.from({ length: MAX_CLICK_RINGS }, () => new THREE.Vector3(0, 0, -1e4));
  let ringIdx = 0;
  let curElapsed = 0;

  const avoidVec = new THREE.Vector4(-1e4, -1e4, -1e4, -1e4);

  // Layer 1: Fullscreen GLSL backdrop
  const backdropUniforms = {
    uSize: { value: new THREE.Vector2(size.width, size.height) },
    uTime: { value: 0 },
    uReveal: { value: 0 },
    uDark: { value: dark ? 1 : 0 },
    uReduced: { value: ctx.reduced ? 1 : 0 },
    uAvoid: { value: avoidVec },
    uAvoidMin: { value: opts.hero ? 0.35 : 1.0 },
    uTintMix: { value: opts.hero ? 0.0 : 0.15 },
    uPointer: { value: new THREE.Vector2(-1e4, -1e4) },
    uPointerPower: { value: 0 },
    uSway: { value: new THREE.Vector2(0, 0) },
    uCyan: { value: palette.cur.cyan },
    uPink: { value: palette.cur.pink },
    uBlueGlow: { value: palette.cur.blueGlow },
    uGridHotCyan: { value: palette.cur.gridHotCyan },
    uGridHotPink: { value: palette.cur.gridHotPink },
    uTint: { value: new THREE.Color('#2a1fd1') },
    uRings: { value: clickRings }
  };

  const backdropMat = bag.track(
    new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: BACKDROP_FRAG,
      uniforms: backdropUniforms,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: THREE.NormalBlending
    })
  );
  const quad = mountFullscreenQuad(bag, scene, backdropMat, -2);
  quad.fit(size);

  // Layer 2: Tri-color particle constellation (CPU Float32Arrays, zero GC)
  const nodeCount = opts.nodeCount;
  const posArr = new Float32Array(nodeCount * 3);
  const velX = new Float32Array(nodeCount);
  const velY = new Float32Array(nodeCount);
  const depthArr = new Float32Array(nodeCount);
  const sizeArr = new Float32Array(nodeCount);
  const colIdxArr = new Float32Array(nodeCount);

  const halfW = () => size.width * 0.54;
  const halfH = () => size.height * 0.54;

  const seedNodes = () => {
    const hw = halfW();
    const hh = halfH();
    for (let i = 0; i < nodeCount; i++) {
      posArr[i * 3] = (Math.random() * 2 - 1) * hw;
      posArr[i * 3 + 1] = (Math.random() * 2 - 1) * hh;
      posArr[i * 3 + 2] = 0;
      const spd = 16 + Math.random() * 10;
      const ang = Math.random() * Math.PI * 2;
      velX[i] = Math.cos(ang) * spd;
      velY[i] = Math.sin(ang) * spd;
      depthArr[i] = Math.random();
      sizeArr[i] = 2.6 + Math.random() * 3.0;
      colIdxArr[i] = i % 3;
    }
  };
  seedNodes();

  const nodeGeo = bag.track(new THREE.BufferGeometry());
  const nodePosAttr = new THREE.BufferAttribute(posArr, 3);
  nodePosAttr.setUsage(THREE.DynamicDrawUsage);
  nodeGeo.setAttribute('position', nodePosAttr);
  nodeGeo.setAttribute('aSize', new THREE.BufferAttribute(sizeArr, 1));
  nodeGeo.setAttribute('aColorIdx', new THREE.BufferAttribute(colIdxArr, 1));

  const nodeUniforms = {
    uPixelRatio: { value: ctx.dpr },
    uReveal: { value: 0 },
    uOpacity: { value: dark ? 1.0 : 0.92 },
    uAvoid: { value: avoidVec },
    uAvoidMin: { value: opts.hero ? 0.25 : 1.0 },
    uCyan: { value: palette.cur.cyan },
    uViolet: { value: palette.cur.violet },
    uPink: { value: palette.cur.pink }
  };

  const nodeMat = bag.shader(
    {
      vertexShader: NODE_VERT,
      fragmentShader: NODE_FRAG,
      uniforms: nodeUniforms,
      depthTest: false
    },
    dark
  );
  const points = new THREE.Points(nodeGeo, nodeMat);
  points.frustumCulled = false;
  points.renderOrder = 1;
  bag.mount(scene, points);

  // Pre-allocated dynamic LineSegments (pairwise edges + cursor tethers)
  const maxSegments = MAX_PAIR_EDGES + nodeCount;
  const linePos = new Float32Array(maxSegments * 2 * 3);
  const lineCol = new Float32Array(maxSegments * 2 * 3);
  const lineAlpha = new Float32Array(maxSegments * 2);

  const lineGeo = bag.track(new THREE.BufferGeometry());
  const linePosAttr = new THREE.BufferAttribute(linePos, 3);
  const lineColAttr = new THREE.BufferAttribute(lineCol, 3);
  const lineAlphaAttr = new THREE.BufferAttribute(lineAlpha, 1);
  linePosAttr.setUsage(THREE.DynamicDrawUsage);
  lineColAttr.setUsage(THREE.DynamicDrawUsage);
  lineAlphaAttr.setUsage(THREE.DynamicDrawUsage);
  lineGeo.setAttribute('position', linePosAttr);
  lineGeo.setAttribute('aColor', lineColAttr);
  lineGeo.setAttribute('aAlpha', lineAlphaAttr);
  lineGeo.setDrawRange(0, 0);

  const lineMat = bag.shader(
    {
      vertexShader: EDGE_VERT,
      fragmentShader: EDGE_FRAG,
      uniforms: {
        uAvoid: { value: avoidVec },
        uAvoidMin: { value: opts.hero ? 0.25 : 1.0 }
      },
      depthTest: false
    },
    dark
  );
  const lines = new THREE.LineSegments(lineGeo, lineMat);
  lines.frustumCulled = false;
  lines.renderOrder = 0;
  bag.mount(scene, lines);

  // Layer 3: Hero-only dual counter-breathing dashed orbital halo rings on avatar rig
  let innerHalo = null;
  let outerHalo = null;
  if (heroCtx && heroCtx.rig) {
    innerHalo = createDashedRing(bag, 202, 48, palette.cur.cyan, 0.52, dark);
    outerHalo = createDashedRing(bag, 224, 56, palette.cur.pink, 0.38, dark);
    bag.mount(heroCtx.rig, innerHalo.segs);
    bag.mount(heroCtx.rig, outerHalo.segs);
  }

  const triColorRef = (idx) => (idx === 0 ? palette.cur.cyan : idx === 1 ? palette.cur.violet : palette.cur.pink);

  return {
    update(frame) {
      const { dt, elapsed, fade, scrollDelta, pointer, sway, tint } = frame;
      curElapsed = elapsed;
      ctx.camera.position.set(0, 0, ctx.camZ());
      ctx.camera.lookAt(0, 0, 0);
      palette.update(dt);

      const reveal = easeOutCubic(elapsed / 1.4) * fade;
      const hw = halfW();
      const hh = halfH();

      if (heroCtx) {
        copyAvoidToVec4(avoidVec, heroCtx.avoid);
      } else {
        backdropUniforms.uTint.value.copy(tint);
      }

      // Update backdrop uniforms
      backdropUniforms.uTime.value = elapsed;
      backdropUniforms.uReveal.value = reveal;
      backdropUniforms.uReduced.value = ctx.reduced ? 1 : 0;
      backdropUniforms.uPointer.value.set(pointer.x, pointer.y);
      backdropUniforms.uPointerPower.value = pointer.power;
      backdropUniforms.uSway.value.set(sway.x, sway.y);

      // Update particle positions & pointer repulsion
      const moveScale = ctx.reduced ? 0 : dt;
      const ptrActive = pointer.power > 0.05 && !ctx.reduced;
      for (let i = 0; i < nodeCount; i++) {
        const i3 = i * 3;
        let x = posArr[i3] + velX[i] * moveScale;
        let y = posArr[i3 + 1] + velY[i] * moveScale;

        if (!opts.hero && scrollDelta) {
          y += scrollDelta * (0.06 + depthArr[i] * 0.14);
        }

        if (ptrActive) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > 1 && d2 < REPEL_DIST_SQ) {
            const d = Math.sqrt(d2);
            const push = 72 * dt * pointer.power;
            x += (dx / d) * push;
            y += (dy / d) * push;
          }
        }

        if (x < -hw) {
          x = -hw;
          velX[i] = Math.abs(velX[i]);
        } else if (x > hw) {
          x = hw;
          velX[i] = -Math.abs(velX[i]);
        }
        if (y < -hh) {
          y = -hh;
          velY[i] = Math.abs(velY[i]);
        } else if (y > hh) {
          y = hh;
          velY[i] = -Math.abs(velY[i]);
        }

        posArr[i3] = x;
        posArr[i3 + 1] = y;
      }
      nodePosAttr.needsUpdate = true;
      nodeUniforms.uReveal.value = reveal;
      nodeUniforms.uOpacity.value = dark ? 1.0 : 0.92;

      // Build dynamic LineSegments: pairwise edges (<125px) + cursor tethers (<170px)
      let segCount = 0;
      const edgePeak = (dark ? 0.38 : 0.44) * reveal;

      for (let i = 0; i < nodeCount && segCount < MAX_PAIR_EDGES; i++) {
        const ix = posArr[i * 3];
        const iy = posArr[i * 3 + 1];
        const c = triColorRef(i % 3);
        for (let j = i + 1; j < nodeCount && segCount < MAX_PAIR_EDGES; j++) {
          const jx = posArr[j * 3];
          const jy = posArr[j * 3 + 1];
          const dx = ix - jx;
          const dy = iy - jy;
          const d2 = dx * dx + dy * dy;
          if (d2 < EDGE_DIST_SQ) {
            const a = (1 - Math.sqrt(d2) / EDGE_DIST) * edgePeak;
            const v2 = segCount * 2;
            const v6 = v2 * 3;
            linePos[v6] = ix;
            linePos[v6 + 1] = iy;
            linePos[v6 + 2] = 0;
            linePos[v6 + 3] = jx;
            linePos[v6 + 4] = jy;
            linePos[v6 + 5] = 0;

            lineCol[v6] = c.r;
            lineCol[v6 + 1] = c.g;
            lineCol[v6 + 2] = c.b;
            lineCol[v6 + 3] = c.r;
            lineCol[v6 + 4] = c.g;
            lineCol[v6 + 5] = c.b;

            lineAlpha[v2] = a;
            lineAlpha[v2 + 1] = a;
            segCount++;
          }
        }
      }

      if (pointer.power > 0.04) {
        const tc = palette.cur.tether;
        const tetherPeak = 0.55 * pointer.power * reveal;
        for (let i = 0; i < nodeCount && segCount < maxSegments; i++) {
          const ix = posArr[i * 3];
          const iy = posArr[i * 3 + 1];
          const dx = ix - pointer.x;
          const dy = iy - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < TETHER_DIST_SQ) {
            const a = (1 - Math.sqrt(d2) / TETHER_DIST) * tetherPeak;
            const v2 = segCount * 2;
            const v6 = v2 * 3;
            linePos[v6] = ix;
            linePos[v6 + 1] = iy;
            linePos[v6 + 2] = 0;
            linePos[v6 + 3] = pointer.x;
            linePos[v6 + 4] = pointer.y;
            linePos[v6 + 5] = 0;

            lineCol[v6] = tc.r;
            lineCol[v6 + 1] = tc.g;
            lineCol[v6 + 2] = tc.b;
            lineCol[v6 + 3] = tc.r;
            lineCol[v6 + 4] = tc.g;
            lineCol[v6 + 5] = tc.b;

            lineAlpha[v2] = a;
            lineAlpha[v2 + 1] = a * 0.85;
            segCount++;
          }
        }
      }

      lineGeo.setDrawRange(0, segCount * 2);
      linePosAttr.needsUpdate = true;
      lineColAttr.needsUpdate = true;
      lineAlphaAttr.needsUpdate = true;

      // Layer 3: Counter-breathing dashed orbital rings on hero avatar rig
      if (innerHalo && outerHalo) {
        const phase = (elapsed * Math.PI * 2) / 18;
        const sIn = ctx.reduced ? 1.0 : 1.0 + 0.015 * (1 - Math.cos(phase));
        const sOut = ctx.reduced ? 1.0 : 1.0 + 0.015 * (1 + Math.cos(phase));
        innerHalo.segs.scale.setScalar(sIn);
        outerHalo.segs.scale.setScalar(sOut);
        if (!ctx.reduced) {
          innerHalo.segs.rotation.z = elapsed * 0.06;
          outerHalo.segs.rotation.z = -elapsed * 0.045;
        }
        innerHalo.mat.color.copy(palette.cur.cyan);
        outerHalo.mat.color.copy(palette.cur.pink);
        innerHalo.mat.opacity = (dark ? 0.52 : 0.44) * reveal;
        outerHalo.mat.opacity = (dark ? 0.38 : 0.34) * reveal;
      }
    },

    resize() {
      quad.fit(size);
      backdropUniforms.uSize.value.set(size.width, size.height);
      const hw = halfW();
      const hh = halfH();
      for (let i = 0; i < nodeCount; i++) {
        posArr[i * 3] = Math.max(-hw, Math.min(hw, posArr[i * 3]));
        posArr[i * 3 + 1] = Math.max(-hh, Math.min(hh, posArr[i * 3 + 1]));
      }
      nodePosAttr.needsUpdate = true;
    },

    setTheme(nextDark) {
      dark = nextDark;
      backdropUniforms.uDark.value = dark ? 1 : 0;
      palette.setTheme(dark);
      if (ctx.reduced) palette.snap();
      bag.setBlending(dark);
    },

    pointerDown(x, y) {
      if (ctx.reduced) return;
      clickRings[ringIdx].set(x, y, curElapsed);
      ringIdx = (ringIdx + 1) % MAX_CLICK_RINGS;
    },

    dispose() {
      bag.dispose();
    }
  };
}

export const hero = (ctx) => createWezApps(ctx, { hero: true, nodeCount: ctx.compact ? 52 : 96 }, ctx);
export const background = (ctx) => createWezApps(ctx, { hero: false, nodeCount: ctx.compact ? 44 : 84 }, null);
