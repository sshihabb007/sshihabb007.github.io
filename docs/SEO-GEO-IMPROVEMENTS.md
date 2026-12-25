# SEO, GEO, CRO & Performance Improvements Log (`RESUME v5`)

> **Scope:** `RESUME v5` (branch `v5`, 16 public HTML pages, certifications anchored at `/#certifications`), maintaining 100% of classic `v5`'s UI design, AOS scroll animations, custom cursor, and owner-enabled `js/shihab-security.js` (`ENABLE_SECURITY_PROTECTION = true`) while executing full Client-Buyer CRO, OPSEC hygiene, Technical Google SEO, Core Web Vitals, and AI/GEO upgrades without merging branches.  
> **Canonical Entity:** **Mehedi Hasan Shihab** (`sshihabb007` / `sshihab007`) — Full-Stack Software Developer & AI Trainer (`https://sshihabb007.github.io/`).  
> **Baseline Audit Date:** December 19, 2026 | **Implementation Sync Date:** December 21, 2026.

---

## 1. Executive Before / After Scorecard (`v5`)

*(Scores reflect static & heuristic audit rubrics — SXO/E-E-A-T, Technical Google SEO, and Composite GEO — not proprietary search-engine internals. Live field CrUX/PSI metrics require post-deploy measurement.)*

| Dimension | `v5` Before (`13964cb`) | `v5` After (On-Site) | 90-Day Off-Site Target |
|---|---:|---:|---:|
| **Buyer-CRO / E-E-A-T Heuristic** | 44 / 100 | **84 / 100** | 92+ / 100 |
| **Technical & On-Page Google SEO** | 35 / 100 | **92 / 100** | 96+ / 100 |
| **Composite AI / GEO Score** | 34 / 100 | **70 / 100** | **84+ / 100** |
| **Heading Hierarchy & Structural Hygiene** | 6/15 pages had heading skips; runtime nav fetch | **0 heading skips; 16/16 static-baked HTML** | 100% maintained |

### Buyer Persona Conversion Readiness (`v5`, 0–100)

| Buyer Persona | `v5` Before | `v5` After | Primary Structural Fix |
|---|---:|---:|---|
| **Organic Tool Visitor -> Custom Build Lead** | 18 | **84** | Baked 13-slug contextual Tool-to-Hire CTA cards (`?service=&from=`), author links on all 12 tools, GA4 `tool_to_hire_cta_click` |
| **Emergency Hacked-Site Buyer** | 24 | **86** | Dedicated 24–48h SLA WordPress Malware Recovery offer, OPSEC-redacted forensic proof, zero-data-loss inquiry form |
| **Startup Founder / AI & SaaS Buyer** | 28 | **85** | 1st-person Hero pitch + `Start a Project` CTA, `aielts.com.au` & `MHS-CRM` promoted above student projects |
| **Agency Owner / Remote Tech Lead** | 36 | **84** | Explicit `UTC+6` AU/UK/EU/US timezone overlap, engagement models table, 1-click Copy Email & zero-loss brief handoff |

---

## 2. Itemized Engineering Changes by Pillar

### 2.1 UI Preservation, Owner Security Policy & OPSEC
- **Exact Classic `v5` UI & Animations Preserved:** Restored `css/style.css`, `js/theme.js`, and `js/shihab-security.js` verbatim to committed `HEAD` (`13964cb`) and restored original AOS (`unpkg.com/aos@2.3.1`) CSS/JS/`AOS.init` + `data-aos` animations on `index.html`, `front/projects.html`, and `front/contact.html`.
- **Strictly Additive Section Styles (`css/content-sections.css`):** Isolated all new content styles (At-a-Glance, Services grid/table/engagement strip, FAQ accordion, Contact shell/form, 12-tool guides & Tool-to-Hire CTA, static footer/skip-link/PWA banner) into `css/content-sections.css?v=1.0` inheriting `v5`'s CSS variables with zero overrides of `HEAD` selectors.
- **Owner Security Script Enabled:** Kept `js/shihab-security.js` (`ENABLE_SECURITY_PROTECTION = true`) verbatim and included on all 16 public content pages (form fields `input`, `textarea`, `select` retain context menu access for copy/paste).
- **OPSEC Redaction:** Redacted a previously exposed live client admin username and compromised plugin/backdoor filenames from `front/projects.html`, enforced permanently in `scripts/verify-site.mjs`.
- **Keyless FX API:** Replaced hardcoded ExchangeRate-API key in `currency-converter/script.js` with keyless `https://open.er-api.com/v6/latest/USD` + 45-currency offline fallback.
- **CV Privacy Protection:** Kept `Disallow: /asset/shihabCV.pdf` in `robots.txt` until the PDF is rebuilt without personal phone/street-address PII.
- **Daily-Use Tool Assets Preserved:** Verified `compressor/ffmpeg-core.wasm`, `ffmpeg-*.js`, `coi-serviceworker.js`, and `audio-to-text/{jfk,test}.wav` remain untouched.

### 2.2 Client-Buyer CRO & Flagship Portfolio Sync
- **Commercial Hero & Services:** Upgraded `index.html` hero with availability badge (`UTC+6 · Replies <24h`), 1st-person value proposition, `Start a Project` primary CTA, `GEO At a Glance` summary, 6 commercial Service cards, Services Comparison Table, 3 Engagement Models, 6 Buyer FAQs, and unified live Web3Forms `Start a Project` form (`https://api.web3forms.com/submit` via `js/contact-form.js?v=1.1`, progressive no-JS POST fallback, honeypot spam guard, `?service=` and `?from=` query pre-fill, `res.ok && data.success === true` confirmation gate, and zero-data-loss Copy Brief / Open in Gmail Web / `mailto:` / 1-click Copy `sshihabb007@gmail.com` fallback bar on failure).
- **Latest Flagship Releases & Scope:** Synced `MHS Download Manager` Rust `v2.1.0` & C# `v1.2.4`, `MASTER VPN PRO v1.4.0`, `MediaMan v2.4.0` (replacing obsolete `VSC v1.0.2`), `Driver+ v1.0.1`, `REA Enhanced v7.1.0` (`READ/tree/enhanced007`), `GamesPark` (`30` offline PWA games, mobile landscape across 26 games, Circle D-Pad, standalone APKs — GamesPark-only scope), `MHS-CRM`, `AgenticAI-OpenClaw`, `AI-CHATBOT-PROJECT`, and `Pricevisible`.
- **Reconciled `46` Skills:** Added `Rust` and `Express.js` consistently across `index.html`, `llms.txt`, and `llms-full.txt`.

### 2.3 Technical Google SEO, Accessibility Structure & Performance
- **Build-Time Static Component Baking (`scripts/build-static.mjs`):** Eliminated runtime `/components/` fetch failures and crawler-orphaned pages by stamping `<nav>`, `<footer>`, and contextual Tool-to-Hire CTAs into static HTML at build time and syncing `sitemap.xml` (16 URLs, no nonexistent `/front/certifications`, zero deprecated `<changefreq>`/`<priority>`).
- **Pre-Compiled Static Tailwind (`css/tools-tailwind.min.css`):** Replaced render-blocking `<script src="https://cdn.tailwindcss.com">` Play CDN on all 12 tool pages.
- **Semantic Structure & Metadata:** Fixed all 6 legacy `v5` heading skips (`0` skips across 16 public pages), added `#main-content` skip links, standardized `30–60c` `<title>`, `120–160c` descriptions, `1200x630` `og-card.jpg` OG/Twitter tags, `rel="alternate" type="text/plain"` `llms.txt` discovery links, responsive WebP hero images, valid PNG magic bytes (`89 50 4E 47`) on `qr-generator/icon.png`, and exact PNG dimension parity across all 13 `manifest.json` files.
- **Branch-Isolated CI & IndexNow:** Locked `.github/workflows/static.yml` push trigger strictly to `["v5"]`, excluded internal files (`docs/`, `scripts/`, `components/`, `.htaccess`) from `_site/`, added root 32-hex IndexNow key `/7f8223fe306b0585ddde3eed44f431cd.txt`, and added a non-blocking post-deploy IndexNow ping.

---

## 3. JSON-LD `@graph`, Verified Wikidata Grounding & GEO Files

Every public page emits valid JSON-LD with `ImageObject` `primaryImageOfPage`, synced `dateModified: "2026-12-21"`, `speakable` CSS selectors, and `FAQPage` where FAQs appear. Homepage `Person` declares `"alternateName": ["sshihabb007", "sshihab007", "Shihab"]`, `WebSite` declares `SearchAction` (`https://sshihabb007.github.io/tools/?q={search_term_string}`), and `ProfessionalService` + `OfferCatalog` declare commercial offers.

All `knowsAbout` / `sameAs` Wikidata QIDs are API-verified (eliminating incorrect QIDs `Q115678803`, `Q117031650`, `Q117069802`):
- React `Q19399674` · Next.js `Q56062435` · Node.js `Q756100` · TypeScript `Q978185` · Python `Q28865` · C# `Q2370` · Rust `Q575650` · PostgreSQL `Q192490` · WordPress `Q13166` · Google Gemini `Q123688361` · Computer Security `Q3510521`.

- **`robots.txt`:** Explicit `Allow: /`, `/llms.txt`, `/llms-full.txt` for all 12 Tier 1 & 2 AI crawlers (`GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `Claude-Web`, `PerplexityBot`, `Google-Extended`, `GoogleOther`, `Applebot-Extended`, `Bingbot`, `Amazonbot`, `Meta-ExternalAgent`), `Content-Signal: ai-train=yes, search=yes, ai-retrieval=yes`, `Bytespider` disallowed, and safe post-baking `Disallow: /components/`, `/docs/`, `/scripts/`, `/asset/shihabCV.pdf`.
- **`llms.txt` & `llms-full.txt`:** Spec-compliant `< 200`-char blockquote, explicit `sshihabb007`/`sshihab007` vs `sbshihab24` & gaming-channel disambiguation, and `v5`-accurate URLs (`/#certifications`, zero dead `/front/certifications` links).

---

## 4. 12-Tool Keyword, Editorial & FAQ Enrichment

All 12 tool pages ship `>= 250` visible below-the-fold editorial words, an authoritative reference/formula table, 4–5 FAQs synced 1:1 with `FAQPage` JSON-LD, Related Free Tools links, and a baked contextual Tool-to-Hire CTA card:
- `teleprompter/`: CuePrompter-style online teleprompter with 3-tier always-on-top floating PiP (Document PiP, Web Worker Canvas Video PiP, popup fallback), persistent `localStorage` script library, mirror flip, and 100% client-side local `MediaRecorder` webcam recording.
- `tax-calculator/`: Dual verified NBR Finance Act 2024 (AY 2025–26) & Finance Ordinance 2025 (AY 2026–27) slab selector & table.
- `land-calculator/`: `Shotok` / `Shatak` / `শতক` / `Katha` / `Bigha` title, H1, exact conversion table, and immediately visible Land Terms Wiki (`RS Khatian`, `SA Khatian`, `Mouza`).
- `currency-converter/`, `power-calculator/`, `compressor/`, `audio-to-text/`, `qr-generator/`, `advanced-calculator/`, `bmi-calculator/`, `age-calculator/`, `universal-downloader/`: Targeted guides, reference tables, FAQs, and bug fixes (`compressor/` empty `<img>` & single-SW COI isolation, `qr-generator/` pinned `lucide@0.469.0` & valid PNG icon, `advanced-calculator/` deferred vendor scripts).

---

## 5. Verification & Owner Follow-Up Checklist

### Automated Verification Commands (PowerShell 5.1)
```powershell
node scripts/build-static.mjs
node scripts/build-static.mjs --check
node scripts/verify-site.mjs
```

### Manual Owner Follow-Ups
1. **Live Contact Delivery (Completed):** Web3Forms live email delivery (`https://api.web3forms.com/submit`) is now wired into both `index.html#contact` and `front/contact.html` via `js/contact-form.js?v=1.1` (with progressive no-JS POST fields, honeypot spam guard, `res.ok && data.success === true` confirmation check, and zero-data-loss fallback bar on network/API failure).
2. **Rebuild `asset/shihabCV.pdf`:** Fix typos, remove personal phone/street address, sync MAC Technology Australia start date (`Nov 2022 – Present`), and list latest flagship versions (`v2.1.0`, `v1.4.0`, `v2.4.0`, `v7.1.0`).
3. **Off-Site Brand Authority (90-Day Plan):** Verify Google Search Console & Bing Webmaster Tools, mirror canonical bio on GitHub profile README (`sshihabb007/sshihabb007`) & LinkedIn Services, publish engineering YouTube demos and Dev.to/Hashnode canonical articles to displace unrelated YouTube gaming-channel collisions, and expand `Person.sameAs`.
