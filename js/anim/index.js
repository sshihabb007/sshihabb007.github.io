/* ==========================================================================
   Homepage 10-Mode 3D WebGL & Choreography Bootstrapper (body.shihab-home-v6)
   ========================================================================== */
import {
  getAnimationMode,
  onAnimationModeChange,
  syncThemeClass,
  supportsWebGL,
  prefersReducedMotion,
  requestIdle
} from './core.js';
import { initUiMotion } from './ui-motion.js?v=1.5';

function bootAnimationSystem() {
  if (!document.body || !document.body.classList.contains('shihab-home-v6')) return;

  // Keep html.dark synchronized with nw1's body.light-mode immediately
  syncThemeClass();

  // Mount UI controls, pickers, nav indicator, crosshair cursor, and section choreography
  initUiMotion();

  const webglOk = supportsWebGL();

  // 1. Hero WebGL Scene inside #home (skips WebGL allocation entirely if booted in sketch mode)
  const homeEl = document.getElementById('home');
  let heroMounted = false;
  let cancelHeroIdle = null;
  const ensureHeroScene = (modeId) => {
    if (!homeEl || !webglOk || heroMounted || modeId === 'sketch') return;
    heroMounted = true;
    let heroLayer = document.getElementById('shihab_hero_scene');
    if (!heroLayer) {
      heroLayer = document.createElement('div');
      heroLayer.id = 'shihab_hero_scene';
      heroLayer.setAttribute('aria-hidden', 'true');
      homeEl.prepend(heroLayer);
    }
    cancelHeroIdle?.();
    cancelHeroIdle = requestIdle(() => {
      import('./hero-scene.js')
        .then(({ createHeroScene }) => {
          createHeroScene(heroLayer, '.shihab_hero_avatar_wrap', '.shihab_hero_copy');
        })
        .catch((err) => {
          heroMounted = false;
          console.warn('[HeroScene] disabled:', err);
        });
    }, 350);
  };
  ensureHeroScene(getAnimationMode());
  onAnimationModeChange(ensureHeroScene);

  // 2. Global Fixed Ambient Background Scene (WebGL or 2D fallback; unmounts in Sketch mode)
  let bgContainer = document.getElementById('shihab_bg_scene');
  if (!bgContainer) {
    bgContainer = document.createElement('div');
    bgContainer.id = 'shihab_bg_scene';
    bgContainer.setAttribute('aria-hidden', 'true');
    document.body.prepend(bgContainer);
  }

  let bgDispose = null;
  let cancelBgIdle = null;
  let bgGen = 0;
  let bgDemandReached = !homeEl || window.scrollY > 120;

  const syncBackgroundLayer = (modeId) => {
    const gen = ++bgGen;
    cancelBgIdle?.();
    cancelBgIdle = null;

    const wantSketch = modeId === 'sketch';
    bgContainer.style.display = wantSketch ? 'none' : 'block';
    if (wantSketch) {
      if (bgDispose) {
        bgDispose();
        bgDispose = null;
      }
      return;
    }

    if (bgDispose || !bgDemandReached) return;

    if (!homeEl && prefersReducedMotion()) return;

    const mountFallback2D = () => {
      import('./network-fallback-2d.js')
        .then(({ createNetworkFallback2D }) => {
          if (gen === bgGen && getAnimationMode() !== 'sketch' && !bgDispose) {
            bgDispose = createNetworkFallback2D(bgContainer);
          }
        })
        .catch((err) => console.warn('[Background2D] failed:', err));
    };

    if (!webglOk) {
      mountFallback2D();
      return;
    }

    cancelBgIdle = requestIdle(() => {
      if (gen !== bgGen || getAnimationMode() === 'sketch' || bgDispose) return;
      import('./network-scene.js?v=1.5')
        .then(({ createNetworkScene }) => {
          if (gen !== bgGen || getAnimationMode() === 'sketch' || bgDispose) return;
          try {
            bgDispose = createNetworkScene(bgContainer);
          } catch (err) {
            console.warn('[NetworkScene] falling back to 2D canvas:', err);
            mountFallback2D();
          }
        })
        .catch((err) => {
          console.warn('[NetworkScene] import failed, falling back to 2D:', err);
          if (gen === bgGen) mountFallback2D();
        });
    }, homeEl ? 350 : 900);
  };

  // Defer second WebGL context until user scrolls near below-the-fold sections (saves initial TBT/VRAM)
  const triggerBgMount = () => {
    if (bgDemandReached) return;
    bgDemandReached = true;
    syncBackgroundLayer(getAnimationMode());
  };

  const eduEl = document.getElementById('education');
  if (!bgDemandReached && eduEl && typeof IntersectionObserver !== 'undefined') {
    const bgIo = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          bgIo.disconnect();
          triggerBgMount();
        }
      },
      { rootMargin: '320px 0px' }
    );
    bgIo.observe(eduEl);
  } else {
    bgDemandReached = true;
  }

  syncBackgroundLayer(getAnimationMode());
  onAnimationModeChange(syncBackgroundLayer);

  // 3. Lazily mount 3D Double-Helix Particle Canvas in #tools when near viewport
  const toolsEl = document.getElementById('tools');
  if (toolsEl && webglOk) {
    let toolsMounted = false;
    const mountTools = () => {
      if (toolsMounted || getAnimationMode() === 'sketch') return;
      toolsMounted = true;
      let toolsLayer = document.getElementById('shihab_tools_scene');
      if (!toolsLayer) {
        toolsLayer = document.createElement('div');
        toolsLayer.id = 'shihab_tools_scene';
        toolsLayer.setAttribute('aria-hidden', 'true');
        toolsEl.prepend(toolsLayer);
      }
      import('./tools-scene.js')
        .then(({ createToolsScene }) => {
          createToolsScene(toolsLayer);
        })
        .catch((err) => {
          toolsMounted = false;
          console.warn('[ToolsScene] disabled:', err);
        });
    };

    let toolsNearView = false;
    if (typeof IntersectionObserver !== 'undefined') {
      const tio = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            toolsNearView = true;
            if (getAnimationMode() !== 'sketch') {
              tio.disconnect();
              mountTools();
            }
          }
        },
        { rootMargin: '420px 0px' }
      );
      tio.observe(toolsEl);
      onAnimationModeChange((mode) => {
        if (toolsNearView && mode !== 'sketch' && !toolsMounted) {
          tio.disconnect();
          mountTools();
        }
      });
    } else {
      requestIdle(mountTools, 1200);
    }
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootAnimationSystem);
} else {
  bootAnimationSystem();
}
