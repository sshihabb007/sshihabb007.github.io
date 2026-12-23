/* ==========================================================================
   Core Animation Mode Registry, Theme Bridge, Math & Pointer Utilities
   ========================================================================== */

export const ANIMATION_MODES = [
  { id: 'galaxy', label: 'Galaxy', blurb: 'Orbiting stardust' },
  { id: 'neural', label: 'Neural', blurb: 'Living synapse network' },
  { id: 'code', label: 'Code', blurb: 'Falling code streams' },
  { id: 'waves', label: 'Waves', blurb: 'Rippling particle ocean' },
  { id: 'warp', label: 'Warp', blurb: 'Hyperspace streaks' },
  { id: 'tunnel', label: 'Tunnel', blurb: 'Steer through light rings' },
  { id: 'pulse', label: 'Pulse', blurb: 'Ripples on a dot grid' },
  { id: 'thunder', label: 'Thunderstorm', blurb: 'Click to call lightning' },
  { id: 'wildfire', label: 'Wild Fire', blurb: 'Click to ignite' },
  { id: 'sketch', label: 'Sketch', blurb: 'A quiet crayon doodle' },
  { id: 'wezapps', label: 'WezApps', blurb: 'Cyan-violet-pink constellation, cursor cyber-grid & radar scan' }
];

export const DEFAULT_MODE = 'galaxy';
const MODE_STORAGE_KEY = 'portfolio-animation-mode';

export function isValidMode(id) {
  return ANIMATION_MODES.some((m) => m.id === id);
}

function readStoredMode() {
  try {
    const val = localStorage.getItem(MODE_STORAGE_KEY);
    if (isValidMode(val)) return val;
  } catch {
    /* storage unavailable */
  }
  return null;
}

function writeStoredMode(mode) {
  try {
    localStorage.setItem(MODE_STORAGE_KEY, mode);
  } catch {
    /* storage unavailable */
  }
}

let activeMode = readStoredMode() || DEFAULT_MODE;
if (typeof document !== 'undefined') {
  document.documentElement.dataset.animationMode = activeMode;
}

const modeListeners = new Set();

export function getAnimationMode() {
  return activeMode;
}

export function setAnimationMode(mode) {
  if (!isValidMode(mode)) return;
  writeStoredMode(mode);
  if (mode === activeMode) return;
  activeMode = mode;
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.animationMode = mode;
  }
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    try {
      window.gtag('event', 'animation_mode_change', { animation_mode: mode });
    } catch (_) {}
  }
  modeListeners.forEach((fn) => {
    try {
      fn(mode);
    } catch (err) {
      console.warn('[AnimCore] mode listener failed:', err);
    }
  });
}

export function onAnimationModeChange(fn) {
  modeListeners.add(fn);
  return () => modeListeners.delete(fn);
}

/* ---------- Theme Synchronization (bridges nw1 body.light-mode <-> html.dark) ---------- */

export function isDarkTheme() {
  if (typeof document === 'undefined') return true;
  if (document.body) {
    return !document.body.classList.contains('light-mode');
  }
  return document.documentElement.classList.contains('dark');
}

export function syncThemeClass() {
  if (typeof document === 'undefined') return true;
  const dark = isDarkTheme();
  document.documentElement.classList.toggle('dark', dark);
  return dark;
}

export function onThemeChange(fn) {
  if (typeof document === 'undefined') return () => {};
  let last = syncThemeClass();
  const notify = () => {
    const next = syncThemeClass();
    if (next !== last) {
      last = next;
      fn(next);
    }
  };
  const bodyObserver = new MutationObserver(notify);
  if (document.body) {
    bodyObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }
  const htmlObserver = new MutationObserver(() => {
    const htmlDark = document.documentElement.classList.contains('dark');
    if (document.body) {
      const bodyDark = !document.body.classList.contains('light-mode');
      if (htmlDark !== bodyDark) {
        document.body.classList.toggle('light-mode', !htmlDark);
      }
    }
    notify();
  });
  htmlObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  return () => {
    bodyObserver.disconnect();
    htmlObserver.disconnect();
  };
}

/* ---------- Capability & Motion Preference Helpers ---------- */

let cachedWebGL;
export function supportsWebGL() {
  if (cachedWebGL !== undefined) return cachedWebGL;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    cachedWebGL = !!gl;
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    cachedWebGL = false;
  }
  return cachedWebGL;
}

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function onReducedMotionChange(fn) {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  const handler = (e) => fn(e.matches);
  if (typeof mq.addEventListener === 'function') {
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }
  mq.addListener(handler);
  return () => mq.removeListener(handler);
}

export function isCoarsePointer() {
  return typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
}

export function requestIdle(fn, timeout = 1200) {
  if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
    const id = window.requestIdleCallback(fn, { timeout });
    return () => window.cancelIdleCallback(id);
  }
  const id = window.setTimeout(fn, Math.min(timeout, 450));
  return () => window.clearTimeout(id);
}

/* ---------- Math & Pointer Helpers ---------- */

export const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
export const clamp01 = (v) => clamp(v, 0, 1);
export const lerp = (a, b, t) => a + (b - a) * t;
export const damp = (a, b, lambda, dt) => lerp(a, b, 1 - Math.exp(-lambda * dt));
export const easeOutCubic = (t) => 1 - Math.pow(1 - clamp01(t), 3);

export function randGaussian() {
  let u = 0;
  let v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

export function createPointerTracker() {
  const state = { x: 0, y: 0, active: false, moved: false, dispose: () => {} };
  const onMove = (e) => {
    state.x = e.clientX;
    state.y = e.clientY;
    state.active = true;
    state.moved = true;
  };
  const onUp = (e) => {
    if (e.pointerType !== 'mouse') state.active = false;
  };
  const onLeave = () => {
    state.active = false;
  };
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerdown', onMove, { passive: true });
  window.addEventListener('pointerup', onUp, { passive: true });
  window.addEventListener('pointercancel', onUp, { passive: true });
  document.documentElement.addEventListener('pointerleave', onLeave);
  state.dispose = () => {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerdown', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    document.documentElement.removeEventListener('pointerleave', onLeave);
  };
  return state;
}

/* ---------- Mode SVG Icon Markup ---------- */

export function modeIconSvg(id, size = 20) {
  const base = `width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"`;
  switch (id) {
    case 'galaxy':
      return `<svg ${base}><ellipse cx="12" cy="12" rx="9.2" ry="3.9" transform="rotate(-28 12 12)"/><circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none"/></svg>`;
    case 'neural':
      return `<svg ${base}><circle cx="6" cy="7" r="2"/><circle cx="18" cy="7" r="2"/><circle cx="12" cy="18" r="2"/><path d="M8 7h8M7.2 8.8l3.8 7.4M16.8 8.8l-3.8 7.4"/></svg>`;
    case 'code':
      return `<svg ${base}><path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.6 6l-3.2 12"/></svg>`;
    case 'waves':
      return `<svg ${base}><path d="M2.5 10c2.4-3.6 4.8-3.6 7.2 0s4.8 3.6 7.2 0 3-2.4 4.6-2"/><path d="M2.5 16c2.4-3.6 4.8-3.6 7.2 0s4.8 3.6 7.2 0 3-2.4 4.6-2"/></svg>`;
    case 'warp':
      return `<svg ${base}><path d="M8.6 8.6L4 4M15.4 8.6L20 4M8.6 15.4L4 20M15.4 15.4L20 20"/><circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none"/></svg>`;
    case 'tunnel':
      return `<svg ${base}><rect x="3" y="3" width="18" height="18" rx="4"/><rect x="7" y="7" width="10" height="10" rx="2.4"/><rect x="10.4" y="10.4" width="3.2" height="3.2" rx="1" fill="currentColor" stroke="none"/></svg>`;
    case 'pulse':
      return `<svg ${base}><circle cx="12" cy="12" r="2" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="5.6"/><circle cx="12" cy="12" r="9.2" stroke-dasharray="2 3"/></svg>`;
    case 'thunder':
      return `<svg ${base}><path d="M7 15.5A4.5 4.5 0 0 1 7.5 6.6 5.5 5.5 0 0 1 18 8.2a3.6 3.6 0 0 1-.5 7.3"/><path d="M12.6 11.5 9.8 16h3.4l-1.6 4.5 4.2-6h-3.3z" fill="currentColor" stroke="none"/></svg>`;
    case 'wildfire':
      return `<svg ${base}><path d="M12 3c.6 3.3 4.8 5.3 4.8 10a4.8 4.8 0 0 1-9.6 0c0-1.9.9-3.1 1.9-4.2.2 1.4.9 2.2 1.7 2.7C10.4 8.2 10.8 5.6 12 3z"/><path d="M12 21a2.3 2.3 0 0 1-2.3-2.3c0-1.3 1-2 2.3-3.2 1.3 1.2 2.3 1.9 2.3 3.2A2.3 2.3 0 0 1 12 21z" fill="currentColor" stroke="none"/></svg>`;
    case 'sketch':
      return `<svg ${base}><path d="m4 17 9.8-9.8 3 3L7 20l-4 1z"/><path d="m12.5 8.5 3 3M17.4 3.8l.8 1.7 1.8.3-1.3 1.3.3 1.8-1.6-.9-1.6.9.3-1.8-1.3-1.3 1.8-.3z"/><path d="M5 4h4M3 8h3"/></svg>`;
    case 'wezapps':
      return `<svg ${base}><path d="M4 8V4h4M20 16v4h-4"/><circle cx="7.5" cy="15.5" r="1.9" fill="currentColor" stroke="none"/><circle cx="12.5" cy="8.5" r="1.9" fill="currentColor" stroke="none"/><circle cx="17" cy="14" r="1.9" fill="currentColor" stroke="none"/><path d="M8.7 13.8l2.7-3.7M14 9.9l1.9 2.6M9.3 15.2l5.8-.9"/></svg>`;
    default:
      return `<svg ${base}><circle cx="12" cy="12" r="6"/></svg>`;
  }
}
