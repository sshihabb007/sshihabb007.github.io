/* ==========================================================================
   2D Canvas Constellation Fallback (when WebGL is unavailable)
   ========================================================================== */
import { getAnimationMode, onAnimationModeChange, isDarkTheme, onThemeChange, prefersReducedMotion } from './core.js';

class Particle2D {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.x = Math.random() * w;
    this.y = Math.random() * h;
    this.vx = (Math.random() - 0.5) * 0.04;
    this.vy = (Math.random() - 0.5) * 0.04;
    this.r = 1.2 + Math.random() * 1.6;
  }

  update(dtMs) {
    const dt = Math.min(dtMs, 50);
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (this.x < 0 || this.x > this.w) this.vx *= -1;
    if (this.y < 0 || this.y > this.h) this.vy *= -1;
  }

  draw(ctx, color, alpha) {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function createNetworkFallback2D(container) {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {
    position: 'absolute',
    inset: '0',
    width: '100%',
    height: '100%',
    display: 'block',
    pointerEvents: 'none'
  });
  container.appendChild(canvas);

  const ctx2d = canvas.getContext('2d', { alpha: true });
  if (!ctx2d) {
    canvas.remove();
    return () => {};
  }

  const reduced = prefersReducedMotion();
  let dark = isDarkTheme();
  let mode = getAnimationMode();
  const unsubTheme = onThemeChange((isDark) => {
    dark = isDark;
    if (reduced) drawFrame(0);
  });
  const unsubMode = onAnimationModeChange((nextMode) => {
    mode = nextMode;
    if (reduced) drawFrame(0);
  });

  let nodes = [];
  const resize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const count = Math.max(40, Math.min(Math.floor((canvas.width * canvas.height) / 12000), 80));
    nodes = Array.from({ length: count }, () => new Particle2D(canvas.width, canvas.height));
    if (reduced) drawFrame(0);
  };

  let rafId = 0;
  let lastTs = performance.now();
  let paused = false;

  const drawFrame = (dtMs) => {
    ctx2d.clearRect(0, 0, canvas.width, canvas.height);
    const isWez = mode === 'wezapps';
    const wezDots = dark ? ['#4de2ff', '#8f7bff', '#ff1f6e'] : ['#2a1fd1', '#6366f1', '#db1a5e'];
    const wezLines = dark ? ['77, 226, 255', '143, 123, 255', '255, 31, 110'] : ['42, 31, 209', '99, 102, 241', '219, 26, 94'];
    const dotCol = dark ? '#94a3b8' : '#2563eb';
    const lineRgb = dark ? '148, 163, 184' : '37, 99, 235';
    const maxAlpha = dark ? (isWez ? 0.42 : 0.3) : 0.45;

    if (dtMs > 0) {
      for (const n of nodes) n.update(dtMs);
    }

    for (let i = 0; i < nodes.length; i++) {
      const ci = i % 3;
      const strokeRgb = isWez ? wezLines[ci] : lineRgb;
      const nodeCol = isWez ? wezDots[ci] : dotCol;
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].x - nodes[j].x;
        const dy = nodes[i].y - nodes[j].y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 19600) {
          const dist = Math.sqrt(d2);
          ctx2d.beginPath();
          ctx2d.moveTo(nodes[i].x, nodes[i].y);
          ctx2d.lineTo(nodes[j].x, nodes[j].y);
          const op = (1 - dist / 140) * maxAlpha;
          ctx2d.strokeStyle = `rgba(${strokeRgb}, ${op})`;
          ctx2d.lineWidth = dark ? 0.8 : 1.2;
          ctx2d.stroke();
        }
      }
      nodes[i].draw(ctx2d, nodeCol, isWez ? 0.88 : maxAlpha);
    }
    ctx2d.globalAlpha = 1;
  };

  const loop = (ts) => {
    if (paused) return;
    const dtMs = ts - lastTs;
    lastTs = ts;
    drawFrame(dtMs);
    rafId = requestAnimationFrame(loop);
  };

  const onVis = () => {
    if (reduced) return;
    if (document.hidden) {
      paused = true;
      cancelAnimationFrame(rafId);
    } else {
      paused = false;
      lastTs = performance.now();
      rafId = requestAnimationFrame(loop);
    }
  };

  resize();
  if (!reduced) {
    rafId = requestAnimationFrame(loop);
  }
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', onVis);

  return () => {
    paused = true;
    cancelAnimationFrame(rafId);
    unsubTheme();
    unsubMode();
    window.removeEventListener('resize', resize);
    document.removeEventListener('visibilitychange', onVis);
    canvas.remove();
  };
}
