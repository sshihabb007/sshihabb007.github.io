/* ==========================================================================
   Hero WebGL Scene Orchestrator (tracks avatar rig & avoids hero copy)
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
  easeOutCubic,
  createPointerTracker
} from './core.js';
import { loadModeModule } from './modes/registry.js';

export function createHeroScene(
  container,
  avatarSelector = '.shihab_hero_avatar_wrap',
  copySelector = '.shihab_hero_copy'
) {
  const section = container.parentElement || container;
  let reduced = prefersReducedMotion();
  const coarse = isCoarsePointer();

  const size = {
    width: Math.max(1, container.clientWidth),
    height: Math.max(1, container.clientHeight)
  };
  let winW = window.innerWidth;
  let winH = window.innerHeight;
  let secDocTop = 0;
  let secDocLeft = 0;
  let secWidth = size.width;
  let secHeight = size.height;

  const compact = winW < 768 || coarse;
  const maxDpr = Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 2);

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: maxDpr < 2, powerPreference: 'default' });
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
    transition: 'opacity 1.6s ease'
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
  const rig = new THREE.Group();
  scene.add(rig);

  let dark = isDarkTheme();
  const avoid = { x0: -1e4, y0: -1e4, x1: -1e4, y1: -1e4 };
  const ctx = { scene, camera, size, dpr: maxDpr, compact, dark, reduced, camZ, rig, avoid };

  const avatarBox = { x: size.width * 0.74, y: size.height * 0.46, size: 350 };
  let avatarMeasured = false;

  const measureSectionRect = () => {
    const r = section.getBoundingClientRect();
    secDocTop = r.top + window.scrollY;
    secDocLeft = r.left + window.scrollX;
    secWidth = Math.max(1, r.width);
    secHeight = Math.max(1, r.height);
    winW = Math.max(1, window.innerWidth);
    winH = Math.max(1, window.innerHeight);
  };

  const measureCopyAvoid = () => {
    const copyEl = section.querySelector(copySelector) || section.querySelector('.shihab_hero_grid > div:first-child');
    if (!copyEl) return;
    let ox = 0;
    let oy = 0;
    let el = copyEl;
    while (el && el !== section) {
      ox += el.offsetLeft;
      oy += el.offsetTop;
      el = el.offsetParent;
    }
    if (el === section) {
      avoid.x0 = ox - 24 - size.width / 2;
      avoid.x1 = ox + copyEl.offsetWidth + 24 - size.width / 2;
      avoid.y1 = -(oy - 12 - size.height / 2);
      avoid.y0 = -(oy + copyEl.offsetHeight + 12 - size.height / 2);
    }
  };

  const syncRig = (snap, dt = 0) => {
    const rx = avatarBox.x - size.width / 2;
    const ry = -(avatarBox.y - size.height / 2);
    const widthScale = winW > 768 ? clamp((size.width - 700) / 700, 0.88, 1) : 1;
    const sc = clamp(avatarBox.size / 350, 0.5, 1.15) * widthScale;
    if (snap) {
      rig.position.set(rx, ry, 0);
      rig.scale.setScalar(sc);
    } else {
      rig.position.x = damp(rig.position.x, rx, 6, dt);
      rig.position.y = damp(rig.position.y, ry, 6, dt);
      rig.scale.setScalar(damp(rig.scale.x, sc, 6, dt));
    }
  };

  const measureAvatar = () => {
    measureSectionRect();
    const avatarEl = section.querySelector(avatarSelector);
    if (!avatarEl) return;
    let ox = avatarEl.offsetWidth / 2;
    let oy = avatarEl.offsetHeight / 2;
    let el = avatarEl;
    while (el && el !== section) {
      ox += el.offsetLeft;
      oy += el.offsetTop;
      el = el.offsetParent;
    }
    if (el === section) {
      avatarBox.x = ox;
      avatarBox.y = oy;
      avatarBox.size = avatarEl.offsetWidth;
      measureCopyAvoid();
      if (!avatarMeasured) {
        avatarMeasured = true;
        syncRig(true);
      }
    }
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
    tint: new THREE.Color('#3b82f6')
  };

  let hadPointer = false;
  let activeMode = null;
  let isSketch = getAnimationMode() === 'sketch';
  let modeElapsed = 0;
  let totalTime = 0;
  let rafId = 0;
  let lastTs = 0;
  let running = false;
  let inView = true;
  let ctxLost = false;
  let pendingReveal = false;
  let disposed = false;

  const step = (dt) => {
    if (!activeMode || isSketch) return;
    totalTime += dt;
    modeElapsed += dt;
    syncRig(false, dt);

    const rectTop = secDocTop - window.scrollY;
    const rectLeft = secDocLeft - window.scrollX;
    const prog = clamp01(-rectTop / secHeight);
    frame.progress = prog;
    frame.fade = 1 - easeOutCubic(prog) * 0.92;

    let sx;
    let sy;
    if (pointerTracker.active) {
      const px = pointerTracker.x - rectLeft - secWidth / 2;
      const py = -(pointerTracker.y - rectTop - secHeight / 2);
      if (hadPointer) {
        frame.pointer.x = damp(frame.pointer.x, px, 16, dt);
        frame.pointer.y = damp(frame.pointer.y, py, 16, dt);
      } else {
        frame.pointer.x = px;
        frame.pointer.y = py;
      }
      sx = clamp((pointerTracker.x / winW) * 2 - 1, -1, 1);
      sy = clamp(-((pointerTracker.y / winH) * 2 - 1), -1, 1);
    } else {
      sx = Math.sin(totalTime * 0.32) * 0.45;
      sy = Math.cos(totalTime * 0.24) * 0.3;
    }

    hadPointer = pointerTracker.active;
    frame.pointer.active = pointerTracker.active;
    frame.pointer.power = damp(frame.pointer.power, pointerTracker.active ? 1 : 0, 5, dt);
    frame.sway.x = damp(frame.sway.x, sx, 3.2, dt);
    frame.sway.y = damp(frame.sway.y, sy, 3.2, dt);
    frame.dt = dt;
    frame.elapsed = modeElapsed;
    activeMode.update(frame);
  };

  const renderStatic = () => {
    if (isSketch || !activeMode) return;
    step(1e-4);
    renderer.render(scene, camera);
    canvas.style.opacity = '1';
  };

  const loop = (ts) => {
    rafId = requestAnimationFrame(loop);
    if (!activeMode || isSketch) return;
    const dt = Math.min((ts - lastTs) / 1000, 0.05);
    lastTs = ts;
    step(dt);
    renderer.render(scene, camera);
    if (pendingReveal) {
      pendingReveal = false;
      canvas.style.transition = 'opacity 1s ease';
      canvas.style.opacity = '1';
    }
  };

  const startLoop = () => {
    if (running || reduced || !inView || document.hidden || ctxLost || isSketch) return;
    running = true;
    lastTs = performance.now();
    rafId = requestAnimationFrame(loop);
  };

  const stopLoop = () => {
    running = false;
    cancelAnimationFrame(rafId);
  };

  const syncPlayState = () => {
    if (inView && !document.hidden && !ctxLost && !isSketch && !reduced) startLoop();
    else stopLoop();
  };

  let switchToken = 0;
  let swapTimer = 0;

  const switchMode = async (modeId) => {
    const token = ++switchToken;
    window.clearTimeout(swapTimer);
    isSketch = modeId === 'sketch';

    if (isSketch) {
      stopLoop();
      canvas.style.transition = 'opacity .25s ease';
      canvas.style.opacity = '0';
      swapTimer = window.setTimeout(() => {
        if (disposed || token !== switchToken) return;
        activeMode?.dispose();
        activeMode = null;
        renderer.clear();
        canvas.style.display = 'none';
      }, 260);
      return;
    }

    canvas.style.display = 'block';
    let mod;
    try {
      mod = await loadModeModule(modeId);
    } catch (err) {
      console.warn(`[HeroScene] could not load "${modeId}" mode:`, err);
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
      ctx.dpr = Math.min(maxDpr, mod.heroDpr ?? maxDpr);
      renderer.setPixelRatio(ctx.dpr);
      ctx.dark = dark;
      ctx.reduced = reduced;
      try {
        activeMode = mod.hero(ctx);
      } catch (err) {
        console.warn(`[HeroScene] "${modeId}" mode failed to start:`, err);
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

  const onResize = () => {
    size.width = Math.max(1, container.clientWidth);
    size.height = Math.max(1, container.clientHeight);
    ctx.compact = window.innerWidth < 768 || coarse;
    renderer.setSize(size.width, size.height, false);
    camera.aspect = size.width / size.height;
    camera.position.z = camZ();
    camera.updateProjectionMatrix();
    measureAvatar();
    syncRig(true);
    activeMode?.resize?.();
    if (reduced && activeMode && !isSketch) renderStatic();
  };

  const unsubTheme = onThemeChange((isDark) => {
    dark = isDark;
    ctx.dark = isDark;
    activeMode?.setTheme?.(isDark);
    if (reduced && activeMode && !isSketch) renderStatic();
  });

  const unsubReduced = onReducedMotionChange((nextReduced) => {
    reduced = nextReduced;
    ctx.reduced = nextReduced;
    if (reduced) {
      stopLoop();
      if (activeMode && !isSketch) renderStatic();
    } else {
      syncPlayState();
    }
  });

  const onPointerDown = (e) => {
    if (!activeMode || !running || reduced || isSketch || !activeMode.pointerDown) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (
      e.target?.closest?.(
        'a,button,input,textarea,select,[role="radio"],.anim-picker,.anim-dd,.shihab_modal_backdrop,.color-switcher-container'
      )
    ) {
      return;
    }
    const rectTop = secDocTop - window.scrollY;
    const rectLeft = secDocLeft - window.scrollX;
    if (e.clientY < rectTop || e.clientY > rectTop + secHeight) return;
    activeMode.pointerDown(e.clientX - rectLeft - secWidth / 2, -(e.clientY - rectTop - secHeight / 2));
  };
  window.addEventListener('pointerdown', onPointerDown, { passive: true });
  window.addEventListener('resize', measureSectionRect, { passive: true });

  const ro = new ResizeObserver(() => {
    if (container.clientWidth !== size.width || container.clientHeight !== size.height) onResize();
    else measureAvatar();
  });
  ro.observe(container);
  const gridEl = section.querySelector(avatarSelector)?.closest('.shihab_hero_grid');
  if (gridEl) ro.observe(gridEl);

  const io = new IntersectionObserver(
    ([entry]) => {
      inView = entry.isIntersecting;
      syncPlayState();
    },
    { threshold: 0 }
  );
  io.observe(section);

  const onVis = () => syncPlayState();
  document.addEventListener('visibilitychange', onVis);

  const onContextLost = (e) => {
    e.preventDefault();
    ctxLost = true;
    stopLoop();
  };
  const onContextRestored = () => {
    ctxLost = false;
    syncPlayState();
  };
  canvas.addEventListener('webglcontextlost', onContextLost);
  canvas.addEventListener('webglcontextrestored', onContextRestored);

  document.fonts?.ready.then(() => measureAvatar()).catch(() => {});
  measureAvatar();
  syncRig(true);
  switchMode(getAnimationMode());
  startLoop();

  return () => {
    disposed = true;
    window.clearTimeout(swapTimer);
    stopLoop();
    unsubMode();
    unsubTheme();
    unsubReduced();
    pointerTracker.dispose();
    ro.disconnect();
    io.disconnect();
    window.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('resize', measureSectionRect);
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
