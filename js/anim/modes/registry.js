/* ==========================================================================
   Dynamic Loader Registry for All 11 WebGL Animation Modes
   ========================================================================== */

const MODE_LOADERS = {
  galaxy: () => import('./galaxy.js'),
  neural: () => import('./neural.js'),
  code: () => import('./code.js'),
  waves: () => import('./waves.js'),
  warp: () => import('./warp.js'),
  tunnel: () => import('./tunnel.js'),
  pulse: () => import('./pulse.js'),
  thunder: () => import('./thunder.js'),
  wildfire: () => import('./wildfire.js'),
  sketch: () => import('./sketch.js'),
  wezapps: () => import('./wezapps.js')
};

export function loadModeModule(modeId) {
  const loader = MODE_LOADERS[modeId] || MODE_LOADERS.galaxy;
  return loader();
}
