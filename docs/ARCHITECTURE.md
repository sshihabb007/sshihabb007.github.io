# Architecture Guide — `RESUME v5` (Branch `v5`)

> **Branch Role:** Classic minimalist portfolio (`css/style.css` + `js/theme.js` + `js/shihab-security.js` preserved verbatim from committed `HEAD` `13964cb`, original AOS scroll animations restored on `index.html`, `front/projects.html`, and `front/contact.html`), 16 public HTML pages (certifications anchored at `/#certifications`), and 12 bundled browser utilities for **Mehedi Hasan Shihab** (`sshihabb007` / `sshihab007`).  
> **Branch Isolation Policy:** `v5` and `nwan` are maintained independently on separate Git branches and are **never merged**. `v5` preserves 100% of its classic UI design, custom cursor, AOS animations, and owner-enabled `shihab-security.js` while achieving full parity on Client-Buyer CRO, OPSEC hygiene, CWV, SEO, and GEO.

---

## 1. System Overview & Build-to-Deploy Flow

```mermaid
flowchart TD
    A["components/header.html\ncomponents/footer.html\ncomponents/tool-cta.html"] --> B["scripts/build-static.mjs\n(Zero-Dependency Node ESM)"]
    C["16 Public HTML Pages +\n404.html (Comment Markers)"] --> B
    B --> D["Baked Static HTML\n(Zero Runtime /components/ Fetch,\nZero Duplicate Landmarks)"]
    B --> E["Synced sitemap.xml\n(16 Canonical URLs, lastmod)"]
    D --> F["scripts/verify-site.mjs\n(HEAD UI Lock, Security JS Enabled,\nAOS Check, Additive CSS Isolation,\nOPSEC, Links, Manifests, SEO/GEO Gate)"]
    E --> F
    G["css/style.css (HEAD) · css/content-sections.css\njs/theme.js (HEAD) · js/shihab-security.js (HEAD)\nrobots.txt · llms*.txt · /{indexnow-key}.txt · sw.js"] --> F
    F --> H[".github/workflows/static.yml\nStage Clean _site/ Artifact\n(Excludes docs/, scripts/, components/, .htaccess)"]
    H --> I["GitHub Pages Deploy (branch: v5)\nhttps://sshihabb007.github.io/"]
    I --> J["Post-Deploy IndexNow Ping\n(Non-blocking || true)"]
```

---

## 2. Directory & File Map (`v5` Branch)

| Path | Ownership & Purpose |
|---|---|
| `index.html` | Classic `v5` 2-column homepage with restored AOS (`fade-up`/`fade-right`/`fade-left`), buyer-focused Hero, `GEO At-a-Glance`, `6 Services & Comparison Table`, `Flagship & Live Client Projects`, `5 Google Certifications` (`#certifications`), `Work Experience`, `Buyer FAQ`, `Start a Project` Form, `46 Skills` sidebar, `js/shihab-security.js`, and complete JSON-LD `@graph` |
| `front/projects.html` | Classic accordion archive of 33 commercial, AI, Rust/C# desktop, Chrome MV3, WordPress, cybersecurity, and web projects with restored AOS `fade-up`, OPSEC redaction, `js/shihab-security.js`, and JSON-LD `ItemList` |
| `front/contact.html` | Expanded hiring & scope inquiry page (`UTC+6` timezone overlap, unified `js/contact-form.js`, 1-click email copy, Hiring FAQ, restored AOS `fade-up`, `js/shihab-security.js`, `ContactPoint` + `FAQPage` JSON-LD) |
| `tools/index.html`, `tools/tools.{css,js}` | Searchable (`?q=`) Tools & Open-Source Catalog featuring `GamesPark` (30 games), `MHS Download Manager` Rust `v2.1.0` & C# `v1.2.4`, `MASTER VPN PRO v1.4.0`, `MediaMan v2.4.0` (replacing obsolete `VSC v1.0.2`), `Driver+ v1.0.1`, `REA Enhanced v7.1.0`, and 12 live browser tools |
| `12 tool directories/` | Standalone offline-capable PWAs: `tax-calculator/`, `land-calculator/`, `currency-converter/`, `advanced-calculator/`, `qr-generator/`, `audio-to-text/`, `compressor/`, `power-calculator/`, `age-calculator/`, `bmi-calculator/`, `universal-downloader/`, `teleprompter/` |
| `404.html` | `noindex, follow` recovery page using root-anchored `/` paths |
| `components/` | Source partials (`header.html`, `footer.html`, `tool-cta.html`) stamped into HTML at build time; excluded from deployed `_site/` artifact and `robots.txt` |
| `css/style.css` | **Locked verbatim to `HEAD` (`13964cb`)** — classic `v5` dark/light palette, layout, buttons, hover states, and custom cursor |
| `css/content-sections.css` | **Strictly additive-only stylesheet** styling ONLY new classes (`.shihab_*`, `.hero-pitch`, `.stat-value`) using `v5`'s existing CSS custom properties; zero overrides of `:root`, `body`, `body.light-mode`, `html`, `h1`-`h6`, `.navbar`, `.btn-*`, `.cursor-*`, or any `HEAD` selector |
| `css/tools-tailwind.min.css` | Pre-compiled static Tailwind CSS replacing runtime `cdn.tailwindcss.com` across all 12 tool pages |
| `js/theme.js` | **Locked verbatim to `HEAD` (`13964cb`)** — classic `v5` light/dark toggle, color palette switcher, back-to-top, and custom `.cursor-dot`/`.cursor-outline` tracking |
| `js/shihab-security.js` | **Locked verbatim to `HEAD` (`13964cb`)** with `ENABLE_SECURITY_PROTECTION = true` per explicit owner policy; included on all 16 public HTML pages (preserving context menu in `input`, `textarea`, `select`) |
| `js/load-components.js`, `js/contact-form.js` | Static-first nav/dropdown/PWA hydration (`load-components.js`) and live Web3Forms project brief delivery (`contact-form.js?v=1.1`, `https://api.web3forms.com/submit`, honeypot guard, `res.ok && data.success === true` gate, and zero-data-loss fallback bar on failure) |
| `asset/` | Responsive portraits (`Shihab-{320,640,960}.webp`, `Shihab-640.jpg`), social card (`og-card.jpg` `1200x630`), crushed PWA icons (`icon-192.png`, `icon-512.png`, `fav.png`) |
| `robots.txt`, `sitemap.xml`, `llms.txt`, `llms-full.txt`, `7f8223fe306b0585ddde3eed44f431cd.txt` | AI/search crawl policy (12 Tier 1 & 2 crawlers allowed), 16-URL sitemap (no nonexistent `/front/certifications`), branch-accurate LLM specs, and root IndexNow ownership key |
| `.nojekyll`, `.well-known/security.txt` | GitHub Pages Jekyll bypass and RFC 9116 security contact |
| `scripts/build-static.mjs`, `scripts/verify-site.mjs` | Zero-dependency static component baker and automated zero-regression verification gate |
| `docs/` | Internal `ARCHITECTURE.md`, `SEO-GEO-IMPROVEMENTS.md`, `PROJECTS-CHANGELOG.md`, and `BRANCH-MIGRATION-PLAYBOOK.md` (excluded from GitHub Pages `_site/` upload) |
| `.github/workflows/static.yml` | Isolated `push.branches: ["v5"]` build -> verify -> stage `_site/` -> deploy -> non-blocking IndexNow ping workflow |

---

## 3. UI & Animation Preservation Architecture

`RESUME v5` enforces a strict separation between **immutable classic `v5` design files** and **additive content styling**:

1. **Verbatim `HEAD` Lock (`git diff HEAD -- css/style.css js/theme.js js/shihab-security.js` must be empty):**
   - `css/style.css` retains 100% of classic `v5`'s dark/light CSS variables, 2-column `.container` grid, hero ambient radial glow, grow hover transitions, and custom cursor styling.
   - `js/theme.js` retains classic `v5`'s theme switcher, accent color palette, back-to-top button, and custom cursor tracking verbatim.
   - `js/shihab-security.js` retains `ENABLE_SECURITY_PROTECTION = true` verbatim and is loaded on all 16 public HTML pages (keeping form inputs right-click friendly).
2. **Original AOS Animations Restored (`unpkg.com/aos@2.3.1`):**
   - `index.html`, `front/projects.html`, and `front/contact.html` load `aos.css`, `aos.js`, `AOS.init({ duration: 800, once: true })`, and `data-aos="..."` attributes (`fade-up`, `fade-right`, `fade-left`).
3. **Strictly Additive `css/content-sections.css`:**
   - Styles ONLY newly introduced sections (`At a Glance` GEO box, `Services` grid + comparison table + engagement strip, `FAQ` `<details>` accordion, `Start a Project` contact form + zero-loss fallback bar, below-fold 12-tool guides & Tool-to-Hire CTAs, and baked footer/skip-link/PWA banner helpers).
   - Verified automatically by `scripts/verify-site.mjs` to have zero collisions with `:root`, `body`, `body.light-mode`, `html`, bare `h1`-`h6`, `.navbar`, `.btn-*`, `.cursor-*`, or any class selector from `HEAD:css/style.css`.

---

## 4. Build-Time Static Component Baking

`scripts/build-static.mjs` eliminates runtime `/components/*.html` fetch failures and crawler-orphaned links:

1. **Comment Marker Contract** across all 17 HTML files (16 public + `404.html`):
   - `<!-- @component:header:start -->...<!-- @component:header:end -->`
   - `<!-- @component:footer:start -->...<!-- @component:footer:end -->`
   - `<!-- @component:tool-cta:start slug="<slug>" -->...<!-- @component:tool-cta:end -->` (on `tools/index.html` and all 12 tools)
2. **Depth-Aware Path Rewriting:** Replaces `{{basePath}}` / `{{BASE_PATH}}` with `./` (`index.html`), `../` (`front/*`, `tools/*`, `<tool>/*`), or `/` (`404.html`).
3. **Contextual Tool-to-Hire CTA Stamping:** Maps all 13 slugs (`tools` + 12 utilities) to commercial hiring CTAs linking to `front/contact?service=<svc>&from=<slug>` with `data-tool-cta="<slug>"` GA4 tracking hooks.
4. **100% Idempotent Sync:** Stamps static HTML, removes redundant `<noscript><nav>`/`<footer>` duplicates, and syncs `sitemap.xml` (16 canonical URLs). Verified in CI via `node scripts/build-static.mjs --check`.

---

## 5. PWA, Service Worker & Daily-Use Tool Preservation

- **Upgraded Service Worker (`sw.js` `sshihabb007-pwa-v37`):** Precaches core shell assets including `./css/style.css?v=3.0`, `./css/content-sections.css?v=1.0`, `./js/theme.js?v=3.0`, `./js/load-components.js?v=3.2`, `./js/contact-form.js?v=1.1`, and `./js/shihab-security.js`; uses Network-First for HTML navigations with `404.html` offline fallback (`|| Response.error()`), SWR with `event.waitUntil` for static assets, and explicit bypass for `.wasm`, `.wav`, and `.pdf`.
- **Single-SW COI Isolation (`compressor/`):** Keeps `compressor/coi-serviceworker.js` as the sole service worker owning COOP/COEP headers for FFmpeg.wasm; omits `{ scope: '/' }` from `qr-generator/index.html`.
- **Non-Negotiable Daily-Use Tool Assets (NEVER DELETE):**
  - `compressor/ffmpeg-core.wasm`, `compressor/ffmpeg-core.js`, `compressor/ffmpeg-util.js`, `compressor/ffmpeg.min.js`, `compressor/coi-serviceworker.js`
  - `audio-to-text/jfk.wav`, `audio-to-text/test.wav`
- **Keyless Exchange Rates:** `currency-converter/script.js` calls keyless `https://open.er-api.com/v6/latest/USD` (supporting `data.rates || data.conversion_rates`) with 45-currency offline fallback — zero hardcoded API secrets.

---

## 6. Local Build, Verification & Isolated CI Deployment (PowerShell 5.1)

```powershell
# 1. Bake static header, footer, tool CTAs & sync sitemap.xml (16 URLs)
node scripts/build-static.mjs

# 2. Verify idempotency (exits 0 only when zero files change)
node scripts/build-static.mjs --check

# 3. Run full zero-regression verification gate (HEAD UI lock, security JS enabled, AOS, additive CSS, OPSEC, SEO, GEO)
node scripts/verify-site.mjs
```

`.github/workflows/static.yml` restricts automatic pushes strictly to `branches: ["v5"]`, runs `build-static.mjs` and `verify-site.mjs`, stages `_site/` excluding `docs/`, `scripts/`, `components/`, `.htaccess`, `DESIGN.md`, `*/README.md`, and `universal-downloader/cloudflare-worker.js`, deploys to GitHub Pages, and sends a non-blocking IndexNow ping post-deploy.
