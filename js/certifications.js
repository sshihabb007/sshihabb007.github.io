/* ==========================================================================
   Mehedi Hasan Shihab (sshihabb007) — Official Google Credentials & Lightbox
   Single source of truth for all 5 official Google for Education & Gemini AI
   badges, interactive native <dialog> inspector, and category filters.
   ========================================================================== */

(function () {
    'use strict';

    const SHIHAB_WALLET_URL = 'https://edu.google.accredible.com/profile/mehedihasanshihab922213/wallet';

    const SHIHAB_GOOGLE_BADGES = Object.freeze([
        Object.freeze({
            id: 'gemini-certified-educator',
            slug: 'gemini-certified-educator',
            title: 'Gemini Certified Educator',
            shortTitle: 'Gemini Educator',
            category: 'gemini',
            categoryLabel: 'Gemini AI Track',
            pillLabel: 'Gemini AI',
            issuer: 'Google for Education',
            track: 'Generative AI & Instructional Design',
            verifyUrl: SHIHAB_WALLET_URL,
            summary: 'Validates specialized expertise integrating Google Gemini generative AI for instructional design, intelligent content creation, differentiated learning workflows, and ethical AI pedagogy.',
            competencies: Object.freeze([
                'Designing structured Gemini prompts and reusable AI workflows for curriculum and learning tasks',
                'Evaluating generative outputs for factual accuracy, safety, privacy, and academic integrity',
                'Embedding Gemini AI assistants across Google Workspace for Education environments'
            ]),
            tags: Object.freeze(['Gemini AI', 'Prompt Crafting', 'Generative AI', 'Ethical Pedagogy'])
        }),
        Object.freeze({
            id: 'gemini-certified-faculty',
            slug: 'gemini-certified-faculty',
            title: 'Gemini Certified Faculty',
            shortTitle: 'Gemini Faculty',
            category: 'gemini',
            categoryLabel: 'Gemini AI Track',
            pillLabel: 'Higher Ed',
            issuer: 'Google for Education',
            track: 'Higher Education & Academic Research',
            verifyUrl: SHIHAB_WALLET_URL,
            summary: 'Recognizes higher-education proficiency applying Google Gemini to university curriculum planning, academic research acceleration, assessment design, and responsible institutional AI adoption.',
            competencies: Object.freeze([
                'Accelerating literature synthesis, syllabus architecture, and research ideation with Gemini',
                'Establishing transparent, ethical AI governance standards for university courses and labs',
                'Adapting multimodal AI tools for advanced STEM and computer science instruction'
            ]),
            tags: Object.freeze(['Higher Education', 'Academic Research', 'Ethical AI', 'Curriculum Strategy'])
        }),
        Object.freeze({
            id: 'gemini-certified-university-student',
            slug: 'gemini-certified-university-student',
            title: 'Gemini Certified University Student',
            shortTitle: 'Gemini Student',
            category: 'gemini',
            categoryLabel: 'Gemini AI Track',
            pillLabel: 'Multimodal',
            issuer: 'Google for Education',
            track: 'Multimodal Reasoning & AI Research',
            verifyUrl: SHIHAB_WALLET_URL,
            summary: 'Validates mastery of Gemini multimodal reasoning, AI-augmented study and research workflows, analytical synthesis across text/code/media, and responsible academic use of generative AI.',
            competencies: Object.freeze([
                'Combining text, code, documents, and visual inputs for deep multimodal problem solving',
                'Building reproducible AI-assisted study, citation-verification, and technical writing workflows',
                'Critically auditing model reasoning, hallucinations, and source grounding'
            ]),
            tags: Object.freeze(['Multimodal AI', 'AI Research', 'Analytical Synthesis', 'Active Learning'])
        }),
        Object.freeze({
            id: 'google-certified-educator-level-2',
            slug: 'google-certified-educator-level-2',
            title: 'Google for Education Certified Educator Level 2',
            shortTitle: 'Educator Level 2',
            category: 'educator',
            categoryLabel: 'Google for Education',
            pillLabel: 'Advanced',
            issuer: 'Google for Education',
            track: 'Advanced EdTech & Curriculum Architecture',
            verifyUrl: SHIHAB_WALLET_URL,
            summary: 'Certifies advanced mastery in designing transformative digital curricula, automating collaborative workflows, and leading institutional adoption of Google Workspace for Education tools.',
            competencies: Object.freeze([
                'Architecting interactive, data-informed learning systems across Google Workspace tools',
                'Building advanced assessment analytics, automation pipelines, and personalized learning paths',
                'Mentoring teams on modern educational technology adoption and digital collaboration'
            ]),
            tags: Object.freeze(['Advanced EdTech', 'Curriculum Design', 'Workspace Automation', 'Collaboration'])
        }),
        Object.freeze({
            id: 'google-certified-educator-level-1',
            slug: 'google-certified-educator-level-1',
            title: 'Google for Education Certified Educator Level 1',
            shortTitle: 'Educator Level 1',
            category: 'educator',
            categoryLabel: 'Google for Education',
            pillLabel: 'Verified',
            issuer: 'Google for Education',
            track: 'Google Workspace for Education',
            verifyUrl: SHIHAB_WALLET_URL,
            summary: 'Demonstrates foundational pedagogical proficiency leveraging Google Workspace for Education to streamline digital collaboration, communication, and measurable learning outcomes.',
            competencies: Object.freeze([
                'Orchestrating Docs, Drive, Sheets, Forms, Classroom, and Meet for structured teamwork',
                'Applying digital citizenship, accessibility, and safe online collaboration standards',
                'Measuring progress and organizing cloud-native educational resources efficiently'
            ]),
            tags: Object.freeze(['Google Workspace', 'EdTech', 'Digital Collaboration', 'Pedagogy'])
        })
    ]);

    window.SHIHAB_GOOGLE_BADGES = SHIHAB_GOOGLE_BADGES;

    function shihab_escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function shihab_safeHttpsUrl(url) {
        return typeof url === 'string' && /^https:\/\//i.test(url) ? url : SHIHAB_WALLET_URL;
    }

    function shihab_getBasePath() {
        const marker = document.querySelector('[data-basepath]');
        if (marker && marker.getAttribute('data-basepath')) {
            return marker.getAttribute('data-basepath');
        }
        const norm = window.location.pathname.toLowerCase();
        if (norm.includes('/front/')) return '../';
        return './';
    }

    function shihab_getSourcePage() {
        const norm = window.location.pathname.toLowerCase();
        if (norm.includes('/front/certifications')) return 'certifications';
        if (norm.includes('/front/contact')) return 'contact';
        if (norm.includes('/front/projects')) return 'projects';
        return 'home';
    }

    function shihab_ensureCertDialog() {
        let dialog = document.getElementById('shihab_cert_modal');
        if (dialog) return dialog;
        dialog = document.createElement('dialog');
        dialog.id = 'shihab_cert_modal';
        dialog.className = 'shihab_modal shihab_cert_modal';
        dialog.setAttribute('aria-labelledby', 'shihab_cert_modal_title');
        dialog.innerHTML = [
            '<div class="shihab_modal_inner shihab_cert_modal_inner">',
            '  <div class="shihab_modal_top">',
            '    <span class="shihab_cert_modal_kicker">',
            '      <i class="fas fa-shield-alt" aria-hidden="true"></i>',
            '      <span>Official Google Credential</span>',
            '      <span id="shihab_cert_modal_counter" class="shihab_cert_modal_counter">1 / 5</span>',
            '    </span>',
            '    <button type="button" id="shihab_cert_modal_close" class="shihab_modal_close" aria-label="Close badge inspector">',
            '      <i class="fas fa-times" aria-hidden="true"></i>',
            '    </button>',
            '  </div>',
            '  <div id="shihab_cert_modal_body"></div>',
            '  <span id="shihab_cert_modal_live" class="sr-only" role="status" aria-live="polite" aria-atomic="true"></span>',
            '</div>'
        ].join('');
        document.body.appendChild(dialog);
        return dialog;
    }

    function shihab_initCertificationsShowcase() {
        const hasTriggers = Boolean(document.querySelector('[data-shihab-cert]'));
        const hasFilters = Boolean(document.querySelector('[data-shihab-cert-filter]'));
        if (!hasTriggers && !hasFilters) return;

        const basePath = shihab_getBasePath();
        const sourcePage = shihab_getSourcePage();
        const onCertsPage = sourcePage === 'certifications';
        const dialog = shihab_ensureCertDialog();
        const bodyEl = document.getElementById('shihab_cert_modal_body');
        const counterEl = document.getElementById('shihab_cert_modal_counter');
        const liveEl = document.getElementById('shihab_cert_modal_live');
        const closeBtn = document.getElementById('shihab_cert_modal_close');

        let activeIndex = -1;
        let lastTrigger = null;
        let pointerDownOnBackdrop = false;

        function shihab_announce(text) {
            if (!liveEl) return;
            liveEl.textContent = '';
            window.requestAnimationFrame(() => {
                liveEl.textContent = text;
            });
        }

        function shihab_resolveIndex(key) {
            if (typeof key === 'number' && SHIHAB_GOOGLE_BADGES[key]) return key;
            const asNum = Number(key);
            if (!Number.isNaN(asNum) && String(key).trim() !== '' && SHIHAB_GOOGLE_BADGES[asNum]) {
                return asNum;
            }
            return SHIHAB_GOOGLE_BADGES.findIndex((b) => b.id === key || b.slug === key);
        }

        function shihab_renderModal(index, focusTargetId) {
            const badge = SHIHAB_GOOGLE_BADGES[index];
            if (!badge || !bodyEl) return;

            const prevFocusId =
                focusTargetId ||
                (bodyEl.contains(document.activeElement) && document.activeElement && document.activeElement.id
                    ? document.activeElement.id
                    : null);

            activeIndex = index;

            const webpSrc = `${basePath}asset/badges/${badge.slug}.webp`;
            const pngSrc = `${basePath}asset/badges/${badge.slug}.png`;
            const certsPageHref = `${basePath}front/certifications`;
            const safeVerifyUrl = shihab_safeHttpsUrl(badge.verifyUrl);

            if (counterEl) {
                counterEl.textContent = `${index + 1} / ${SHIHAB_GOOGLE_BADGES.length}`;
            }

            const competenciesHtml = badge.competencies
                .map((item) => `<li><i class="fas fa-check-circle" aria-hidden="true"></i><span>${shihab_escapeHtml(item)}</span></li>`)
                .join('');

            const tagsHtml = badge.tags
                .map((tag) => `<span class="shihab_chip">${shihab_escapeHtml(tag)}</span>`)
                .join('');

            const pageLinkHtml = onCertsPage
                ? ''
                : `<a href="${shihab_escapeHtml(certsPageHref)}" id="shihab_cert_all_link" class="btn-secondary shihab_cert_modal_btn"><i class="fas fa-award" aria-hidden="true"></i> All Badges</a>`;

            bodyEl.innerHTML = `
                <div class="shihab_cert_modal_stage">
                    <picture>
                        <source srcset="${shihab_escapeHtml(webpSrc)}" type="image/webp">
                        <img src="${shihab_escapeHtml(pngSrc)}" alt="${shihab_escapeHtml(badge.title)} official digital badge earned by Mehedi Hasan Shihab" width="480" height="220" decoding="async">
                    </picture>
                    <span class="shihab_cert_modal_verified"><i class="fas fa-check-circle" aria-hidden="true"></i> Accredible Verified</span>
                </div>

                <div class="shihab_cert_modal_meta">
                    <span class="shihab_verified_pill">${shihab_escapeHtml(badge.pillLabel)}</span>
                    <span>${shihab_escapeHtml(badge.issuer)}</span>
                    <span aria-hidden="true">&middot;</span>
                    <span>${shihab_escapeHtml(badge.track)}</span>
                </div>

                <h2 id="shihab_cert_modal_title" class="shihab_cert_modal_title">${shihab_escapeHtml(badge.title)}</h2>
                <p class="shihab_cert_modal_desc">${shihab_escapeHtml(badge.summary)}</p>

                <div class="shihab_cert_modal_block">
                    <h3 class="shihab_cert_modal_block_label">Verified Competencies</h3>
                    <ul class="shihab_cert_modal_list">${competenciesHtml}</ul>
                </div>

                <div class="shihab_chip_row" style="margin-bottom: 14px;">${tagsHtml}</div>

                <div class="shihab_cert_modal_footer">
                    <div class="shihab_cert_modal_nav" role="group" aria-label="Browse credentials">
                        <button type="button" id="shihab_cert_prev" class="btn-secondary shihab_cert_modal_btn" aria-label="Previous badge">
                            <i class="fas fa-arrow-left" aria-hidden="true"></i> Previous
                        </button>
                        <button type="button" id="shihab_cert_next" class="btn-secondary shihab_cert_modal_btn" aria-label="Next badge">
                            Next <i class="fas fa-arrow-right" aria-hidden="true"></i>
                        </button>
                    </div>
                    <div class="shihab_cert_modal_cta">
                        <button type="button" id="shihab_cert_copy" class="btn-secondary shihab_cert_modal_btn" data-copy-url="${shihab_escapeHtml(safeVerifyUrl)}">
                            <i class="fas fa-link" aria-hidden="true"></i> <span>Copy URL</span>
                        </button>
                        ${pageLinkHtml}
                        <a href="${shihab_escapeHtml(safeVerifyUrl)}" id="shihab_cert_verify_cta" target="_blank" rel="noopener noreferrer" class="btn-primary shihab_cert_modal_btn">
                            <i class="fas fa-external-link-alt" aria-hidden="true"></i> Verify on Accredible<span class="sr-only"> (opens in new tab)</span>
                        </a>
                    </div>
                </div>
            `;

            shihab_announce(`${badge.title}, credential ${index + 1} of ${SHIHAB_GOOGLE_BADGES.length}.`);

            const prevBtn = document.getElementById('shihab_cert_prev');
            const nextBtn = document.getElementById('shihab_cert_next');
            const copyBtn = document.getElementById('shihab_cert_copy');

            if (prevBtn) {
                prevBtn.addEventListener('click', () => {
                    shihab_renderModal((activeIndex - 1 + SHIHAB_GOOGLE_BADGES.length) % SHIHAB_GOOGLE_BADGES.length, 'shihab_cert_prev');
                });
            }
            if (nextBtn) {
                nextBtn.addEventListener('click', () => {
                    shihab_renderModal((activeIndex + 1) % SHIHAB_GOOGLE_BADGES.length, 'shihab_cert_next');
                });
            }
            if (copyBtn) {
                copyBtn.addEventListener('click', () => {
                    const url = shihab_safeHttpsUrl(copyBtn.getAttribute('data-copy-url'));
                    const labelSpan = copyBtn.querySelector('span');
                    const confirmCopied = () => {
                        if (labelSpan) labelSpan.textContent = 'Copied!';
                        copyBtn.classList.add('is-copied');
                        shihab_announce('Accredible verification URL copied to clipboard.');
                        window.setTimeout(() => {
                            if (labelSpan) labelSpan.textContent = 'Copy URL';
                            copyBtn.classList.remove('is-copied');
                        }, 1800);
                    };
                    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
                        navigator.clipboard.writeText(url).then(confirmCopied).catch(() => {
                            window.prompt('Copy Accredible Wallet URL:', url);
                        });
                    } else {
                        window.prompt('Copy Accredible Wallet URL:', url);
                    }
                });
            }

            if (prevFocusId) {
                const nextFocusTarget = document.getElementById(prevFocusId) || closeBtn;
                if (nextFocusTarget && typeof nextFocusTarget.focus === 'function') {
                    nextFocusTarget.focus();
                }
            }

            if (typeof window.gtag === 'function') {
                window.gtag('event', 'cert_badge_inspect', {
                    cert_id: badge.id,
                    cert_title: badge.title,
                    source_page: sourcePage
                });
            }
        }

        function shihab_openModal(key, triggerEl) {
            const idx = shihab_resolveIndex(key);
            if (idx < 0) return;
            lastTrigger =
                triggerEl ||
                document.querySelector(`[data-shihab-cert="${SHIHAB_GOOGLE_BADGES[idx].slug}"]`) ||
                document.querySelector('main');
            shihab_renderModal(idx, null);
            if (!dialog.open) {
                if (typeof dialog.showModal === 'function') {
                    dialog.showModal();
                } else {
                    dialog.setAttribute('open', '');
                }
            }
            if (closeBtn) closeBtn.focus();
        }

        function shihab_closeModal() {
            if (dialog.open && typeof dialog.close === 'function') {
                dialog.close();
            } else {
                dialog.removeAttribute('open');
            }
        }

        if (closeBtn) {
            closeBtn.addEventListener('click', shihab_closeModal);
        }

        dialog.addEventListener('pointerdown', (e) => {
            const rect = dialog.getBoundingClientRect();
            pointerDownOnBackdrop =
                e.clientX < rect.left ||
                e.clientX > rect.right ||
                e.clientY < rect.top ||
                e.clientY > rect.bottom;
        });

        dialog.addEventListener('click', (e) => {
            if (e.target === dialog && pointerDownOnBackdrop) {
                shihab_closeModal();
            }
            pointerDownOnBackdrop = false;
        });

        dialog.addEventListener('close', () => {
            activeIndex = -1;
            if (lastTrigger && typeof lastTrigger.focus === 'function') {
                lastTrigger.focus();
            }
            lastTrigger = null;
        });

        document.addEventListener('keydown', (e) => {
            if (!dialog.open) return;
            if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
            if (e.key === 'ArrowRight') {
                e.preventDefault();
                shihab_renderModal((activeIndex + 1) % SHIHAB_GOOGLE_BADGES.length, null);
            } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                shihab_renderModal((activeIndex - 1 + SHIHAB_GOOGLE_BADGES.length) % SHIHAB_GOOGLE_BADGES.length, null);
            }
        });

        document.addEventListener('click', (e) => {
            const trigger = e.target && e.target.closest ? e.target.closest('[data-shihab-cert]') : null;
            if (!trigger) return;
            const key = trigger.getAttribute('data-shihab-cert');
            if (!key) return;
            e.preventDefault();
            shihab_openModal(key, trigger);
        });

        // Dedicated Certifications Page category filters
        const filterBtns = Array.from(document.querySelectorAll('[data-shihab-cert-filter]'));
        const filterCards = Array.from(document.querySelectorAll('[data-shihab-cert-category]'));
        const filterStatus = document.getElementById('shihab_cert_filter_status');
        const showcaseGrid = document.getElementById('shihab_cert_page_grid');

        if (filterBtns.length && filterCards.length) {
            filterBtns.forEach((btn) => {
                btn.addEventListener('click', () => {
                    const selected = btn.getAttribute('data-shihab-cert-filter') || 'all';
                    filterBtns.forEach((b) => {
                        const isActive = b === btn;
                        b.classList.toggle('is-active', isActive);
                        b.setAttribute('aria-pressed', String(isActive));
                    });

                    let visibleCount = 0;
                    filterCards.forEach((card) => {
                        const cat = card.getAttribute('data-shihab-cert-category');
                        const show = selected === 'all' || cat === selected;
                        card.hidden = !show;
                        if (show) visibleCount += 1;
                    });

                    if (showcaseGrid) {
                        showcaseGrid.classList.toggle('is-filtered', selected !== 'all');
                    }

                    if (filterStatus) {
                        const label =
                            selected === 'gemini'
                                ? 'Gemini Certified AI'
                                : selected === 'educator'
                                    ? 'Google for Education Educator'
                                    : 'official Google';
                        filterStatus.textContent = `Showing ${visibleCount} of ${filterCards.length} ${label} credentials.`;
                    }
                });
            });
        }

        // Support deep-linking ?badge=<slug> on /front/certifications
        try {
            const params = new URLSearchParams(window.location.search);
            const requested = params.get('badge');
            if (requested && shihab_resolveIndex(requested) >= 0) {
                shihab_openModal(requested, null);
            }
        } catch (e) {
            // Ignore malformed query strings
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', shihab_initCertificationsShowcase);
    } else {
        shihab_initCertificationsShowcase();
    }
})();
