(function () {
    const CONTACT_EMAIL = 'sshihabb007@gmail.com';
    const CONTACT_FORM_ENDPOINT = 'https://api.web3forms.com/submit';
    const WEB3FORMS_ACCESS_KEY = '2317c5ec-8b5a-4914-83f1-862c1b11d9f8';

    const SERVICE_ALIASES = {
        'web': 'web-apps',
        'web-app': 'web-apps',
        'web-apps': 'web-apps',
        'webapp': 'web-apps',
        'custom-web-apps': 'web-apps',
        'saas': 'web-apps',
        'fullstack': 'web-apps',
        'custom-tool': 'web-apps',
        'ai': 'ai-agents',
        'gemini': 'ai-agents',
        'ai-agents': 'ai-agents',
        'ai-voice-agents': 'ai-agents',
        'chatbot': 'ai-agents',
        'automation': 'ai-agents',
        'extension': 'extensions-desktop',
        'extensions': 'extensions-desktop',
        'extensions-desktop': 'extensions-desktop',
        'browser-desktop-tools': 'extensions-desktop',
        'desktop': 'extensions-desktop',
        'rust': 'extensions-desktop',
        'wordpress': 'wordpress',
        'wordpress-sites': 'wordpress',
        'wp': 'wordpress',
        'security': 'malware-recovery',
        'malware': 'malware-recovery',
        'malware-recovery': 'malware-recovery',
        'wordpress-malware-recovery': 'malware-recovery',
        'recovery': 'malware-recovery',
        'crm': 'crm-seo',
        'enterprise-crm': 'crm-seo',
        'seo': 'crm-seo',
        'crm-seo': 'crm-seo'
    };

    const TOOL_LABELS = {
        'tax-calculator': 'Bangladesh Income Tax Calculator',
        'land-calculator': 'Land Calculator Pro',
        'currency-converter': 'Currency Converter Pro',
        'power-calculator': 'PC Power & Electric Bill Calculator',
        'advanced-calculator': 'Advanced Scientific Calculator',
        'audio-to-text': 'ScribeAI Audio to Text',
        'compressor': 'Image & Audio Converter',
        'qr-generator': 'QR Generator Pro',
        'age-calculator': 'Age Calculator Pro',
        'bmi-calculator': 'BMI Calculator Pro',
        'universal-downloader': 'Universal Downloader',
        'tools': 'Free Web Tools Hub'
    };

    async function shihab_copyText(text) {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            try {
                await navigator.clipboard.writeText(text);
                return true;
            } catch (err) {
                /* fallback below */
            }
        }
        try {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.setAttribute('readonly', '');
            ta.style.position = 'fixed';
            ta.style.top = '-9999px';
            document.body.appendChild(ta);
            ta.select();
            const ok = document.execCommand('copy');
            document.body.removeChild(ta);
            return ok;
        } catch (err) {
            return false;
        }
    }

    function shihab_bindCopyEmailButtons() {
        document.querySelectorAll('[data-copy-email]').forEach((btn) => {
            if (btn.hasAttribute('data-copy-bound')) return;
            btn.setAttribute('data-copy-bound', 'true');
            const defaultLabel = btn.innerHTML;
            btn.addEventListener('click', async () => {
                const email = btn.getAttribute('data-copy-email') || CONTACT_EMAIL;
                const copied = await shihab_copyText(email);
                btn.innerHTML = copied
                    ? '<i class="fas fa-check" aria-hidden="true"></i> Copied sshihabb007@gmail.com'
                    : '<i class="fas fa-envelope" aria-hidden="true"></i> ' + email;
                btn.setAttribute('data-copied', copied ? 'true' : 'false');
                if (typeof window.gtag === 'function' && copied) {
                    window.gtag('event', 'copy_contact_email', { method: 'button' });
                }
                window.setTimeout(() => {
                    btn.innerHTML = defaultLabel;
                    btn.removeAttribute('data-copied');
                }, 2600);
            });
        });
    }

    function shihab_buildBrief(payload) {
        const lines = [
            'Project Inquiry for Mehedi Hasan Shihab',
            '----------------------------------------',
            'Name: ' + payload.name,
            'Email: ' + payload.email,
            'Service: ' + payload.serviceLabel,
            'Budget Range: ' + payload.budget,
            'Target Timeline: ' + payload.timeline
        ];
        if (payload.fromTool) {
            lines.push('Referred From: ' + payload.fromTool);
        }
        lines.push('', 'Project Details:', payload.message);
        return lines.join('\n');
    }

    function shihab_renderFallbackPanel(statusBox, payload, isError) {
        const subject = `[Project Inquiry] ${payload.serviceLabel} — ${payload.name}`;
        const bodyText = shihab_buildBrief(payload);
        const mailtoHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
        const gmailHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(CONTACT_EMAIL)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;

        statusBox.className = 'shihab_form_status ' + (isError ? 'is-warning' : 'is-ready');
        statusBox.innerHTML = '';

        const heading = document.createElement('p');
        heading.className = 'shihab_form_status_title';
        heading.textContent = isError
            ? 'Direct submission was unavailable — your message is safely preserved below. Send it in one click:'
            : 'Your project brief is ready! Choose how you want to send it (nothing was cleared):';

        const actions = document.createElement('div');
        actions.className = 'shihab_form_fallback_actions';

        const copyBriefBtn = document.createElement('button');
        copyBriefBtn.type = 'button';
        copyBriefBtn.className = 'btn btn-primary';
        copyBriefBtn.innerHTML = '<i class="fas fa-copy" aria-hidden="true"></i> Copy Full Brief';
        copyBriefBtn.addEventListener('click', async () => {
            const ok = await shihab_copyText(`Subject: ${subject}\n\n${bodyText}`);
            copyBriefBtn.innerHTML = ok
                ? '<i class="fas fa-check" aria-hidden="true"></i> Brief Copied!'
                : '<i class="fas fa-exclamation-circle" aria-hidden="true"></i> Select &amp; Copy Below';
            window.setTimeout(() => {
                copyBriefBtn.innerHTML = '<i class="fas fa-copy" aria-hidden="true"></i> Copy Full Brief';
            }, 2600);
        });

        const gmailLink = document.createElement('a');
        gmailLink.className = 'btn btn-outline';
        gmailLink.href = gmailHref;
        gmailLink.target = '_blank';
        gmailLink.rel = 'noopener noreferrer';
        gmailLink.innerHTML = '<i class="fas fa-paper-plane" aria-hidden="true"></i> Open in Gmail Web';

        const mailtoLink = document.createElement('a');
        mailtoLink.className = 'btn btn-outline';
        mailtoLink.href = mailtoHref;
        mailtoLink.innerHTML = '<i class="fas fa-envelope" aria-hidden="true"></i> Open Mail App';

        const copyEmailBtn = document.createElement('button');
        copyEmailBtn.type = 'button';
        copyEmailBtn.className = 'btn btn-outline';
        copyEmailBtn.innerHTML = '<i class="fas fa-at" aria-hidden="true"></i> Copy ' + CONTACT_EMAIL;
        copyEmailBtn.addEventListener('click', async () => {
            const ok = await shihab_copyText(CONTACT_EMAIL);
            copyEmailBtn.innerHTML = ok
                ? '<i class="fas fa-check" aria-hidden="true"></i> Email Copied'
                : CONTACT_EMAIL;
            window.setTimeout(() => {
                copyEmailBtn.innerHTML = '<i class="fas fa-at" aria-hidden="true"></i> Copy ' + CONTACT_EMAIL;
            }, 2400);
        });

        actions.appendChild(copyBriefBtn);
        actions.appendChild(gmailLink);
        actions.appendChild(mailtoLink);
        actions.appendChild(copyEmailBtn);

        statusBox.appendChild(heading);
        statusBox.appendChild(actions);
        statusBox.hidden = false;
    }

    function shihab_initContactForms() {
        const params = new URLSearchParams(window.location.search);
        const rawService = (params.get('service') || '').trim().toLowerCase();
        const rawFrom = (params.get('from') || '').trim().toLowerCase();
        const mappedService = SERVICE_ALIASES[rawService] || rawService;
        const fromLabel = rawFrom ? (TOOL_LABELS[rawFrom] || rawFrom) : '';

        document.querySelectorAll('[data-shihab-contact-form]').forEach((form) => {
            if (form.hasAttribute('data-form-initialized')) return;
            form.setAttribute('data-form-initialized', 'true');

            const serviceSelect = form.querySelector('[name="service"]');
            const fromInput = form.querySelector('[name="from_tool"]');
            const contextBanner = form.querySelector('[data-form-context]');
            const statusBox = form.querySelector('[data-form-status]');
            const submitBtn = form.querySelector('button[type="submit"]');

            if (serviceSelect && mappedService) {
                const match = Array.from(serviceSelect.options).find((opt) => opt.value === mappedService);
                if (match) serviceSelect.value = mappedService;
            }
            if (fromInput && fromLabel) {
                fromInput.value = fromLabel;
            }
            if (contextBanner && fromLabel) {
                contextBanner.textContent = `Coming from ${fromLabel} — share your requirements below and I will reply within 24 hours.`;
                contextBanner.hidden = false;
            }

            form.addEventListener('submit', async (event) => {
                event.preventDefault();

                const botcheckEl = form.querySelector('[name="botcheck"]');
                if (botcheckEl && (botcheckEl.type === 'checkbox' ? botcheckEl.checked : botcheckEl.value.trim() !== '')) {
                    return;
                }

                const nameEl = form.querySelector('[name="name"]');
                const emailEl = form.querySelector('[name="email"]');
                const budgetEl = form.querySelector('[name="budget"]');
                const timelineEl = form.querySelector('[name="timeline"]');
                const messageEl = form.querySelector('[name="message"]');

                const name = nameEl ? nameEl.value.trim() : '';
                const email = emailEl ? emailEl.value.trim() : '';
                const message = messageEl ? messageEl.value.trim() : '';

                if (!name || !email || !message) {
                    if (statusBox) {
                        statusBox.className = 'shihab_form_status is-warning';
                        statusBox.textContent = 'Please complete your name, email address, and project summary before sending.';
                        statusBox.hidden = false;
                    }
                    return;
                }

                const serviceOption = serviceSelect && serviceSelect.selectedOptions && serviceSelect.selectedOptions[0];
                const payload = {
                    name,
                    email,
                    service: serviceSelect ? serviceSelect.value : 'general',
                    serviceLabel: serviceOption ? serviceOption.textContent.trim() : 'General Engineering Inquiry',
                    budget: budgetEl ? budgetEl.value : 'Not specified',
                    timeline: timelineEl ? timelineEl.value : 'Flexible',
                    fromTool: fromInput ? fromInput.value.trim() : fromLabel,
                    message,
                    pageUrl: window.location.href
                };

                const endpoint = (form.getAttribute('data-endpoint') || CONTACT_FORM_ENDPOINT || '').trim();
                if (!endpoint) {
                    if (statusBox) shihab_renderFallbackPanel(statusBox, payload, false);
                    return;
                }

                const accessKeyEl = form.querySelector('[name="access_key"]');
                const accessKey = (accessKeyEl && accessKeyEl.value.trim()) || WEB3FORMS_ACCESS_KEY;
                const web3Body = {
                    access_key: accessKey,
                    from_name: 'Mehedi Hasan Shihab Portfolio',
                    replyto: payload.email,
                    botcheck: '',
                    name: payload.name,
                    email: payload.email,
                    service: payload.serviceLabel,
                    budget: payload.budget,
                    timeline: payload.timeline,
                    subject: `[Project Inquiry] ${payload.serviceLabel} — ${payload.name}`,
                    from_tool: payload.fromTool || 'direct',
                    page_url: payload.pageUrl,
                    message: payload.message
                };

                const originalBtnHtml = submitBtn ? submitBtn.innerHTML : '';
                if (submitBtn) {
                    submitBtn.disabled = true;
                    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin" aria-hidden="true"></i> Sending...';
                }

                try {
                    const res = await fetch(endpoint, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            Accept: 'application/json'
                        },
                        body: JSON.stringify(web3Body)
                    });
                    const data = await res.json().catch(() => ({}));

                    if (res.ok && data.success === true) {
                        if (typeof window.gtag === 'function') {
                            window.gtag('event', 'generate_lead', {
                                service_category: payload.service,
                                budget_tier: payload.budget,
                                referral_tool: payload.fromTool || 'direct'
                            });
                        }
                        form.reset();
                        if (statusBox) {
                            statusBox.className = 'shihab_form_status is-success';
                            statusBox.textContent = 'Thank you! Your inquiry has been sent directly to Mehedi Hasan Shihab. Expect a personal engineering reply within 24 hours.';
                            statusBox.hidden = false;
                        }
                    } else {
                        if (statusBox) shihab_renderFallbackPanel(statusBox, payload, true);
                    }
                } catch (err) {
                    if (statusBox) shihab_renderFallbackPanel(statusBox, payload, true);
                } finally {
                    if (submitBtn) {
                        submitBtn.disabled = false;
                        submitBtn.innerHTML = originalBtnHtml;
                    }
                }
            });
        });
    }

    function shihab_bootContact() {
        shihab_bindCopyEmailButtons();
        shihab_initContactForms();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', shihab_bootContact);
    } else {
        shihab_bootContact();
    }
})();
