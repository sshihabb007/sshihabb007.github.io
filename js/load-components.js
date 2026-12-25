// js/load-components.js — Static-first component loader & shared chrome bindings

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
    } else if (footerPlaceholder && footerPlaceholder.getAttribute('data-basepath')) {
        basePath = footerPlaceholder.getAttribute('data-basepath');
    } else if (shihab_normPath.includes('/front/') || shihab_toolDirs.some(shihab_matchesDir)) {
        basePath = '../';
    }

    const hasBakedHeader =
        !headerPlaceholder ||
        Boolean(headerPlaceholder.querySelector('nav')) ||
        Boolean(document.querySelector('nav.navbar'));
    const hasBakedFooter =
        !footerPlaceholder ||
        Boolean(footerPlaceholder.querySelector('footer')) ||
        Boolean(document.querySelector('body > footer'));

    try {
        const cacheBuster = '?v=3.2';
        if (!hasBakedHeader && headerPlaceholder) {
            const res = await fetch(basePath + 'components/header.html' + cacheBuster);
            if (res.ok) {
                let html = await res.text();
                html = html.replace(/\{\{base_?path\}\}/gi, basePath);
                headerPlaceholder.outerHTML = html;
            }
        }
        if (!hasBakedFooter && footerPlaceholder) {
            const res = await fetch(basePath + 'components/footer.html' + cacheBuster);
            if (res.ok) {
                let html = await res.text();
                html = html.replace(/\{\{base_?path\}\}/gi, basePath);
                footerPlaceholder.outerHTML = html;
            }
        }
    } catch (e) {
        console.warn('Site component fallback fetch skipped:', e);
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
    }

    // Highlight active navigation link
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

    // Accessible Tools dropdown toggle
    const navDropdown = document.querySelector('.nav-dropdown');
    if (navDropdown && !navDropdown.hasAttribute('data-dropdown-bound')) {
        navDropdown.setAttribute('data-dropdown-bound', 'true');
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
            if (e.target && !navDropdown.contains(e.target)) {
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

    // Track contextual Tool-to-Hire CTA clicks in GA4
    document.querySelectorAll('[data-tool-cta] a').forEach((link) => {
        if (link.hasAttribute('data-cta-tracked')) return;
        link.setAttribute('data-cta-tracked', 'true');
        link.addEventListener('click', () => {
            const container = link.closest('[data-tool-cta]');
            const slug = container ? container.getAttribute('data-tool-cta') : 'unknown';
            const action = link.getAttribute('data-tool-cta-action') || 'click';
            if (typeof window.gtag === 'function') {
                window.gtag('event', 'tool_to_hire_cta_click', {
                    tool_slug: slug,
                    cta_action: action,
                    destination_url: link.getAttribute('href') || ''
                });
            }
        });
    });

    // Accessible non-nested PWA install banner (no nested interactive controls, no window.alert)
    let deferredPrompt = null;

    function showInstallPopup(iosHint) {
        if (document.getElementById('sshihabb007-pwa-popup')) return;
        try {
            if (sessionStorage.getItem('shihab_pwa_dismissed') === '1') return;
        } catch (e) {
            /* ignore storage restrictions */
        }

        const popup = document.createElement('div');
        popup.id = 'sshihabb007-pwa-popup';
        popup.setAttribute('role', 'region');
        popup.setAttribute('aria-label', 'Install app');
        popup.className = 'shihab_pwa_banner';

        const installBtn = document.createElement('button');
        installBtn.type = 'button';
        installBtn.id = 'pwa-popup-install';
        installBtn.className = 'shihab_pwa_install_btn';
        installBtn.innerHTML = '<i class="fas fa-download" aria-hidden="true"></i> <span>Install App</span>';

        const hintEl = document.createElement('span');
        hintEl.id = 'pwa-popup-hint';
        hintEl.className = 'shihab_pwa_hint';
        hintEl.hidden = true;
        hintEl.textContent = 'Safari: tap Share, then "Add to Home Screen".';

        const closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.id = 'pwa-popup-close';
        closeBtn.className = 'shihab_pwa_close_btn';
        closeBtn.setAttribute('aria-label', 'Dismiss install banner');
        closeBtn.innerHTML = '<i class="fas fa-times" aria-hidden="true"></i>';

        popup.appendChild(installBtn);
        popup.appendChild(hintEl);
        popup.appendChild(closeBtn);
        document.body.appendChild(popup);

        closeBtn.addEventListener('click', () => {
            try {
                sessionStorage.setItem('shihab_pwa_dismissed', '1');
            } catch (e) {
                /* ignore */
            }
            popup.style.opacity = '0';
            window.setTimeout(() => popup.remove(), 220);
        });

        installBtn.addEventListener('click', async () => {
            if (deferredPrompt) {
                deferredPrompt.prompt();
                const { outcome } = await deferredPrompt.userChoice;
                if (outcome === 'accepted') {
                    popup.remove();
                }
                deferredPrompt = null;
            } else if (iosHint) {
                hintEl.hidden = !hintEl.hidden;
            }
        });
    }

    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        showInstallPopup(false);
    });

    const isIos = () => /iphone|ipad|ipod/.test(window.navigator.userAgent.toLowerCase());
    const isStandalone = () => ('standalone' in window.navigator) && Boolean(window.navigator.standalone);

    if (isIos() && !isStandalone()) {
        window.setTimeout(() => showInstallPopup(true), 1200);
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadSiteComponents);
} else {
    loadSiteComponents();
}
