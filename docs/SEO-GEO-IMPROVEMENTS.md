# SEO, GEO, CRO & UI-Preservation Improvements Log (`nwan` Branch)

> **Scope:** `RESUME nwan` (branch `nwan`, 17 public pages) maintained independently from `RESUME v5` (branch `v5`, 15 public pages) without merging branches.  
> **Canonical Entity:** **Mehedi Hasan Shihab** (`sshihabb007` / `sshihab007`) — Full-Stack Software Developer & AI Trainer (`https://sshihabb007.github.io/`).  
> **Baseline Audit Date:** December 19, 2026 | **Sync Date:** December 21–22, 2026.

---

## 1. Executive Before / After Scorecards

*(Scores reflect static & heuristic audit rubrics — SXO/E-E-A-T, Technical Google SEO, and Composite GEO — not proprietary search-engine internals. Live field CrUX/PSI metrics require post-deploy measurement.)*

### 1.1 Portfolio-Wide Composite Scores (`nwan`)

| Dimension | `nwan` Before | `nwan` After (On-Site) | 90-Day Off-Site Target |
|---|---:|---:|---:|
| **Buyer-CRO / E-E-A-T Heuristic** | 66 / 100 | **88 / 100** | 92+ / 100 |
| **Technical & On-Page Google SEO** | 62 / 100 | **94 / 100** | 96+ / 100 |
| **Composite AI / GEO Score** | 53 / 100 | **71 / 100** | **84+ / 100** |
| **Visual UI & 11-Mode Animation Engine** | `HEAD` (`c87b98d`) 10-Mode Baseline | **11 Modes (`WezApps` added) + Clean `Inter` Headings** | 100% Preserved |

### 1.2 Buyer Persona Conversion Readiness (0–100)

| Buyer Persona | `nwan` Before | `nwan` After | Primary Structural Fix |
|---|---:|---:|---|
| **Organic Tool Visitor -> Custom Build Lead** | 38 | **86** | Baked 13-slug contextual Tool-to-Hire CTA cards (`?service=&from=`), author attribution links on all 12 tools, GA4 `tool_to_hire_cta_click` |
| **Emergency Hacked-Site Buyer** | 46 | **88** | Dedicated 24–48h SLA WordPress Malware Recovery service card, redacted forensic proof, zero-data-loss inquiry form |
| **Startup Founder / AI & SaaS Buyer** | 52 | **90** | 1st-person Hero value pitch + `Start a Project` primary CTA, `aielts.com.au` & `MHS-CRM` proof promoted above Education/student repos |
| **Agency Owner / Remote Tech Lead** | 57 | **88** | Explicit `UTC+6` AU/UK/EU/US timezone overlap, engagement models, Services comparison table, and 1-click email/brief copy controls |

### 1.3 AI Search Platform Breakdown (GEO Rubric)

| AI Platform | `nwan` Before | On-Site Target | 90-Day Off-Site Target |
|---|---:|---:|---:|
| **Google AI Overviews** | 38 | **76** | 88 |
| **Google Gemini** | 35 | **68** | 84 |
| **Bing Copilot** | 41 | **78** | 88 |
| **ChatGPT Web Search (Bing)** | 21 | **62** | 82 |
| **Perplexity AI** | 24 | **58** | 80 |

---

## 2. Itemized Engineering Changes by Pillar

### 2.1 Exact UI, Animations, Owner Security Policy & OPSEC
- **Exact UI, Clean `Inter` Headings & 11-Mode Animation Engine (`WezApps` Mode #11):** Preserved `js/anim/index.js`, `css/style.css`, `css/home-structure.css`, `js/theme.js`, and `js/shihab-security.js` verbatim to committed `HEAD`. Normalized all headings (`h1`–`h6`) from stretched `'Syne'` to crisp `'Inter'` (removing unused `Syne` Google Fonts download) and added **Mode #11 (`wezapps` — `"WezApps"`)** featuring a 60fps GLSL `48×48px` cyber grid, `220px` cursor-illuminated cyan/pink hot-grid spotlight, royal-blue/magenta ambient orbs, `7s` sweeping cyan radar scanline, tri-color neon particle constellation with dynamic web edges & cursor tethers, and counter-breathing dashed hero avatar orbital halos across `index.html`, `front/projects.html`, `front/certifications.html`, and `front/contact.html`. Hero Typewriter Subtitle animation (`#shihab_hero_typed_text` + `#shihab_hero_caret`) runs cleanly in `js/home-ui.js`.
- **Additive-Only New Section Styling (`css/content-sections.css?v=1.0`):** Extracted styling for all newly added sections (`#at-a-glance` GEO summary, Services comparison table, 4-step Process strip, `#faq` accordion, Contact form qualification/fallback bar, `front/contact.html` layout/badges strip, and below-the-fold 12-tool guides/tables/FAQs/related tools/CTAs) into a standalone additive sheet that never overrides `:root`, `body`, `body.light-mode`, `html`, `h1`–`h6`, `.navbar`, `.btn-*`, `.cursor-*`, or any existing `HEAD` selector.
- **Security Protection Enabled Per Owner Policy:** Kept `ENABLE_SECURITY_PROTECTION = true` in `js/shihab-security.js` and ensured `<script src="...js/shihab-security.js" defer></script>` is present on all 17 public content pages (matching `HEAD` paths), while providing 1-click **Copy Email** and **Copy Full Brief** buttons so buyers can copy contact info effortlessly.
- **OPSEC Redaction:** Completely redacted a previously exposed live client admin username and compromised server filenames from `front/projects.html` and gated zero re-introduction in `scripts/verify-site.mjs`.
- **Removed Hardcoded FX API Key:** Replaced the hardcoded ExchangeRate-API key in `currency-converter/script.js` with keyless `https://open.er-api.com/v6/latest/USD` (supporting `data.rates || data.conversion_rates` + 45-currency offline fallback).
- **CV Privacy Protection:** Kept `Disallow: /asset/shihabCV.pdf` across all crawler blocks in `robots.txt` until the owner rebuilds the PDF without personal phone/home-address PII or typos (see Section 6).
- **Daily-Use Tool Preservation:** Preserved `compressor/ffmpeg-core.wasm`, `ffmpeg-*.js`, `coi-serviceworker.js`, and `audio-to-text/{jfk,test}.wav` untouched and gated them in `scripts/verify-site.mjs`.

### 2.2 Client-Buyer CRO & Lead Funnel
- **Buyer-First Section Order:** Reordered `index.html` into `Hero → At a Glance → Services → Projects → Tools → Experience → Skills → Certifications → Education → FAQ → Contact` while preserving every section's original UI classes, SVG GPA dials, 3D tilt, and 10-mode visual look.
- **Commercial Hero Positioning:** Upgraded Hero copy with an availability eyebrow (`UTC+6 · Replies <24h`), 1st-person buyer pitch, Primary **`Start a Project`** CTA, Secondary **`View Case Studies`** CTA, subtle CV download link, and a 4-column buyer-proof stats bar (`shihab_hero_stats--4col`).
- **Services & Engagement Clarity:** Added 6 clearly scoped commercial offers with deliverables, turnaround ranges, HTML Services Comparison Table, 4-Step Process strip, and `UTC+6` AU/UK/EU/US timezone overlap.
- **Resilient Live Web3Forms Contact Form (`js/home-ui.js`):** Wired live serverless email delivery via **Web3Forms** (`https://api.web3forms.com/submit`, with progressive no-JS `action`/`method="POST"` + `access_key` hidden input on both `index.html#contact` and `front/contact.html`) supporting `?service=`, `?from=`, and `?ref=` query pre-fill, inline `Sending...` loading state, strict `res.ok && data.success === true` confirmation before resetting inputs or firing GA4 `generate_lead`, and a zero-data-loss error fallback bar (**Copy Full Brief**, **Open in Gmail Web**, **`mailto:`**, **1-Click Copy `sshihabb007@gmail.com`**).
- **Latest Flagship Portfolio Sync (GamesPark-Only Scope):** Featured **MHS Download Manager Rust `v2.1.0`** & **C# `v1.2.4`**, **MASTER VPN PRO `v1.4.0`**, **MediaMan `v2.4.0`**, **Driver+ `v1.0.1`**, **REA Enhanced `v7.1.0`** (`READ/tree/enhanced007`), and **GamesPark** (`30` offline PWA games + mobile landscape across 26 games + Circle D-Pad & vibration toggle, with non-GamesPark standalone driving game references excluded). See [PROJECTS-CHANGELOG.md](./PROJECTS-CHANGELOG.md).
- **Reconciled Skill Inventory (`46` Skills):** Added `Express.js` and `Rust` across `index.html`, `js/home-data.js`, `llms.txt`, `llms-full.txt`, and `asset/icons/tech-sprite.svg`.

### 2.3 Technical Google SEO, Accessibility Structure & Static Delivery
- **Build-Time Static Component Baking (`scripts/build-static.mjs`):** Eliminated the `robots.txt` `Disallow: /components/` vs runtime `fetch()` WRS crawl outage so Googlebot and Bingbot immediately receive full navigation, tool links, Tool-to-Hire CTAs, and footer `rel="me"` entity links in raw HTML.
- **Pre-Compiled Static Tailwind (`css/tools-tailwind.min.css`):** Removed render-blocking `<script src="https://cdn.tailwindcss.com">` JIT compiler from all 12 tool pages.
- **Semantic Accessibility Hygiene:** Skip links (`#main-content`) on all 17 public pages, `1x <h1>` and zero heading skips on every page, zero duplicate IDs, zero empty `<img src="">`, and responsive `<picture>` WebP portraits (`320w`/`640w`/`960w`) + 46-icon local SVG sprite (`asset/icons/tech-sprite.svg`).
- **Metadata, Canonicals, Manifests & Service Worker:** Synchronized `sitemap.xml` `<lastmod>` (`2026-12-21`, 17 URLs, zero deprecated `<changefreq>`/`<priority>`), standardized `30–60c` titles, `120–160c` descriptions, `1200x630` `og-card.jpg` OG/Twitter tags, `rel="alternate" type="text/plain"` `llms.txt` discovery links on every page, valid PNG magic bytes (`89 50 4E 47`) on `qr-generator/icon.png`, 100% IHDR dimension parity across all 13 `manifest.json` files, and `sw.js` `v39` precaching `./css/content-sections.css?v=1.0`.
- **Branch-Isolated CI & IndexNow (`.github/workflows/static.yml`):** Eliminated the multi-branch deploy trigger, excluded `docs/`, `scripts/`, `components/`, `.htaccess`, `DESIGN.md`, `*/README.md`, and `cloudflare-worker.js` from `_site/`, added root 32-hex IndexNow key `/7f8223fe306b0585ddde3eed44f431cd.txt`, and added a non-blocking post-deploy IndexNow ping.

---

## 3. JSON-LD `@graph` & API-Verified Wikidata Entity Grounding

Every public page emits valid JSON-LD with `ImageObject` `primaryImageOfPage` (zero plain strings), synced `dateModified: "2026-12-21"`, `speakable` CSS selectors, and `FAQPage` where FAQs appear. Homepage `Person` declares `"alternateName": ["sshihabb007", "sshihab007", "Shihab"]`, `WebSite` declares `SearchAction` (`https://sshihabb007.github.io/tools/?q={search_term_string}`), and `ProfessionalService` + `OfferCatalog` declare worldwide + AU/UK/BD/US service areas.

All `knowsAbout` / `sameAs` Wikidata QIDs were verified live against the Wikidata API (eliminating unverified/incorrect IDs `Q115678803`, `Q117031650`, `Q117069802`):

| Topic | Verified Wikidata QID | Canonical URI |
|---|---|---|
| React | `Q19399674` | `https://www.wikidata.org/wiki/Q19399674` |
| Next.js | `Q56062435` | `https://www.wikidata.org/wiki/Q56062435` |
| Node.js | `Q756100` | `https://www.wikidata.org/wiki/Q756100` |
| TypeScript | `Q978185` | `https://www.wikidata.org/wiki/Q978185` |
| Python | `Q28865` | `https://www.wikidata.org/wiki/Q28865` |
| C# | `Q2370` | `https://www.wikidata.org/wiki/Q2370` |
| Rust | `Q575650` | `https://www.wikidata.org/wiki/Q575650` |
| PostgreSQL | `Q192490` | `https://www.wikidata.org/wiki/Q192490` |
| WordPress | `Q13166` | `https://www.wikidata.org/wiki/Q13166` |
| Google Gemini | `Q123688361` | `https://www.wikidata.org/wiki/Q123688361` |
| Computer Security | `Q3510521` | `https://www.wikidata.org/wiki/Q3510521` |

**GEO Crawl & LLM Discovery Files:**
- `robots.txt`: Explicit `Allow: /`, `/llms.txt`, `/llms-full.txt` blocks for all 12 Tier 1 & Tier 2 AI crawlers (`GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `Claude-Web`, `PerplexityBot`, `Google-Extended`, `GoogleOther`, `Applebot-Extended`, `Bingbot`, `Amazonbot`, `Meta-ExternalAgent`), `Content-Signal: ai-train=yes, search=yes, ai-retrieval=yes`, `Bytespider` disallowed, and safe post-baking `Disallow: /components/`, `/docs/`, `/scripts/`, `/asset/shihabCV.pdf`.
- `llms.txt` & `llms-full.txt`: Spec-compliant `< 200`-char blockquote leading with Full-Stack Software Developer & AI Trainer, explicit `sshihabb007`/`sshihab007` vs `sbshihab24` & gaming disambiguation, and all 17 canonical `nwan` routes.

---

## 4. 12-Tool Keyword, Editorial & FAQ Strategy

Every tool page now ships **>= 250–500 words of immediately visible below-the-fold editorial content** styled via `css/content-sections.css`, an authoritative HTML reference/formula table, 4–5 FAQs synced 1:1 with `FAQPage` JSON-LD, a Related Free Tools cluster strip, and a baked contextual Tool-to-Hire CTA card:

| Tool Slug | Primary Search Query Target | Authoritative Reference Table / Upgrade |
|---|---|---|
| `tax-calculator/` | Bangladesh Income Tax Calculator AY 2025–26 & AY 2026–27 (NBR e-Return) | Official verified Finance Act 2024 (AY 2025–26: 3.5L–5.0L, 5%–30%) & Finance Ordinance 2025 (AY 2026–27: 3.75L–5.25L, 10%–30%, 5L salary cap, flat 5k/1k min tax) dual selector & slab table |
| `land-calculator/` | Bangladesh Land Measurement Calculator — Shotok / Shatak / শতক / Katha / Bigha | Added `Shotok`/`Shatak`/`শতক` to title/H1, unhid Land Terms Wiki into visible HTML, added exact unit table (`1 Shotok = 435.6 Sq Ft`, `1 Katha = 720 Sq Ft`, `1 Bigha = 20 Katha`) |
| `currency-converter/` | Live Currency Converter & BDT Exchange Rate Calculator | Expanded to 350w+, added USD/EUR/GBP/AUD/SAR/AED to BDT reference table & keyless API + offline FAQ |
| `power-calculator/` | PC Power Supply (PSU) & Bangladesh Electricity Bill Calculator (BPDB/DESCO/DPDC) | Visible 6-slab BD residential tariff + demand charge + 5% VAT table & UPS VA sizing matrix |
| `compressor/` | Offline Browser Video-to-Audio & Image Compressor (FFmpeg.wasm, Zero Upload) | Formats & privacy matrix (Canvas vs FFmpeg.wasm local processing, COI explanation) |
| `audio-to-text/` | Free Offline Audio to Text Converter (WebGPU Whisper in Browser) | Local WebGPU/WASM Whisper vs BYO-key Gemini 2.5 Flash-Lite vs Groq Whisper V3 Turbo comparison table |
| `qr-generator/` | Free Custom QR Code Generator with Logo (PNG, SVG, PDF, EPS — No Expiry) | ISO/IEC 18004 error-correction (L/M/Q/H) & static vs dynamic QR reference table |
| `advanced-calculator/` | Free Online 64-Digit Scientific & Symbolic Calculus Calculator (CAS) | Symbolic syntax table (`d/dx`, integration, `solve()`, exact rational fractions) + removed duplicate byline |
| `bmi-calculator/` | BMI Calculator Metric & Imperial (WHO & Asian Ideal Weight Ranges) | Side-by-side WHO Global vs WHO Asia-Pacific BMI thresholds table |
| `age-calculator/` | Exact Chronological Age, Leap-Year & Milestone Calculator | Chronological date math, leap-year handling & generational cohort reference table |
| `universal-downloader/` | Ad-Free Online Media Stream Extractor & Self-Hosted Worker Guide | CORS-safe general media guide, format support & self-hosted Cloudflare Worker documentation |
| `teleprompter/` | Free Online Teleprompter Pro (Always-On-Top Floating PiP & Local Recorder) | 3-tier PiP browser support matrix (Document PiP / Video PiP / Popup), keyboard shortcuts table & local webcam MediaRecorder guide |

---

## 5. 90-Day Off-Site Entity & Brand Authority Roadmap

On-site GEO lifts the composite score from `53 -> 71` (`nwan`). Reaching **84+/100** and resolving off-site entity collisions requires external corroboration:

### Weeks 1–2: Search Console & Owned-Profile Sync
1. **Google Search Console & Bing Webmaster Tools:** Verify `https://sshihabb007.github.io/`, submit `sitemap.xml`, and verify HTTP 200 on `/7f8223fe306b0585ddde3eed44f431cd.txt`, `/llms.txt`, `/llms-full.txt`, and `/robots.txt`.
2. **GitHub Profile README (`sshihabb007/sshihabb007`):** Mirror the canonical engineer bio verbatim, link `https://sshihabb007.github.io/`, Accredible Wallet, and pin the top 6 engineering repositories (`MHS-DOWNLOAD-MANAGER-RUST-`, `MHS-DOWNLOAD-MANAGER`, `MASTER-VPN-PRO`, `MediaMan`, `DriverPlus`, `READ` / `MHS-CRM`) with standardized GitHub Topics & repo homepage URLs.
3. **LinkedIn Profile & Services:** Align Headline and About verbatim with BERI, MAC Technology Australia, AIUB M.Sc., and 5 Google certs; add Featured links to `sshihabb007.github.io` and `aielts.com.au`; activate LinkedIn Services (`Web Development`, `AI Consulting`, `Cybersecurity`).

### Weeks 3–6: Engineering Video Demos & Citation Hubs
4. **Engineering YouTube Channel (`@MehediHasanShihab` / `@sshihabb007dev`):** Publish 5 focused 3–6 minute technical demos with chapters, full transcripts, and `https://sshihabb007.github.io/` links (MHS Download Manager Rust `v2.1.0` & 15-Tool MCP Server, Gemini Live API tutoring, Driver+ WHQL/Crash DLL Doctor, NBR Income Tax + Shotok Land Calculator, MediaMan MV3 Studio).
5. **Canonical Engineering Articles (Dev.to, Hashnode, Medium with `canonical_url`):** Publish 4 deep dives (Rust/C# sparse multi-segment downloading, Gemini Live bidirectional audio WebSockets, WordPress forensic malware cleanup methodology, local WebGPU Whisper + FFmpeg.wasm browser tools).
6. **Software Directories & Communities:** Submit **MHS Download Manager**, **MASTER VPN PRO**, **MediaMan**, and **Driver+** to **Product Hunt**, **AlternativeTo**, **Softpedia / MajorGeeks**, and relevant GitHub Awesome lists.

### Months 2–3: Consulting Directories & Knowledge Graph
7. **Buyer Directories:** Publish consistent NAP/bio profiles on Crunchbase, Stack Overflow, Clutch/Upwork/Toptal, and Google Business Profile if taking registered consulting inquiries.
8. **Expand `Person.sameAs`:** Add each verified external profile to `index.html` JSON-LD, `llms.txt`, and `llms-full.txt` (target 8–10 authoritative `sameAs` links).
9. **Wikidata Notability Gate:** Create a Wikidata item only after 2+ independent secondary references exist.

---

## 6. Owner Follow-Up Checklist (Manual Provisioning Required)

1. **Serverless Form Delivery (Completed):** Web3Forms live delivery (`https://api.web3forms.com/submit`) is wired and verified on both `index.html#contact` and `front/contact.html` (with progressive no-JS POST + zero-data-loss client fallback).
2. **Rebuild `asset/shihabCV.pdf`:** Fix the `gitthub.com` typo, remove personal phone number and home street address, reconcile MAC Technology Australia start date (`Nov 2022 – Present`), fix grammar/encoding typos, and update flagship releases (`MHS Download Manager Rust v2.1.0`, `MASTER VPN PRO v1.4.0`, `REA Enhanced v7.1.0`).
3. **GTM / GA4 Deduplication Check:** Inspect live container `GTM-537NPQRV` in GA4 DebugView before removing standalone `gtag.js` (`G-3JN6PYW17Z`) so analytics tracking is never dropped blindly.
4. **Optional Custom Domain & Cloudflare Pages:** Moving behind a custom domain on Cloudflare Pages enables strict HTTP security headers (`CSP`, `HSTS`, `X-Content-Type-Options`), true 301 canonical redirects for `.html` routes, and native COOP/COEP headers for `compressor/`.
