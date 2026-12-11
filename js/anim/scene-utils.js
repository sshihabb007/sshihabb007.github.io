/* ==========================================================================
   Shared Three.js Scene Utilities: ResourceBag, ThemePalette, Dust & StormFX
   ========================================================================== */
import * as THREE from '../vendor/three.module.min.js';

export const blendForTheme = (dark) => (dark ? THREE.AdditiveBlending : THREE.NormalBlending);

export class ResourceBag {
  constructor() {
    this.disposables = [];
    this.objects = [];
    this.materials = [];
  }

  track(res) {
    this.disposables.push(res);
    return res;
  }

  mount(parent, obj) {
    parent.add(obj);
    this.objects.push(obj);
    return obj;
  }

  shader(opts, dark) {
    const mat = this.track(
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: blendForTheme(dark),
        ...opts
      })
    );
    this.materials.push(mat);
    return mat;
  }

  setBlending(dark, extraMaterials = []) {
    const mode = blendForTheme(dark);
    for (const mat of [...this.materials, ...extraMaterials]) {
      mat.blending = mode;
    }
  }

  dispose() {
    for (const obj of this.objects) obj.removeFromParent();
    for (const res of this.disposables) res.dispose();
    this.objects.length = 0;
    this.disposables.length = 0;
    this.materials.length = 0;
  }
}

export class ThemePalette {
  constructor(defs, dark) {
    this.defs = defs;
    this.cur = {};
    this.tgt = {};
    const scheme = dark ? 'dark' : 'light';
    for (const key of Object.keys(defs.dark)) {
      const hex = defs[scheme][key];
      this.cur[key] = new THREE.Color(hex);
      this.tgt[key] = new THREE.Color(hex);
    }
  }

  setTheme(dark) {
    const scheme = dark ? 'dark' : 'light';
    for (const key of Object.keys(this.tgt)) {
      this.tgt[key].set(this.defs[scheme][key]);
    }
  }

  snap() {
    for (const key of Object.keys(this.cur)) {
      this.cur[key].copy(this.tgt[key]);
    }
  }

  update(dt, rate = 7) {
    const k = 1 - Math.exp(-rate * dt);
    for (const key of Object.keys(this.cur)) {
      this.cur[key].lerp(this.tgt[key], k);
    }
  }
}

export function cameraUniforms(ctx) {
  return {
    uPixelRatio: { value: ctx.dpr },
    uScale: { value: ctx.camZ() }
  };
}

export function applyCameraSway(ctx, sway, ax, ay) {
  ctx.camera.position.set(-sway.x * ax, -sway.y * ay, ctx.camZ());
  ctx.camera.lookAt(0, 0, 0);
}

export const AVOID_MASK_GLSL = `
  uniform vec4 uAvoid;
  float avoidMask(vec2 scr, float minV) {
    vec2 c = (uAvoid.xy + uAvoid.zw) * 0.5;
    vec2 h = (uAvoid.zw - uAvoid.xy) * 0.5;
    vec2 q = abs(scr - c) - h;
    float dist = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
    return mix(minV, 1.0, smoothstep(-30.0, 110.0, dist));
  }
`;

export function copyAvoidToVec4(target, avoid) {
  target.set(avoid.x0, avoid.y0, avoid.x1, avoid.y1);
  return target;
}

export const NOISE_GLSL = `
  float hash11(float p) {
    p = fract(p * 0.1031);
    p *= p + 33.33;
    p *= p + p;
    return fract(p);
  }
  float hash21(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }
  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * vnoise(p);
      p = p * 2.03 + 17.0;
      a *= 0.5;
    }
    return v;
  }
`;

/* ---------- Floating Ambient Dust Field ---------- */

const DUST_VERT = `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uScale;
  uniform vec3  uBox;
  uniform float uReveal;
  uniform float uRise;

  attribute vec4  aSeed;
  attribute float aSize;

  varying float vAlpha;

  void main() {
    float speed = (5.0 + aSeed.w * 12.0) * uRise;
    float ny = fract(aSeed.y + uTime * speed / uBox.y);

    vec3 p = vec3((aSeed.x - 0.5) * uBox.x, (ny - 0.5) * uBox.y, (aSeed.z - 0.5) * uBox.z);
    p.x += sin(uTime * 0.25 + aSeed.w * 40.0) * 14.0;

    vec4 mv = viewMatrix * modelMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uPixelRatio * (uScale / -mv.z);

    float edge = smoothstep(0.0, 0.1, ny) * (1.0 - smoothstep(0.9, 1.0, ny));
    float tw = 0.55 + 0.45 * sin(uTime * (0.6 + aSeed.w * 1.5) + aSeed.w * 30.0);
    vAlpha = edge * uReveal * (0.3 + 0.7 * fract(aSeed.w * 13.7)) * tw;
  }
`;

const DUST_FRAG = `
  uniform vec3  uColor;
  uniform float uOpacity;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    if (d > 1.0) discard;
    float a = pow(1.0 - d, 1.8) * vAlpha * uOpacity;
    gl_FragColor = vec4(uColor, a);
    #include <colorspace_fragment>
  }
`;

export function createDustField(ctx, bag, opts) {
  const { count, color, depth = 700, zOffset = -120, sizeMin = 1.4, sizeRange = 3.2 } = opts;
  const seeds = new Float32Array(count * 4);
  const sizes = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    seeds.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4);
    sizes[i] = sizeMin + Math.pow(Math.random(), 3) * sizeRange;
  }

  const geo = bag.track(new THREE.BufferGeometry());
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 4));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

  const boxVec = new THREE.Vector3(ctx.size.width * 1.15, ctx.size.height * 1.1, depth);
  const mat = bag.shader(
    {
      vertexShader: DUST_VERT,
      fragmentShader: DUST_FRAG,
      uniforms: {
        ...cameraUniforms(ctx),
        uTime: { value: 0 },
        uBox: { value: boxVec },
        uReveal: { value: 0 },
        uRise: { value: 1 },
        uColor: { value: color },
        uOpacity: { value: 0 }
      }
    },
    ctx.dark
  );

  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  points.position.z = zOffset;
  bag.mount(ctx.scene, points);

  return {
    material: mat,
    points,
    update(time, reveal, opacity, rise = 1) {
      mat.uniforms.uTime.value = time;
      mat.uniforms.uReveal.value = reveal;
      mat.uniforms.uOpacity.value = opacity;
      mat.uniforms.uRise.value = rise;
    },
    resize() {
      boxVec.set(ctx.size.width * 1.15, ctx.size.height * 1.1, depth);
      mat.uniforms.uScale.value = ctx.camZ();
    }
  };
}

/* ---------- Storm / Explosion Impact Burst & Fullscreen Quad ---------- */

const SPARK_VERT = `
  uniform vec2  uOrigin;
  uniform float uAge;
  uniform float uGravity;
  uniform float uDrag;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform vec3  uHot;
  uniform vec3  uCool;
  attribute vec4 aV;
  varying float vA;
  varying vec3  vC;

  void main() {
    float t = uAge / aV.z;
    float alive = step(0.0, uAge) * step(t, 1.0);
    float d = aV.y * (1.0 - exp(-uDrag * uAge)) / uDrag;
    vec2 p = uOrigin + vec2(cos(aV.x), sin(aV.x)) * d + vec2(0.0, uGravity * uAge * uAge * 0.5);
    gl_Position = projectionMatrix * viewMatrix * vec4(p, 0.0, 1.0);
    float k = clamp(t, 0.0, 1.0);
    gl_PointSize = uSize * (1.0 - k * 0.65) * (0.55 + aV.w * 0.9) * uPixelRatio;
    vA = alive * pow(1.0 - k, 1.3);
    vC = mix(uHot, uCool, k);
  }
`;

const RING_VERT = `
  uniform vec2  uOrigin;
  uniform float uAge;
  uniform float uSpeed;
  uniform float uPixelRatio;
  uniform vec3  uColor;
  attribute float aAng;
  varying float vA;
  varying vec3  vC;

  void main() {
    float on = step(0.0, uAge) * (1.0 - step(1.1, uAge));
    float r = uAge * uSpeed;
    vec2 p = uOrigin + vec2(cos(aAng), sin(aAng)) * r;
    gl_Position = projectionMatrix * viewMatrix * vec4(p, 0.0, 1.0);
    gl_PointSize = (5.0 - uAge * 3.2) * uPixelRatio;
    vA = on * pow(max(1.0 - uAge / 1.1, 0.0), 1.6);
    vC = uColor;
  }
`;

const CORE_VERT = `
  uniform vec2  uOrigin;
  uniform float uAge;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform vec3  uColor;
  varying float vA;
  varying vec3  vC;

  void main() {
    gl_Position = projectionMatrix * viewMatrix * vec4(uOrigin, 0.0, 1.0);
    float k = clamp(uAge / 0.55, 0.0, 1.0);
    gl_PointSize = uSize * (0.35 + 0.9 * (1.0 - pow(1.0 - k, 2.0))) * uPixelRatio;
    vA = step(0.0, uAge) * pow(1.0 - k, 2.0);
    vC = uColor;
  }
`;

const SOFT_PARTICLE_FRAG = `
  uniform float uOpacity;
  varying float vA;
  varying vec3  vC;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    if (d > 1.0) discard;
    gl_FragColor = vec4(vC, pow(1.0 - d, 1.3) * vA * uOpacity);
    #include <colorspace_fragment>
  }
`;

const CORE_FLASH_FRAG = `
  uniform float uOpacity;
  varying float vA;
  varying vec3  vC;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    if (d > 1.0) discard;
    float hot = pow(1.0 - d, 6.0);
    gl_FragColor = vec4(mix(vC, vec3(1.0), hot), (pow(1.0 - d, 2.0) * 0.8 + hot) * vA * uOpacity);
    #include <colorspace_fragment>
  }
`;

const RING_POINTS = 140;

export class ImpactBurst {
  constructor(bag, scene, dark, opts) {
    this.age = 1e9;
    this.origin = new THREE.Vector2();

    const count = opts.count;
    const velData = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
      const spd = opts.speed[0] + Math.random() * (opts.speed[1] - opts.speed[0]);
      const life = opts.life[0] + Math.random() * (opts.life[1] - opts.life[0]);
      velData.set([Math.random() * Math.PI * 2, spd, life, Math.random()], i * 4);
    }

    const sparkGeo = bag.track(new THREE.BufferGeometry());
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    sparkGeo.setAttribute('aV', new THREE.BufferAttribute(velData, 4));

    const angles = new Float32Array(RING_POINTS);
    for (let i = 0; i < RING_POINTS; i++) angles[i] = (i / RING_POINTS) * Math.PI * 2;
    const ringGeo = bag.track(new THREE.BufferGeometry());
    ringGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(RING_POINTS * 3), 3));
    ringGeo.setAttribute('aAng', new THREE.BufferAttribute(angles, 1));

    const coreGeo = bag.track(new THREE.BufferGeometry());
    coreGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3), 3));

    const baseUniforms = {
      uOrigin: { value: this.origin },
      uAge: { value: -1 },
      uPixelRatio: opts.shared.uPixelRatio,
      uOpacity: opts.shared.uOpacity
    };

    this.sparkMat = bag.shader(
      {
        vertexShader: SPARK_VERT,
        fragmentShader: SOFT_PARTICLE_FRAG,
        uniforms: {
          ...baseUniforms,
          uGravity: { value: opts.gravity },
          uDrag: { value: opts.drag },
          uSize: { value: opts.size },
          uHot: { value: opts.hot },
          uCool: { value: opts.cool }
        }
      },
      dark
    );

    this.ringMat = bag.shader(
      {
        vertexShader: RING_VERT,
        fragmentShader: SOFT_PARTICLE_FRAG,
        uniforms: {
          ...baseUniforms,
          uSpeed: { value: opts.ringSpeed },
          uColor: { value: opts.ring }
        }
      },
      dark
    );

    this.coreMat = bag.shader(
      {
        vertexShader: CORE_VERT,
        fragmentShader: CORE_FLASH_FRAG,
        uniforms: {
          ...baseUniforms,
          uSize: { value: opts.coreSize },
          uColor: { value: opts.hot }
        }
      },
      dark
    );

    this.meshes = [];
    for (const [geo, mat] of [
      [sparkGeo, this.sparkMat],
      [ringGeo, this.ringMat],
      [coreGeo, this.coreMat]
    ]) {
      const pts = new THREE.Points(geo, mat);
      pts.frustumCulled = false;
      pts.visible = false;
      this.meshes.push(pts);
      bag.mount(scene, pts);
    }
  }

  fire(x, y) {
    this.origin.set(x, y);
    this.age = 0;
    for (const m of this.meshes) m.visible = true;
  }

  update(dt) {
    if (this.age >= 2) return;
    this.age += dt;
    const alive = this.age < 2;
    const ageVal = alive ? this.age : -1;
    this.sparkMat.uniforms.uAge.value = ageVal;
    this.ringMat.uniforms.uAge.value = ageVal;
    this.coreMat.uniforms.uAge.value = ageVal;
    if (!alive) {
      for (const m of this.meshes) m.visible = false;
    }
  }
}

export const FULLSCREEN_VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export function mountFullscreenQuad(bag, scene, mat, renderOrder = -1) {
  const geo = bag.track(new THREE.PlaneGeometry(1, 1));
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = renderOrder;
  bag.mount(scene, mesh);
  return {
    mesh,
    fit(size) {
      mesh.scale.set(size.width, size.height, 1);
    }
  };
}
