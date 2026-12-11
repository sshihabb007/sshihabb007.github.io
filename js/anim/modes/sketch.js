/* ==========================================================================
   Mode: Sketch — Quiet Crayon Doodle (WebGL no-op; visuals rendered via SVG)
   ========================================================================== */

const noop = () => ({
  update() {},
  setTheme() {},
  dispose() {}
});

export const hero = () => noop();
export const background = () => noop();
