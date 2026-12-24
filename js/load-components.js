let shihab_ctaTrackingBound = false;
let shihab_pwaPromptBound = false;

async function loadSiteComponents() {
    const headerPlaceholder = document.getElementById('site-header');
    const footerPlaceholder = document.getElementById('site-footer');

    const shihab_rawPath = window.location.pathname.toLowerCase();
    const shihab_normPath = shihab_rawPath.replace(/\/index\.html$/, '/');
    const shihab_toolDirs = [
        'tools',
        'compressor',
        'audio-to-text',
        'tax-calculator',
        'power-calculator',
        'age-calculator',
        'bmi-calculator',
        'universal-downloader',
        'advanced-calculator',
        'currency-converter',
        'land-calculator',
        'qr-generator',
        'teleprompter'
    ];
    const shihab_matchesDir = (dir) =>
        shihab_normPath.includes(`/${dir}/`) || shihab_normPath.endsWith(`/${dir}`);

    let basePath = './';
    if (headerPlaceholder && headerPlaceholder.getAttribute('data-basepath')) {
        basePath = headerPlaceholder.getAttribute('data-basepath');
    } else if (shihab_normPath.includes('/front/') || shihab_toolDirs.some(shihab_matchesDir)) {
        basePath = '../';
    }

    const hasBakedHeader = !headerPlaceholder || Boolean(headerPlaceholder.querySelector('nav')) || Boolean(document.querySelector('nav.navbar'));
    const hasBakedFooter = !footerPlaceholder || Boolean(footerPlaceholder.querySelector('footer')) || Boolean(document.querySelector('body > footer, #site-footer footer'));

    if (!hasBakedHeader || !hasBakedFooter) {
        try {
            const cacheBuster = '?v=3.2';
            const [headerHtml, footerHtml] = await Promise.all([
                !hasBakedHeader && headerPlaceholder
                    ? fetch(basePath + 'components/header.html' + cacheBuster).then((r) => (r.ok ? r.text() : null)).catch(() => null)
                    : Promise.resolve(null),
                !hasBakedFooter && footerPlaceholder
                    ? fetch(basePath + 'components/footer.html' + cacheBuster).then((r) => (r.ok ? r.text() : null)).catch(() => null)
                    : Promise.resolve(null)
            ]);
            if (headerPlaceholder && headerHtml) {
                headerPlaceholder.outerHTML = headerHtml.replace(/\{\{base_?path\}\}/gi, basePath);
            }
            if (footerPlaceholder && footerHtml) {
                footerPlaceholder.outerHTML = footerHtml.replace(/\{\{base_?path\}\}/gi, basePath);
            }
        } catch (e) {
            console.error('Failed to load site components', e);
        }
    }

    const allPalettes = document.querySelectorAll('.color-switcher-container');
    if (allPalettes.length > 1) {
        for (let i = 1; i < allPalettes.length; i++) {
            allPalettes[i].remove();
        }
    }
    const allBackTops = document.querySelectorAll('#back-to-top');
    if (allBackTops.length > 1) {
        for (let i = 1; i < allBackTops.length; i++) {
            allBackTops[i].remove();
        }
    }

    if (typeof window.mehedi_initTheme === 'function') {
        window.mehedi_initTheme();
    } else if (typeof mehedi_initTheme === 'function') {
        mehedi_initTheme();
    } else {
        const paletteToggle = document.getElementById('palette-toggle');
        const colorPalette = document.getElementById('color-palette');
        if (paletteToggle && colorPalette && !paletteToggle.hasAttribute('data-palette-initialized')) {
            paletteToggle.setAttribute('data-palette-initialized', 'true');
            paletteToggle.addEventListener('click', (e) => {
                e.stopPropagation();
                const willOpen = colorPalette.style.display !== 'flex';
                colorPalette.style.display = willOpen ? 'flex' : 'none';
                paletteToggle.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
            });
        }
    }

    const shihab_isToolsRoute = shihab_toolDirs.some(shihab_matchesDir);
    const shihab_isToolsHub = shihab_matchesDir('tools');
    let shihab_homeResolvedPath = '/';
    try {
        shihab_homeResolvedPath = new URL(basePath, window.location.href).pathname.toLowerCase().replace(/\/index\.html$/, '/');
    } catch (e) {
        shihab_homeResolvedPath = '/';
    }

    if (shihab_isToolsRoute) {
        const shihab_toolsLink = document.querySelector('.shihab_nav_tools_link');
        if (shihab_toolsLink) {
            shihab_toolsLink.classList.add('active');
            if (shihab_isToolsHub) {
                shihab_toolsLink.setAttribute('aria-current', 'page');
            }
        }
    } else if (shihab_normPath.includes('/front/projects')) {
        const shihab_projLink = document.querySelector('.nav-links a[href*="front/projects"]');
        if (shihab_projLink) {
            shihab_projLink.classList.add('active');
            shihab_projLink.setAttribute('aria-current', 'page');
        }
    } else if (shihab_normPath.includes('/front/certifications')) {
        const shihab_certLink = document.querySelector('.nav-links a[href*="front/certifications"]');
        if (shihab_certLink) {
            shihab_certLink.classList.add('active');
            shihab_certLink.setAttribute('aria-current', 'page');
        }
    } else if (shihab_normPath.includes('/front/contact')) {
        const shihab_contactLink = document.querySelector('.nav-actions a[href*="front/contact"]');
        if (shihab_contactLink) {
            shihab_contactLink.setAttribute('aria-current', 'page');
        }
    } else if (shihab_normPath === shihab_homeResolvedPath) {
        const shihab_homeLink = document.querySelector('.nav-links > a:first-child');
        if (shihab_homeLink) {
            shihab_homeLink.classList.add('active');
            shihab_homeLink.setAttribute('aria-current', 'page');
        }
    }

    const navDropdown = document.querySelector('.nav-dropdown');
    if (navDropdown && !navDropdown.hasAttribute('data-dropdown-initialized')) {
        navDropdown.setAttribute('data-dropdown-initialized', 'true');
        const toggleBtn = navDropdown.querySelector('.nav-dropdown-toggle');
        const shihab_closeDropdown = (restoreFocus, dismissHover) => {
            const wasActive = navDropdown.classList.contains('active');
            navDropdown.classList.remove('active');
            if (dismissHover) {
                navDropdown.classList.add('shihab_dropdown_dismissed');
            } else {
                navDropdown.classList.remove('shihab_dropdown_dismissed');
            }
            if (toggleBtn) {
                toggleBtn.setAttribute('aria-expanded', 'false');
                if (restoreFocus && wasActive) toggleBtn.focus();
            }
        };
        navDropdown.addEventListener('mouseleave', () => {
            navDropdown.classList.remove('shihab_dropdown_dismissed');
        });
        navDropdown.addEventListener('focusout', (e) => {
            if (e.relatedTarget && !navDropdown.contains(e.relatedTarget)) {
                shihab_closeDropdown(false, false);
            }
        });
        if (toggleBtn) {
            toggleBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const isCurrentlyOpen = navDropdown.classList.contains('active');
                if (isCurrentlyOpen) {
                    shihab_closeDropdown(false, navDropdown.matches(':hover'));
                } else {
                    navDropdown.classList.remove('shihab_dropdown_dismissed');
                    navDropdown.classList.add('active');
                    toggleBtn.setAttribute('aria-expanded', 'true');
                }
            });
        }
        document.addEventListener('click', (e) => {
            if (!navDropdown.contains(e.target)) {
                shihab_closeDropdown(false, false);
            }
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                const isOpenOrHovered =
                    navDropdown.classList.contains('active') || navDropdown.matches(':hover');
                if (isOpenOrHovered) {
                    shihab_closeDropdown(true, navDropdown.matches(':hover'));
                }
            }
        });
    }

    if (!shihab_ctaTrackingBound) {
        shihab_ctaTrackingBound = true;
        document.addEventListener('click', (e) => {
            const ctaLink = e.target && e.target.closest ? e.target.closest('a[data-tool-cta], .shihab_tool_cta a') : null;
            if (!ctaLink) return;
            const container = ctaLink.closest('[data-tool-cta]');
            const slug = ctaLink.getAttribute('data-tool-cta') || (container && container.getAttribute('data-tool-cta')) || 'unknown';
            const kind = ctaLink.getAttribute('data-cta-kind') || 'cta';
            if (typeof window.gtag === 'function') {
                try {
                    window.gtag('event', 'tool_to_hire_cta_click', {
                        tool_slug: slug,
                        cta_kind: kind,
                        link_url: ctaLink.getAttribute('href') || ''
                    });
                } catch (_) {}
            }
        });
    }

    if (!shihab_pwaPromptBound) {
        shihab_pwaPromptBound = true;
        let deferredPrompt = null;

        const showInstallPopup = () => {
            if (document.getElementById('sshihabb007-pwa-popup')) return;

            if (!document.getElementById('pwa-popup-style')) {
                const style = document.createElement('style');
                style.id = 'pwa-popup-style';
                style.textContent = `
                    @keyframes slideUpFade {
                        from { opacity: 0; transform: translate(-50%, 20px); }
                        to { opacity: 1; transform: translate(-50%, 0); }
                    }
                    #sshihabb007-pwa-popup {
                        position: fixed;
                        bottom: calc(24px + env(safe-area-inset-bottom, 0px));
                        left: 50%;
                        transform: translateX(-50%);
                        background: var(--bg-card, #111526);
                        border: 1px solid var(--border-color, #1F293B);
                        color: var(--text-main, #F8FAFC);
                        padding: 6px 10px 6px 12px;
                        border-radius: 999px;
                        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.45);
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        gap: 6px;
                        z-index: 9999;
                        font-family: inherit;
                        font-size: 0.78rem;
                        max-width: calc(100vw - 24px);
                        transition: opacity 0.25s ease, transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
                    }
                    @media (prefers-reduced-motion: no-preference) {
                        #sshihabb007-pwa-popup {
                            animation: slideUpFade 0.45s ease-out;
                        }
                    }
                    #sshihabb007-pwa-popup:hover {
                        border-color: var(--primary-color, #3B82F6);
                        box-shadow: 0 12px 30px rgba(0, 0, 0, 0.55);
                    }
                    #sshihabb007-pwa-popup .shihab_pwa_row {
                        display: flex;
                        align-items: center;
                        gap: 6px;
                    }
                    #sshihabb007-pwa-popup .shihab_pwa_install_btn {
                        display: inline-flex;
                        align-items: center;
                        gap: 7px;
                        background: transparent;
                        border: none;
                        color: var(--text-main, #F8FAFC);
                        font-family: inherit;
                        font-size: 0.78rem;
                        font-weight: 700;
                        padding: 4px 6px;
                        border-radius: 999px;
                        cursor: pointer;
                    }
                    #sshihabb007-pwa-popup .shihab_pwa_close_btn {
                        display: inline-flex;
                        align-items: center;
                        justify-content: center;
                        width: 28px;
                        height: 28px;
                        background: transparent;
                        border: none;
                        border-radius: 50%;
                        color: var(--text-muted, #94A3B8);
                        font-size: 0.85rem;
                        cursor: pointer;
                        transition: background-color 0.2s ease, color 0.2s ease;
                    }
                    #sshihabb007-pwa-popup .shihab_pwa_close_btn:hover {
                        background: var(--bg-hover, #1A2033);
                        color: var(--text-main, #F8FAFC);
                    }
                    #sshihabb007-pwa-popup .shihab_pwa_hint {
                        font-size: 0.74rem;
                        line-height: 1.45;
                        color: var(--text-muted, #94A3B8);
                        text-align: center;
                        padding: 4px 8px 6px;
                        max-width: 280px;
                    }
                    #sshihabb007-pwa-popup.is-expanded {
                        border-radius: 16px;
                        padding: 10px 14px;
                    }
                `;
                document.head.appendChild(style);
            }

            const popup = document.createElement('div');
            popup.id = 'sshihabb007-pwa-popup';
            popup.setAttribute('role', 'region');
            popup.setAttribute('aria-label', 'Install app');
            popup.innerHTML = `
                <div class="shihab_pwa_row">
                    <button type="button" id="pwa-popup-install" class="shihab_pwa_install_btn">
                        <i class="fas fa-download" aria-hidden="true" style="color: var(--primary-color, #3B82F6); font-size: 0.85rem;"></i>
                        <span>Install App</span>
                    </button>
                    <button type="button" id="pwa-popup-close" class="shihab_pwa_close_btn" aria-label="Close install prompt">
                        <i class="fas fa-times" aria-hidden="true"></i>
                    </button>
                </div>
                <div id="pwa-popup-hint" class="shihab_pwa_hint" role="status" aria-live="polite" hidden></div>
            `;

            document.body.appendChild(popup);

            const installBtn = popup.querySelector('#pwa-popup-install');
            const closeBtn = popup.querySelector('#pwa-popup-close');
            const hintEl = popup.querySelector('#pwa-popup-hint');

            if (closeBtn) {
                closeBtn.addEventListener('click', () => {
                    popup.style.opacity = '0';
                    setTimeout(() => popup.remove(), 250);
                });
            }

            if (installBtn) {
                installBtn.addEventListener('click', async () => {
                    if (deferredPrompt) {
                        deferredPrompt.prompt();
                        const { outcome } = await deferredPrompt.userChoice;
                        if (outcome === 'accepted') {
                            popup.remove();
                        }
                        deferredPrompt = null;
                    } else if (hintEl) {
                        popup.classList.add('is-expanded');
                        hintEl.hidden = false;
                        hintEl.textContent = "On iOS: tap Share then 'Add to Home Screen'. On Android or desktop Chrome: open the browser menu and choose 'Install App'.";
                    }
                });
            }
        };

        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            deferredPrompt = e;
            showInstallPopup();
        });

        const isIos = () => /iphone|ipad|ipod/.test(window.navigator.userAgent.toLowerCase());
        const isStandalone = () => ('standalone' in window.navigator) && Boolean(window.navigator.standalone);

        if (isIos() && !isStandalone()) {
            setTimeout(showInstallPopup, 1000);
        }
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadSiteComponents);
} else {
    loadSiteComponents();
}
