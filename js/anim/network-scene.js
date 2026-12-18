/* ==========================================================================
   Global Ambient WebGL Background Scene (section-tinted across all 8 sections)
   ========================================================================== */
import * as THREE from '../vendor/three.module.min.js';
import {
  getAnimationMode,
  onAnimationModeChange,
  isDarkTheme,
  onThemeChange,
  prefersReducedMotion,
  onReducedMotionChange,
  isCoarsePointer,
  clamp,
  clamp01,
  damp,
  createPointerTracker
} from './core.js';
import { loadModeModule } from './modes/registry.js';

const SECTION_TINTS = {
  education: ['#60a5fa', '#2563eb'],
  skills: ['#2dd4bf', '#0d9488'],
  services: ['#a78bfa', '#7c3aed'],
  experience: ['#818cf8', '#4f46e5'],
  projects: ['#38bdf8', '#0284c7'],
  tools: ['#22d3ee', '#0891b2'],
  certifications: ['#60a5fa', '#2563eb'],
  contact: ['#2dd4bf', '#0d9488']
};
const SECTION_IDS = Object.keys(SECTION_TINTS);
const DEFAULT_SECTION = 'education';

export function createNetworkScene(container) {
  let reduced = prefersReducedMotion();
  const coarse = isCoarsePointer();

  const size = {
    width: Math.max(1, window.innerWidth),
    height: Math.max(1, window.innerHeight)
  };
  const maxDpr = Math.min(window.devicePixelRatio || 1, coarse ? 1 : 1.5);

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'default' });
  renderer.setPixelRatio(maxDpr);
  renderer.setSize(size.width, size.height, false);
  renderer.setClearColor(0x000000, 0);

  const canvas = renderer.domElement;
  Object.assign(canvas.style, {
    position: 'absolute',
    inset: '0',
    width: '100%',
    height: '100%',
    display: 'block',
    opacity: '0',
    transition: 'opacity 1.4s ease'
  });
  container.appendChild(canvas);

  const camZ = () => size.height / 2 / Math.tan(THREE.MathUtils.degToRad(20));
  const camera = new THREE.PerspectiveCamera(40, size.width / size.height, 10, 6000);
  const resetCamera = () => {
    camera.position.set(0, 0, camZ());
    camera.rotation.set(0, 0, 0);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  };
  resetCamera();

  const scene = new THREE.Scene();
  let dark = isDarkTheme();
  const ctx = {
    scene,
    camera,
    size,
    dpr: maxDpr,
    compact: coarse || window.innerWidth < 768,
    dark,
    reduced,
    camZ
  };

  const bodySection = document.body?.dataset?.bgSection;
  let curSection = bodySection && SECTION_TINTS[bodySection] ? bodySection : DEFAULT_SECTION;
  const curTint = new THREE.Color();
  const tgtTint = new THREE.Color();
  const getSectionColor = () => (SECTION_TINTS[curSection] || SECTION_TINTS[DEFAULT_SECTION])[dark ? 0 : 1];
  curTint.set(getSectionColor());
  tgtTint.copy(curTint);

  // Cache section & #home document offsets to avoid per-frame getBoundingClientRect()
  const homeEl = document.getElementById('home');
  let homeDocTop = 0;
  let homeDocBottom = 0;
  let navH = 72;
  let maxScroll = 1;
  let sectionOffsets = [];
  let homeCovers = Boolean(homeEl);
  let scrollProgress = 0;
  let lastScrollY = window.scrollY;
  let smoothedSpeed = 0;

  const measureLayout = () => {
    maxScroll = Math.max(1, document.documentElement.scrollHeight - size.height);
    if (homeEl) {
      const nav = document.querySelector('nav.navbar');
      navH = nav ? nav.offsetHeight : 72;
      const hr = homeEl.getBoundingClientRect();
      homeDocTop = hr.top + window.scrollY;
      homeDocBottom = hr.bottom + window.scrollY;
      sectionOffsets = SECTION_IDS.map((id) => {
        const el = document.getElementById(id);
        if (!el) return null;
        return { id, top: el.getBoundingClientRect().top + window.scrollY };
      }).filter(Boolean);
    } else {
      sectionOffsets = [];
    }
    syncFromScroll();
  };

  const pointerTracker = createPointerTracker();
  const frame = {
    dt: 0,
    elapsed: 0,
    fade: 1,
    progress: 0,
    pointer: { x: 1e5, y: 1e5, power: 0, active: false },
    sway: { x: 0, y: 0 },
    scrollDelta: 0,
    scrollSpeed: 0,
    tint: curTint
  };

  let hadPointer = false;
  let activeMode = null;
  let modeElapsed = 0;
  let totalTime = 0;
  let rafId = 0;
  let lastTs = 0;
  let running = false;
  let ctxLost = false;
  let pendingReveal = false;
  let disposed = false;

  const startLoop = () => {
    if (running || !activeMode || reduced || document.hidden || ctxLost || homeCovers) return;
    running = true;
    lastTs = performance.now();
    lastScrollY = window.scrollY;
    rafId = requestAnimationFrame(loop);
  };

  const stopLoop = () => {
    running = false;
    cancelAnimationFrame(rafId);
  };

  const syncPlayState = () => {
    if (activeMode && !document.hidden && !ctxLost && !homeCovers && !reduced) startLoop();
    else stopLoop();
  };

  const syncFromScroll = () => {
    const sy = window.scrollY;
    scrollProgress = clamp01(sy / maxScroll);
    if (homeEl) {
      const top = homeDocTop - sy;
      const bottom = homeDocBottom - sy;
      const prevCovers = homeCovers;
      homeCovers = top <= navH + 4 && bottom >= size.height - 4;
      if (homeCovers !== prevCovers) {
        syncPlayState();
      }
    } else {
      const prevCovers = homeCovers;
      homeCovers = false;
      if (homeCovers !== prevCovers) {
        syncPlayState();
      }
    }

    if (!sectionOffsets.length) return;
    let active = bodySection && SECTION_TINTS[bodySection] ? bodySection : DEFAULT_SECTION;
    const threshold = sy + size.height * 0.45;
    for (const s of sectionOffsets) {
      if (s.top <= threshold) active = s.id;
    }
    if (active !== curSection) {
      curSection = active;
      tgtTint.set(getSectionColor());
    }
  };

  const step = (dt) => {
    if (!activeMode) return;
    totalTime += dt;
    modeElapsed += dt;
    curTint.lerp(tgtTint, 1 - Math.exp(-4 * dt));

    const sy = window.scrollY;
    const dy = sy - lastScrollY;
    lastScrollY = sy;
    frame.scrollDelta = clamp(dy, -160, 160);
    smoothedSpeed = damp(smoothedSpeed, Math.abs(dy) / Math.max(dt, 0.001), 6, dt);
    frame.scrollSpeed = Math.min(smoothedSpeed, 6000);
    frame.progress = scrollProgress;

    if (pointerTracker.active) {
      const px = pointerTracker.x - size.width / 2;
      const py = -(pointerTracker.y - size.height / 2);
      if (hadPointer) {
        frame.pointer.x = damp(frame.pointer.x, px, 22, dt);
        frame.pointer.y = damp(frame.pointer.y, py, 22, dt);
      } else {
        frame.pointer.x = px;
        frame.pointer.y = py;
      }
    }
    hadPointer = pointerTracker.active;
    frame.pointer.active = pointerTracker.active;
    frame.pointer.power = damp(frame.pointer.power, pointerTracker.active ? 1 : 0, 7, dt);

    const swayTargetX = pointerTracker.active
      ? clamp((pointerTracker.x / size.width) * 2 - 1, -1, 1)
      : Math.sin(totalTime * 0.11) * 0.4;
    const swayTargetY = pointerTracker.active
      ? clamp((pointerTracker.y / size.height) * 2 - 1, -1, 1)
      : Math.cos(totalTime * 0.09) * 0.25;

    frame.sway.x = damp(frame.sway.x, swayTargetX, 2.2, dt);
    frame.sway.y = damp(frame.sway.y, swayTargetY, 2.2, dt);
    frame.dt = dt;
    frame.elapsed = modeElapsed;
    activeMode.update(frame);
  };

  const renderStatic = () => {
    syncFromScroll();
    curTint.copy(tgtTint);
    step(1e-4);
    renderer.render(scene, camera);
    canvas.style.opacity = '1';
  };

  function loop(ts) {
    rafId = requestAnimationFrame(loop);
    if (!activeMode || homeCovers) return;
    const dt = Math.min((ts - lastTs) / 1000, 0.05);
    lastTs = ts;
    step(dt);
    renderer.render(scene, camera);
    if (pendingReveal) {
      pendingReveal = false;
      canvas.style.transition = 'opacity 1s ease';
      canvas.style.opacity = '1';
    }
  }

  let switchToken = 0;
  let swapTimer = 0;

  const switchMode = async (modeId) => {
    const token = ++switchToken;
    window.clearTimeout(swapTimer);
    let mod;
    try {
      mod = await loadModeModule(modeId);
    } catch (err) {
      console.warn(`[BackgroundScene] could not load "${modeId}" mode:`, err);
      if (!disposed && token === switchToken && activeMode) {
        canvas.style.transition = 'opacity .3s ease';
        canvas.style.opacity = '1';
      }
      return;
    }
    if (disposed || token !== switchToken) return;

    const mountMode = () => {
      if (disposed || token !== switchToken) return;
      activeMode?.dispose();
      activeMode = null;
      resetCamera();
      ctx.dpr = Math.min(maxDpr, mod.backgroundDpr ?? maxDpr);
      renderer.setPixelRatio(ctx.dpr);
      ctx.dark = dark;
      ctx.reduced = reduced;
      try {
        activeMode = mod.background(ctx);
      } catch (err) {
        console.warn(`[BackgroundScene] "${modeId}" mode failed to start:`, err);
        return;
      }
      modeElapsed = reduced ? 2.5 : 0;
      if (reduced) {
        renderStatic();
      } else {
        pendingReveal = true;
        syncPlayState();
      }
    };

    if (!activeMode || reduced) {
      mountMode();
    } else {
      canvas.style.transition = 'opacity .28s ease';
      canvas.style.opacity = '0';
      swapTimer = window.setTimeout(mountMode, 300);
    }
  };

  const unsubMode = onAnimationModeChange((mode) => switchMode(mode));

  const unsubTheme = onThemeChange((isDark) => {
    dark = isDark;
    ctx.dark = isDark;
    tgtTint.set(getSectionColor());
    if (reduced) curTint.copy(tgtTint);
    activeMode?.setTheme?.(isDark);
    if (reduced && activeMode) renderStatic();
  });

  const unsubReduced = onReducedMotionChange((nextReduced) => {
    reduced = nextReduced;
    ctx.reduced = nextReduced;
    if (reduced) {
      stopLoop();
      if (activeMode) renderStatic();
    } else {
      syncPlayState();
    }
  });

  const onPointerDown = (e) => {
    if (!activeMode || !running || reduced || homeCovers || !activeMode.pointerDown) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (
      e.target?.closest?.(
        'a,button,input,textarea,select,[role="button"],[role="radio"],dialog,.anim-picker,.anim-dd,.shihab_modal_backdrop,.color-switcher-container'
      )
    ) {
      return;
    }
    activeMode.pointerDown(e.clientX - size.width / 2, -(e.clientY - size.height / 2));
  };
  window.addEventListener('pointerdown', onPointerDown, { passive: true });

  let resizeTimer = 0;
  const applyResize = () => {
    const nextW = Math.max(1, window.innerWidth);
    const nextH = Math.max(1, window.innerHeight);
    if (coarse && nextW === size.width && Math.abs(nextH - size.height) < 120) {
      return;
    }
    size.width = nextW;
    size.height = nextH;
    ctx.compact = coarse || window.innerWidth < 768;
    renderer.setSize(size.width, size.height, false);
    camera.aspect = size.width / size.height;
    camera.position.z = camZ();
    camera.updateProjectionMatrix();
    measureLayout();
    activeMode?.resize?.();
    if (reduced && activeMode) renderStatic();
  };
  const onResize = () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(applyResize, 150);
  };
  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('scroll', syncFromScroll, { passive: true });

  let roTimer = 0;
  const ro = new ResizeObserver(() => {
    window.clearTimeout(roTimer);
    roTimer = window.setTimeout(measureLayout, 150);
  });
  if (document.body && homeEl && !reduced) ro.observe(document.body);

  const onVis = () => syncPlayState();
  document.addEventListener('visibilitychange', onVis);

  const onContextLost = (e) => {
    e.preventDefault();
    ctxLost = true;
    stopLoop();
  };
  const onContextRestored = () => {
    ctxLost = false;
    switchMode(getAnimationMode());
  };
  canvas.addEventListener('webglcontextlost', onContextLost);
  canvas.addEventListener('webglcontextrestored', onContextRestored);

  measureLayout();
  switchMode(getAnimationMode());

  return () => {
    disposed = true;
    window.clearTimeout(swapTimer);
    window.clearTimeout(roTimer);
    window.clearTimeout(resizeTimer);
    stopLoop();
    unsubMode();
    unsubTheme();
    unsubReduced();
    ro.disconnect();
    pointerTracker.dispose();
    window.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('scroll', syncFromScroll);
    document.removeEventListener('visibilitychange', onVis);
    canvas.removeEventListener('webglcontextlost', onContextLost);
    canvas.removeEventListener('webglcontextrestored', onContextRestored);
    activeMode?.dispose();
    activeMode = null;
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  };
}
