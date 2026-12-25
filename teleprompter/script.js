(() => {
  'use strict';

  const STORAGE_KEY = 'shihab_teleprompter_v1';
  const SCHEMA_VERSION = 1;
  const MAX_SCRIPT_CHARS = 150000;
  const MAX_TITLE_CHARS = 100;
  const MAX_LIBRARY_ITEMS = 10;
  const MAX_IMPORT_BYTES = 2 * 1024 * 1024;
  const AUTOSAVE_DEBOUNCE_MS = 250;
  const UNDO_TIMEOUT_MS = 8000;
  const IDLE_HUD_MS = 2500;
  const PIP_TOOLBAR_IDLE_MS = 2200;
  const WPM_TARGET = 140;
  const REC_WARN_BYTES = 300 * 1024 * 1024;
  const SPEED_PRESET_MAP = [2, 6, 10, 15, 20, 26, 33, 41, 50];

  const DEFAULT_SCRIPT_ID = 'scr_default';
  const DEFAULT_SCRIPT_TITLE = 'Welcome Demo Script';
  const DEFAULT_SCRIPT_TEXT = [
    'Welcome to your free browser-based Online Teleprompter.',
    '',
    'Position the eye-line focus band directly beneath your webcam lens so your gaze stays naturally connected with your audience.',
    '',
    'Press Space to pause or resume scrolling at any time. Use the Up and Down arrow keys to fine-tune speed, or press 1 through 9 to jump straight to a speed preset.',
    '',
    'Click Float Always-On-Top (or press P) to pop this teleprompter above Zoom, Google Meet, Microsoft Teams, OBS Studio, PowerPoint, or other browser tabs. It continues scrolling smoothly even while you work in another window.',
    '',
    'Using a 45-degree beamsplitter glass rig? Press M for Horizontal Mirror or V for Vertical Flip — your controls stay readable while the script mirrors cleanly.',
    '',
    'Every edit, script title, scroll position, and color palette is saved automatically in your browser cache, and nothing ever leaves your device.'
  ].join('\n');

  const THEME_PRESETS = Object.freeze({
    'studio-dark': Object.freeze({ bgColor: '#09090b', textColor: '#f8fafc' }),
    'classic-white': Object.freeze({ bgColor: '#ffffff', textColor: '#0f172a' }),
    'high-yellow': Object.freeze({ bgColor: '#000000', textColor: '#facc15' }),
    'terminal-green': Object.freeze({ bgColor: '#000000', textColor: '#4ade80' }),
  });

  const FONT_FAMILIES = Object.freeze({
    inter: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    serif: "Georgia, 'Times New Roman', Cambria, serif",
    mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
    sans: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  });

  const DEFAULT_SETTINGS = Object.freeze({
    bgColor: '#09090b',
    textColor: '#f8fafc',
    themePreset: 'studio-dark',
    fontSize: 58,
    lineHeight: 1.55,
    marginPct: 5,
    speed: 10,
    align: 'center',
    mirrorX: false,
    mirrorY: false,
    showGuide: true,
    guidePosPct: 34,
    countdownSec: 3,
    fontFamily: 'inter',
  });

  const PIP_WINDOW_CSS = `
*, *::before, *::after { box-sizing: border-box; }
html, body {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: var(--tp-bg, #09090b);
  color: var(--tp-fg, #f8fafc);
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  user-select: none;
  -webkit-font-smoothing: antialiased;
}
.tp-pip-root {
  position: relative;
  width: 100%;
  height: 100%;
  background: var(--tp-bg, #09090b);
  color: var(--tp-fg, #f8fafc);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.tp-pip-bar {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 36px;
  z-index: 20;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 0 8px;
  background: rgba(9, 9, 11, 0.86);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.14);
  transition: opacity 0.22s ease;
  overflow-x: auto;
  scrollbar-width: none;
}
.tp-pip-bar::-webkit-scrollbar { display: none; }
.tp-pip-root.is-playing.is-bar-idle .tp-pip-bar {
  opacity: 0.08;
}
.tp-pip-root.is-playing.is-bar-idle .tp-pip-bar:hover,
.tp-pip-root.is-playing.is-bar-idle .tp-pip-bar:focus-within {
  opacity: 1;
}
.tp-pip-btn {
  appearance: none;
  border: 1px solid rgba(255, 255, 255, 0.18);
  background: rgba(255, 255, 255, 0.08);
  color: #f8fafc;
  font-size: 11px;
  font-weight: 600;
  line-height: 1;
  height: 24px;
  padding: 0 7px;
  border-radius: 6px;
  cursor: pointer;
  white-space: nowrap;
  flex: 0 0 auto;
}
.tp-pip-btn:hover { background: rgba(255, 255, 255, 0.18); }
.tp-pip-btn.is-primary {
  background: #2563eb;
  border-color: #3b82f6;
}
.tp-pip-btn.is-primary:hover { background: #1d4ed8; }
.tp-pip-btn.is-active {
  background: rgba(59, 130, 246, 0.35);
  border-color: #60a5fa;
}
.tp-pip-readout {
  font-size: 11px;
  font-weight: 700;
  color: #e2e8f0;
  min-width: 24px;
  text-align: center;
  flex: 0 0 auto;
}
.tp-pip-sep {
  width: 1px;
  height: 16px;
  background: rgba(255, 255, 255, 0.18);
  margin: 0 2px;
  flex: 0 0 auto;
}
.tp-pip-spacer { flex: 1 1 auto; }
.tp-pip-note {
  position: absolute;
  bottom: 6px;
  left: 8px;
  right: 8px;
  z-index: 25;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 5px 10px;
  border-radius: 6px;
  background: rgba(15, 23, 42, 0.92);
  border: 1px solid rgba(250, 204, 21, 0.45);
  color: #fef08a;
  font-size: 11px;
  line-height: 1.3;
}
.tp-pip-note[hidden] { display: none; }
.tp-pip-note-close {
  appearance: none;
  border: none;
  background: transparent;
  color: #fef08a;
  font-size: 14px;
  line-height: 1;
  cursor: pointer;
  padding: 0 4px;
}
.tp-pip-viewport {
  position: relative;
  flex: 1 1 auto;
  width: 100%;
  height: 100%;
  overflow: hidden;
  cursor: pointer;
}
.tp-pip-guide {
  position: absolute;
  left: 0;
  right: 0;
  top: var(--tp-guide-pos, 34%);
  height: 1.45em;
  font-size: var(--tp-font-size, 42px);
  transform: translateY(-20%);
  background: rgba(59, 130, 246, 0.14);
  border-top: 1px solid rgba(59, 130, 246, 0.48);
  border-bottom: 1px solid rgba(59, 130, 246, 0.48);
  pointer-events: none;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 6px;
}
.tp-pip-guide::before {
  content: '\\25B8';
  color: #60a5fa;
  font-size: 18px;
  line-height: 1;
}
.tp-pip-guide::after {
  content: '\\25C2';
  color: #60a5fa;
  font-size: 18px;
  line-height: 1;
}
.tp-pip-root.is-guide-hidden .tp-pip-guide { display: none; }
.tp-pip-mirror {
  width: 100%;
  height: 100%;
  overflow: hidden;
  transform-origin: center center;
}
.tp-pip-track {
  width: 100%;
  will-change: transform;
  transform: translate3d(0, 0, 0);
  padding-top: 34vh;
  padding-bottom: 85vh;
}
.tp-pip-text {
  margin: 0;
  white-space: pre-wrap;
  overflow-wrap: break-word;
  word-break: break-word;
  font-size: var(--tp-font-size, 42px);
  line-height: var(--tp-line-height, 1.55);
  text-align: var(--tp-align, left);
  font-family: var(--tp-font-family, sans-serif);
  font-weight: 600;
  padding-left: var(--tp-margin-pct, 5%);
  padding-right: var(--tp-margin-pct, 5%);
  color: var(--tp-fg, #f8fafc);
}
.tp-pip-countdown {
  position: absolute;
  inset: 0;
  z-index: 30;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.52);
  color: #ffffff;
  font-size: 72px;
  font-weight: 800;
  text-shadow: 0 4px 20px rgba(0, 0, 0, 0.72);
  pointer-events: none;
}
.tp-pip-countdown[hidden] { display: none !important; }
`;

  function clampNumber(value, min, max, fallback) {
    const num = typeof value === 'number' ? value : Number(value);
    if (!Number.isFinite(num)) return fallback;
    return Math.min(max, Math.max(min, num));
  }

  function sanitizeHexColor(value, fallback) {
    if (typeof value !== 'string') return fallback;
    const trimmed = value.trim();
    if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed.toLowerCase();
    if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
      const r = trimmed[1];
      const g = trimmed[2];
      const b = trimmed[3];
      return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
    }
    return fallback;
  }

  function sanitizeAlign(value) {
    return value === 'left' || value === 'center' || value === 'right' ? value : DEFAULT_SETTINGS.align;
  }

  function sanitizeCountdown(value) {
    const num = Number(value);
    return num === 0 || num === 3 || num === 5 ? num : DEFAULT_SETTINGS.countdownSec;
  }

  function sanitizeFontFamily(value) {
    return Object.prototype.hasOwnProperty.call(FONT_FAMILIES, value) ? value : DEFAULT_SETTINGS.fontFamily;
  }

  function sanitizeThemePreset(value, bgColor, textColor) {
    if (typeof value === 'string' && Object.prototype.hasOwnProperty.call(THEME_PRESETS, value)) {
      const preset = THEME_PRESETS[value];
      if (preset.bgColor === bgColor && preset.textColor === textColor) return value;
    }
    const keys = Object.keys(THEME_PRESETS);
    for (let i = 0; i < keys.length; i += 1) {
      const key = keys[i];
      if (THEME_PRESETS[key].bgColor === bgColor && THEME_PRESETS[key].textColor === textColor) {
        return key;
      }
    }
    return 'custom';
  }

  function sanitizeText(value) {
    if (typeof value !== 'string') return '';
    const normalized = value.replace(/\r\n?/g, '\n');
    return normalized.length > MAX_SCRIPT_CHARS ? normalized.slice(0, MAX_SCRIPT_CHARS) : normalized;
  }

  function sanitizeTitle(value) {
    if (typeof value !== 'string') return '';
    return value.slice(0, MAX_TITLE_CHARS);
  }

  function countWords(text) {
    const trimmed = text.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }

  function generateScriptId() {
    const rand = Math.random().toString(36).slice(2, 6);
    return `scr_${Date.now()}_${rand}`;
  }

  function speedToPxPerSec(speed) {
    const s = clampNumber(speed, 1, 50, DEFAULT_SETTINGS.speed);
    return 10 + Math.pow((s - 1) / 49, 1.35) * 410;
  }

  function formatClockTime(timestamp) {
    const d = new Date(timestamp);
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    const ss = String(d.getSeconds()).padStart(2, '0');
    return `${hh}:${mm}:${ss}`;
  }

  function formatDuration(totalSeconds) {
    const safeSec = Math.max(0, Math.round(totalSeconds));
    const hrs = Math.floor(safeSec / 3600);
    const mins = Math.floor((safeSec % 3600) / 60);
    const secs = safeSec % 60;
    if (hrs > 0) {
      return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function formatEta(words) {
    if (words <= 0) return '~0:00 read';
    const sec = Math.max(1, Math.round((words / WPM_TARGET) * 60));
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `~${mins}:${String(rem).padStart(2, '0')} read`;
  }

  function formatMegabytes(bytes) {
    return `${(Math.max(0, bytes) / (1024 * 1024)).toFixed(1)} MB`;
  }

  function formatTimestampForFilename(date) {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    const hh = String(date.getHours()).padStart(2, '0');
    const mi = String(date.getMinutes()).padStart(2, '0');
    const ss = String(date.getSeconds()).padStart(2, '0');
    return `${yyyy}${mm}${dd}-${hh}${mi}${ss}`;
  }

  function slugifyFilename(title) {
    const base = (title || 'teleprompter-script')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60);
    return base || 'teleprompter-script';
  }

  function cloneLibrary(library) {
    return library.map((item) => ({
      id: item.id,
      title: item.title,
      text: item.text,
      updatedAt: item.updatedAt,
      wordCount: item.wordCount,
    }));
  }

  function sanitizeSettings(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    const bgColor = sanitizeHexColor(src.bgColor, DEFAULT_SETTINGS.bgColor);
    const textColor = sanitizeHexColor(src.textColor, DEFAULT_SETTINGS.textColor);
    return {
      bgColor,
      textColor,
      themePreset: sanitizeThemePreset(src.themePreset, bgColor, textColor),
      fontSize: Math.round(clampNumber(src.fontSize, 18, 180, DEFAULT_SETTINGS.fontSize)),
      lineHeight: Number(clampNumber(src.lineHeight, 1.2, 2.2, DEFAULT_SETTINGS.lineHeight).toFixed(2)),
      marginPct: Math.round(clampNumber(src.marginPct, 0, 40, DEFAULT_SETTINGS.marginPct)),
      speed: Math.round(clampNumber(src.speed, 1, 50, DEFAULT_SETTINGS.speed)),
      align: sanitizeAlign(src.align),
      mirrorX: Boolean(src.mirrorX),
      mirrorY: Boolean(src.mirrorY),
      showGuide: typeof src.showGuide === 'boolean' ? src.showGuide : DEFAULT_SETTINGS.showGuide,
      guidePosPct: Math.round(clampNumber(src.guidePosPct, 15, 60, DEFAULT_SETTINGS.guidePosPct)),
      countdownSec: sanitizeCountdown(src.countdownSec),
      fontFamily: sanitizeFontFamily(src.fontFamily),
    };
  }

  function sanitizeLibrary(rawList) {
    if (!Array.isArray(rawList)) return [];
    const seen = new Set();
    const clean = [];
    for (let i = 0; i < rawList.length && clean.length < MAX_LIBRARY_ITEMS; i += 1) {
      const entry = rawList[i];
      if (!entry || typeof entry !== 'object') continue;
      const id = typeof entry.id === 'string' && entry.id.trim() ? entry.id.trim().slice(0, 64) : generateScriptId();
      if (seen.has(id)) continue;
      seen.add(id);
      const text = sanitizeText(typeof entry.text === 'string' ? entry.text : '');
      const title = sanitizeTitle(typeof entry.title === 'string' ? entry.title : 'Untitled Script') || 'Untitled Script';
      const updatedAt = Number.isFinite(Number(entry.updatedAt)) ? Number(entry.updatedAt) : Date.now();
      clean.push({
        id,
        title,
        text,
        updatedAt,
        wordCount: countWords(text),
      });
    }
    return clean;
  }

  function createDefaultState() {
    const now = Date.now();
    return {
      version: SCHEMA_VERSION,
      updatedAt: now,
      activeScriptId: DEFAULT_SCRIPT_ID,
      active: {
        title: DEFAULT_SCRIPT_TITLE,
        text: DEFAULT_SCRIPT_TEXT,
        scrollProgress: 0,
        resumeScroll: true,
      },
      settings: sanitizeSettings(DEFAULT_SETTINGS),
      library: [
        {
          id: DEFAULT_SCRIPT_ID,
          title: DEFAULT_SCRIPT_TITLE,
          text: DEFAULT_SCRIPT_TEXT,
          updatedAt: now,
          wordCount: countWords(DEFAULT_SCRIPT_TEXT),
        },
      ],
    };
  }

  function parsePersistedState(rawJson) {
    if (typeof rawJson !== 'string' || !rawJson.trim()) return null;
    try {
      const parsed = JSON.parse(rawJson);
      if (!parsed || typeof parsed !== 'object' || !parsed.active || typeof parsed.active.text !== 'string') {
        return null;
      }
      const library = sanitizeLibrary(parsed.library);
      const activeText = sanitizeText(parsed.active.text);
      const activeTitle = sanitizeTitle(typeof parsed.active.title === 'string' ? parsed.active.title : '');
      const activeScriptId = typeof parsed.activeScriptId === 'string' && library.some((s) => s.id === parsed.activeScriptId)
        ? parsed.activeScriptId
        : null;
      const updatedAt = Number.isFinite(Number(parsed.updatedAt)) ? Number(parsed.updatedAt) : Date.now();
      return {
        version: SCHEMA_VERSION,
        updatedAt,
        activeScriptId,
        active: {
          title: activeTitle,
          text: activeText,
          scrollProgress: clampNumber(parsed.active.scrollProgress, 0, 1, 0),
          resumeScroll: typeof parsed.active.resumeScroll === 'boolean' ? parsed.active.resumeScroll : true,
        },
        settings: sanitizeSettings(parsed.settings),
        library,
      };
    } catch (_err) {
      return null;
    }
  }

  function isEditableElement(el) {
    if (!el || el.nodeType !== 1) return false;
    const tag = el.tagName.toLowerCase();
    return tag === 'input' || tag === 'textarea' || tag === 'select' || Boolean(el.isContentEditable);
  }

  function setButtonLabel(button, label, swapIconPair) {
    if (!button) return;
    if (swapIconPair) {
      const icon = button.querySelector('i');
      if (icon) {
        icon.classList.remove(swapIconPair[0], swapIconPair[1]);
        icon.classList.add(swapIconPair[2]);
      }
    }
    const span = button.querySelector('span');
    if (span) {
      span.textContent = label;
    } else if (!button.classList.contains('shihab_tp_btn--icon')) {
      let textNode = null;
      for (let i = 0; i < button.childNodes.length; i += 1) {
        const node = button.childNodes[i];
        if (node.nodeType === 3 && node.nodeValue && node.nodeValue.trim()) {
          textNode = node;
          break;
        }
      }
      if (textNode) {
        textNode.nodeValue = ` ${label}`;
      } else if (!button.querySelector('i, svg')) {
        button.textContent = label;
      }
    }
    button.setAttribute('aria-label', label);
  }

  function createBackgroundTicker(onTick) {
    let worker = null;
    let fallbackId = null;

    function stop() {
      if (worker) {
        try { worker.postMessage('stop'); } catch (_e) {}
        try { worker.terminate(); } catch (_e) {}
        worker = null;
      }
      if (fallbackId !== null) {
        window.clearInterval(fallbackId);
        fallbackId = null;
      }
    }

    try {
      const workerSource = [
        'var timerId = setInterval(function () { self.postMessage(Date.now()); }, 33);',
        'self.onmessage = function (ev) {',
        '  if (ev && ev.data === "stop") { clearInterval(timerId); self.close(); }',
        '};',
      ].join('\n');
      const blob = new Blob([workerSource], { type: 'application/javascript' });
      const blobUrl = URL.createObjectURL(blob);
      worker = new Worker(blobUrl);
      URL.revokeObjectURL(blobUrl);
      worker.onmessage = (ev) => {
        onTick(typeof ev.data === 'number' ? ev.data : Date.now());
      };
      worker.onerror = () => {
        stop();
        fallbackId = window.setInterval(() => onTick(Date.now()), 33);
      };
    } catch (_err) {
      fallbackId = window.setInterval(() => onTick(Date.now()), 33);
    }

    return { stop };
  }

  class CanvasPrompterRenderer {
    constructor(width, height) {
      this.width = width;
      this.height = height;
      this.canvas = document.createElement('canvas');
      this.canvas.width = width;
      this.canvas.height = height;
      this.ctx = this.canvas.getContext('2d', { alpha: false });
      this.cacheKey = '';
      this.lines = [];
      this.lineHeightPx = 64;
      this.padTop = Math.round(height * 0.34);
      this.padBottom = Math.round(height * 0.72);
      this.padX = 40;
      this.fontPx = 44;
      this.fontSpec = '';
      this.maxScrollY = 0;
    }

    ensureLayout(text, settings) {
      const scaledFontPx = Math.round(clampNumber(settings.fontSize * 1.45, 28, 160, 68));
      const fontStack = FONT_FAMILIES[settings.fontFamily] || FONT_FAMILIES.inter;
      const key = `${text.length}\0${scaledFontPx}\0${settings.lineHeight}\0${settings.marginPct}\0${settings.guidePosPct}\0${settings.fontFamily}\0${text}`;
      if (key === this.cacheKey) return;

      this.cacheKey = key;
      this.fontPx = scaledFontPx;
      this.lineHeightPx = Math.round(scaledFontPx * settings.lineHeight);
      this.padX = Math.round(28 + (settings.marginPct / 100) * (this.width * 0.42));
      this.padTop = Math.round(this.height * (settings.guidePosPct / 100));
      this.padBottom = Math.round(this.height * 0.75);
      this.fontSpec = `600 ${scaledFontPx}px ${fontStack}`;

      const ctx = this.ctx;
      ctx.font = this.fontSpec;
      const maxWidth = Math.max(120, this.width - this.padX * 2);
      const paragraphs = (text || 'Paste or type your script in the editor.').split('\n');
      const wrapped = [];

      for (let p = 0; p < paragraphs.length; p += 1) {
        const para = paragraphs[p];
        if (!para.trim()) {
          wrapped.push('');
          continue;
        }
        const words = para.split(/\s+/);
        let line = '';
        for (let w = 0; w < words.length; w += 1) {
          const word = words[w];
          const candidate = line ? `${line} ${word}` : word;
          if (ctx.measureText(candidate).width <= maxWidth) {
            line = candidate;
            continue;
          }
          if (line) {
            wrapped.push(line);
            line = '';
          }
          if (ctx.measureText(word).width <= maxWidth) {
            line = word;
            continue;
          }
          let chunk = '';
          for (let c = 0; c < word.length; c += 1) {
            const nextChunk = chunk + word[c];
            if (chunk && ctx.measureText(nextChunk).width > maxWidth) {
              wrapped.push(chunk);
              chunk = word[c];
            } else {
              chunk = nextChunk;
            }
          }
          line = chunk;
        }
        if (line) wrapped.push(line);
      }

      this.lines = wrapped;
      const totalHeight = this.padTop + this.lines.length * this.lineHeightPx + this.padBottom;
      this.maxScrollY = Math.max(0, totalHeight - this.height);
    }

    renderFrame(text, settings, progress, isPlaying, countdownSec, keepaliveToggle) {
      this.ensureLayout(text, settings);
      const ctx = this.ctx;
      const W = this.width;
      const H = this.height;
      const scrollY = clampNumber(progress, 0, 1, 0) * this.maxScrollY;

      ctx.fillStyle = settings.bgColor;
      ctx.fillRect(0, 0, W, H);

      ctx.save();
      if (settings.mirrorX || settings.mirrorY) {
        ctx.translate(settings.mirrorX ? W : 0, settings.mirrorY ? H : 0);
        ctx.scale(settings.mirrorX ? -1 : 1, settings.mirrorY ? -1 : 1);
      }

      ctx.font = this.fontSpec;
      ctx.fillStyle = settings.textColor;
      ctx.textBaseline = 'top';
      ctx.textAlign = settings.align;

      let textX = this.padX;
      if (settings.align === 'center') textX = W / 2;
      else if (settings.align === 'right') textX = W - this.padX;

      const firstIdx = Math.max(0, Math.floor((scrollY - this.padTop - this.lineHeightPx) / this.lineHeightPx));
      const lastIdx = Math.min(this.lines.length - 1, Math.ceil((scrollY - this.padTop + H + this.lineHeightPx) / this.lineHeightPx));

      for (let i = firstIdx; i <= lastIdx; i += 1) {
        const line = this.lines[i];
        if (!line) continue;
        const y = this.padTop + i * this.lineHeightPx - scrollY;
        ctx.fillText(line, textX, y);
      }
      ctx.restore();

      if (settings.showGuide) {
        const guideY = Math.round(H * (settings.guidePosPct / 100));
        const bandTop = Math.max(0, guideY - Math.round(this.lineHeightPx * 0.14));
        const bandHeight = Math.round(this.lineHeightPx * 1.24);

        const topGrad = ctx.createLinearGradient(0, 0, 0, Math.max(1, bandTop));
        topGrad.addColorStop(0, 'rgba(0, 0, 0, 0.32)');
        topGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = topGrad;
        ctx.fillRect(0, 0, W, bandTop);

        const bottomStart = Math.min(H, bandTop + bandHeight);
        const botGrad = ctx.createLinearGradient(0, bottomStart, 0, H);
        botGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
        botGrad.addColorStop(1, 'rgba(0, 0, 0, 0.36)');
        ctx.fillStyle = botGrad;
        ctx.fillRect(0, bottomStart, W, H - bottomStart);

        ctx.fillStyle = 'rgba(59, 130, 246, 0.14)';
        ctx.fillRect(0, bandTop, W, bandHeight);
        ctx.fillStyle = 'rgba(59, 130, 246, 0.55)';
        ctx.fillRect(0, bandTop, W, 2);
        ctx.fillRect(0, bandTop + bandHeight - 2, W, 2);

        const midY = bandTop + bandHeight / 2;
        ctx.fillStyle = '#60a5fa';
        ctx.beginPath();
        ctx.moveTo(8, midY - 12);
        ctx.lineTo(24, midY);
        ctx.lineTo(8, midY + 12);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(W - 8, midY - 12);
        ctx.lineTo(W - 24, midY);
        ctx.lineTo(W - 8, midY + 12);
        ctx.closePath();
        ctx.fill();
      }

      if (countdownSec > 0) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.58)';
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#ffffff';
        ctx.font = '800 160px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(countdownSec), W / 2, H / 2);
      } else if (!isPlaying) {
        const pillW = 148;
        const pillH = 42;
        const pillX = W - pillW - 22;
        const pillY = 18;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.84)';
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(pillX, pillY, pillW, pillH, 10) : ctx.rect(pillX, pillY, pillW, pillH);
        ctx.fill();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#f8fafc';
        ctx.font = '700 22px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('PAUSED', pillX + pillW / 2, pillY + pillH / 2 + 1);
      }

      if (!isPlaying) {
        ctx.fillStyle = keepaliveToggle ? 'rgba(255, 255, 255, 0.01)' : 'rgba(0, 0, 0, 0.01)';
        ctx.fillRect(0, 0, 1, 1);
      }
    }
  }

  function initTeleprompter() {
    const app = document.getElementById('shihab_tp_app');
    if (!app) return;

    const els = {
      app,
      toggleEditor: document.getElementById('shihab_tp_toggle_editor'),
      floatPip: document.getElementById('shihab_tp_float_pip'),
      pipBadge: document.getElementById('shihab_tp_pip_badge'),
      fullscreen: document.getElementById('shihab_tp_fullscreen'),
      recordOpen: document.getElementById('shihab_tp_record_open'),
      shortcutsBtn: document.getElementById('shihab_tp_shortcuts_btn'),

      editorPanel: document.getElementById('shihab_tp_editor_panel'),
      scriptSelect: document.getElementById('shihab_tp_script_select'),
      scriptTitle: document.getElementById('shihab_tp_script_title'),
      saveNew: document.getElementById('shihab_tp_save_new'),
      deleteScript: document.getElementById('shihab_tp_delete_script'),
      importBtn: document.getElementById('shihab_tp_import_btn'),
      importFile: document.getElementById('shihab_tp_import_file'),
      exportBtn: document.getElementById('shihab_tp_export_btn'),
      sampleBtn: document.getElementById('shihab_tp_sample_btn'),
      clearBtn: document.getElementById('shihab_tp_clear_btn'),
      textarea: document.getElementById('shihab_tp_textarea'),
      saveStatus: document.getElementById('shihab_tp_save_status'),
      storageBanner: document.getElementById('shihab_tp_storage_banner'),
      storageBannerMsg: document.getElementById('shihab_tp_storage_banner_msg'),
      reloadTabBtn: document.getElementById('shihab_tp_reload_tab_btn'),
      statWords: document.getElementById('shihab_tp_stat_words'),
      statChars: document.getElementById('shihab_tp_stat_chars'),
      statEta: document.getElementById('shihab_tp_stat_eta'),

      stage: document.getElementById('shihab_tp_stage'),
      toolbar: document.getElementById('shihab_tp_toolbar'),
      playBtn: document.getElementById('shihab_tp_play'),
      resetBtn: document.getElementById('shihab_tp_reset'),
      alignLeft: document.getElementById('shihab_tp_align_left'),
      alignCenter: document.getElementById('shihab_tp_align_center'),
      alignRight: document.getElementById('shihab_tp_align_right'),
      mirrorXBtn: document.getElementById('shihab_tp_mirror_x'),
      mirrorYBtn: document.getElementById('shihab_tp_mirror_y'),
      drawerToggle: document.getElementById('shihab_tp_drawer_toggle'),
      controlsDrawer: document.getElementById('shihab_tp_controls_drawer'),
      bgColor: document.getElementById('shihab_tp_bg_color'),
      textColor: document.getElementById('shihab_tp_text_color'),
      presetBtns: Array.from(app.querySelectorAll('[data-tp-preset]')),
      fontSize: document.getElementById('shihab_tp_font_size'),
      fontSizeVal: document.getElementById('shihab_tp_font_size_val'),
      margin: document.getElementById('shihab_tp_margin'),
      marginVal: document.getElementById('shihab_tp_margin_val'),
      speed: document.getElementById('shihab_tp_speed'),
      speedVal: document.getElementById('shihab_tp_speed_val'),
      lineHeight: document.getElementById('shihab_tp_line_height'),
      lineHeightVal: document.getElementById('shihab_tp_line_height_val'),
      fontFamily: document.getElementById('shihab_tp_font_family'),
      guideToggle: document.getElementById('shihab_tp_guide_toggle'),
      guidePos: document.getElementById('shihab_tp_guide_pos'),
      guidePosVal: document.getElementById('shihab_tp_guide_pos_val'),
      countdown: document.getElementById('shihab_tp_countdown'),
      stagePip: document.getElementById('shihab_tp_stage_pip'),
      stageFs: document.getElementById('shihab_tp_stage_fs'),

      progressWrap: document.getElementById('shihab_tp_progress_wrap'),
      progressBar: document.getElementById('shihab_tp_progress_bar'),
      progressPct: document.getElementById('shihab_tp_progress_pct'),
      remainingTime: document.getElementById('shihab_tp_remaining_time'),

      viewport: document.getElementById('shihab_tp_viewport'),
      guideBand: document.getElementById('shihab_tp_guide_band'),
      mirrorLayer: document.getElementById('shihab_tp_mirror_layer'),
      track: document.getElementById('shihab_tp_track'),
      text: document.getElementById('shihab_tp_text'),
      countdownOverlay: document.getElementById('shihab_tp_countdown_overlay'),
      countdownNum: document.getElementById('shihab_tp_countdown_num'),

      recPanel: document.getElementById('shihab_tp_rec_panel'),
      recPreview: document.getElementById('shihab_tp_rec_preview'),
      recStatus: document.getElementById('shihab_tp_rec_status'),
      recSize: document.getElementById('shihab_tp_rec_size'),
      recCamSelect: document.getElementById('shihab_tp_rec_cam_select'),
      recMicSelect: document.getElementById('shihab_tp_rec_mic_select'),
      recSyncStart: document.getElementById('shihab_tp_rec_sync_start'),
      recMirrorPreview: document.getElementById('shihab_tp_rec_mirror_preview'),
      recMuteBtn: document.getElementById('shihab_tp_rec_mute_btn'),
      recCollapseBtn: document.getElementById('shihab_tp_rec_collapse_btn'),
      recStartBtn: document.getElementById('shihab_tp_rec_start_btn'),
      recPauseBtn: document.getElementById('shihab_tp_rec_pause_btn'),
      recCloseBtn: document.getElementById('shihab_tp_rec_close_btn'),
      recError: document.getElementById('shihab_tp_rec_error'),
      recDownloadBar: document.getElementById('shihab_tp_rec_download_bar'),
      recDownloadLink: document.getElementById('shihab_tp_rec_download_link'),
      recDownloadMeta: document.getElementById('shihab_tp_rec_download_meta'),
      recDiscardBtn: document.getElementById('shihab_tp_rec_discard_btn'),

      pipCard: document.getElementById('shihab_tp_pip_card'),
      pipPopupFallbackBtn: document.getElementById('shihab_tp_pip_popup_fallback_btn'),
      pipCardClose: document.getElementById('shihab_tp_pip_card_close'),
      pipVideo: document.getElementById('shihab_tp_pip_video'),

      toast: document.getElementById('shihab_tp_toast'),
      toastMsg: document.getElementById('shihab_tp_toast_msg'),
      toastUndo: document.getElementById('shihab_tp_toast_undo'),

      shortcutsModal: document.getElementById('shihab_tp_shortcuts_modal'),
      shortcutsClose: document.getElementById('shihab_tp_shortcuts_close'),
    };

    const alignButtons = [els.alignLeft, els.alignCenter, els.alignRight].filter(Boolean);

    let restoredFromCache = false;
    let storageUnavailable = false;
    let isDirty = false;
    let saveTimer = null;
    let pendingCrossTabState = null;

    let toastTimer = null;
    let activeUndoHandler = null;

    let state = (() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        const parsed = parsePersistedState(raw);
        if (parsed) {
          restoredFromCache = true;
          return parsed;
        }
      } catch (_err) {
        storageUnavailable = true;
      }
      return createDefaultState();
    })();

    function showToast(message, undoHandler) {
      if (!els.toast || !els.toastMsg) return;
      window.clearTimeout(toastTimer);
      activeUndoHandler = typeof undoHandler === 'function' ? undoHandler : null;
      els.toastMsg.textContent = message;
      if (els.toastUndo) {
        els.toastUndo.hidden = !activeUndoHandler;
      }
      els.toast.hidden = false;
      toastTimer = window.setTimeout(hideToast, activeUndoHandler ? UNDO_TIMEOUT_MS : 3600);
    }

    function hideToast() {
      window.clearTimeout(toastTimer);
      toastTimer = null;
      activeUndoHandler = null;
      if (els.toastUndo) els.toastUndo.hidden = true;
      if (els.toast) els.toast.hidden = true;
    }

    if (els.toastUndo) {
      els.toastUndo.addEventListener('click', () => {
        const handler = activeUndoHandler;
        hideToast();
        if (handler) handler();
      });
    }

    function showStorageBanner(message, allowReload) {
      if (!els.storageBanner || !els.storageBannerMsg) return;
      els.storageBannerMsg.textContent = message;
      if (els.reloadTabBtn) {
        els.reloadTabBtn.hidden = !allowReload;
      }
      els.storageBanner.hidden = false;
    }

    function hideStorageBanner() {
      if (!els.storageBanner) return;
      els.storageBanner.hidden = true;
      if (els.reloadTabBtn) els.reloadTabBtn.hidden = true;
    }

    function syncActiveSlotInLibrary() {
      if (!state.activeScriptId) return;
      const slot = state.library.find((item) => item.id === state.activeScriptId);
      if (!slot) return;
      slot.title = state.active.title.trim() || 'Untitled Script';
      slot.text = state.active.text;
      slot.updatedAt = state.updatedAt;
      slot.wordCount = countWords(state.active.text);
    }

    function setSaveStatus(label) {
      if (els.saveStatus) {
        els.saveStatus.textContent = label;
      }
    }

    function writeStorageNow() {
      if (saveTimer !== null) {
        window.clearTimeout(saveTimer);
        saveTimer = null;
      }
      state.updatedAt = Date.now();
      syncActiveSlotInLibrary();

      const payload = {
        version: SCHEMA_VERSION,
        updatedAt: state.updatedAt,
        activeScriptId: state.activeScriptId,
        active: {
          title: state.active.title,
          text: state.active.text,
          scrollProgress: Number(clampNumber(state.active.scrollProgress, 0, 1, 0).toFixed(6)),
          resumeScroll: Boolean(state.active.resumeScroll),
        },
        settings: sanitizeSettings(state.settings),
        library: cloneLibrary(state.library),
      };

      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
        isDirty = false;
        if (storageUnavailable) {
          storageUnavailable = false;
          if (!pendingCrossTabState) hideStorageBanner();
        }
        setSaveStatus(`Saved ${formatClockTime(state.updatedAt)}`);
      } catch (_err) {
        storageUnavailable = true;
        isDirty = false;
        setSaveStatus('In-memory only');
        showStorageBanner(
          'Browser storage is full or unavailable — changes are kept for this session. Export .txt to back up your script.',
          false
        );
      }
    }

    function scheduleSave() {
      isDirty = true;
      if (!storageUnavailable) {
        setSaveStatus('Saving...');
      }
      if (saveTimer !== null) {
        window.clearTimeout(saveTimer);
      }
      saveTimer = window.setTimeout(writeStorageNow, AUTOSAVE_DEBOUNCE_MS);
    }

    function flushIfDirty() {
      if (isDirty || saveTimer !== null) {
        writeStorageNow();
      }
    }

    function captureUndoSnapshot() {
      return {
        activeScriptId: state.activeScriptId,
        active: {
          title: state.active.title,
          text: state.active.text,
          scrollProgress: state.active.scrollProgress,
          resumeScroll: state.active.resumeScroll,
        },
        library: cloneLibrary(state.library),
      };
    }

    function restoreUndoSnapshot(snapshot) {
      engine.pause();
      state.activeScriptId = snapshot.activeScriptId;
      state.active = {
        title: snapshot.active.title,
        text: snapshot.active.text,
        scrollProgress: clampNumber(snapshot.active.scrollProgress, 0, 1, 0),
        resumeScroll: snapshot.active.resumeScroll,
      };
      state.library = cloneLibrary(snapshot.library);
      syncEditorInputsFromState();
      renderLibrarySelect();
      engine.syncScriptText();
      engine.setProgress(state.active.scrollProgress, false);
      scheduleSave();
      showToast('Restored previous script.');
    }

    const wakeLockController = (() => {
      let sentinel = null;
      let acquiring = false;

      function shouldHold() {
        return engine.isPlaying || recorder.isRecording();
      }

      async function sync() {
        const supported = Boolean(
          typeof navigator !== 'undefined' &&
          'wakeLock' in navigator &&
          navigator.wakeLock &&
          typeof navigator.wakeLock.request === 'function'
        );
        if (!supported) return;

        if (shouldHold()) {
          if (sentinel || acquiring || document.visibilityState !== 'visible') return;
          acquiring = true;
          try {
            const acquired = await navigator.wakeLock.request('screen');
            if (!shouldHold()) {
              acquired.release().catch(() => {});
            } else {
              sentinel = acquired;
              sentinel.addEventListener('release', () => {
                if (sentinel === acquired) sentinel = null;
              });
            }
          } catch (_err) {
          } finally {
            acquiring = false;
          }
        } else if (sentinel) {
          const current = sentinel;
          sentinel = null;
          current.release().catch(() => {});
        }
      }

      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          sync();
        }
      });

      return { sync };
    })();

    const idleHudController = (() => {
      let timerId = null;

      function isStageFullscreen() {
        const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
        return Boolean(fsEl && els.stage && (fsEl === els.stage || els.stage.contains(fsEl)));
      }

      function clearIdle() {
        if (timerId !== null) {
          window.clearTimeout(timerId);
          timerId = null;
        }
        els.app.classList.remove('shihab_tp_idle_hud');
        if (els.stage) els.stage.classList.remove('shihab_tp_idle_hud');
      }

      function schedule() {
        clearIdle();
        if (isStageFullscreen() && engine.isPlaying) {
          timerId = window.setTimeout(() => {
            if (isStageFullscreen() && engine.isPlaying) {
              els.app.classList.add('shihab_tp_idle_hud');
              if (els.stage) els.stage.classList.add('shihab_tp_idle_hud');
            }
          }, IDLE_HUD_MS);
        }
      }

      function onActivity() {
        schedule();
      }

      if (els.stage) {
        els.stage.addEventListener('mousemove', onActivity, { passive: true });
        els.stage.addEventListener('mousedown', onActivity, { passive: true });
        els.stage.addEventListener('touchstart', onActivity, { passive: true });
      }

      return { isStageFullscreen, schedule, clearIdle };
    })();

    const engine = (() => {
      let isPlaying = false;
      let scrollY = 0;
      let maxScrollY = 0;
      let rafId = null;
      let lastFrameTs = 0;
      let externalClockActive = false;
      let countdownRemaining = 0;
      let countdownTimer = null;
      let countdownOnComplete = null;
      let lastProgressSaveMs = 0;
      let isDraggingProgress = false;

      function measureMaxScroll() {
        if (!els.viewport || !els.track) {
          maxScrollY = 0;
          return 0;
        }
        const viewportH = els.viewport.clientHeight || 0;
        const trackH = els.track.scrollHeight || 0;
        maxScrollY = Math.max(0, trackH - viewportH);
        return maxScrollY;
      }

      function applyTransform() {
        if (els.track) {
          els.track.style.transform = `translate3d(0, ${-scrollY.toFixed(2)}px, 0)`;
        }
      }

      function updateProgressUI() {
        const progress = maxScrollY > 0 ? clampNumber(scrollY / maxScrollY, 0, 1, 0) : 0;
        state.active.scrollProgress = progress;

        if (els.progressBar && !isDraggingProgress) {
          els.progressBar.value = String(Math.round(progress * 1000));
        }
        if (els.progressPct) {
          els.progressPct.textContent = `${Math.round(progress * 100)}%`;
        }
        if (els.remainingTime) {
          const remainingPx = Math.max(0, maxScrollY - scrollY);
          const pxPerSec = speedToPxPerSec(state.settings.speed);
          const remSec = remainingPx / Math.max(1, pxPerSec);
          els.remainingTime.textContent = `${formatDuration(remSec)} left`;
        }
      }

      function updatePlayStateUI() {
        els.app.classList.toggle('shihab_tp_playing', isPlaying);
        if (els.playBtn) {
          els.playBtn.setAttribute('aria-pressed', String(isPlaying));
          setButtonLabel(els.playBtn, isPlaying ? 'Pause' : 'Play', ['fa-play', 'fa-pause', isPlaying ? 'fa-pause' : 'fa-play']);
        }
        idleHudController.schedule();
        wakeLockController.sync();
        pipController.onPlayStateChanged();
      }

      function updateCountdownUI() {
        const active = countdownRemaining > 0;
        if (els.countdownOverlay) {
          els.countdownOverlay.hidden = !active;
        }
        if (els.countdownNum) {
          els.countdownNum.textContent = active ? String(countdownRemaining) : '';
        }
        pipController.onCountdownChanged(active ? countdownRemaining : 0);
      }

      function cancelCountdown(notifyRecorder) {
        const hadTimer = countdownTimer !== null;
        if (countdownTimer !== null) {
          window.clearInterval(countdownTimer);
          countdownTimer = null;
        }
        const wasActive = hadTimer || countdownRemaining > 0;
        countdownRemaining = 0;
        countdownOnComplete = null;
        updateCountdownUI();
        if (wasActive && notifyRecorder !== false) {
          recorder.cancelPendingSync();
        }
        return wasActive;
      }

      function startOpenerLoop() {
        if (externalClockActive || rafId !== null || !isPlaying) return;
        lastFrameTs = performance.now();
        const step = (now) => {
          rafId = null;
          if (!isPlaying || externalClockActive) return;
          const dt = Math.min(Math.max((now - lastFrameTs) / 1000, 0), 0.1);
          lastFrameTs = now;
          advanceByOpenerDt(dt);
          if (isPlaying && !externalClockActive) {
            rafId = window.requestAnimationFrame(step);
          }
        };
        rafId = window.requestAnimationFrame(step);
      }

      function stopOpenerLoop() {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      }

      function advanceByOpenerDt(dt) {
        measureMaxScroll();
        if (maxScrollY <= 0) {
          pause();
          return;
        }
        const pxPerSec = speedToPxPerSec(state.settings.speed);
        const nextY = scrollY + pxPerSec * dt;
        if (nextY >= maxScrollY) {
          scrollY = maxScrollY;
          applyTransform();
          updateProgressUI();
          scheduleSave();
          pause();
          return;
        }
        scrollY = nextY;
        applyTransform();
        updateProgressUI();
        const nowMs = Date.now();
        if (nowMs - lastProgressSaveMs >= 1000) {
          lastProgressSaveMs = nowMs;
          isDirty = true;
        }
      }

      function syncFromExternalProgress(progress, reachedEnd) {
        measureMaxScroll();
        const clamped = clampNumber(progress, 0, 1, 0);
        scrollY = clamped * maxScrollY;
        state.active.scrollProgress = clamped;
        applyTransform();
        updateProgressUI();
        const nowMs = Date.now();
        if (nowMs - lastProgressSaveMs >= 1000) {
          lastProgressSaveMs = nowMs;
          isDirty = true;
        }
        if (reachedEnd) {
          scheduleSave();
          pause();
        }
      }

      function beginImmediatePlay() {
        countdownRemaining = 0;
        updateCountdownUI();
        measureMaxScroll();
        if (state.active.scrollProgress >= 0.999) {
          setProgress(0, false);
        }
        isPlaying = true;
        updatePlayStateUI();
        if (!externalClockActive) {
          startOpenerLoop();
        }
      }

      function play(options) {
        const opts = options || {};
        if (isPlaying) return;
        cancelCountdown();
        const useCountdown = !opts.skipCountdown && state.settings.countdownSec > 0;
        if (useCountdown) {
          countdownRemaining = state.settings.countdownSec;
          countdownOnComplete = typeof opts.onCountdownComplete === 'function' ? opts.onCountdownComplete : null;
          updateCountdownUI();
          countdownTimer = window.setInterval(() => {
            countdownRemaining -= 1;
            if (countdownRemaining <= 0) {
              const callback = countdownOnComplete;
              cancelCountdown(false);
              beginImmediatePlay();
              if (callback) callback();
            } else {
              updateCountdownUI();
            }
          }, 1000);
          return;
        }
        beginImmediatePlay();
        if (typeof opts.onCountdownComplete === 'function') {
          opts.onCountdownComplete();
        }
      }

      function pause() {
        const cancelled = cancelCountdown();
        if (!isPlaying && !cancelled) return;
        isPlaying = false;
        stopOpenerLoop();
        updatePlayStateUI();
        if (isDirty) scheduleSave();
      }

      function togglePlay(options) {
        if (isPlaying || countdownRemaining > 0) {
          pause();
        } else {
          play(options);
        }
      }

      function setProgress(progress, persist) {
        measureMaxScroll();
        const clamped = clampNumber(progress, 0, 1, 0);
        scrollY = clamped * maxScrollY;
        state.active.scrollProgress = clamped;
        applyTransform();
        updateProgressUI();
        pipController.onProgressChanged(clamped);
        if (persist !== false) {
          scheduleSave();
        }
      }

      function nudgePx(deltaPx) {
        measureMaxScroll();
        if (maxScrollY <= 0) {
          pipController.nudgeExternalPx(deltaPx);
          return;
        }
        scrollY = clampNumber(scrollY + deltaPx, 0, maxScrollY, scrollY);
        const progress = scrollY / maxScrollY;
        state.active.scrollProgress = progress;
        applyTransform();
        updateProgressUI();
        pipController.onProgressChanged(progress);
        isDirty = true;
      }

      function nudgeLines(linesDelta) {
        const step = linesDelta * state.settings.fontSize * state.settings.lineHeight;
        nudgePx(step);
      }

      function resetToTop() {
        cancelCountdown();
        setProgress(0, true);
      }

      function syncScriptText() {
        if (els.text) {
          els.text.textContent = state.active.text;
        }
        updateEditorStats();
        const preservedProgress = state.active.scrollProgress;
        measureMaxScroll();
        scrollY = clampNumber(preservedProgress, 0, 1, 0) * maxScrollY;
        applyTransform();
        updateProgressUI();
        pipController.onScriptChanged();
      }

      function handleRelayout() {
        const preserved = state.active.scrollProgress;
        measureMaxScroll();
        scrollY = clampNumber(preserved, 0, 1, 0) * maxScrollY;
        applyTransform();
        updateProgressUI();
      }

      function setExternalClock(active) {
        externalClockActive = Boolean(active);
        if (externalClockActive) {
          stopOpenerLoop();
        } else if (isPlaying) {
          startOpenerLoop();
        }
      }

      return {
        get isPlaying() { return isPlaying; },
        get countdownRemaining() { return countdownRemaining; },
        get progress() { return state.active.scrollProgress; },
        get maxScrollY() { return maxScrollY; },
        setDraggingProgress(dragging) { isDraggingProgress = dragging; },
        play,
        pause,
        togglePlay,
        cancelCountdown,
        setProgress,
        nudgePx,
        nudgeLines,
        resetToTop,
        syncScriptText,
        handleRelayout,
        syncFromExternalProgress,
        setExternalClock,
        updateProgressUI,
      };
    })();

    const pipController = (() => {
      let activeMode = 'none';
      let pipWin = null;
      let pipDom = null;
      let pipRafId = null;
      let pipLastTs = 0;
      let pipScrollY = 0;
      let pipMaxScrollY = 0;
      let pipBarIdleTimer = null;

      let canvasRenderer = null;
      let canvasStream = null;
      let workerTicker = null;
      let workerLastMs = 0;
      let keepaliveLastMs = 0;
      let keepaliveBit = false;
      let ignoreVideoSync = false;

      function detectInitialTier() {
        if ('documentPictureInPicture' in window &&
            window.documentPictureInPicture &&
            typeof window.documentPictureInPicture.requestWindow === 'function') {
          return 'doc-pip';
        }
        const video = els.pipVideo;
        const canCapture = typeof HTMLCanvasElement !== 'undefined' &&
          typeof HTMLCanvasElement.prototype.captureStream === 'function';
        const canStdVideoPip = Boolean(
          document.pictureInPictureEnabled &&
          video &&
          typeof video.requestPictureInPicture === 'function'
        );
        const canWebkitVideoPip = Boolean(
          video &&
          typeof video.webkitSupportsPresentationMode === 'function' &&
          video.webkitSupportsPresentationMode('picture-in-picture') &&
          typeof video.webkitSetPresentationMode === 'function'
        );
        if (canCapture && (canStdVideoPip || canWebkitVideoPip)) {
          return 'video-pip';
        }
        if (canCapture) {
          return 'firefox-card';
        }
        return 'popup';
      }

      function updateBadgeText(tier) {
        if (!els.pipBadge) return;
        if (tier === 'doc-pip') {
          els.pipBadge.textContent = 'Document PiP';
        } else if (tier === 'video-pip' || tier === 'firefox-card') {
          els.pipBadge.textContent = 'Video PiP';
        } else {
          els.pipBadge.textContent = 'Popup Mode';
        }
      }

      function updatePipButtonsUI() {
        const isOpen = activeMode !== 'none';
        els.app.classList.toggle('shihab_tp_pip_active', isOpen);
        if (els.floatPip) {
          els.floatPip.setAttribute('aria-pressed', String(isOpen));
          setButtonLabel(els.floatPip, isOpen ? 'Close Floating PiP' : 'Float Always-On-Top');
        }
        if (els.stagePip) {
          els.stagePip.setAttribute('aria-pressed', String(isOpen));
        }
      }

      function applyFloatingWindowStyles() {
        if (!pipDom) return;
        const s = state.settings;
        const root = pipDom.root;
        root.style.setProperty('--tp-bg', s.bgColor);
        root.style.setProperty('--tp-fg', s.textColor);
        root.style.setProperty('--tp-font-size', `${s.fontSize}px`);
        root.style.setProperty('--tp-line-height', String(s.lineHeight));
        root.style.setProperty('--tp-margin-pct', `${s.marginPct}%`);
        root.style.setProperty('--tp-align', s.align);
        root.style.setProperty('--tp-guide-pos', `${s.guidePosPct}%`);
        root.style.setProperty('--tp-font-family', FONT_FAMILIES[s.fontFamily] || FONT_FAMILIES.inter);

        root.classList.toggle('is-guide-hidden', !s.showGuide);
        root.classList.toggle('is-playing', engine.isPlaying);

        const sx = s.mirrorX ? -1 : 1;
        const sy = s.mirrorY ? -1 : 1;
        pipDom.mirror.style.transform = s.mirrorX || s.mirrorY ? `scale(${sx}, ${sy})` : 'none';

        pipDom.playBtn.textContent = engine.isPlaying ? 'Pause' : 'Play';
        pipDom.speedVal.textContent = String(s.speed);
        pipDom.mirrorXBtn.classList.toggle('is-active', s.mirrorX);
        pipDom.mirrorYBtn.classList.toggle('is-active', s.mirrorY);
        pipDom.guideBtn.classList.toggle('is-active', s.showGuide);
      }

      function measurePipMaxScroll() {
        if (!pipDom) return 0;
        const vh = pipDom.viewport.clientHeight || 0;
        const th = pipDom.track.scrollHeight || 0;
        pipMaxScrollY = Math.max(0, th - vh);
        return pipMaxScrollY;
      }

      function applyPipTransform() {
        if (pipDom) {
          pipDom.track.style.transform = `translate3d(0, ${-pipScrollY.toFixed(2)}px, 0)`;
        }
      }

      function syncPipScrollFromProgress(progress) {
        if (!pipDom) return;
        measurePipMaxScroll();
        pipScrollY = clampNumber(progress, 0, 1, 0) * pipMaxScrollY;
        applyPipTransform();
      }

      function schedulePipBarIdle() {
        if (!pipWin || !pipDom) return;
        pipWin.clearTimeout(pipBarIdleTimer);
        pipDom.root.classList.remove('is-bar-idle');
        if (engine.isPlaying) {
          pipBarIdleTimer = pipWin.setTimeout(() => {
            if (pipDom && engine.isPlaying) {
              pipDom.root.classList.add('is-bar-idle');
            }
          }, PIP_TOOLBAR_IDLE_MS);
        }
      }

      function startPipWindowLoop() {
        if (!pipWin || pipWin.closed || pipRafId !== null) return;
        pipLastTs = pipWin.performance.now();
        const tick = (now) => {
          pipRafId = null;
          if (!pipWin || pipWin.closed) return;
          const dt = Math.min(Math.max((now - pipLastTs) / 1000, 0), 0.1);
          pipLastTs = now;

          if (engine.isPlaying) {
            measurePipMaxScroll();
            if (pipMaxScrollY <= 0) {
              engine.syncFromExternalProgress(1, true);
            } else {
              const pxPerSec = speedToPxPerSec(state.settings.speed);
              const nextY = pipScrollY + pxPerSec * dt;
              const reachedEnd = nextY >= pipMaxScrollY;
              pipScrollY = reachedEnd ? pipMaxScrollY : nextY;
              applyPipTransform();
              const progress = pipScrollY / pipMaxScrollY;
              engine.syncFromExternalProgress(progress, reachedEnd);
            }
          }

          if (pipWin && !pipWin.closed) {
            pipRafId = pipWin.requestAnimationFrame(tick);
          }
        };
        pipRafId = pipWin.requestAnimationFrame(tick);
      }

      function cleanupPipWindow() {
        const winRef = pipWin;
        if (winRef && pipRafId !== null) {
          try { winRef.cancelAnimationFrame(pipRafId); } catch (_e) {}
        }
        if (winRef && pipBarIdleTimer !== null) {
          try { winRef.clearTimeout(pipBarIdleTimer); } catch (_e) {}
        }
        const finalProgress = pipMaxScrollY > 0 ? clampNumber(pipScrollY / pipMaxScrollY, 0, 1, engine.progress) : engine.progress;
        pipRafId = null;
        pipBarIdleTimer = null;
        pipWin = null;
        pipDom = null;
        activeMode = 'none';
        engine.setExternalClock(false);
        engine.setProgress(finalProgress, false);
        updatePipButtonsUI();
      }

      function mountFloatingWindow(win, isPopup) {
        pipWin = win;
        activeMode = isPopup ? 'popup' : 'doc-pip';
        const doc = win.document;

        while (doc.head.firstChild) doc.head.removeChild(doc.head.firstChild);
        while (doc.body.firstChild) doc.body.removeChild(doc.body.firstChild);

        doc.title = `${state.active.title || 'Online Teleprompter'} — Floating Prompter`;

        const styleEl = doc.createElement('style');
        styleEl.id = 'tp-pip-styles';
        styleEl.textContent = PIP_WINDOW_CSS;
        doc.head.appendChild(styleEl);

        const root = doc.createElement('div');
        root.className = 'tp-pip-root';

        const bar = doc.createElement('div');
        bar.className = 'tp-pip-bar';

        function mkBtn(label, title, cls) {
          const btn = doc.createElement('button');
          btn.type = 'button';
          btn.className = cls ? `tp-pip-btn ${cls}` : 'tp-pip-btn';
          btn.textContent = label;
          btn.title = title;
          return btn;
        }

        function mkSep() {
          const sep = doc.createElement('span');
          sep.className = 'tp-pip-sep';
          return sep;
        }

        const playBtn = mkBtn(engine.isPlaying ? 'Pause' : 'Play', 'Play / Pause (Space)', 'is-primary');
        const speedDownBtn = mkBtn('−', 'Slower (ArrowDown)');
        const speedVal = doc.createElement('span');
        speedVal.className = 'tp-pip-readout';
        speedVal.textContent = String(state.settings.speed);
        const speedUpBtn = mkBtn('+', 'Faster (ArrowUp)');
        const fontDownBtn = mkBtn('A−', 'Smaller font (-)');
        const fontUpBtn = mkBtn('A+', 'Larger font (+)');
        const mirrorXBtn = mkBtn('Flip X', 'Mirror Horizontal (M)');
        const mirrorYBtn = mkBtn('Flip Y', 'Mirror Vertical (V)');
        const guideBtn = mkBtn('Guide', 'Toggle Eye-Line Guide (G)');
        const resetBtn = mkBtn('Top', 'Reset to Top (R)');
        const spacer = doc.createElement('span');
        spacer.className = 'tp-pip-spacer';
        const backBtn = mkBtn('Back to Tab', 'Return to main tab');

        bar.append(
          playBtn,
          mkSep(),
          speedDownBtn,
          speedVal,
          speedUpBtn,
          mkSep(),
          fontDownBtn,
          fontUpBtn,
          mkSep(),
          mirrorXBtn,
          mirrorYBtn,
          guideBtn,
          resetBtn,
          spacer,
          backBtn
        );

        const viewport = doc.createElement('div');
        viewport.className = 'tp-pip-viewport';

        const guide = doc.createElement('div');
        guide.className = 'tp-pip-guide';

        const mirror = doc.createElement('div');
        mirror.className = 'tp-pip-mirror';

        const track = doc.createElement('div');
        track.className = 'tp-pip-track';

        const textEl = doc.createElement('div');
        textEl.className = 'tp-pip-text';
        textEl.textContent = state.active.text;

        const countdownEl = doc.createElement('div');
        countdownEl.className = 'tp-pip-countdown';
        countdownEl.hidden = engine.countdownRemaining <= 0;
        if (engine.countdownRemaining > 0) {
          countdownEl.textContent = String(engine.countdownRemaining);
        }

        track.appendChild(textEl);
        mirror.appendChild(track);
        viewport.append(guide, mirror, countdownEl);
        root.append(bar, viewport);

        if (isPopup) {
          const note = doc.createElement('div');
          note.className = 'tp-pip-note';
          const noteText = doc.createElement('span');
          noteText.textContent = 'Detached Window Mode — OS Always-On-Top requires Document PiP (Chrome/Edge/Opera) or Video PiP (Safari/Firefox).';
          const noteClose = doc.createElement('button');
          noteClose.type = 'button';
          noteClose.className = 'tp-pip-note-close';
          noteClose.textContent = '×';
          noteClose.setAttribute('aria-label', 'Dismiss notice');
          noteClose.addEventListener('click', () => { note.hidden = true; });
          note.append(noteText, noteClose);
          root.appendChild(note);
        }

        doc.body.appendChild(root);

        pipDom = {
          root,
          bar,
          viewport,
          guide,
          mirror,
          track,
          textEl,
          countdownEl,
          playBtn,
          speedVal,
          mirrorXBtn,
          mirrorYBtn,
          guideBtn,
        };

        playBtn.addEventListener('click', () => engine.togglePlay());
        speedDownBtn.addEventListener('click', () => adjustSpeed(-1));
        speedUpBtn.addEventListener('click', () => adjustSpeed(1));
        fontDownBtn.addEventListener('click', () => adjustFontSize(-4));
        fontUpBtn.addEventListener('click', () => adjustFontSize(4));
        mirrorXBtn.addEventListener('click', () => setMirrorX(!state.settings.mirrorX));
        mirrorYBtn.addEventListener('click', () => setMirrorY(!state.settings.mirrorY));
        guideBtn.addEventListener('click', () => setShowGuide(!state.settings.showGuide));
        resetBtn.addEventListener('click', () => engine.resetToTop());
        backBtn.addEventListener('click', () => {
          try { window.focus(); } catch (_e) {}
          try { win.close(); } catch (_e) {}
        });

        viewport.addEventListener('click', () => engine.togglePlay());
        viewport.addEventListener('wheel', (ev) => {
          ev.preventDefault();
          measurePipMaxScroll();
          if (pipMaxScrollY <= 0) return;
          pipScrollY = clampNumber(pipScrollY + ev.deltaY * 0.85, 0, pipMaxScrollY, pipScrollY);
          applyPipTransform();
          engine.syncFromExternalProgress(pipScrollY / pipMaxScrollY, false);
        }, { passive: false });

        root.addEventListener('pointermove', schedulePipBarIdle, { passive: true });
        win.addEventListener('keydown', (ev) => handleGlobalKeyDown(ev, doc));
        win.addEventListener('resize', () => {
          const currentProgress = engine.progress;
          syncPipScrollFromProgress(currentProgress);
        });
        win.addEventListener('pagehide', () => {
          if (pipWin === win) {
            cleanupPipWindow();
          }
        }, { once: true });

        applyFloatingWindowStyles();
        engine.setExternalClock(true);
        updatePipButtonsUI();

        win.requestAnimationFrame(() => {
          syncPipScrollFromProgress(engine.progress);
          schedulePipBarIdle();
          startPipWindowLoop();
        });

        try { win.focus(); } catch (_e) {}
      }

      function setMediaSessionHandler(action, fn) {
        if (!('mediaSession' in navigator) || !navigator.mediaSession) return;
        try {
          navigator.mediaSession.setActionHandler(action, fn);
        } catch (_err) {
        }
      }

      function wireMediaSession() {
        if (!('mediaSession' in navigator) || !navigator.mediaSession) return;
        try {
          if (typeof window.MediaMetadata === 'function') {
            navigator.mediaSession.metadata = new window.MediaMetadata({
              title: state.active.title || 'Online Teleprompter',
              artist: 'Mehedi Hasan Shihab',
            });
          }
        } catch (_err) {
        }

        setMediaSessionHandler('play', () => {
          engine.play({ skipCountdown: true });
          if (els.pipVideo && els.pipVideo.paused) {
            ignoreVideoSync = true;
            els.pipVideo.play().catch(() => {}).finally(() => { ignoreVideoSync = false; });
          }
          try { navigator.mediaSession.playbackState = 'playing'; } catch (_e) {}
        });

        setMediaSessionHandler('pause', () => {
          engine.pause();
          if (els.pipVideo && els.pipVideo.paused) {
            ignoreVideoSync = true;
            els.pipVideo.play().catch(() => {}).finally(() => { ignoreVideoSync = false; });
          }
          try { navigator.mediaSession.playbackState = 'paused'; } catch (_e) {}
        });

        setMediaSessionHandler('seekbackward', () => engine.nudgeLines(-3));
        setMediaSessionHandler('seekforward', () => engine.nudgeLines(3));
        setMediaSessionHandler('previoustrack', () => adjustSpeed(-2));
        setMediaSessionHandler('nexttrack', () => adjustSpeed(2));

        try {
          navigator.mediaSession.playbackState = engine.isPlaying ? 'playing' : 'paused';
        } catch (_e) {
        }
      }

      function clearMediaSession() {
        const actions = ['play', 'pause', 'seekbackward', 'seekforward', 'previoustrack', 'nexttrack'];
        for (let i = 0; i < actions.length; i += 1) {
          setMediaSessionHandler(actions[i], null);
        }
        if ('mediaSession' in navigator && navigator.mediaSession) {
          try { navigator.mediaSession.playbackState = 'none'; } catch (_e) {}
        }
      }

      function renderCanvasNow() {
        if (!canvasRenderer) return;
        canvasRenderer.renderFrame(
          state.active.text,
          state.settings,
          engine.progress,
          engine.isPlaying,
          engine.countdownRemaining,
          keepaliveBit
        );
      }

      function startCanvasPipeline(modeName) {
        stopCanvasPipeline(false);
        if (!els.pipVideo) return false;

        if (!canvasRenderer) {
          canvasRenderer = new CanvasPrompterRenderer(1360, 480);
        }

        activeMode = modeName;
        renderCanvasNow();

        try {
          canvasStream = canvasRenderer.canvas.captureStream(30);
        } catch (_err) {
          activeMode = 'none';
          return false;
        }

        els.pipVideo.muted = true;
        els.pipVideo.playsInline = true;
        els.pipVideo.srcObject = canvasStream;

        workerLastMs = Date.now();
        keepaliveLastMs = workerLastMs;
        engine.setExternalClock(true);

        workerTicker = createBackgroundTicker((nowMs) => {
          if (!canvasRenderer) return;
          const dt = Math.min(Math.max((nowMs - workerLastMs) / 1000, 0), 0.12);
          workerLastMs = nowMs;

          if (engine.isPlaying) {
            canvasRenderer.ensureLayout(state.active.text, state.settings);
            if (canvasRenderer.maxScrollY <= 0) {
              engine.syncFromExternalProgress(1, true);
            } else {
              const pxPerSec = speedToPxPerSec(state.settings.speed) * 1.45;
              const currentCanvasY = engine.progress * canvasRenderer.maxScrollY;
              const nextCanvasY = currentCanvasY + pxPerSec * dt;
              const reachedEnd = nextCanvasY >= canvasRenderer.maxScrollY;
              const nextProgress = reachedEnd ? 1 : nextCanvasY / canvasRenderer.maxScrollY;
              engine.syncFromExternalProgress(nextProgress, reachedEnd);
            }
          } else if (nowMs - keepaliveLastMs >= 500) {
            keepaliveLastMs = nowMs;
            keepaliveBit = !keepaliveBit;
          }

          renderCanvasNow();
        });

        updatePipButtonsUI();
        return true;
      }

      function stopCanvasPipeline(syncProgressBack) {
        if (workerTicker) {
          workerTicker.stop();
          workerTicker = null;
        }
        if (canvasStream) {
          const tracks = canvasStream.getTracks();
          for (let i = 0; i < tracks.length; i += 1) {
            try { tracks[i].stop(); } catch (_e) {}
          }
          canvasStream = null;
        }
        if (els.pipVideo) {
          try { els.pipVideo.pause(); } catch (_e) {}
          els.pipVideo.srcObject = null;
        }
        clearMediaSession();
        if (els.pipCard) {
          els.pipCard.hidden = true;
        }
        if (activeMode === 'video-pip' || activeMode === 'firefox-card') {
          activeMode = 'none';
          engine.setExternalClock(false);
          if (syncProgressBack) {
            engine.setProgress(engine.progress, false);
          }
          updatePipButtonsUI();
        }
      }

      if (els.pipVideo) {
        els.pipVideo.addEventListener('leavepictureinpicture', () => {
          if (activeMode === 'video-pip') {
            stopCanvasPipeline(true);
          }
        });
        els.pipVideo.addEventListener('webkitpresentationmodechanged', () => {
          if (activeMode === 'video-pip' && els.pipVideo.webkitPresentationMode !== 'picture-in-picture') {
            stopCanvasPipeline(true);
          }
        });
        els.pipVideo.addEventListener('pause', () => {
          if (ignoreVideoSync || (activeMode !== 'video-pip' && activeMode !== 'firefox-card')) return;
          if (engine.isPlaying) {
            engine.pause();
            renderCanvasNow();
          }
        });
        els.pipVideo.addEventListener('play', () => {
          if (ignoreVideoSync || (activeMode !== 'video-pip' && activeMode !== 'firefox-card')) return;
          if (!engine.isPlaying) {
            engine.play({ skipCountdown: true });
          }
        });
      }

      function openPopupFallback() {
        const pop = window.open(
          '',
          'shihab_teleprompter_float',
          'popup=yes,width=680,height=240,resizable=yes,scrollbars=no'
        );
        if (!pop || pop.closed) {
          showToast('Popup blocked — allow popups for this site or press F for Fullscreen mode.');
          return false;
        }
        mountFloatingWindow(pop, true);
        return true;
      }

      function openFirefoxCardBridge() {
        if (!startCanvasPipeline('firefox-card')) {
          openPopupFallback();
          return;
        }
        wireMediaSession();
        if (els.pipCard) {
          els.pipCard.hidden = false;
        }
        if (els.pipVideo) {
          ignoreVideoSync = true;
          els.pipVideo.play().catch(() => {}).finally(() => { ignoreVideoSync = false; });
        }
        showToast("Click Firefox's Picture-in-Picture icon on the video preview (or press Ctrl+Shift+]) to float above other apps.");
      }

      async function enterVideoPipCascade() {
        const video = els.pipVideo;
        const canCapture = typeof HTMLCanvasElement !== 'undefined' &&
          typeof HTMLCanvasElement.prototype.captureStream === 'function';
        const canStd = Boolean(document.pictureInPictureEnabled && video && typeof video.requestPictureInPicture === 'function');
        const canWebkit = Boolean(
          video &&
          typeof video.webkitSupportsPresentationMode === 'function' &&
          video.webkitSupportsPresentationMode('picture-in-picture') &&
          typeof video.webkitSetPresentationMode === 'function'
        );

        if (!canCapture) {
          openPopupFallback();
          return;
        }

        if (!canStd && !canWebkit) {
          openFirefoxCardBridge();
          return;
        }

        if (!startCanvasPipeline('video-pip')) {
          openPopupFallback();
          return;
        }

        try {
          ignoreVideoSync = true;
          await video.play();
          ignoreVideoSync = false;
          if (canStd) {
            await video.requestPictureInPicture();
          } else {
            video.webkitSetPresentationMode('picture-in-picture');
          }
          wireMediaSession();
        } catch (_err) {
          ignoreVideoSync = false;
          stopCanvasPipeline(false);
          openPopupFallback();
        }
      }

      function closeActive() {
        if (activeMode === 'doc-pip' || activeMode === 'popup') {
          const winRef = pipWin;
          cleanupPipWindow();
          if (winRef && !winRef.closed) {
            try { winRef.close(); } catch (_e) {}
          }
          return;
        }
        if (activeMode === 'video-pip') {
          if (document.pictureInPictureElement === els.pipVideo && typeof document.exitPictureInPicture === 'function') {
            document.exitPictureInPicture().catch(() => {});
          } else if (els.pipVideo && typeof els.pipVideo.webkitSetPresentationMode === 'function') {
            try { els.pipVideo.webkitSetPresentationMode('inline'); } catch (_e) {}
          }
          stopCanvasPipeline(true);
          return;
        }
        if (activeMode === 'firefox-card') {
          stopCanvasPipeline(true);
        }
      }

      function toggle() {
        if (activeMode !== 'none') {
          closeActive();
          return;
        }

        if ('documentPictureInPicture' in window &&
            window.documentPictureInPicture &&
            typeof window.documentPictureInPicture.requestWindow === 'function') {
          if (window.documentPictureInPicture.window && !window.documentPictureInPicture.window.closed) {
            try { window.documentPictureInPicture.window.close(); } catch (_e) {}
            cleanupPipWindow();
            return;
          }
          const reqPromise = window.documentPictureInPicture.requestWindow({
            width: 680,
            height: 240,
            disallowReturnToOpener: false,
            preferInitialWindowPlacement: false,
          });
          reqPromise.then((win) => {
            mountFloatingWindow(win, false);
          }).catch(() => {
            enterVideoPipCascade();
          });
          return;
        }

        enterVideoPipCascade();
      }

      if (els.pipPopupFallbackBtn) {
        els.pipPopupFallbackBtn.addEventListener('click', () => {
          stopCanvasPipeline(false);
          openPopupFallback();
        });
      }

      if (els.pipCardClose) {
        els.pipCardClose.addEventListener('click', () => {
          stopCanvasPipeline(true);
        });
      }

      updateBadgeText(detectInitialTier());

      return {
        get activeMode() { return activeMode; },
        toggle,
        closeActive,
        onSettingsChanged() {
          if (pipDom) {
            const p = engine.progress;
            applyFloatingWindowStyles();
            syncPipScrollFromProgress(p);
          }
          if (activeMode === 'video-pip' || activeMode === 'firefox-card') {
            renderCanvasNow();
          }
        },
        onScriptChanged() {
          if (pipDom) {
            pipDom.textEl.textContent = state.active.text;
            if (pipWin && !pipWin.closed) {
              pipWin.document.title = `${state.active.title || 'Online Teleprompter'} — Floating Prompter`;
            }
            syncPipScrollFromProgress(engine.progress);
          }
          if (activeMode === 'video-pip' || activeMode === 'firefox-card') {
            renderCanvasNow();
          }
        },
        onProgressChanged(progress) {
          if (pipDom) {
            syncPipScrollFromProgress(progress);
          }
          if (activeMode === 'video-pip' || activeMode === 'firefox-card') {
            renderCanvasNow();
          }
        },
        onPlayStateChanged() {
          if (pipDom) {
            applyFloatingWindowStyles();
            schedulePipBarIdle();
          }
          if (activeMode === 'video-pip' || activeMode === 'firefox-card') {
            renderCanvasNow();
            if ('mediaSession' in navigator && navigator.mediaSession) {
              try {
                navigator.mediaSession.playbackState = engine.isPlaying ? 'playing' : 'paused';
              } catch (_e) {}
            }
          }
        },
        onCountdownChanged(sec) {
          if (pipDom) {
            const active = sec > 0;
            pipDom.countdownEl.hidden = !active;
            pipDom.countdownEl.textContent = active ? String(sec) : '';
          }
          if (activeMode === 'video-pip' || activeMode === 'firefox-card') {
            renderCanvasNow();
          }
        },
        nudgeExternalPx(deltaPx) {
          if (pipDom) {
            measurePipMaxScroll();
            if (pipMaxScrollY > 0) {
              pipScrollY = clampNumber(pipScrollY + deltaPx, 0, pipMaxScrollY, pipScrollY);
              applyPipTransform();
              engine.syncFromExternalProgress(pipScrollY / pipMaxScrollY, false);
            }
          } else if (canvasRenderer && (activeMode === 'video-pip' || activeMode === 'firefox-card')) {
            canvasRenderer.ensureLayout(state.active.text, state.settings);
            if (canvasRenderer.maxScrollY > 0) {
              const cur = engine.progress * canvasRenderer.maxScrollY;
              const next = clampNumber(cur + deltaPx * 1.45, 0, canvasRenderer.maxScrollY, cur);
              engine.syncFromExternalProgress(next / canvasRenderer.maxScrollY, false);
              renderCanvasNow();
            }
          }
        },
      };
    })();

    const recorder = (() => {
      let panelOpen = false;
      let stream = null;
      let mediaRecorder = null;
      let chunks = [];
      let totalBytes = 0;
      let warnedMemoryLimit = false;
      let recordingState = 'idle';
      let accumulatedMs = 0;
      let segmentStartMs = 0;
      let timerInterval = null;
      let activeExt = 'webm';
      let activeMime = 'video/webm';
      let lastDownloadUrl = null;
      let isMicMuted = false;
      let isCollapsed = false;
      let awaitingSyncStart = false;
      let selectedCamId = '';
      let selectedMicId = '';

      function isRecording() {
        return recordingState === 'recording' || recordingState === 'paused';
      }

      function clearError() {
        if (!els.recError) return;
        els.recError.textContent = '';
        els.recError.hidden = true;
      }

      function showError(msg) {
        if (!els.recError) return;
        els.recError.textContent = msg;
        els.recError.hidden = false;
      }

      function revokeDownloadUrl() {
        if (lastDownloadUrl) {
          try { URL.revokeObjectURL(lastDownloadUrl); } catch (_e) {}
          lastDownloadUrl = null;
        }
      }

      function hideDownloadBar() {
        revokeDownloadUrl();
        if (els.recDownloadLink) {
          els.recDownloadLink.removeAttribute('href');
          els.recDownloadLink.removeAttribute('download');
        }
        if (els.recDownloadMeta) els.recDownloadMeta.textContent = '';
        if (els.recDownloadBar) els.recDownloadBar.hidden = true;
      }

      function getElapsedMs() {
        if (recordingState === 'recording') {
          return accumulatedMs + Math.max(0, Date.now() - segmentStartMs);
        }
        return accumulatedMs;
      }

      function updateStatusUI() {
        if (els.recStatus) {
          if (recordingState === 'recording') {
            els.recStatus.textContent = `● REC ${formatDuration(getElapsedMs() / 1000)}`;
            els.recStatus.classList.add('is-recording');
          } else if (recordingState === 'paused') {
            els.recStatus.textContent = `PAUSED ${formatDuration(getElapsedMs() / 1000)}`;
            els.recStatus.classList.remove('is-recording');
          } else if (awaitingSyncStart) {
            els.recStatus.textContent = 'Starting with countdown...';
            els.recStatus.classList.remove('is-recording');
          } else if (stream) {
            els.recStatus.textContent = 'Camera Ready';
            els.recStatus.classList.remove('is-recording');
          } else {
            els.recStatus.textContent = 'Camera Off';
            els.recStatus.classList.remove('is-recording');
          }
        }

        if (els.recSize) {
          const base = formatMegabytes(totalBytes);
          els.recSize.textContent = totalBytes >= REC_WARN_BYTES
            ? `${base} — High memory usage, save take soon`
            : base;
        }

        if (els.recStartBtn) {
          const active = isRecording() || awaitingSyncStart;
          els.recStartBtn.disabled = !stream && !active;
          setButtonLabel(
            els.recStartBtn,
            active ? 'Stop Recording' : 'Start Recording',
            ['fa-circle', 'fa-stop', active ? 'fa-stop' : 'fa-circle']
          );
          els.recStartBtn.setAttribute('aria-pressed', String(active));
        }

        if (els.recPauseBtn) {
          const canPause = Boolean(
            mediaRecorder &&
            typeof mediaRecorder.pause === 'function' &&
            typeof mediaRecorder.resume === 'function'
          );
          els.recPauseBtn.hidden = !(isRecording() && canPause);
          if (isRecording() && canPause) {
            const paused = recordingState === 'paused';
            setButtonLabel(
              els.recPauseBtn,
              paused ? 'Resume' : 'Pause',
              ['fa-pause', 'fa-play', paused ? 'fa-play' : 'fa-pause']
            );
            els.recPauseBtn.setAttribute('aria-pressed', String(paused));
          }
        }

        if (els.recCamSelect) els.recCamSelect.disabled = isRecording() || !stream;
        if (els.recMicSelect) els.recMicSelect.disabled = isRecording() || !stream;

        if (els.recMuteBtn) {
          els.recMuteBtn.setAttribute('aria-pressed', String(isMicMuted));
          setButtonLabel(
            els.recMuteBtn,
            isMicMuted ? 'Unmute Mic' : 'Mute Mic',
            ['fa-microphone', 'fa-microphone-slash', isMicMuted ? 'fa-microphone-slash' : 'fa-microphone']
          );
        }

        if (els.recPanel) {
          els.recPanel.classList.toggle('shihab_tp_rec_collapsed', isCollapsed);
        }
        if (els.recCollapseBtn) {
          els.recCollapseBtn.setAttribute('aria-expanded', String(!isCollapsed));
          els.recCollapseBtn.title = isCollapsed ? 'Show Preview' : 'Hide Preview';
          setButtonLabel(
            els.recCollapseBtn,
            isCollapsed ? 'Show Preview' : 'Hide Preview',
            ['fa-chevron-up', 'fa-chevron-down', isCollapsed ? 'fa-chevron-down' : 'fa-chevron-up']
          );
        }

        if (els.recPreview) {
          const mirrored = Boolean(els.recMirrorPreview && els.recMirrorPreview.checked);
          els.recPreview.classList.toggle('shihab_tp_rec_mirrored', mirrored);
          els.recPreview.style.transform = mirrored ? 'scaleX(-1)' : 'none';
        }
      }

      function selectBestMime() {
        const candidates = [
          { mime: 'video/webm;codecs=vp9,opus', ext: 'webm' },
          { mime: 'video/webm;codecs=vp8,opus', ext: 'webm' },
          { mime: 'video/webm', ext: 'webm' },
          { mime: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', ext: 'mp4' },
          { mime: 'video/mp4', ext: 'mp4' },
        ];
        if (typeof window.MediaRecorder !== 'undefined' && typeof window.MediaRecorder.isTypeSupported === 'function') {
          for (let i = 0; i < candidates.length; i += 1) {
            try {
              if (window.MediaRecorder.isTypeSupported(candidates[i].mime)) {
                return candidates[i];
              }
            } catch (_e) {
            }
          }
        }
        return { mime: '', ext: 'webm' };
      }

      function mapMediaError(err) {
        const name = err && err.name ? err.name : 'UnknownError';
        if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') {
          return 'Camera or microphone permission was denied. Allow access in your browser address bar settings, then try again.';
        }
        if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
          return 'No camera or microphone was detected on this device. Connect a webcam or microphone and retry.';
        }
        if (name === 'NotReadableError' || name === 'TrackStartError') {
          return 'Camera or microphone is already in use by another app (Zoom, OBS, Teams, etc.). Close it there or use Floating Teleprompter without browser recording.';
        }
        return `Unable to start camera or microphone (${name}). Check permissions and connected devices.`;
      }

      function stopStreamTracksOnly() {
        if (!stream) return;
        const tracks = stream.getTracks();
        for (let i = 0; i < tracks.length; i += 1) {
          tracks[i].onended = null;
          try { tracks[i].stop(); } catch (_e) {}
        }
        stream = null;
        if (els.recPreview) {
          els.recPreview.srcObject = null;
        }
      }

      async function populateDevices() {
        if (!navigator.mediaDevices || typeof navigator.mediaDevices.enumerateDevices !== 'function') return;
        try {
          const devices = await navigator.mediaDevices.enumerateDevices();
          const cams = devices.filter((d) => d.kind === 'videoinput');
          const mics = devices.filter((d) => d.kind === 'audioinput');

          const activeVideoTrack = stream ? stream.getVideoTracks()[0] : null;
          const activeAudioTrack = stream ? stream.getAudioTracks()[0] : null;
          const curCam = (activeVideoTrack && activeVideoTrack.getSettings && activeVideoTrack.getSettings().deviceId) || selectedCamId;
          const curMic = (activeAudioTrack && activeAudioTrack.getSettings && activeAudioTrack.getSettings().deviceId) || selectedMicId;

          if (els.recCamSelect) {
            while (els.recCamSelect.firstChild) els.recCamSelect.removeChild(els.recCamSelect.firstChild);
            cams.forEach((dev, idx) => {
              const opt = document.createElement('option');
              opt.value = dev.deviceId;
              opt.textContent = dev.label || `Camera ${idx + 1}`;
              if (dev.deviceId === curCam) opt.selected = true;
              els.recCamSelect.appendChild(opt);
            });
          }

          if (els.recMicSelect) {
            while (els.recMicSelect.firstChild) els.recMicSelect.removeChild(els.recMicSelect.firstChild);
            mics.forEach((dev, idx) => {
              const opt = document.createElement('option');
              opt.value = dev.deviceId;
              opt.textContent = dev.label || `Microphone ${idx + 1}`;
              if (dev.deviceId === curMic) opt.selected = true;
              els.recMicSelect.appendChild(opt);
            });
          }
        } catch (_err) {
        }
      }

      function attachTrackEndedGuards(mediaStream) {
        const tracks = mediaStream.getTracks();
        for (let i = 0; i < tracks.length; i += 1) {
          tracks[i].onended = () => {
            if (isRecording()) {
              stopRecording(false);
              showError('Camera or microphone disconnected — your take was finalized below.');
            } else if (panelOpen) {
              showError('Camera or microphone stream ended unexpectedly.');
            }
            stopStreamTracksOnly();
            updateStatusUI();
          };
        }
      }

      async function acquireCameraStream(camId, micId) {
        clearError();
        if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
          showError('Camera recording requires a modern browser over HTTPS (or localhost).');
          updateStatusUI();
          return false;
        }
        if (typeof window.MediaRecorder === 'undefined') {
          showError('Your browser does not support local MediaRecorder video capture.');
          updateStatusUI();
          return false;
        }

        stopStreamTracksOnly();

        const videoConstraint = {
          width: { ideal: 1280, max: 1920 },
          height: { ideal: 720, max: 1080 },
          frameRate: { ideal: 30 },
        };
        if (camId) {
          videoConstraint.deviceId = { exact: camId };
        } else {
          videoConstraint.facingMode = 'user';
        }

        const audioConstraint = {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        };
        if (micId) {
          audioConstraint.deviceId = { exact: micId };
        }

        let acquired = null;
        try {
          acquired = await navigator.mediaDevices.getUserMedia({
            video: videoConstraint,
            audio: audioConstraint,
          });
        } catch (err) {
          if (err && (err.name === 'OverconstrainedError' || err.name === 'ConstraintNotSatisfiedError')) {
            try {
              acquired = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
            } catch (retryErr) {
              showError(mapMediaError(retryErr));
              updateStatusUI();
              return false;
            }
          } else {
            showError(mapMediaError(err));
            updateStatusUI();
            return false;
          }
        }

        stream = acquired;
        const audioTracks = stream.getAudioTracks();
        for (let i = 0; i < audioTracks.length; i += 1) {
          audioTracks[i].enabled = !isMicMuted;
        }

        attachTrackEndedGuards(stream);

        if (els.recPreview) {
          els.recPreview.muted = true;
          els.recPreview.playsInline = true;
          els.recPreview.srcObject = stream;
          els.recPreview.play().catch(() => {});
        }

        await populateDevices();
        updateStatusUI();
        return true;
      }

      function finalizeTakeBlob(finalDurationMs) {
        if (!chunks.length) {
          updateStatusUI();
          return;
        }
        revokeDownloadUrl();
        const mime = activeMime || (chunks[0] && chunks[0].type) || 'video/webm';
        const ext = mime.toLowerCase().includes('mp4') ? 'mp4' : activeExt;
        const blob = new Blob(chunks, { type: mime });
        chunks = [];
        lastDownloadUrl = URL.createObjectURL(blob);
        const filename = `teleprompter-take-${formatTimestampForFilename(new Date())}.${ext}`;

        if (els.recDownloadLink) {
          els.recDownloadLink.href = lastDownloadUrl;
          els.recDownloadLink.download = filename;
        }
        if (els.recDownloadMeta) {
          els.recDownloadMeta.textContent = `${ext.toUpperCase()} · ${formatMegabytes(blob.size)} · ${formatDuration(finalDurationMs / 1000)}`;
        }
        if (els.recDownloadBar) {
          els.recDownloadBar.hidden = false;
        }
        updateStatusUI();
      }

      function startMediaRecorderNow() {
        awaitingSyncStart = false;
        if (!stream) {
          showError('Camera stream is not active. Close and reopen the recorder.');
          updateStatusUI();
          return;
        }

        hideDownloadBar();
        clearError();
        chunks = [];
        totalBytes = 0;
        warnedMemoryLimit = false;
        accumulatedMs = 0;
        segmentStartMs = Date.now();

        const chosen = selectBestMime();
        activeMime = chosen.mime;
        activeExt = chosen.ext;

        let mr = null;
        const fullOpts = {
          videoBitsPerSecond: 2500000,
          audioBitsPerSecond: 128000,
        };
        if (chosen.mime) fullOpts.mimeType = chosen.mime;

        try {
          mr = new window.MediaRecorder(stream, fullOpts);
        } catch (_e1) {
          try {
            mr = chosen.mime ? new window.MediaRecorder(stream, { mimeType: chosen.mime }) : new window.MediaRecorder(stream);
          } catch (_e2) {
            try {
              mr = new window.MediaRecorder(stream);
            } catch (err) {
              showError(`Could not initialize video recorder (${err && err.name ? err.name : 'Error'}).`);
              updateStatusUI();
              return;
            }
          }
        }

        mediaRecorder = mr;
        if (mr.mimeType) {
          activeMime = mr.mimeType;
          activeExt = mr.mimeType.toLowerCase().includes('mp4') ? 'mp4' : 'webm';
        }

        mr.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) {
            chunks.push(ev.data);
            totalBytes += ev.data.size;
            if (!warnedMemoryLimit && totalBytes >= REC_WARN_BYTES) {
              warnedMemoryLimit = true;
              showToast('Recording passed 300 MB in memory — stop and download soon to avoid browser memory limits.');
            }
            updateStatusUI();
          }
        };

        mr.onerror = () => {
          showError('A recording error occurred. Your captured footage up to this point will be prepared if available.');
          stopRecording(false);
        };

        mr.onstop = () => {
          const finalMs = getElapsedMs();
          window.clearInterval(timerInterval);
          timerInterval = null;
          recordingState = 'idle';
          mediaRecorder = null;
          wakeLockController.sync();
          finalizeTakeBlob(finalMs);
        };

        try {
          mr.start(1000);
        } catch (err) {
          mediaRecorder = null;
          showError(`Could not start recording (${err && err.name ? err.name : 'Error'}).`);
          updateStatusUI();
          return;
        }

        recordingState = 'recording';
        wakeLockController.sync();
        window.clearInterval(timerInterval);
        timerInterval = window.setInterval(updateStatusUI, 250);
        updateStatusUI();
      }

      function stopRecording(pausePrompterIfSynced) {
        if (awaitingSyncStart) {
          awaitingSyncStart = false;
          engine.cancelCountdown();
          updateStatusUI();
          return;
        }
        if (recordingState === 'recording') {
          accumulatedMs += Math.max(0, Date.now() - segmentStartMs);
        }
        if (mediaRecorder && mediaRecorder.state !== 'inactive') {
          try {
            mediaRecorder.stop();
          } catch (_e) {
            recordingState = 'idle';
            mediaRecorder = null;
          }
        } else {
          recordingState = 'idle';
        }
        window.clearInterval(timerInterval);
        timerInterval = null;
        if (pausePrompterIfSynced && els.recSyncStart && els.recSyncStart.checked && engine.isPlaying) {
          engine.pause();
        }
        wakeLockController.sync();
        updateStatusUI();
      }

      function toggleStartStop() {
        if (isRecording() || awaitingSyncStart) {
          stopRecording(true);
          return;
        }
        if (!stream) {
          acquireCameraStream(selectedCamId, selectedMicId).then((ok) => {
            if (ok) toggleStartStop();
          });
          return;
        }

        const syncPrompter = Boolean(els.recSyncStart && els.recSyncStart.checked);
        if (syncPrompter) {
          if (state.settings.countdownSec > 0 && !engine.isPlaying) {
            awaitingSyncStart = true;
            updateStatusUI();
            engine.play({
              onCountdownComplete: () => {
                if (awaitingSyncStart) {
                  startMediaRecorderNow();
                }
              },
            });
            return;
          }
          startMediaRecorderNow();
          if (!engine.isPlaying) {
            engine.play({ skipCountdown: true });
          }
          return;
        }

        startMediaRecorderNow();
      }

      function togglePauseResume() {
        if (!mediaRecorder || !isRecording()) return;
        if (recordingState === 'recording' && typeof mediaRecorder.pause === 'function') {
          try {
            mediaRecorder.pause();
            accumulatedMs += Math.max(0, Date.now() - segmentStartMs);
            recordingState = 'paused';
            if (els.recSyncStart && els.recSyncStart.checked && engine.isPlaying) {
              engine.pause();
            }
            updateStatusUI();
          } catch (_e) {}
        } else if (recordingState === 'paused' && typeof mediaRecorder.resume === 'function') {
          try {
            mediaRecorder.resume();
            segmentStartMs = Date.now();
            recordingState = 'recording';
            if (els.recSyncStart && els.recSyncStart.checked && !engine.isPlaying) {
              engine.play({ skipCountdown: true });
            }
            updateStatusUI();
          } catch (_e) {}
        }
      }

      function releaseMediaHardware(alsoRevokeTake) {
        if (awaitingSyncStart) {
          awaitingSyncStart = false;
          engine.cancelCountdown();
        }
        if (mediaRecorder && mediaRecorder.state !== 'inactive') {
          try { mediaRecorder.stop(); } catch (_e) {}
        }
        window.clearInterval(timerInterval);
        timerInterval = null;
        recordingState = 'idle';
        mediaRecorder = null;
        stopStreamTracksOnly();
        if (alsoRevokeTake) {
          hideDownloadBar();
        }
        panelOpen = false;
        if (els.recPanel) els.recPanel.hidden = true;
        els.app.classList.remove('shihab_tp_rec_active');
        if (els.recordOpen) els.recordOpen.setAttribute('aria-pressed', 'false');
        wakeLockController.sync();
        updateStatusUI();
      }

      async function openPanel() {
        if (panelOpen) {
          if (isRecording()) {
            isCollapsed = false;
            updateStatusUI();
            return;
          }
          releaseMediaHardware(false);
          return;
        }
        panelOpen = true;
        isCollapsed = false;
        if (els.recPanel) els.recPanel.hidden = false;
        els.app.classList.add('shihab_tp_rec_active');
        if (els.recordOpen) els.recordOpen.setAttribute('aria-pressed', 'true');
        updateStatusUI();
        await acquireCameraStream(selectedCamId, selectedMicId);
      }

      if (els.recStartBtn) els.recStartBtn.addEventListener('click', toggleStartStop);
      if (els.recPauseBtn) els.recPauseBtn.addEventListener('click', togglePauseResume);
      if (els.recCloseBtn) els.recCloseBtn.addEventListener('click', () => releaseMediaHardware(false));
      if (els.recDiscardBtn) {
        els.recDiscardBtn.addEventListener('click', () => {
          hideDownloadBar();
          totalBytes = 0;
          updateStatusUI();
        });
      }
      if (els.recMuteBtn) {
        els.recMuteBtn.addEventListener('click', () => {
          isMicMuted = !isMicMuted;
          if (stream) {
            const tracks = stream.getAudioTracks();
            for (let i = 0; i < tracks.length; i += 1) {
              tracks[i].enabled = !isMicMuted;
            }
          }
          updateStatusUI();
        });
      }
      if (els.recCollapseBtn) {
        els.recCollapseBtn.addEventListener('click', () => {
          isCollapsed = !isCollapsed;
          updateStatusUI();
        });
      }
      if (els.recMirrorPreview) {
        els.recMirrorPreview.addEventListener('change', updateStatusUI);
      }
      if (els.recCamSelect) {
        els.recCamSelect.addEventListener('change', () => {
          selectedCamId = els.recCamSelect.value;
          if (panelOpen && !isRecording()) {
            acquireCameraStream(selectedCamId, selectedMicId);
          }
        });
      }
      if (els.recMicSelect) {
        els.recMicSelect.addEventListener('change', () => {
          selectedMicId = els.recMicSelect.value;
          if (panelOpen && !isRecording()) {
            acquireCameraStream(selectedCamId, selectedMicId);
          }
        });
      }

      updateStatusUI();

      return {
        isRecording,
        openPanel,
        releaseMediaHardware,
        cancelPendingSync() {
          if (awaitingSyncStart) {
            awaitingSyncStart = false;
            updateStatusUI();
          }
        },
      };
    })();

    function updateEditorStats() {
      const words = countWords(state.active.text);
      const chars = state.active.text.length;
      if (els.statWords) els.statWords.textContent = `${words.toLocaleString()} words`;
      if (els.statChars) els.statChars.textContent = `${chars.toLocaleString()} chars`;
      if (els.statEta) els.statEta.textContent = formatEta(words);
    }

    function renderLibrarySelect() {
      if (!els.scriptSelect) return;
      while (els.scriptSelect.firstChild) {
        els.scriptSelect.removeChild(els.scriptSelect.firstChild);
      }

      if (!state.activeScriptId) {
        const unsavedOpt = document.createElement('option');
        unsavedOpt.value = '';
        unsavedOpt.textContent = `${state.active.title.trim() || 'Current Script'} (Unsaved)`;
        unsavedOpt.selected = true;
        els.scriptSelect.appendChild(unsavedOpt);
      }

      for (let i = 0; i < state.library.length; i += 1) {
        const item = state.library[i];
        const opt = document.createElement('option');
        opt.value = item.id;
        opt.textContent = `${item.title || 'Untitled Script'} (${item.wordCount}w)`;
        if (item.id === state.activeScriptId) {
          opt.selected = true;
        }
        els.scriptSelect.appendChild(opt);
      }

      if (els.deleteScript) {
        els.deleteScript.disabled = !state.activeScriptId || state.library.length === 0;
      }
    }

    function syncEditorInputsFromState() {
      if (els.scriptTitle && els.scriptTitle.value !== state.active.title) {
        els.scriptTitle.value = state.active.title;
      }
      if (els.textarea && els.textarea.value !== state.active.text) {
        els.textarea.value = state.active.text;
      }
      updateEditorStats();
    }

    function applySettingsToDOM() {
      const s = state.settings;
      const fontStack = FONT_FAMILIES[s.fontFamily] || FONT_FAMILIES.inter;

      const targets = [els.app, els.stage].filter(Boolean);
      for (let i = 0; i < targets.length; i += 1) {
        const node = targets[i];
        node.style.setProperty('--tp-bg', s.bgColor);
        node.style.setProperty('--tp-fg', s.textColor);
        node.style.setProperty('--tp-font-size', `${s.fontSize}px`);
        node.style.setProperty('--tp-line-height', String(s.lineHeight));
        node.style.setProperty('--tp-margin-pct', `${s.marginPct}%`);
        node.style.setProperty('--tp-align', s.align);
        node.style.setProperty('--tp-guide-pos', `${s.guidePosPct}%`);
        node.style.setProperty('--tp-font-family', fontStack);
      }

      if (els.viewport) {
        els.viewport.style.backgroundColor = s.bgColor;
        els.viewport.style.color = s.textColor;
      }
      if (els.text) {
        els.text.style.fontSize = `${s.fontSize}px`;
        els.text.style.lineHeight = String(s.lineHeight);
        els.text.style.textAlign = s.align;
        els.text.style.fontFamily = fontStack;
        els.text.style.paddingLeft = `${s.marginPct}%`;
        els.text.style.paddingRight = `${s.marginPct}%`;
      }
      if (els.guideBand) {
        els.guideBand.style.top = `${s.guidePosPct}%`;
      }

      els.app.classList.toggle('shihab_tp_guide_hidden', !s.showGuide);

      if (els.mirrorLayer) {
        els.mirrorLayer.classList.toggle('shihab_tp_mirror_x', s.mirrorX && !s.mirrorY);
        els.mirrorLayer.classList.toggle('shihab_tp_mirror_y', s.mirrorY && !s.mirrorX);
        els.mirrorLayer.classList.toggle('shihab_tp_mirror_xy', s.mirrorX && s.mirrorY);
      }

      if (els.bgColor) els.bgColor.value = s.bgColor;
      if (els.textColor) els.textColor.value = s.textColor;
      if (els.fontSize) els.fontSize.value = String(s.fontSize);
      if (els.fontSizeVal) els.fontSizeVal.textContent = `${s.fontSize}px`;
      if (els.margin) els.margin.value = String(s.marginPct);
      if (els.marginVal) els.marginVal.textContent = `${s.marginPct}%`;
      if (els.speed) els.speed.value = String(s.speed);
      if (els.speedVal) els.speedVal.textContent = String(s.speed);
      if (els.lineHeight) els.lineHeight.value = String(s.lineHeight);
      if (els.lineHeightVal) els.lineHeightVal.textContent = s.lineHeight.toFixed(2);
      if (els.fontFamily) els.fontFamily.value = s.fontFamily;
      if (els.guideToggle) {
        els.guideToggle.setAttribute('aria-pressed', String(s.showGuide));
        els.guideToggle.classList.toggle('is-active', s.showGuide);
      }
      if (els.guidePos) els.guidePos.value = String(s.guidePosPct);
      if (els.guidePosVal) els.guidePosVal.textContent = `${s.guidePosPct}%`;
      if (els.countdown) els.countdown.value = String(s.countdownSec);

      if (els.mirrorXBtn) {
        els.mirrorXBtn.setAttribute('aria-pressed', String(s.mirrorX));
        els.mirrorXBtn.classList.toggle('is-active', s.mirrorX);
      }
      if (els.mirrorYBtn) {
        els.mirrorYBtn.setAttribute('aria-pressed', String(s.mirrorY));
        els.mirrorYBtn.classList.toggle('is-active', s.mirrorY);
      }

      for (let i = 0; i < alignButtons.length; i += 1) {
        const btn = alignButtons[i];
        const active = btn.dataset.align === s.align;
        btn.setAttribute('aria-pressed', String(active));
        btn.classList.toggle('is-active', active);
      }

      for (let i = 0; i < els.presetBtns.length; i += 1) {
        const btn = els.presetBtns[i];
        const active = btn.dataset.tpPreset === s.themePreset;
        btn.setAttribute('aria-pressed', String(active));
        btn.classList.toggle('is-active', active);
      }

      engine.handleRelayout();
      pipController.onSettingsChanged();
    }

    function updateSettings(patch) {
      Object.assign(state.settings, patch);
      state.settings = sanitizeSettings(state.settings);
      applySettingsToDOM();
      scheduleSave();
    }

    function adjustSpeed(delta) {
      const next = clampNumber(state.settings.speed + delta, 1, 50, state.settings.speed);
      if (next !== state.settings.speed) {
        updateSettings({ speed: Math.round(next) });
      }
    }

    function adjustFontSize(delta) {
      const next = clampNumber(state.settings.fontSize + delta, 18, 180, state.settings.fontSize);
      if (next !== state.settings.fontSize) {
        updateSettings({ fontSize: Math.round(next) });
      }
    }

    function setMirrorX(enabled) {
      updateSettings({ mirrorX: Boolean(enabled) });
    }

    function setMirrorY(enabled) {
      updateSettings({ mirrorY: Boolean(enabled) });
    }

    function setShowGuide(enabled) {
      updateSettings({ showGuide: Boolean(enabled) });
    }

    function toggleFullscreen() {
      if (!els.stage) return;
      const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
      if (fsEl) {
        const exitFn = document.exitFullscreen || document.webkitExitFullscreen;
        if (typeof exitFn === 'function') {
          try {
            const p = exitFn.call(document);
            if (p && typeof p.catch === 'function') p.catch(() => {});
          } catch (_e) {}
        }
        return;
      }
      const reqFn = els.stage.requestFullscreen || els.stage.webkitRequestFullscreen;
      if (typeof reqFn !== 'function') {
        showToast('Fullscreen is not supported in this browser.');
        return;
      }
      try {
        const p = reqFn.call(els.stage);
        if (p && typeof p.catch === 'function') {
          p.catch(() => {
            showToast('Fullscreen request was blocked by the browser.');
          });
        }
      } catch (_e) {
        showToast('Fullscreen request was blocked by the browser.');
      }
    }

    function syncFullscreenUI() {
      const active = idleHudController.isStageFullscreen();
      if (els.fullscreen) {
        els.fullscreen.setAttribute('aria-pressed', String(active));
        setButtonLabel(els.fullscreen, active ? 'Exit Fullscreen' : 'Fullscreen', ['fa-expand', 'fa-compress', active ? 'fa-compress' : 'fa-expand']);
      }
      if (els.stageFs) {
        els.stageFs.setAttribute('aria-pressed', String(active));
        setButtonLabel(els.stageFs, active ? 'Exit' : 'Full', ['fa-expand', 'fa-compress', active ? 'fa-compress' : 'fa-expand']);
      }
      idleHudController.schedule();
      window.requestAnimationFrame(() => engine.handleRelayout());
    }

    document.addEventListener('fullscreenchange', syncFullscreenUI);
    document.addEventListener('webkitfullscreenchange', syncFullscreenUI);

    function openShortcutsModal() {
      if (!els.shortcutsModal) return;
      els.shortcutsModal.hidden = false;
      if (els.shortcutsClose) {
        try { els.shortcutsClose.focus(); } catch (_e) {}
      }
    }

    function closeShortcutsModal() {
      if (!els.shortcutsModal) return;
      els.shortcutsModal.hidden = true;
    }

    function toggleShortcutsModal() {
      if (!els.shortcutsModal) return;
      if (els.shortcutsModal.hidden) openShortcutsModal();
      else closeShortcutsModal();
    }

    function handleGlobalKeyDown(ev, sourceDoc) {
      if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
      const doc = sourceDoc || document;
      if (isEditableElement(ev.target) || isEditableElement(doc.activeElement)) return;

      const key = ev.key;

      if (key === ' ') {
        ev.preventDefault();
        engine.togglePlay();
        return;
      }
      if (key === 'ArrowUp') {
        ev.preventDefault();
        adjustSpeed(1);
        return;
      }
      if (key === 'ArrowDown') {
        ev.preventDefault();
        adjustSpeed(-1);
        return;
      }
      if (key === 'ArrowLeft') {
        ev.preventDefault();
        engine.nudgeLines(-3);
        return;
      }
      if (key === 'ArrowRight') {
        ev.preventDefault();
        engine.nudgeLines(3);
        return;
      }
      if (key >= '1' && key <= '9') {
        ev.preventDefault();
        const presetSpeed = SPEED_PRESET_MAP[Number(key) - 1];
        updateSettings({ speed: presetSpeed });
        return;
      }
      if (key === '+' || key === '=') {
        ev.preventDefault();
        adjustFontSize(4);
        return;
      }
      if (key === '-' || key === '_') {
        ev.preventDefault();
        adjustFontSize(-4);
        return;
      }
      if (key === 'r' || key === 'R') {
        ev.preventDefault();
        engine.resetToTop();
        return;
      }
      if (key === 'm' || key === 'M') {
        ev.preventDefault();
        setMirrorX(!state.settings.mirrorX);
        return;
      }
      if (key === 'v' || key === 'V') {
        ev.preventDefault();
        setMirrorY(!state.settings.mirrorY);
        return;
      }
      if (key === 'g' || key === 'G') {
        ev.preventDefault();
        setShowGuide(!state.settings.showGuide);
        return;
      }
      if (key === 'f' || key === 'F') {
        ev.preventDefault();
        toggleFullscreen();
        return;
      }
      if (key === 'p' || key === 'P') {
        ev.preventDefault();
        pipController.toggle();
        return;
      }
      if (key === '?') {
        ev.preventDefault();
        toggleShortcutsModal();
        return;
      }
      if (key === 'Escape') {
        if (els.shortcutsModal && !els.shortcutsModal.hidden) {
          ev.preventDefault();
          closeShortcutsModal();
          return;
        }
        if (engine.countdownRemaining > 0) {
          ev.preventDefault();
          engine.cancelCountdown();
          recorder.cancelPendingSync();
          return;
        }
        if (engine.isPlaying) {
          ev.preventDefault();
          engine.pause();
        }
      }
    }

    document.addEventListener('keydown', (ev) => handleGlobalKeyDown(ev, document));

    function handleFileImport(file) {
      if (!file) return;
      if (file.size > MAX_IMPORT_BYTES) {
        showToast('File too large — maximum supported size is 2 MB.');
        return;
      }
      const isTextName = /\.(txt|md|markdown|text)$/i.test(file.name || '');
      const isTextMime = Boolean(file.type && file.type.startsWith('text/'));
      if (!isTextName && !isTextMime) {
        showToast('Please select a plain text (.txt) or Markdown (.md) file.');
        return;
      }

      const applyImportedText = (rawText) => {
        const snapshot = captureUndoSnapshot();
        const normalized = String(rawText || '').replace(/\r\n?/g, '\n');
        const wasTruncated = normalized.length > MAX_SCRIPT_CHARS;
        const cleanText = sanitizeText(normalized);
        const derivedTitle = sanitizeTitle((file.name || '').replace(/\.[^.]+$/, ''));

        engine.pause();
        if (derivedTitle) state.active.title = derivedTitle;
        state.active.text = cleanText;
        state.active.scrollProgress = 0;
        syncActiveSlotInLibrary();
        syncEditorInputsFromState();
        renderLibrarySelect();
        engine.syncScriptText();
        engine.setProgress(0, false);
        scheduleSave();

        showToast(
          wasTruncated
            ? `Imported "${file.name}" (trimmed to ${MAX_SCRIPT_CHARS.toLocaleString()} characters).`
            : `Imported "${file.name}".`,
          () => restoreUndoSnapshot(snapshot)
        );
      };

      if (typeof file.text === 'function') {
        file.text().then(applyImportedText).catch(() => {
          showToast('Could not read the selected file.');
        });
      } else {
        const reader = new FileReader();
        reader.onload = () => applyImportedText(reader.result);
        reader.onerror = () => showToast('Could not read the selected file.');
        reader.readAsText(file);
      }
    }

    if (els.toggleEditor) {
      els.toggleEditor.addEventListener('click', () => {
        const collapsed = els.app.classList.toggle('shihab_tp_editor_collapsed');
        els.toggleEditor.setAttribute('aria-expanded', String(!collapsed));
        setButtonLabel(
          els.toggleEditor,
          collapsed ? 'Show Editor' : 'Hide Editor',
          ['fa-pen-to-square', 'fa-eye', collapsed ? 'fa-pen-to-square' : 'fa-eye']
        );
        window.requestAnimationFrame(() => engine.handleRelayout());
      });
    }

    if (els.floatPip) els.floatPip.addEventListener('click', () => pipController.toggle());
    if (els.stagePip) els.stagePip.addEventListener('click', () => pipController.toggle());
    if (els.fullscreen) els.fullscreen.addEventListener('click', toggleFullscreen);
    if (els.stageFs) els.stageFs.addEventListener('click', toggleFullscreen);
    if (els.recordOpen) els.recordOpen.addEventListener('click', () => recorder.openPanel());
    if (els.shortcutsBtn) els.shortcutsBtn.addEventListener('click', toggleShortcutsModal);
    if (els.shortcutsClose) els.shortcutsClose.addEventListener('click', closeShortcutsModal);
    if (els.shortcutsModal) {
      els.shortcutsModal.addEventListener('click', (ev) => {
        if (ev.target === els.shortcutsModal) closeShortcutsModal();
      });
    }

    if (els.textarea) {
      els.textarea.addEventListener('input', () => {
        const raw = els.textarea.value;
        const clean = sanitizeText(raw);
        if (clean.length !== raw.length) {
          els.textarea.value = clean;
          showToast(`Script capped at ${MAX_SCRIPT_CHARS.toLocaleString()} characters.`);
        }
        state.active.text = clean;
        syncActiveSlotInLibrary();
        renderLibrarySelect();
        engine.syncScriptText();
        scheduleSave();
      });

      els.textarea.addEventListener('dragover', (ev) => {
        ev.preventDefault();
        els.textarea.classList.add('is-dragover');
      });
      els.textarea.addEventListener('dragleave', () => {
        els.textarea.classList.remove('is-dragover');
      });
      els.textarea.addEventListener('drop', (ev) => {
        ev.preventDefault();
        els.textarea.classList.remove('is-dragover');
        const files = ev.dataTransfer && ev.dataTransfer.files;
        if (files && files.length > 0) {
          handleFileImport(files[0]);
        }
      });
    }

    if (els.scriptTitle) {
      els.scriptTitle.addEventListener('input', () => {
        state.active.title = sanitizeTitle(els.scriptTitle.value);
        syncActiveSlotInLibrary();
        renderLibrarySelect();
        pipController.onScriptChanged();
        scheduleSave();
      });
    }

    if (els.scriptSelect) {
      els.scriptSelect.addEventListener('change', () => {
        const targetId = els.scriptSelect.value;
        if (!targetId) return;
        flushIfDirty();
        const found = state.library.find((item) => item.id === targetId);
        if (!found) return;
        engine.pause();
        state.activeScriptId = found.id;
        state.active = {
          title: found.title,
          text: found.text,
          scrollProgress: 0,
          resumeScroll: true,
        };
        syncEditorInputsFromState();
        renderLibrarySelect();
        engine.syncScriptText();
        engine.setProgress(0, false);
        writeStorageNow();
      });
    }

    if (els.saveNew) {
      els.saveNew.addEventListener('click', () => {
        if (state.library.length >= MAX_LIBRARY_ITEMS) {
          showToast(`Library full (max ${MAX_LIBRARY_ITEMS} scripts). Delete a saved script first or export .txt.`);
          return;
        }
        const baseTitle = state.active.title.trim() || `Script ${state.library.length + 1}`;
        let uniqueTitle = baseTitle;
        let suffix = 2;
        while (state.library.some((item) => item.title.toLowerCase() === uniqueTitle.toLowerCase())) {
          uniqueTitle = `${baseTitle} (${suffix})`;
          suffix += 1;
        }
        const now = Date.now();
        const newEntry = {
          id: generateScriptId(),
          title: sanitizeTitle(uniqueTitle),
          text: state.active.text,
          updatedAt: now,
          wordCount: countWords(state.active.text),
        };
        state.library.unshift(newEntry);
        state.activeScriptId = newEntry.id;
        state.active.title = newEntry.title;
        syncEditorInputsFromState();
        renderLibrarySelect();
        writeStorageNow();
        showToast(`Saved "${newEntry.title}" to library.`);
        if (els.scriptTitle) {
          try {
            els.scriptTitle.focus();
            els.scriptTitle.select();
          } catch (_e) {}
        }
      });
    }

    if (els.deleteScript) {
      els.deleteScript.addEventListener('click', () => {
        if (!state.activeScriptId) return;
        const idx = state.library.findIndex((item) => item.id === state.activeScriptId);
        if (idx < 0) return;
        const snapshot = captureUndoSnapshot();
        const removed = state.library[idx];
        state.library.splice(idx, 1);
        engine.pause();
        if (state.library.length > 0) {
          const next = state.library[0];
          state.activeScriptId = next.id;
          state.active = {
            title: next.title,
            text: next.text,
            scrollProgress: 0,
            resumeScroll: true,
          };
        } else {
          state.activeScriptId = null;
          state.active = {
            title: 'Untitled Script',
            text: '',
            scrollProgress: 0,
            resumeScroll: true,
          };
        }
        syncEditorInputsFromState();
        renderLibrarySelect();
        engine.syncScriptText();
        engine.setProgress(0, false);
        writeStorageNow();
        showToast(`Deleted "${removed.title}".`, () => restoreUndoSnapshot(snapshot));
      });
    }

    if (els.importBtn && els.importFile) {
      els.importBtn.addEventListener('click', () => els.importFile.click());
      els.importFile.addEventListener('change', () => {
        const file = els.importFile.files && els.importFile.files[0];
        if (file) handleFileImport(file);
        els.importFile.value = '';
      });
    }

    if (els.exportBtn) {
      els.exportBtn.addEventListener('click', () => {
        const blob = new Blob([state.active.text], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${slugifyFilename(state.active.title)}.txt`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        showToast(`Exported ${link.download}`);
      });
    }

    if (els.sampleBtn) {
      els.sampleBtn.addEventListener('click', () => {
        const snapshot = captureUndoSnapshot();
        engine.pause();
        state.active.title = DEFAULT_SCRIPT_TITLE;
        state.active.text = DEFAULT_SCRIPT_TEXT;
        state.active.scrollProgress = 0;
        syncActiveSlotInLibrary();
        syncEditorInputsFromState();
        renderLibrarySelect();
        engine.syncScriptText();
        engine.setProgress(0, false);
        scheduleSave();
        showToast('Loaded sample script.', () => restoreUndoSnapshot(snapshot));
      });
    }

    if (els.clearBtn) {
      els.clearBtn.addEventListener('click', () => {
        if (!state.active.text) return;
        const snapshot = captureUndoSnapshot();
        engine.pause();
        state.active.text = '';
        state.active.scrollProgress = 0;
        syncActiveSlotInLibrary();
        syncEditorInputsFromState();
        renderLibrarySelect();
        engine.syncScriptText();
        engine.setProgress(0, false);
        scheduleSave();
        showToast('Script cleared.', () => restoreUndoSnapshot(snapshot));
      });
    }

    if (els.reloadTabBtn) {
      els.reloadTabBtn.addEventListener('click', () => {
        if (!pendingCrossTabState) return;
        const incoming = pendingCrossTabState;
        pendingCrossTabState = null;
        engine.pause();
        state.activeScriptId = incoming.activeScriptId;
        state.active = incoming.active;
        state.library = incoming.library;
        state.settings = incoming.settings;
        state.updatedAt = incoming.updatedAt;
        hideStorageBanner();
        syncEditorInputsFromState();
        renderLibrarySelect();
        applySettingsToDOM();
        engine.syncScriptText();
        engine.setProgress(state.active.scrollProgress, false);
        setSaveStatus('Synced from another tab');
      });
    }

    if (els.playBtn) els.playBtn.addEventListener('click', () => engine.togglePlay());
    if (els.resetBtn) els.resetBtn.addEventListener('click', () => engine.resetToTop());

    for (let i = 0; i < alignButtons.length; i += 1) {
      alignButtons[i].addEventListener('click', (ev) => {
        const align = ev.currentTarget.dataset.align;
        if (align) updateSettings({ align });
      });
    }

    if (els.mirrorXBtn) els.mirrorXBtn.addEventListener('click', () => setMirrorX(!state.settings.mirrorX));
    if (els.mirrorYBtn) els.mirrorYBtn.addEventListener('click', () => setMirrorY(!state.settings.mirrorY));

    if (els.drawerToggle && els.controlsDrawer) {
      els.drawerToggle.addEventListener('click', () => {
        const isOpen = els.controlsDrawer.classList.toggle('is-open');
        els.controlsDrawer.classList.toggle('shihab_tp_drawer_open', isOpen);
        els.drawerToggle.setAttribute('aria-expanded', String(isOpen));
        window.requestAnimationFrame(() => engine.handleRelayout());
      });
    }

    if (els.bgColor) {
      els.bgColor.addEventListener('input', () => {
        updateSettings({ bgColor: els.bgColor.value, themePreset: 'custom' });
      });
    }
    if (els.textColor) {
      els.textColor.addEventListener('input', () => {
        updateSettings({ textColor: els.textColor.value, themePreset: 'custom' });
      });
    }

    for (let i = 0; i < els.presetBtns.length; i += 1) {
      els.presetBtns[i].addEventListener('click', (ev) => {
        const key = ev.currentTarget.dataset.tpPreset;
        const preset = key && THEME_PRESETS[key];
        if (!preset) return;
        updateSettings({
          bgColor: preset.bgColor,
          textColor: preset.textColor,
          themePreset: key,
        });
      });
    }

    if (els.fontSize) {
      els.fontSize.addEventListener('input', () => updateSettings({ fontSize: Number(els.fontSize.value) }));
    }
    if (els.margin) {
      els.margin.addEventListener('input', () => updateSettings({ marginPct: Number(els.margin.value) }));
    }
    if (els.speed) {
      els.speed.addEventListener('input', () => updateSettings({ speed: Number(els.speed.value) }));
    }
    if (els.lineHeight) {
      els.lineHeight.addEventListener('input', () => updateSettings({ lineHeight: Number(els.lineHeight.value) }));
    }
    if (els.fontFamily) {
      els.fontFamily.addEventListener('change', () => updateSettings({ fontFamily: els.fontFamily.value }));
    }
    if (els.guideToggle) {
      els.guideToggle.addEventListener('click', () => setShowGuide(!state.settings.showGuide));
    }
    if (els.guidePos) {
      els.guidePos.addEventListener('input', () => updateSettings({ guidePosPct: Number(els.guidePos.value) }));
    }
    if (els.countdown) {
      els.countdown.addEventListener('change', () => updateSettings({ countdownSec: Number(els.countdown.value) }));
    }

    if (els.progressBar) {
      els.progressBar.addEventListener('pointerdown', () => engine.setDraggingProgress(true));
      els.progressBar.addEventListener('pointerup', () => engine.setDraggingProgress(false));
      els.progressBar.addEventListener('pointercancel', () => engine.setDraggingProgress(false));
      els.progressBar.addEventListener('input', () => {
        engine.setProgress(Number(els.progressBar.value) / 1000, false);
      });
      els.progressBar.addEventListener('change', () => {
        engine.setDraggingProgress(false);
        engine.setProgress(Number(els.progressBar.value) / 1000, true);
      });
    }

    if (els.viewport) {
      let touchStartY = 0;
      let touchLastY = 0;
      let touchDragged = false;
      let lastTouchEndMs = 0;

      els.viewport.addEventListener('wheel', (ev) => {
        ev.preventDefault();
        engine.nudgePx(ev.deltaY * 0.85);
      }, { passive: false });

      els.viewport.addEventListener('touchstart', (ev) => {
        if (!ev.touches || ev.touches.length !== 1) return;
        touchStartY = ev.touches[0].clientY;
        touchLastY = touchStartY;
        touchDragged = false;
      }, { passive: true });

      els.viewport.addEventListener('touchmove', (ev) => {
        if (!ev.touches || ev.touches.length !== 1) return;
        const currentY = ev.touches[0].clientY;
        if (!touchDragged && Math.abs(currentY - touchStartY) > 6) {
          touchDragged = true;
        }
        if (touchDragged) {
          ev.preventDefault();
          const dy = touchLastY - currentY;
          touchLastY = currentY;
          engine.nudgePx(dy);
        }
      }, { passive: false });

      els.viewport.addEventListener('touchend', () => {
        if (touchDragged) {
          lastTouchEndMs = Date.now();
          scheduleSave();
        }
      }, { passive: true });

      els.viewport.addEventListener('click', (ev) => {
        if (Date.now() - lastTouchEndMs < 350) return;
        if (ev.target && ev.target.closest('button, input, select, a, label')) return;
        engine.togglePlay();
      });
    }

    window.addEventListener('resize', () => {
      engine.handleRelayout();
    }, { passive: true });

    if (typeof window.ResizeObserver === 'function' && els.viewport) {
      try {
        const ro = new window.ResizeObserver(() => engine.handleRelayout());
        ro.observe(els.viewport);
      } catch (_e) {}
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => engine.handleRelayout()).catch(() => {});
    }

    window.addEventListener('storage', (ev) => {
      if (ev.key !== STORAGE_KEY || typeof ev.newValue !== 'string') return;
      const incoming = parsePersistedState(ev.newValue);
      if (!incoming || incoming.updatedAt <= state.updatedAt) return;

      state.updatedAt = incoming.updatedAt;
      state.settings = incoming.settings;
      state.library = incoming.library;
      applySettingsToDOM();

      const activeChanged =
        incoming.active.text !== state.active.text ||
        incoming.active.title !== state.active.title ||
        incoming.activeScriptId !== state.activeScriptId;

      if (activeChanged) {
        const isEditing =
          document.activeElement === els.textarea ||
          document.activeElement === els.scriptTitle;
        if (isEditing) {
          pendingCrossTabState = incoming;
          renderLibrarySelect();
          showStorageBanner('Script updated in another tab.', true);
          return;
        }
        state.activeScriptId = incoming.activeScriptId;
        state.active = incoming.active;
        syncEditorInputsFromState();
        renderLibrarySelect();
        engine.syncScriptText();
        engine.setProgress(state.active.scrollProgress, false);
        setSaveStatus('Synced from another tab');
      } else {
        renderLibrarySelect();
      }
    });

    function handlePageExit() {
      flushIfDirty();
      pipController.closeActive();
      recorder.releaseMediaHardware(true);
    }

    window.addEventListener('pagehide', handlePageExit);
    window.addEventListener('beforeunload', handlePageExit);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        flushIfDirty();
      }
    });

    syncEditorInputsFromState();
    renderLibrarySelect();
    applySettingsToDOM();
    engine.syncScriptText();

    if (storageUnavailable) {
      setSaveStatus('In-memory only');
      showStorageBanner(
        'Browser storage is unavailable — changes are kept for this session. Export .txt to back up your script.',
        false
      );
    } else if (restoredFromCache) {
      setSaveStatus('Restored from browser cache');
    } else {
      setSaveStatus('Auto-save ready');
    }

    window.requestAnimationFrame(() => {
      engine.handleRelayout();
      if (restoredFromCache && state.active.resumeScroll && state.active.scrollProgress > 0) {
        engine.setProgress(state.active.scrollProgress, false);
      } else {
        engine.updateProgressUI();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTeleprompter, { once: true });
  } else {
    initTeleprompter();
  }
})();
