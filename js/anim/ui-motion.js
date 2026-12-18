/* ==========================================================================
   Interactive Animation Controls, Special Mode SVGs & Section Choreography
   ========================================================================== */
import {
  ANIMATION_MODES,
  getAnimationMode,
  setAnimationMode,
  onAnimationModeChange,
  supportsWebGL,
  prefersReducedMotion,
  modeIconSvg
} from './core.js';

/* ---------- 1. Custom Eased rAF Smooth Anchor Scroller (matches wl()) ---------- */

let activeScrollCancel = null;
let isProgrammaticScroll = false;

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function computeTargetTop(el) {
  if (!el || el.id === 'home') return 0;
  const nav = document.querySelector('nav.navbar');
  const offset = nav ? nav.offsetHeight + 8 : 72;
  return Math.max(0, el.getBoundingClientRect().top + window.scrollY - offset);
}

function focusFragmentTarget(el, id) {
  if (id && typeof history?.replaceState === 'function') {
    try {
      history.replaceState(null, '', `#${encodeURIComponent(id)}`);
    } catch {
      /* ignore restricted history contexts */
    }
  }
  if (!el) return;
  if (!el.hasAttribute('tabindex')) {
    el.setAttribute('tabindex', '-1');
  }
  el.focus({ preventScroll: true });
}

export function smoothScrollTo(targetEl, navId) {
  activeScrollCancel?.();
  if (navId) {
    window.dispatchEvent(new CustomEvent('shihab:nav-target', { detail: navId }));
  }

  const startY = window.scrollY;
  const endY = computeTargetTop(targetEl);
  const dist = Math.abs(endY - startY);

  if (dist < 2 || prefersReducedMotion()) {
    if (dist >= 2) window.scrollTo({ top: endY, behavior: 'instant' });
    focusFragmentTarget(targetEl, navId);
    return;
  }

  const duration = Math.min(1500, Math.max(650, 480 + dist * 0.3));
  let rafId = 0;
  let cancelled = false;
  const t0 = performance.now();
  isProgrammaticScroll = true;

  const stop = (completed) => {
    if (cancelled) return;
    cancelled = true;
    cancelAnimationFrame(rafId);
    window.removeEventListener('wheel', onInterrupt);
    window.removeEventListener('touchstart', onInterrupt);
    window.removeEventListener('keydown', onInterrupt);
    window.removeEventListener('pointerdown', onInterrupt);
    isProgrammaticScroll = false;
    if (activeScrollCancel === onInterrupt) activeScrollCancel = null;
    if (completed) focusFragmentTarget(targetEl, navId);
    window.dispatchEvent(new Event('scroll'));
  };
  const onInterrupt = () => stop(false);

  activeScrollCancel = onInterrupt;
  window.addEventListener('wheel', onInterrupt, { passive: true });
  window.addEventListener('touchstart', onInterrupt, { passive: true });
  window.addEventListener('keydown', onInterrupt);
  window.addEventListener('pointerdown', onInterrupt, { passive: true });

  const tick = (now) => {
    if (cancelled) return;
    const p = Math.min(1, (now - t0) / duration);
    const y = startY + (endY - startY) * easeInOutCubic(p);
    window.scrollTo({ top: y, behavior: 'instant' });
    if (p < 1) {
      rafId = requestAnimationFrame(tick);
    } else {
      window.scrollTo({ top: endY, behavior: 'instant' });
      stop(true);
    }
  };

  rafId = requestAnimationFrame(tick);
}

function initSmoothAnchors() {
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = e.target?.closest?.('a[href*="#"]');
    if (!link) return;
    const rawHref = link.getAttribute('href') || '';
    if (rawHref === '#' || rawHref === '#main-content') return;

    let url;
    try {
      url = new URL(link.href, window.location.href);
    } catch {
      return;
    }
    const normPath = (p) => p.replace(/index\.html$/i, '').replace(/\/+$/, '') || '/';
    if (url.origin !== window.location.origin || normPath(url.pathname) !== normPath(window.location.pathname)) {
      return;
    }

    const rawHash = url.hash.slice(1);
    if (!rawHash) return;
    let id = rawHash;
    try {
      id = decodeURIComponent(rawHash);
    } catch {
      return;
    }
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    smoothScrollTo(target, id);
  });
}

/* ---------- 2. Desktop Floating Animation Picker (.anim-picker in #home) ---------- */

function mountDesktopPicker(homeEl) {
  const host = homeEl || document.body;
  if (!host || !supportsWebGL() || document.querySelector('.anim-picker')) return;

  const picker = document.createElement('div');
  picker.className = homeEl ? 'anim-picker' : 'anim-picker anim-picker--fixed';
  picker.dataset.open = 'false';

  const curMode = getAnimationMode();
  const curObj = ANIMATION_MODES.find((m) => m.id === curMode) || ANIMATION_MODES[0];

  picker.innerHTML = `
    <div class="anim-picker__panel">
      <button type="button" class="anim-picker__head" aria-expanded="false" aria-controls="anim-picker-list" aria-label="Animation ${curObj.label} theme">
        <span class="anim-picker__cur">${modeIconSvg(curObj.id, 19)}</span>
        <span class="anim-picker__caption">
          <span class="anim-picker__caption-title">Animation</span>
          <span class="anim-picker__caption-value">${curObj.label}</span>
        </span>
        <svg class="anim-picker__chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>
      </button>
      <div id="anim-picker-list" class="anim-picker__list" role="radiogroup" aria-label="Animation theme" aria-hidden="true" inert>
        <div class="anim-picker__inner">
          ${ANIMATION_MODES.map(
            (m, i) => `
              <button type="button" role="radio" aria-checked="${m.id === curMode}" tabindex="-1"
                data-mode="${m.id}" data-tip="${m.label}" aria-label="${m.label} — ${m.blurb}"
                class="anim-opt${m.id === curMode ? ' is-active' : ''}" style="--k:${i}">
                ${modeIconSvg(m.id, 20)}
              </button>`
          ).join('')}
        </div>
      </div>
    </div>
  `;

  host.appendChild(picker);

  const headBtn = picker.querySelector('.anim-picker__head');
  const curIconSlot = picker.querySelector('.anim-picker__cur');
  const captionVal = picker.querySelector('.anim-picker__caption-value');
  const listEl = picker.querySelector('.anim-picker__list');
  const optBtns = Array.from(picker.querySelectorAll('.anim-opt'));

  let isOpen = false;
  let closeTimer = 0;

  const syncSelection = (modeId) => {
    const item = ANIMATION_MODES.find((m) => m.id === modeId) || ANIMATION_MODES[0];
    if (curIconSlot) curIconSlot.innerHTML = modeIconSvg(item.id, 19);
    if (captionVal) captionVal.textContent = item.label;
    headBtn?.setAttribute('aria-label', `Animation ${item.label} theme`);
    optBtns.forEach((btn) => {
      const active = btn.dataset.mode === modeId;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
      btn.tabIndex = isOpen && active ? 0 : -1;
    });
  };

  const setOpen = (next, restoreFocus = false) => {
    window.clearTimeout(closeTimer);
    if (!next && listEl?.contains(document.activeElement)) {
      if (restoreFocus) headBtn?.focus();
      else document.activeElement.blur();
    }
    isOpen = next;
    picker.dataset.open = String(isOpen);
    headBtn?.setAttribute('aria-expanded', String(isOpen));
    if (listEl) {
      listEl.inert = !isOpen;
      listEl.setAttribute('aria-hidden', String(!isOpen));
    }
    syncSelection(getAnimationMode());
  };

  headBtn?.addEventListener('click', () => setOpen(!isOpen, false));

  optBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const m = btn.dataset.mode;
      if (m) setAnimationMode(m);
      window.clearTimeout(closeTimer);
      closeTimer = window.setTimeout(() => setOpen(false, true), 260);
    });
  });

  listEl?.addEventListener('keydown', (e) => {
    if (!['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    const curIdx = ANIMATION_MODES.findIndex((m) => m.id === getAnimationMode());
    let nextIdx = curIdx;
    if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = ANIMATION_MODES.length - 1;
    else {
      const dir = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1;
      nextIdx = (curIdx + dir + ANIMATION_MODES.length) % ANIMATION_MODES.length;
    }
    const next = ANIMATION_MODES[nextIdx];
    setAnimationMode(next.id);
    listEl.querySelector(`[data-mode="${next.id}"]`)?.focus();
  });

  document.addEventListener('pointerdown', (e) => {
    if (isOpen && !picker.contains(e.target)) setOpen(false, false);
  });

  document.addEventListener('keydown', (e) => {
    if (isOpen && e.key === 'Escape') {
      setOpen(false, true);
    }
  });

  onAnimationModeChange(syncSelection);
}

/* ---------- 3. Navbar Integration: Mobile Dropdown, Sketch Doodle & Indicator ---------- */

function enhanceNavbar(navEl) {
  if (!navEl || navEl.dataset.ayanNavEnhanced === 'true') return;
  navEl.dataset.ayanNavEnhanced = 'true';

  // 3a. Sketch pencil doodle inside .nav-brand (preserves flexbox layout & mobile order)
  const brand = navEl.querySelector('.nav-brand');
  if (brand && !brand.querySelector('.sketch-header-doodle')) {
    const doodle = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    doodle.setAttribute('class', 'sketch-header-doodle');
    doodle.setAttribute('viewBox', '0 0 48 32');
    doodle.setAttribute('aria-hidden', 'true');
    doodle.innerHTML =
      '<path d="m4 23 15-15 8 8-15 15-9 2zM16 11l8 8M28 9l5-5 11 11-5 5M31 6l-3-3"/><path d="M33 27h11M36 23h8"/>';
    brand.appendChild(doodle);
  }

  // 3b. Mobile Animation Dropdown (.anim-dd button in .nav-actions, menu portaled to document.body)
  const actions = navEl.querySelector('.nav-actions');
  if (actions && supportsWebGL() && !actions.querySelector('.anim-dd')) {
    const curMode = getAnimationMode();
    const curObj = ANIMATION_MODES.find((m) => m.id === curMode) || ANIMATION_MODES[0];

    const dd = document.createElement('div');
    dd.className = 'anim-dd';
    dd.dataset.open = 'false';
    dd.innerHTML = `
      <button type="button" class="anim-dd__btn" aria-haspopup="listbox" aria-controls="anim-dd-menu" aria-expanded="false" aria-label="Animation theme: ${curObj.label}" title="Animation theme">
        <span class="anim-dd__cur-ico">${modeIconSvg(curMode, 18)}</span>
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="anim-dd__chev"><path d="M6 9l6 6 6-6"/></svg>
      </button>
    `;
    actions.prepend(dd);

    // Portal fixed menu onto document.body so navbar transform/backdrop-filter never clips or traps z-index
    let menu = document.getElementById('anim-dd-menu');
    if (menu) menu.remove();
    menu = document.createElement('div');
    menu.id = 'anim-dd-menu';
    menu.className = 'anim-dd__menu';
    menu.setAttribute('role', 'listbox');
    menu.setAttribute('aria-label', 'Animation theme');
    menu.setAttribute('aria-hidden', 'true');
    menu.dataset.open = 'false';
    menu.inert = true;
    menu.innerHTML = ANIMATION_MODES.map(
      (m, idx) => `
        <button type="button" role="option" aria-selected="${m.id === curMode}" tabindex="${m.id === curMode ? 0 : -1}" data-mode="${m.id}"
          class="anim-dd__item${m.id === curMode ? ' is-active' : ''}" style="--k:${idx}">
          <span class="anim-dd__item-icon">${modeIconSvg(m.id, 17)}</span>
          <span class="anim-dd__item-label">${m.label}</span>
        </button>`
    ).join('');
    document.body.appendChild(menu);

    const btn = dd.querySelector('.anim-dd__btn');
    const iconSlot = dd.querySelector('.anim-dd__cur-ico');
    const items = Array.from(menu.querySelectorAll('.anim-dd__item'));
    let open = false;

    const syncDdSelection = (modeId) => {
      const obj = ANIMATION_MODES.find((m) => m.id === modeId) || ANIMATION_MODES[0];
      if (iconSlot) iconSlot.innerHTML = modeIconSvg(obj.id, 18);
      btn?.setAttribute('aria-label', `Animation theme: ${obj.label}`);
      items.forEach((item) => {
        const active = item.dataset.mode === modeId;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-selected', String(active));
        item.tabIndex = active ? 0 : -1;
      });
    };

    const setDdOpen = (next, restoreFocus = false) => {
      if (!next && menu.contains(document.activeElement)) {
        if (restoreFocus) btn?.focus();
        else document.activeElement.blur();
      }
      open = next;
      if (open && btn) {
        const rect = btn.getBoundingClientRect();
        menu.style.top = `${Math.round(rect.bottom) + 12}px`;
      }
      dd.dataset.open = String(open);
      menu.dataset.open = String(open);
      menu.inert = !open;
      menu.setAttribute('aria-hidden', String(!open));
      btn?.setAttribute('aria-expanded', String(open));
      if (open) {
        const activeItem = items.find((it) => it.classList.contains('is-active')) || items[0];
        activeItem?.focus();
      }
    };

    btn?.addEventListener('click', (e) => {
      e.stopPropagation();
      setDdOpen(!open, false);
    });

    items.forEach((item) => {
      item.addEventListener('click', () => {
        const m = item.dataset.mode;
        if (m) setAnimationMode(m);
        setDdOpen(false, true);
      });
    });

    menu.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        setDdOpen(false, true);
        return;
      }
      if (!['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
      e.preventDefault();
      const idx = Math.max(0, items.indexOf(document.activeElement));
      let nextIdx = idx;
      if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = items.length - 1;
      else if (e.key === 'ArrowRight') nextIdx = (idx + 1) % items.length;
      else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + items.length) % items.length;
      else if (e.key === 'ArrowDown') nextIdx = (idx + 2) % items.length;
      else if (e.key === 'ArrowUp') nextIdx = (idx - 2 + items.length) % items.length;
      items.forEach((it, i) => {
        it.tabIndex = i === nextIdx ? 0 : -1;
      });
      items[nextIdx]?.focus();
    });

    document.addEventListener('pointerdown', (e) => {
      if (open && !dd.contains(e.target) && !menu.contains(e.target)) setDdOpen(false, false);
    });
    document.addEventListener('keydown', (e) => {
      if (open && e.key === 'Escape') {
        setDdOpen(false, true);
      }
    });
    window.addEventListener('scroll', () => {
      if (open) setDdOpen(false, menu.contains(document.activeElement));
    }, { passive: true });

    onAnimationModeChange(syncDdSelection);
  }

  // 3c. Gliding Active Nav Indicator + Scrolled Shadow + Cached-Offset rAF Scrollspy
  const navLinks = navEl.querySelector('.nav-links');
  if (navLinks) {
    let indicator = navLinks.querySelector('.shihab_nav_indicator');
    if (!indicator) {
      indicator = document.createElement('span');
      indicator.className = 'shihab_nav_indicator';
      indicator.setAttribute('aria-hidden', 'true');
      navLinks.prepend(indicator);
    }

    const anchors = Array.from(navLinks.querySelectorAll(':scope > a, .shihab_nav_tools_link'));
    const findNavAnchor = (sectionId) => {
      if (sectionId === 'contact') return null;
      if (sectionId === 'home' || sectionId === 'education' || sectionId === 'skills' || sectionId === 'services') {
        return anchors[0] || null;
      }
      if (sectionId === 'experience') return anchors.find((a) => (a.getAttribute('href') || '').includes('#experience')) || null;
      if (sectionId === 'certifications') return anchors.find((a) => (a.getAttribute('href') || '').includes('certifications')) || null;
      if (sectionId === 'projects') return anchors.find((a) => (a.getAttribute('href') || '').includes('projects')) || null;
      if (sectionId === 'tools') return navLinks.querySelector('.shihab_nav_tools_link') || null;
      return anchors[0] || null;
    };

    const sectionIds = ['home', 'education', 'skills', 'services', 'experience', 'projects', 'tools', 'certifications', 'contact'];
    let cachedSections = [];
    const resolveInnerRoute = () => {
      const p = window.location.pathname.toLowerCase();
      if (p.includes('/front/projects')) return 'projects';
      if (p.includes('/front/certifications')) return 'certifications';
      if (p.includes('/tools')) return 'tools';
      if (p.includes('/front/contact')) return 'contact';
      return 'home';
    };
    let currentSec = document.getElementById('home') ? 'home' : resolveInnerRoute();
    let scrollRaf = 0;

    const measureSections = () => {
      if (!document.getElementById('home')) {
        cachedSections = [];
        return;
      }
      cachedSections = sectionIds
        .map((id) => {
          const el = document.getElementById(id);
          if (!el) return null;
          return { id, top: el.getBoundingClientRect().top + window.scrollY };
        })
        .filter(Boolean);
    };

    const syncIndicator = () => {
      const activeLink = findNavAnchor(currentSec);
      const isDesktop = window.innerWidth > 768;

      // Batch DOM reads before writes to prevent forced reflow
      let tx = 0;
      let width = 0;
      if (activeLink && isDesktop) {
        const navRect = navLinks.getBoundingClientRect();
        const linkRect = activeLink.getBoundingClientRect();
        tx = linkRect.left - navRect.left;
        width = linkRect.width;
      }

      anchors.forEach((a) => a.classList.toggle('is-active-nav', a === activeLink));
      if (!activeLink || !isDesktop || !width) {
        indicator.style.opacity = '0';
        indicator.classList.remove('is-shown');
        return;
      }
      indicator.style.transform = `translateX(${tx}px)`;
      indicator.style.width = `${width}px`;
      indicator.style.opacity = '1';
      indicator.classList.add('is-shown');
    };

    const applyScroll = () => {
      scrollRaf = 0;
      const sy = window.scrollY;
      navEl.classList.toggle('is-scrolled', sy > 56);
      if (isProgrammaticScroll || !cachedSections.length) return;
      const cutoff = sy + window.innerHeight / 3;
      let active = 'home';
      for (const s of cachedSections) {
        if (s.top <= cutoff) active = s.id;
      }
      if (active !== currentSec) {
        currentSec = active;
        syncIndicator();
      }
    };

    const scheduleScroll = () => {
      if (!scrollRaf) scrollRaf = requestAnimationFrame(applyScroll);
    };

    let resizeDebounce = 0;
    const debouncedMeasure = () => {
      window.clearTimeout(resizeDebounce);
      resizeDebounce = window.setTimeout(() => {
        measureSections();
        syncIndicator();
      }, 150);
    };

    window.addEventListener('scroll', scheduleScroll, { passive: true });
    window.addEventListener('resize', debouncedMeasure, { passive: true });
    window.addEventListener('shihab:nav-target', (e) => {
      if (e.detail && document.getElementById('home')) {
        currentSec = e.detail;
        syncIndicator();
      }
    });

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(debouncedMeasure);
      ro.observe(navLinks);
      if (document.body && document.getElementById('home')) ro.observe(document.body);
    }
    document.fonts?.ready.then(() => {
      measureSections();
      syncIndicator();
    }).catch(() => {});

    measureSections();
    applyScroll();
    syncIndicator();
  }
}

function initNavbarWatcher() {
  const existing = document.querySelector('nav.navbar');
  if (existing) {
    enhanceNavbar(existing);
    return;
  }
  const obs = new MutationObserver(() => {
    const nav = document.querySelector('nav.navbar');
    if (nav) {
      obs.disconnect();
      enhanceNavbar(nav);
    }
  });
  obs.observe(document.body, { childList: true });
}

/* ---------- 4. Code Mode Tactical Emerald Crosshair Cursor (.cyber-xhair) ---------- */

function initCyberCrosshair() {
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const forcedColors = window.matchMedia('(forced-colors: active)').matches;
  if (!finePointer || forcedColors || prefersReducedMotion()) return;

  let el = null;
  let active = false;
  let rafId = 0;
  let px = 0;
  let py = 0;

  const paint = () => {
    rafId = 0;
    if (!el) return;
    el.style.transform = `translate3d(${px}px, ${py}px, 0)`;
    el.style.opacity = '1';
  };

  const onMove = (e) => {
    if (!el || e.pointerType === 'touch') return;
    px = e.clientX;
    py = e.clientY;
    if (!rafId) rafId = requestAnimationFrame(paint);
  };
  const onDown = () => el?.classList.add('is-down');
  const onUp = () => el?.classList.remove('is-down');
  const onLeave = () => {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (el) el.style.opacity = '0';
  };

  const sync = (modeId) => {
    const shouldShow = modeId === 'code' && !prefersReducedMotion();
    if (shouldShow === active) return;
    active = shouldShow;

    if (active) {
      document.documentElement.classList.add('cyber-cursor');
      if (!el) {
        el = document.createElement('div');
        el.className = 'cyber-xhair';
        el.setAttribute('aria-hidden', 'true');
        el.innerHTML = `
          <svg viewBox="0 0 88 88" width="88" height="88">
            <circle cx="44" cy="44" r="17"/>
            <g class="cyber-xhair__dash">
              <path d="M44 15.5a28.5 28.5 0 0 1 24.7 14.2"/>
              <path d="M72.5 44a28.5 28.5 0 0 1-14.2 24.7"/>
              <path d="M44 72.5a28.5 28.5 0 0 1-24.7-14.2"/>
              <path d="M15.5 44a28.5 28.5 0 0 1 14.2-24.7"/>
            </g>
            <path d="M44 2v18M44 68v18M2 44h18M68 44h18"/>
            <circle cx="44" cy="44" r="1.8" class="cyber-xhair__dot"/>
          </svg>
        `;
        document.body.appendChild(el);
      }
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('pointerdown', onDown, { passive: true });
      window.addEventListener('pointerup', onUp, { passive: true });
      window.addEventListener('pointercancel', onUp, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
    } else {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      document.documentElement.classList.remove('cyber-cursor');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      if (el) {
        el.remove();
        el = null;
      }
    }
  };

  sync(getAnimationMode());
  onAnimationModeChange(sync);
}

/* ---------- 5. Lazily Mounted Special Mode SVGs (Sketch & Neural) ---------- */

function mountSpecialModeOverlays(homeEl) {
  if (homeEl && !homeEl.querySelector('.shihab_blob')) {
    for (let i = 1; i <= 3; i++) {
      const b = document.createElement('div');
      b.className = `shihab_blob shihab_blob--${i}`;
      b.setAttribute('aria-hidden', 'true');
      homeEl.prepend(b);
    }
  }

  const ensureSketchOverlays = () => {
    if (!document.querySelector('.sketch-backdrop')) {
      const bd = document.createElement('div');
      bd.className = 'sketch-backdrop';
      bd.setAttribute('aria-hidden', 'true');
      bd.innerHTML = `
        <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
          <g class="sketch-doodle sketch-doodle--blue" transform="translate(88 160) rotate(-7)"><path d="M4 22 49 4l43 18v54L49 94 4 76z"/><path d="m4 22 45 19 43-19M49 41v53"/><path d="m22 35 8 4-8 4m15 4h14"/></g>
          <g class="sketch-doodle sketch-doodle--pink" transform="translate(1210 195) rotate(5)"><rect x="4" y="8" width="126" height="82" rx="7"/><path d="M4 28h126M18 18h2m11 0h2"/><path d="m53 47-12 9 12 9m25-18 12 9-12 9m-9-14-8 20"/></g>
          <g class="sketch-doodle sketch-doodle--green" transform="translate(135 610) rotate(4)"><ellipse cx="58" cy="20" rx="48" ry="15"/><path d="M10 20v52c0 9 22 16 48 16s48-7 48-16V20M10 46c0 9 22 16 48 16s48-7 48-16"/><path d="m43 37 12 11-12 11m28-22L59 59"/></g>
          <g class="sketch-doodle sketch-doodle--orange" transform="translate(1190 620) rotate(-6)"><path d="M8 82V34L66 5l58 29v48H8zM0 35 66 0l66 35M51 82V53h30v29M24 49h13m60 0h13"/><path d="M100 15h17v18"/></g>
          <g class="sketch-doodle sketch-doodle--purple" transform="translate(670 110) rotate(3)"><path d="M9 9h52v52H9zM22 23h25M22 34h25M22 45h16"/><path d="m80 42 28-28 15 15-28 28-19 5zM108 14l15 15"/></g>
          <g class="sketch-doodle sketch-doodle--pink" transform="translate(605 730) rotate(-3)"><path d="M10 28c0-12 10-20 22-20 9 0 16 5 20 13 5-8 12-13 21-13 12 0 22 8 22 20 0 19-43 49-43 49S10 47 10 28z"/></g>
          <g class="sketch-doodle sketch-doodle--purple" transform="translate(360 75) rotate(-8)"><path d="M10 10h24v24H10zM16 17h12M16 23h10M16 29h8"/></g>
          <g class="sketch-doodle sketch-doodle--orange" transform="translate(985 85) rotate(9)"><path d="m8 28 24-24 12 12-24 24-16 4zM27 9l12 12M4 44l8-2"/></g>
          <g class="sketch-doodle sketch-doodle--blue" transform="translate(520 425) rotate(5)"><path d="m8 18 14-14 14 14-14 14zM22 4v28M8 18h28"/></g>
          <g class="sketch-doodle sketch-doodle--green" transform="translate(300 805) rotate(-5)"><path d="M8 20h34M25 4v32M12 8l26 25M38 8 12 33"/></g>
          <g class="sketch-doodle sketch-doodle--blue" transform="translate(890 790) rotate(8)"><path d="M8 28 27 5l19 23zM27 5v23M8 28h38"/></g>
          <g class="sketch-doodle sketch-doodle--orange" transform="translate(65 405) rotate(8)"><path d="M7 6h36v28H7zM14 14l7 6-7 6m14-2h8"/></g>
          <g class="sketch-doodle sketch-doodle--purple" transform="translate(1330 405) rotate(-8)"><circle cx="22" cy="22" r="18"/><path d="m15 21 5 5 10-11"/></g>
          <g class="sketch-doodle sketch-doodle--green" transform="translate(1120 300) rotate(7)"><rect x="6" y="7" width="72" height="54" rx="4"/><path d="M6 22h72M17 15h2m9 0h2m9 0h2M18 34h48M18 44h36M18 54h42"/></g>
          <g class="sketch-doodle sketch-doodle--pink" transform="translate(460 690) rotate(6)"><path d="m24 3 6 17 18-7-8 17 18 7-18 5 7 18-17-9-9 17-4-19-19 4 13-14L0 25l19 1z"/></g>
          <g class="sketch-doodle sketch-doodle--green" transform="translate(725 585) rotate(-7)"><circle cx="13" cy="28" r="7"/><circle cx="54" cy="10" r="7"/><circle cx="61" cy="51" r="7"/><circle cx="100" cy="28" r="7"/><path d="m20 25 27-12m9 4 3 27m7 7 27-20m-66 0 27 0"/></g>
        </svg>
      `;
      document.body.prepend(bd);
    }

    if (homeEl && !homeEl.querySelector('.sketch-hero-doodles')) {
      const doodles = document.createElement('div');
      doodles.className = 'sketch-hero-doodles';
      doodles.setAttribute('aria-hidden', 'true');
      doodles.innerHTML = `
        <svg class="sketch-hero-doodles-desktop" viewBox="0 0 1440 900" preserveAspectRatio="none">
          <g class="sketch-doodle sketch-doodle--blue" transform="translate(770 82) rotate(-8)">
            <ellipse cx="50" cy="40" rx="45" ry="17"/><ellipse cx="50" cy="40" rx="45" ry="17" transform="rotate(60 50 40)"/>
            <ellipse cx="50" cy="40" rx="45" ry="17" transform="rotate(120 50 40)"/><circle cx="50" cy="40" r="5"/>
            <text x="23" y="91" class="sketch-label">React</text>
          </g>
          <g class="sketch-doodle sketch-doodle--green" transform="translate(1230 142) rotate(7)">
            <path d="m45 2 39 22v45L45 91 6 69V24zM45 2v44m39-22L45 46 6 24m39 22v45"/>
            <text x="19" y="56" class="sketch-label">node</text>
            <text x="12" y="112" class="sketch-label">Node.js</text>
          </g>
          <g class="sketch-doodle sketch-doodle--purple" transform="translate(670 112) rotate(-3)">
            <rect x="2" y="5" width="132" height="82" rx="5"/><path d="M2 25h132M15 15h2m10 0h2"/>
            <path d="m25 44-12 9 12 9m24-18 12 9-12 9m-8-15-8 21"/><text x="74" y="57" class="sketch-label">build</text>
          </g>
          <g class="sketch-doodle sketch-doodle--orange" transform="translate(100 660) rotate(5)">
            <rect x="4" y="4" width="118" height="74" rx="5"/><path d="M4 23h118M18 14h2m10 0h2"/>
            <path d="m28 39-10 8 10 8m19-16 10 8-10 8m-7-13-7 19"/><text x="12" y="101" class="sketch-label">Software Eng.</text>
          </g>
          <g class="sketch-doodle sketch-doodle--pink" transform="translate(1230 655) rotate(-6)">
            <path d="M8 80V34L63 5l57 29v46H8zM0 35 63 0l65 35M48 80V53h31v27M96 15h17v18"/>
            <text x="26" y="105" class="sketch-label">AI &amp; Web</text>
          </g>
          <g class="sketch-doodle sketch-doodle--pink" transform="translate(1050 455) rotate(7)">
            <path d="M32 3C17 3 6 15 6 29c0 13 9 21 21 24l-4 15 15-13c13-4 21-14 21-27C59 14 48 3 32 3z"/>
            <path d="m20 22 8 7-8 7m17-14 8 7-8 7m-4-12-4 12"/>
          </g>
          <g class="sketch-doodle sketch-doodle--green" transform="translate(1110 318) rotate(6)">
            <circle cx="10" cy="12" r="5"/><circle cx="55" cy="5" r="5"/><circle cx="38" cy="43" r="5"/><circle cx="83" cy="32" r="5"/>
            <path d="m15 11 35-5m3 4-13 28m-1 1 40-5"/>
          </g>
          <g class="sketch-doodle sketch-doodle--pink" transform="translate(840 660) rotate(-7)">
            <path d="m28 2 7 17 18-7-8 17 18 7-19 4 6 18-16-10-10 17-3-19-19 4 13-14L2 25l19 1z"/>
          </g>
          <g class="sketch-doodle sketch-doodle--blue" transform="translate(1330 430) rotate(-5)">
            <path d="M6 16c0-7 8-11 15-7 5-7 16-5 18 3 8-1 13 5 10 12-2 6-10 8-17 5-6 6-18 4-21-2-5 0-7-5-5-11z"/>
          </g>
        </svg>
        <svg class="sketch-hero-doodles-mobile" viewBox="0 0 420 900" preserveAspectRatio="xMidYMid meet">
          <g class="sketch-doodle sketch-doodle--blue" transform="translate(16 92) rotate(-8)">
            <ellipse cx="40" cy="32" rx="35" ry="13"/><ellipse cx="40" cy="32" rx="35" ry="13" transform="rotate(60 40 32)"/>
            <ellipse cx="40" cy="32" rx="35" ry="13" transform="rotate(120 40 32)"/><circle cx="40" cy="32" r="4"/>
            <text x="16" y="76" class="sketch-label">React</text>
          </g>
          <g class="sketch-doodle sketch-doodle--purple" transform="translate(294 55) rotate(4)">
            <rect x="3" y="4" width="86" height="56" rx="5"/><path d="M3 18h86M13 11h2m8 0h2m-8 23-9 7 9 7m20-14 9 7-9 7m-5-12-6 18"/>
          </g>
          <g class="sketch-doodle sketch-doodle--green" transform="translate(314 275) rotate(7)">
            <path d="m35 2 30 17v35L35 71 5 54V19zM35 2v34m30-17L35 36 5 19m30 17v35"/>
            <text x="13" y="46" class="sketch-label">node</text>
          </g>
          <g class="sketch-doodle sketch-doodle--pink" transform="translate(333 515) rotate(-7)">
            <path d="m22 2 6 14 15-4-8 13 14 7-16 3 4 15-13-9-9 14-2-16-16 3 11-12L0 18l16 1z"/>
          </g>
        </svg>
      `;
      homeEl.appendChild(doodles);
    }
  };

  const ensureNeuralOverlay = () => {
    if (!homeEl || homeEl.querySelector('.neural-hero-brain')) return;
    const brain = document.createElement('div');
    brain.className = 'neural-hero-brain';
    brain.setAttribute('aria-hidden', 'true');
    brain.innerHTML = `
      <svg viewBox="0 0 240 170" role="presentation">
        <defs>
          <linearGradient id="neuralBrainStroke" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#55e5ff"/>
            <stop offset="1" stop-color="#a78bfa"/>
          </linearGradient>
        </defs>
        <path class="neural-brain-outline" d="M119 25C105 10 82 15 76 32 57 24 39 39 43 58 22 65 25 91 43 101 32 119 48 138 70 132 80 151 103 148 119 133 135 150 159 147 168 132 190 139 208 120 197 102 216 87 210 63 194 57 199 38 180 24 162 31 152 13 131 14 119 25Z"/>
        <path class="neural-brain-fold" d="M119 27C112 46 126 54 118 72 111 90 126 104 119 132M77 34C86 43 84 54 75 62 66 71 72 82 83 86M158 34C148 43 151 54 161 62 171 70 164 82 154 87M54 99C68 94 77 102 78 115M184 99C169 94 160 103 159 116M91 37C101 42 103 52 98 61M146 39C136 45 136 55 141 64M90 106C101 97 109 101 115 112M146 104C137 96 129 100 124 112"/>
        <g class="neural-brain-links">
          <path d="M52 72 77 55 99 63 119 47 143 58 166 47 190 68M47 99 76 87 96 99 119 83 144 97 167 83 196 98M68 121 91 111 119 123 145 111 171 123M77 55 76 87 91 111M99 63 96 99 91 111M119 47 119 83 119 123M143 58 144 97 145 111M166 47 167 83 171 123"/>
        </g>
        <g class="neural-brain-nodes">
          <circle cx="52" cy="72" r="3"/><circle cx="77" cy="55" r="3.5"/><circle cx="99" cy="63" r="3"/>
          <circle cx="119" cy="47" r="4"/><circle cx="143" cy="58" r="3"/><circle cx="166" cy="47" r="3.5"/>
          <circle cx="190" cy="68" r="3"/><circle cx="47" cy="99" r="3"/><circle cx="76" cy="87" r="3.5"/>
          <circle cx="96" cy="99" r="3"/><circle cx="119" cy="83" r="4"/><circle cx="144" cy="97" r="3.5"/>
          <circle cx="167" cy="83" r="3"/><circle cx="196" cy="98" r="3"/><circle cx="68" cy="121" r="3"/>
          <circle cx="91" cy="111" r="3.5"/><circle cx="119" cy="123" r="4"/><circle cx="145" cy="111" r="3"/>
          <circle cx="171" cy="123" r="3.5"/>
        </g>
        <circle class="neural-brain-signal" cx="119" cy="83" r="7"/>
      </svg>
    `;
    homeEl.appendChild(brain);
  };

  const syncModeOverlays = (modeId) => {
    if (modeId === 'sketch') ensureSketchOverlays();
    else if (modeId === 'neural') ensureNeuralOverlay();
  };

  syncModeOverlays(getAnimationMode());
  onAnimationModeChange(syncModeOverlays);
}

/* ---------- 6. Persistent Section Visibility Observer (Pauses Offscreen CSS Loops) ---------- */

function initSectionInViewPause() {
  const sections = document.querySelectorAll('.shihab_home_main > section');
  if (!sections.length) return;
  if (typeof IntersectionObserver === 'undefined') {
    sections.forEach((s) => s.classList.add('is-in-view'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle('is-in-view', entry.isIntersecting);
      });
    },
    { rootMargin: '120px 0px' }
  );
  sections.forEach((s) => io.observe(s));
}

/* ---------- 7. Section Choreography Enhancements & Ornamental Elements ---------- */

function enhanceHeroWordReveal(homeEl) {
  if (!homeEl) return;
  homeEl.querySelectorAll('.shihab_social_icon').forEach((el, i) => el.style.setProperty('--i', String(i)));
  homeEl.querySelectorAll('.shihab_hero_stat').forEach((el, i) => el.style.setProperty('--i', String(i)));
  // Keep hero bio paragraphs intact (zero DOM text duplication or LCP repaint delay)
  homeEl.querySelectorAll('.shihab_hero_bio p').forEach((p, i) => {
    p.style.setProperty('--i', String(i));
  });
}

function enhanceEducation() {
  const list = document.getElementById('shihab_edu_list');
  if (!list) return;

  list.querySelectorAll('.shihab_edu_item').forEach((item, i) => {
    item.style.setProperty('--i', String(i));
    const card = item.querySelector('.shihab_edu_card');
    if (card && !card.querySelector('.shihab_edu_orbit')) {
      const orbit = document.createElement('span');
      orbit.className = 'shihab_edu_orbit';
      orbit.setAttribute('aria-hidden', 'true');
      card.prepend(orbit);
    }
    const logoWrap = item.querySelector('.shihab_edu_logo_wrap');
    if (logoWrap && !logoWrap.querySelector('.shihab_edu_pulse')) {
      const pulse = document.createElement('span');
      pulse.className = 'shihab_edu_pulse';
      pulse.setAttribute('aria-hidden', 'true');
      logoWrap.prepend(pulse);
    }

    const grade = item.querySelector('[data-shihab-dial]');
    const svg = grade?.querySelector('.shihab_edu_dial_svg');
    if (grade && svg && !svg.querySelector('.edu-dial-cap')) {
      const pct = parseFloat(grade.getAttribute('data-pct') || '0');
      const ang = (pct / 100) * Math.PI * 2;
      const cx = 26 + Math.cos(ang) * 24;
      const cy = 26 + Math.sin(ang) * 24;
      const cap = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      cap.setAttribute('class', 'edu-dial-cap');
      cap.setAttribute('cx', cx.toFixed(2));
      cap.setAttribute('cy', cy.toFixed(2));
      cap.setAttribute('r', '2.8');
      cap.setAttribute('fill', '#ffffff');
      svg.appendChild(cap);
    }
  });
}

function enhanceSkills() {
  const grid = document.getElementById('shihab_skills_grid');
  if (grid && !grid.querySelector('.shihab_skills_sweep')) {
    const sweep = document.createElement('span');
    sweep.className = 'shihab_skills_sweep';
    sweep.setAttribute('aria-hidden', 'true');
    grid.prepend(sweep);
  }
}

function mountAuroraBlobs(sectionEl) {
  if (!sectionEl || sectionEl.querySelector('.svc-aurora')) return;
  const aurora = document.createElement('div');
  aurora.className = 'svc-aurora';
  aurora.setAttribute('aria-hidden', 'true');
  aurora.innerHTML =
    '<span class="svc-blob svc-blob--a"></span><span class="svc-blob svc-blob--b"></span><span class="svc-blob svc-blob--c"></span>';
  sectionEl.prepend(aurora);
}

function enhanceServices() {
  const sec = document.getElementById('services');
  if (!sec) return;
  mountAuroraBlobs(sec);
  sec.querySelectorAll('.shihab_svc_card').forEach((card, i) => {
    card.style.setProperty('--i', String(i));
    const icon = card.querySelector('.shihab_svc_icon');
    if (icon && !icon.querySelector('.shihab_svc_icon_pulse')) {
      const pulse = document.createElement('span');
      pulse.className = 'shihab_svc_icon_pulse';
      pulse.setAttribute('aria-hidden', 'true');
      icon.prepend(pulse);
    }
  });
}

function enhanceExperience() {
  const wrap = document.getElementById('shihab_exp_list_wrap');
  if (!wrap) return;

  wrap.querySelectorAll('.shihab_exp_item').forEach((item, i) => {
    item.style.setProperty('--i', String(i));
    const card = item.querySelector('.shihab_exp_card');
    if (card && !card.querySelector('.shihab_exp_ring')) {
      const ring = document.createElement('span');
      ring.className = 'shihab_exp_ring';
      ring.setAttribute('aria-hidden', 'true');
      card.prepend(ring);
    }
    item.querySelectorAll('.shihab_exp_bullets li').forEach((li, k) => li.style.setProperty('--k', String(k)));
    item.querySelectorAll('.shihab_exp_chip').forEach((chip, t) => chip.style.setProperty('--t', String(t)));

    item.querySelectorAll('.shihab_exp_site_chip').forEach((chip) => {
      const svg = chip.querySelector('.shihab_exp_site_ico svg');
      if (svg && !svg.querySelector('.exp-globe-m')) {
        svg.innerHTML =
          '<circle cx="12" cy="12" r="9"/><path d="M3.5 9h17M3.5 15h17"/>' +
          '<ellipse class="exp-globe-m" cx="12" cy="12" rx="4.2" ry="9"/>' +
          '<ellipse class="exp-globe-m exp-globe-m2" cx="12" cy="12" rx="4.2" ry="9"/>';
      }
      const hostEl = chip.querySelector('.shihab_exp_site_host');
      if (hostEl && !chip.dataset.typewriterBound) {
        chip.dataset.typewriterBound = 'true';
        const fullHost = (hostEl.textContent || '').trim();
        let timer = 0;
        const startType = () => {
          window.clearInterval(timer);
          if (prefersReducedMotion()) {
            hostEl.textContent = fullHost;
            return;
          }
          let n = 0;
          hostEl.innerHTML = '<span class="exp-site-caret"></span>';
          timer = window.setInterval(() => {
            n += 1;
            const part = fullHost.slice(0, n);
            hostEl.textContent = part;
            if (n < fullHost.length) {
              const caret = document.createElement('span');
              caret.className = 'exp-site-caret';
              hostEl.appendChild(caret);
            } else {
              window.clearInterval(timer);
            }
          }, 36);
        };
        const stopType = () => {
          window.clearInterval(timer);
          hostEl.textContent = fullHost;
        };
        chip.addEventListener('pointerenter', startType);
        chip.addEventListener('focus', startType);
        chip.addEventListener('pointerleave', stopType);
        chip.addEventListener('blur', stopType);
      }
    });
  });
}

function enhanceCertifications() {
  const sec = document.getElementById('certifications');
  if (!sec) return;
  sec.querySelectorAll('.shihab_cert_card').forEach((card, i) => {
    card.style.setProperty('--i', String(i));
    if (!card.querySelector('.shihab_cert_ring')) {
      const ring = document.createElement('span');
      ring.className = 'shihab_cert_ring';
      ring.setAttribute('aria-hidden', 'true');
      card.prepend(ring);
    }
    const icon = card.querySelector('.shihab_cert_icon');
    if (icon && !icon.querySelector('.shihab_cert_icon_pulse')) {
      const pulse = document.createElement('span');
      pulse.className = 'shihab_cert_icon_pulse';
      pulse.setAttribute('aria-hidden', 'true');
      icon.prepend(pulse);
    }
  });
}

function enhanceContact() {
  const sec = document.getElementById('contact');
  if (!sec) return;
  mountAuroraBlobs(sec);
  sec.querySelectorAll('.shihab_ct_card').forEach((card, i) => {
    card.style.setProperty('--i', String(i));
    if (!card.querySelector('.shihab_cc_ring')) {
      const ring = document.createElement('span');
      ring.className = 'shihab_cc_ring';
      ring.setAttribute('aria-hidden', 'true');
      card.prepend(ring);
    }
  });
  sec.querySelectorAll('.shihab_cf_field').forEach((field, f) => {
    field.style.setProperty('--f', String(f));
  });
  const submitBtn = document.getElementById('shihab_cf_submit');
  if (submitBtn) submitBtn.style.setProperty('--f', '4');
}

/* ---------- 8. Public Initializer ---------- */

export function initUiMotion() {
  const homeEl = document.getElementById('home');
  initSmoothAnchors();
  initSectionInViewPause();
  mountSpecialModeOverlays(homeEl);
  mountDesktopPicker(homeEl);
  initNavbarWatcher();
  initCyberCrosshair();
  enhanceHeroWordReveal(homeEl);
  enhanceEducation();
  enhanceSkills();
  enhanceServices();
  enhanceExperience();
  enhanceCertifications();
  enhanceContact();
}
