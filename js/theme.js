// js/theme.js
(function () {
    'use strict';

    let mehedi_paletteOutsideClickBound = false;
    let mehedi_paletteEscapeBound = false;
    let mehedi_scrollListenerBound = false;

    const safeGet = (key) => {
        try {
            return localStorage.getItem(key);
        } catch (e) {
            return null;
        }
    };

    const safeSet = (key, value) => {
        try {
            localStorage.setItem(key, value);
        } catch (e) {
            // Storage restricted
        }
    };

    const prefersReducedMotion = () =>
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    window.mehedi_initTheme = function () {
        const shihab_themeBtns = [document.getElementById('sshihabb007-theme-toggle')].filter(Boolean);
        const savedTheme = safeGet('mehedi_theme');
        const savedColor = safeGet('mehedi_color');

        const syncThemeMeta = (isLight) => {
            const metaTheme = document.querySelector('meta[name="theme-color"]');
            if (metaTheme) {
                metaTheme.setAttribute('content', isLight ? '#F8FAFC' : '#0B0B10');
            }
        };

        const syncToggleIcons = (isLight) => {
            shihab_themeBtns.forEach((btn) => {
                btn.setAttribute('aria-label', 'Light mode');
                btn.setAttribute('aria-pressed', isLight ? 'true' : 'false');
                btn.setAttribute('title', isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode');
                const icon = btn.querySelector('i');
                if (icon) {
                    icon.classList.toggle('fa-sun', isLight);
                    icon.classList.toggle('fa-moon', !isLight);
                }
            });
        };

        const applyTheme = (isLight) => {
            document.documentElement.classList.toggle('light-mode', isLight);
            document.body.classList.toggle('light-mode', isLight);
            syncToggleIcons(isLight);
            syncThemeMeta(isLight);
        };

        applyTheme(savedTheme === 'light');

        shihab_themeBtns.forEach((btn) => {
            if (btn.hasAttribute('data-theme-initialized')) return;
            btn.setAttribute('data-theme-initialized', 'true');
            btn.addEventListener('click', () => {
                document.body.classList.add('shihab_theme_transition');
                const nextLight = !document.body.classList.contains('light-mode');
                applyTheme(nextLight);
                safeSet('mehedi_theme', nextLight ? 'light' : 'dark');
                setTimeout(() => document.body.classList.remove('shihab_theme_transition'), 260);
            });
        });

        // Accent Color Switcher Logic (applied unconditionally even before footer/palette mounts)
        const applyColor = (colorHex) => {
            const isValidHex = typeof colorHex === 'string' && /^#[0-9a-fA-F]{6}$/.test(colorHex);
            if (!isValidHex || colorHex === 'default') {
                document.documentElement.style.removeProperty('--primary-color');
                document.body.style.removeProperty('--primary-color');
                document.body.style.removeProperty('--cursor-color');
            } else {
                document.documentElement.style.setProperty('--primary-color', colorHex);
                document.body.style.setProperty('--primary-color', colorHex);
                document.body.style.setProperty('--cursor-color', colorHex);
            }
            document.body.style.removeProperty('--text-main');
            safeSet('mehedi_color', isValidHex ? colorHex : 'default');

            const targetKey = isValidHex ? colorHex : 'default';
            document.querySelectorAll('.color-btn').forEach((b) => {
                const isActive = b.getAttribute('data-color') === targetKey;
                b.classList.toggle('active', isActive);
                b.setAttribute('aria-pressed', isActive ? 'true' : 'false');
            });
        };

        if (savedColor) {
            applyColor(savedColor);
        }

        const paletteToggle = document.getElementById('palette-toggle');
        const colorPalette = document.getElementById('color-palette');
        const colorBtns = document.querySelectorAll('.color-btn');

        const setPaletteOpen = (open, restoreFocus) => {
            if (!colorPalette || !paletteToggle) return;
            colorPalette.style.display = open ? 'flex' : 'none';
            paletteToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
            if (!open && restoreFocus) paletteToggle.focus();
        };

        if (paletteToggle && colorPalette && !paletteToggle.hasAttribute('data-palette-initialized')) {
            paletteToggle.setAttribute('data-palette-initialized', 'true');
            paletteToggle.addEventListener('click', (e) => {
                e.stopPropagation();
                const isHidden = colorPalette.style.display === 'none' || colorPalette.style.display === '';
                setPaletteOpen(isHidden, false);
            });
        }

        if (!mehedi_paletteOutsideClickBound) {
            mehedi_paletteOutsideClickBound = true;
            document.addEventListener('click', (e) => {
                const activePalette = document.getElementById('color-palette');
                const toggle = document.getElementById('palette-toggle');
                if (activePalette && activePalette.style.display === 'flex' && !e.target.closest('.color-switcher-container')) {
                    activePalette.style.display = 'none';
                    if (toggle) toggle.setAttribute('aria-expanded', 'false');
                }
            });
        }

        if (!mehedi_paletteEscapeBound) {
            mehedi_paletteEscapeBound = true;
            document.addEventListener('keydown', (e) => {
                if (e.key !== 'Escape') return;
                const activePalette = document.getElementById('color-palette');
                const toggle = document.getElementById('palette-toggle');
                if (activePalette && activePalette.style.display === 'flex') {
                    activePalette.style.display = 'none';
                    if (toggle) {
                        toggle.setAttribute('aria-expanded', 'false');
                        toggle.focus();
                    }
                }
            });
        }

        colorBtns.forEach((btn) => {
            if (btn.hasAttribute('data-color-initialized')) return;
            btn.setAttribute('data-color-initialized', 'true');
            btn.addEventListener('click', () => {
                applyColor(btn.getAttribute('data-color'));
            });
        });

        // Back to Top Logic
        const backToTopBtn = document.getElementById('back-to-top');
        if (backToTopBtn && !backToTopBtn.hasAttribute('data-backtotop-initialized')) {
            backToTopBtn.setAttribute('data-backtotop-initialized', 'true');
            backToTopBtn.classList.toggle('show', window.scrollY > 300);
            backToTopBtn.addEventListener('click', () => {
                window.scrollTo({
                    top: 0,
                    behavior: prefersReducedMotion() ? 'auto' : 'smooth'
                });
                const topFocusTarget = document.getElementById('main-content') || document.querySelector('main') || document.querySelector('.nav-brand');
                if (topFocusTarget && typeof topFocusTarget.focus === 'function') {
                    topFocusTarget.focus({ preventScroll: true });
                }
            });
        }

        if (!mehedi_scrollListenerBound) {
            mehedi_scrollListenerBound = true;
            let lastShown = window.scrollY > 300;
            window.addEventListener('scroll', () => {
                const shouldShow = window.scrollY > 300;
                if (shouldShow === lastShown) return;
                lastShown = shouldShow;
                const btn = document.getElementById('back-to-top');
                if (btn) btn.classList.toggle('show', shouldShow);
            }, { passive: true });
        }
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', window.mehedi_initTheme);
    } else {
        window.mehedi_initTheme();
    }
})();
