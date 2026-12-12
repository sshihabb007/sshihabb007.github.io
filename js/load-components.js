// js/load-components.js
(function () {
    'use strict';

    let shihab_componentsLoaded = false;
    let shihab_deferredPrompt = null;

    const shihab_getSessionDismissed = () => {
        try {
            return sessionStorage.getItem('shihab_pwa_dismissed') === '1';
        } catch (e) {
            return false;
        }
    };

    const shihab_setSessionDismissed = () => {
        try {
            sessionStorage.setItem('shihab_pwa_dismissed', '1');
        } catch (e) {
            // Storage unavailable
        }
    };

    function shihab_showInstallPopup() {
        if (shihab_getSessionDismissed()) return;
        if (document.getElementById('sshihabb007-pwa-popup')) return;

        const popup = document.createElement('div');
        popup.id = 'sshihabb007-pwa-popup';
        popup.setAttribute('role', 'region');
        popup.setAttribute('aria-label', 'Install app prompt');
        popup.style.cssText = `
            position: fixed;
            bottom: 24px;
            right: 78px;
            background: var(--uupm-nav-bg, #111827);
            backdrop-filter: blur(14px);
            -webkit-backdrop-filter: blur(14px);
            border: 1px solid var(--uupm-glass-border, rgba(255,255,255,0.12));
            color: var(--text-main, #f9fafb);
            padding: 4px 6px 4px 10px;
            border-radius: 999px;
            box-shadow: 0 12px 30px rgba(0,0,0,0.45);
            display: inline-flex;
            align-items: center;
            gap: 4px;
            z-index: 985;
            font-family: inherit;
            font-size: 0.78rem;
            transition: opacity 0.22s ease, transform 0.22s ease;
        `;

        const installBtn = document.createElement('button');
        installBtn.type = 'button';
        installBtn.style.cssText = `
            background: none;
            border: none;
            color: inherit;
            display: inline-flex;
            align-items: center;
            gap: 7px;
            padding: 5px 6px;
            font-family: inherit;
            font-size: 0.78rem;
            font-weight: 700;
            cursor: pointer;
        `;
        installBtn.innerHTML = '<i class="fas fa-download" style="color: var(--primary-text, #60A5FA);" aria-hidden="true"></i><span>Install App</span>';

        const closeBtn = document.createElement('button');
        closeBtn.id = 'pwa-popup-close';
        closeBtn.type = 'button';
        closeBtn.setAttribute('aria-label', 'Dismiss install app prompt');
        closeBtn.style.cssText = `
            background: none;
            border: none;
            color: var(--text-muted, #94a3b8);
            cursor: pointer;
            min-width: 28px;
            min-height: 28px;
            border-radius: 50%;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            font-size: 0.82rem;
        `;
        closeBtn.innerHTML = '<i class="fas fa-times" aria-hidden="true"></i>';

        popup.appendChild(installBtn);
        popup.appendChild(closeBtn);
        document.body.appendChild(popup);

        closeBtn.addEventListener('click', () => {
            shihab_setSessionDismissed();
            popup.style.opacity = '0';
            setTimeout(() => popup.remove(), 220);
        });

        installBtn.addEventListener('click', async () => {
            if (shihab_deferredPrompt) {
                shihab_deferredPrompt.prompt();
                const { outcome } = await shihab_deferredPrompt.userChoice;
                if (outcome === 'accepted') {
                    popup.remove();
                }
                shihab_deferredPrompt = null;
            } else {
                alert("To install this app:\n\n- On iOS/iPadOS: Tap Share and select 'Add to Home Screen'\n- On Android/Chrome: Use the browser menu to 'Install App'");
            }
        });
    }

    // Capture beforeinstallprompt synchronously BEFORE async fetches
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        shihab_deferredPrompt = e;
        if (document.body) {
            shihab_showInstallPopup();
        } else {
            document.addEventListener('DOMContentLoaded', shihab_showInstallPopup, { once: true });
        }
    });

    async function loadSiteComponents() {
        if (shihab_componentsLoaded) return;
        shihab_componentsLoaded = true;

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
            'qr-generator'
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

        // Fetch header and footer in parallel for lowest latency
        try {
            const cacheBuster = '?v=3.4';
            const [headerRes, footerRes] = await Promise.all([
                headerPlaceholder ? fetch(basePath + 'components/header.html' + cacheBuster) : Promise.resolve(null),
                footerPlaceholder ? fetch(basePath + 'components/footer.html' + cacheBuster) : Promise.resolve(null)
            ]);

            if (headerPlaceholder && headerRes && headerRes.ok) {
                const html = (await headerRes.text()).replace(/\{\{basePath\}\}/g, basePath);
                headerPlaceholder.outerHTML = html;
            }
            if (footerPlaceholder && footerRes && footerRes.ok) {
                const html = (await footerRes.text()).replace(/\{\{basePath\}\}/g, basePath);
                footerPlaceholder.outerHTML = html;
            }
        } catch (e) {
            console.error('Failed to load site components', e);
        }

        // Deduplicate any legacy hardcoded utility controls
        const allPalettes = document.querySelectorAll('.color-switcher-container');
        for (let i = 1; i < allPalettes.length; i++) allPalettes[i].remove();
        const allBackTops = document.querySelectorAll('#back-to-top');
        for (let i = 1; i < allBackTops.length; i++) allBackTops[i].remove();

        // Re-initialize theme toggle, accent switcher, and back-to-top
        if (typeof window.mehedi_initTheme === 'function') {
            window.mehedi_initTheme();
        }

        // Active navigation link highlighting
        const shihab_isToolsRoute = shihab_toolDirs.some(shihab_matchesDir);
        const shihab_isToolsHub = shihab_matchesDir('tools');
        let shihab_homeResolvedPath = '/';
        try {
            shihab_homeResolvedPath = new URL(basePath, window.location.href).pathname.toLowerCase().replace(/\/index\.html$/, '/');
        } catch (e) {
            shihab_homeResolvedPath = '/';
        }

        const trimSlash = (p) => p.replace(/\/+$/, '') || '/';
        if (shihab_isToolsRoute) {
            const shihab_toolsLink = document.querySelector('.shihab_nav_tools_link');
            if (shihab_toolsLink) {
                shihab_toolsLink.classList.add('active');
                if (shihab_isToolsHub) shihab_toolsLink.setAttribute('aria-current', 'page');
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
            const shihab_contactBtn = document.querySelector('.shihab_nav_cta');
            if (shihab_contactBtn) {
                shihab_contactBtn.setAttribute('aria-current', 'page');
            }
        } else if (trimSlash(shihab_normPath) === trimSlash(shihab_homeResolvedPath)) {
            const shihab_homeLink = document.querySelector('.nav-links > a:first-child');
            if (shihab_homeLink) {
                shihab_homeLink.classList.add('active');
                shihab_homeLink.setAttribute('aria-current', 'page');
            }
        }

        // Desktop Tools dropdown
        const navDropdown = document.querySelector('.nav-dropdown');
        if (navDropdown) {
            const toggleBtn = navDropdown.querySelector('.nav-dropdown-toggle');
            const shihab_closeDropdown = (restoreFocus, dismissHover) => {
                const wasActive = navDropdown.classList.contains('active');
                navDropdown.classList.remove('active');
                navDropdown.classList.toggle('shihab_dropdown_dismissed', Boolean(dismissHover));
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
                    const isOpen = navDropdown.classList.contains('active');
                    if (isOpen) {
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
                    const isOpenOrHovered = navDropdown.classList.contains('active') || navDropdown.matches(':hover');
                    if (isOpenOrHovered) {
                        shihab_closeDropdown(true, navDropdown.matches(':hover'));
                    }
                }
            });
        }

        // Accessible mobile navigation drawer (closes on outside click, Escape, and focus-out)
        const mobileBtn = document.getElementById('shihab_mobile_menu_btn');
        const mobileDrawer = document.getElementById('shihab_mobile_drawer');
        if (mobileBtn && mobileDrawer) {
            const setMobileDrawer = (open, restoreFocus) => {
                mobileDrawer.classList.toggle('open', open);
                mobileDrawer.hidden = !open;
                mobileBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
                mobileBtn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
                const icon = mobileBtn.querySelector('i');
                if (icon) {
                    icon.classList.toggle('fa-bars', !open);
                    icon.classList.toggle('fa-times', open);
                }
                if (!open && restoreFocus) {
                    mobileBtn.focus();
                }
            };

            mobileBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                setMobileDrawer(!mobileDrawer.classList.contains('open'), false);
            });

            mobileDrawer.querySelectorAll('a').forEach((link) => {
                link.addEventListener('click', () => setMobileDrawer(false, false));
            });

            mobileDrawer.addEventListener('focusout', (e) => {
                if (mobileDrawer.classList.contains('open') &&
                    e.relatedTarget &&
                    !mobileDrawer.contains(e.relatedTarget) &&
                    !mobileBtn.contains(e.relatedTarget)) {
                    setMobileDrawer(false, false);
                }
            });

            document.addEventListener('click', (e) => {
                if (mobileDrawer.classList.contains('open') &&
                    !mobileDrawer.contains(e.target) &&
                    !mobileBtn.contains(e.target)) {
                    setMobileDrawer(false, false);
                }
            });

            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && mobileDrawer.classList.contains('open')) {
                    setMobileDrawer(false, true);
                }
            });
        }

        // iOS / iPadOS PWA install fallback
        const ua = window.navigator.userAgent || '';
        const isIos = /iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
        const isStandalone = ('standalone' in window.navigator) && Boolean(window.navigator.standalone);
        if (isIos && !isStandalone) {
            setTimeout(shihab_showInstallPopup, 1200);
        }

        // Lightweight GA4 / GTM conversion tracking for events Enhanced Measurement doesn't auto-capture
        if (!window.__shihabAnalyticsBound) {
            window.__shihabAnalyticsBound = true;
            const trackEvent = (name, params) => {
                try {
                    if (typeof window.gtag === 'function') {
                        window.gtag('event', name, params);
                    } else if (Array.isArray(window.dataLayer)) {
                        window.dataLayer.push(Object.assign({ event: name }, params));
                    }
                } catch (e) { /* ignore telemetry errors */ }
            };
            document.addEventListener('click', (ev) => {
                const a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
                if (!a) return;
                const href = a.getAttribute('href') || '';
                if (href.startsWith('mailto:')) {
                    trackEvent('contact_email_click', { link_url: href, page_path: window.location.pathname });
                } else if (/shihabCV\.pdf/i.test(href)) {
                    trackEvent('resume_download', { file_name: 'shihabCV.pdf', page_path: window.location.pathname });
                } else if (/^https?:\/\/github\.com\/sshihabb007\//i.test(href)) {
                    trackEvent('github_repo_click', { link_url: href, link_text: (a.textContent || '').trim().slice(0, 60) });
                }
            }, { passive: true });
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', loadSiteComponents);
    } else {
        loadSiteComponents();
    }
})();
