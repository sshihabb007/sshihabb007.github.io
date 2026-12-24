# Architecture Guide — `RESUME nwan` (Branch `nwan`)

> **Branch Role:** Modern buyer-first commercial portfolio (`v6` editorial design system with crisp `Inter` typography), 17 public HTML pages (including `/front/certifications`), immediate 11-mode Three.js/WebGL animation engine (including `WezApps` Cyber-HUD mode), owner-enforced anti-copy protection (`js/shihab-security.js`), and 12 bundled browser utilities for **Mehedi Hasan Shihab** (`sshihabb007` / `sshihab007`).  
> **Branch Isolation Policy:** `nwan` and `v5` are maintained independently on separate Git branches and are **never merged**. See [BRANCH-MIGRATION-PLAYBOOK.md](./BRANCH-MIGRATION-PLAYBOOK.md) for selective cross-branch porting.

---

## 1. System Overview & Build-to-Deploy Flow

```mermaid
flowchart TD
    A["components/header.html\ncomponents/footer.html\ncomponents/tool-cta.html"] --> B["scripts/build-static.mjs\n(Zero-Dependency Node ESM)"]
    C["17 Public HTML Pages +\n404.html (Comment Markers)"] --> B
    B --> D["Baked Static HTML\n(Zero Runtime /components/ Fetch,\nZero Duplicate Landmarks)"]
    B --> E["Synced sitemap.xml\n(17 Canonical URLs, lastmod)"]
    D --> F["scripts/verify-site.mjs\n(HEAD UI/Anim Parity, Security Script,\nAdditive CSS, OPSEC, Links, PNG/Manifest,\nSEO, JSON-LD, GEO Gate)"]
    E --> F
    G["robots.txt · llms.txt · llms-full.txt\n/{indexnow-key}.txt · sw.js · css/content-sections.css"] --> F
    F --> H[".github/workflows/static.yml\nStage Clean _site/ Artifact\n(Excludes docs/, scripts/, components/, .htaccess)"]
    H --> I["GitHub Pages Deploy\nhttps://sshihabb007.github.io/"]
    I --> J["Post-Deploy IndexNow Ping\n(Non-blocking || true)"]
```

---

## 2. Directory & File Map (`nwan` Branch)

| Path | Ownership & Purpose |
|---|---|
| `index.html` | Commercial buyer-first homepage (`Hero → At a Glance → Services → Projects → Tools → Experience → Skills → Certifications → Education → FAQ → Contact`) + Hero Typewriter subtitle + immediate 11-mode Three.js boot (incl. `WezApps`) + JSON-LD `@graph` |
| `front/projects.html` | Searchable, filterable archive of 33+ commercial, AI, Rust/C# desktop, Chrome MV3, WordPress, cybersecurity, and web projects with full `js/anim/index.js` 11-mode animations |
| `front/certifications.html` | Dedicated showcase of 5 official Google for Education & Gemini AI credentials with Accredible verification links, lightbox, and full `js/anim/index.js` 11-mode animations |
| `front/contact.html` | Full hiring & scope inquiry page (`shihab-inner-page` theme parity, 11-mode animations, `UTC+6` timezone overlap, resilient Web3Forms lead form, 1-click email copy, Hiring FAQ) |
| `tools/index.html`, `tools/tools.{css,js}` | Searchable (`?q=`) Tools & Open-Source Catalog backing `WebSite.SearchAction` (6 flagship projects incl. GamesPark 30-game arcade + 12 browser tools) |
| `12 tool directories/` | Standalone offline-capable PWAs: `tax-calculator/`, `land-calculator/`, `currency-converter/`, `advanced-calculator/`, `qr-generator/`, `audio-to-text/`, `compressor/`, `power-calculator/`, `age-calculator/`, `bmi-calculator/`, `universal-downloader/`, `teleprompter/` |
| `404.html` | `noindex, follow` recovery page using root-anchored `/` paths |
| `components/` | Source partials (`header.html`, `footer.html`, `tool-cta.html`) stamped into HTML at build time; excluded from deployed `_site/` artifact and `robots.txt` |
| `css/` | **Verbatim `HEAD` (`c87b98d`) base stylesheets:** `style.css`, `home-structure.css`; **11-mode animation & `Inter`-heading stylesheets:** `ayan-animations.css` (11 modes incl. `WezApps`), `inner-theme.css`, `certifications.css`; **Additive-only new-section stylesheet:** `content-sections.css`; **Static Tailwind for 12 tools:** `tools-tailwind.min.css` |
| `js/` | **Verbatim `HEAD` (`c87b98d`) core runtime:** `theme.js`, `anim/index.js` (+ `vendor/three.*.min.js`), `shihab-security.js` (`ENABLE_SECURITY_PROTECTION = true`); **11-mode animation modules:** `anim/core.js`, `anim/modes/registry.js`, `anim/modes/wezapps.js` (+ 10 original modes), `anim/tools-scene.js`, `anim/network-fallback-2d.js`; **Upgraded interactive modules:** `load-components.js` (hydration-only), `home-data.js` (`46` skills + latest flagship catalog), `home-ui.js` (restored Hero Typewriter + live Web3Forms serverless email delivery with zero-loss fallback + project/tool/cert modals) |
| `asset/` | Responsive portraits (`Shihab-{320,640,960}.webp`, `Shihab-640.jpg`), social card (`og-card.jpg` `1200x630`), PWA icons (`icon-192.png`, `icon-512.png`, `fav.png`, `favicon.svg`), 46-icon SVG sprite (`icons/tech-sprite.svg`), and 5 official Google badges (`badges/*.png`) |
| `robots.txt`, `sitemap.xml`, `llms.txt`, `llms-full.txt`, `7f8223fe306b0585ddde3eed44f431cd.txt` | AI/search crawl policy (12 AI crawlers allowed), 17-URL sitemap, LLM discovery specs, and root IndexNow ownership key |
| `.nojekyll`, `.well-known/security.txt` | GitHub Pages Jekyll bypass (so dot-directories & assets serve cleanly) and RFC 9116 security contact |
| `scripts/build-static.mjs`, `scripts/verify-site.mjs` | Zero-dependency static component baker and comprehensive zero-regression verification gate |
| `docs/` | Internal architecture, SEO/GEO improvement log, projects changelog, and branch migration playbook (excluded from GitHub Pages artifact) |
| `.github/workflows/static.yml` | Build -> verify -> stage `_site/` -> deploy -> non-blocking IndexNow ping workflow |

---

## 3. UI, `Inter` Typography & 11-Mode Animation Architecture

To preserve `nwan`'s visual aesthetic, custom cursor, color switcher, and Three.js WebGL scenes while delivering clean `Inter` headings everywhere and adding Mode #11 (`WezApps`):

1. **Five Verbatim `HEAD` (`c87b98d`) Protected Core Files:**
   - `js/anim/index.js` — boots all 11 Three.js/WebGL modes immediately on `index.html`, `front/projects.html`, `front/certifications.html`, and `front/contact.html` (including Hero WebGL scene, section-tinted ambient network scene, and `#tools` double-helix scene).
   - `css/style.css` — preserves exact original dark/light palette, buttons, custom cursor, and hover transitions.
   - `css/home-structure.css` — preserves exact original section layouts, SVG dials, 3D tilt, glows, and hero typewriter styling.
   - `js/theme.js` — preserves exact original custom cursor, theme switcher, and color palette controller.
   - `js/shihab-security.js` — preserves `ENABLE_SECURITY_PROTECTION = true` per explicit owner policy, loaded on all 17 public content HTML pages via `<script src="...js/shihab-security.js" defer></script>`.
2. **Normal `Inter` Headings & 11-Mode Animation Engine (`css/ayan-animations.css`, `css/inner-theme.css`, `css/certifications.css`, `js/anim/`):**
   - Replaced the stretched `'Syne'` display font with crisp normal `'Inter'` (`'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`) across all headings (`h1`–`h6`), badges, stats, and picker labels, removing the unused `Syne` Google Fonts download.
   - Added **Mode #11 (`wezapps` — label `"WezApps"`)** in `js/anim/modes/wezapps.js` (+ `js/anim/core.js`, `js/anim/modes/registry.js`, `js/anim/tools-scene.js`, `js/anim/network-fallback-2d.js`, inline `_valid` FOUC guards on 4 HTML pages, and `css/ayan-animations.css`): single-pass GLSL `48×48px` cyber grid + `220px` cursor-illuminated cyan/pink hot-grid spotlight + dual royal-blue `#2a1fd1` & magenta `#ff1f6e` glow orbs + `7s` sweeping cyan radar scanline + tactile click pulse rings, tri-color neon particle constellation (`#4de2ff` / `#8f7bff` / `#ff1f6e` dark; `#2a1fd1` / `#6366f1` / `#db1a5e` light) with pre-allocated zero-GC dynamic `THREE.LineSegments` for `<125px` web edges & `<170px` cursor tethers, hero-only counter-breathing dashed orbital halo rings on the avatar rig, safe multi-layer `background-image` cyber-HUD card corner brackets, full Dark/Light support, and `prefers-reduced-motion` static snapshot support.
   - Tucked `#sshihabb007-pwa-popup` cleanly at `bottom: 24px` on `shihab-inner-page` routes (no Hero Stats Bar) while keeping `bottom: 86px` on `index.html`.
3. **Additive-Only New-Section Stylesheet (`css/content-sections.css?v=1.0`):**
   - Styles **exclusively** newly added content classes: `.shihab_avail_*`, `.shihab_hero_stats--4col`, `.shihab_geo_*`, `.shihab_compare_*`, `.shihab_process_*`, `.shihab_faq_*`, `.shihab_cf_*` (qualification grid & zero-loss fallback bar), `.shihab_copy_btn`, `.contact-*` (`front/contact.html` layout & badges strip), `.shihab_tool_guide*`, `.shihab_table_wrap`, `.shihab_guide_table`, `.shihab_related_tools`, `.shihab_tool_cta*`, and `body:not(.shihab-home-v6) .shihab_skip_link`.
   - **Strict Isolation Rule:** Never overrides `:root`, `body`, `body.light-mode`, `html`, `h1`–`h6`, `.navbar`, `.btn-*`, `.cursor-*`, or any existing `HEAD` selector. Inherits existing CSS custom properties (`var(--shihab-*)` / `var(--bg-card)`, `var(--border-color)`, `var(--primary-color)`) so new sections blend natively across Dark Mode, Light Mode, Color Switcher accents, and all 10 animation modes.
   - Enforced mechanically by `scripts/verify-site.mjs` (both `git diff HEAD -- ...` emptiness and CSS selector AST validation).
4. **Hero Typewriter + Live Web3Forms Contact Controller (`js/home-ui.js`):**
   - Preserves the zero-CLS Hero Typewriter Subtitle animation (`#shihab_hero_typed_text` + `#shihab_hero_caret` + `.shihab_hero_typed_ghost`) and numeric stat counter animation while delivering live serverless email submissions via **Web3Forms** (`https://api.web3forms.com/submit` with progressive no-JS `action`/`method="POST"` + `access_key` hidden input on `index.html#contact` and `front/contact.html`). Treats delivery as complete only on `res.ok && data.success === true`, and preserves all typed inputs with a zero-loss fallback bar (Copy Full Brief / Gmail Web / `mailto:` / Copy Email) on any network or API error. Also handles `?service=`/`?from=` pre-fill, `"Build something like this →"` CTAs, and `46`-skill local SVG sprite rendering.

---

## 4. Build-Time Static Component Baking

Runtime `fetch('components/header.html')` previously caused cumulative layout shift (CLS), header flash, and a WRS crawl outage when `robots.txt` disallowed `/components/` (Googlebot/Bingbot ignore `<noscript>` and obey `Disallow: /components/`).

`scripts/build-static.mjs` eliminates runtime fetching permanently:

1. **Comment Marker Contract** across all 18 HTML files (17 public + `404.html`):
   - `<!-- @component:header:start -->...<!-- @component:header:end -->`
   - `<!-- @component:footer:start -->...<!-- @component:footer:end -->`
   - `<!-- @component:tool-cta:start slug="<slug>" -->...<!-- @component:tool-cta:end -->` (on `tools/index.html` and all 12 tools)
2. **Depth-Aware Path Rewriting:** Replaces `{{BASE_PATH}}` / `{{basePath}}` (case-insensitive) with `./` (`index.html`), `../` (1-level subdirs), or `/` (`404.html`).
3. **Contextual Tool-to-Hire CTA Stamping:** Maps all 13 slugs (`tools` + 12 utilities) to tailored commercial headings, copy, and `?service=<svc>&from=<slug>` deep links into `front/contact`, tagged with `data-tool-cta="<slug>"` for GA4 tracking.
4. **Zero Duplicate Landmarks & 100% Idempotency:** Strips redundant `<noscript><nav>` / `<noscript><footer>` fallbacks while preserving GTM `<noscript><iframe>` and async font `<noscript><link>` tags.
5. **Hydration-Only Loader (`js/load-components.js`):** Detects baked `<nav>` / `<footer>` in the DOM, skips `fetch()`, and immediately binds active-route highlighting, dropdown menus, back-to-top, GA4 CTA clicks, and an accessible PWA install banner.

---

## 5. Static Tailwind, Assets, PWA & Daily-Use Tool Preservation

- **Zero Runtime Tailwind Play CDN:** All 12 tool pages load precompiled `css/tools-tailwind.min.css?v=1.0` followed by `css/content-sections.css?v=1.0` (so tool guides, tables, lists, FAQs, and hiring CTAs are never flattened by Tailwind Preflight).
- **Asset & Font Optimization:** Responsive `<picture>` WebP portraits (`320w`/`640w`/`960w`) with `Shihab-640.jpg` fallback, single local `asset/icons/tech-sprite.svg` (46 symbols), valid PNG favicons/PWA icons with 100% IHDR dimension parity across all 13 manifests, and async Google Fonts.
- **Lean Service Worker (`sw.js` `v39`):** Precaches `./`, `./manifest.json`, `./css/style.css?v=3.0`, `./css/content-sections.css?v=1.0`, `./js/theme.js?v=3.0`, `./js/load-components.js?v=3.2`, and `./asset/fav.png`. Uses Network-First for HTML navigations with safe offline fallback and Stale-While-Revalidate for versioned static assets, bypassing `.wasm`, `.wav`, and `.pdf`.
- **Cross-Origin Isolation (`compressor/`):** Preserves `compressor/coi-serviceworker.js` to enable `SharedArrayBuffer` for FFmpeg.wasm on GitHub Pages.
- **Non-Negotiable Daily-Use Tool Assets (NEVER DELETE):**
  - `compressor/ffmpeg-core.wasm`, `compressor/ffmpeg-core.js`, `compressor/ffmpeg-util.js`, `compressor/ffmpeg.min.js`, `compressor/coi-serviceworker.js`
  - `audio-to-text/jfk.wav`, `audio-to-text/test.wav`
- **Keyless Exchange Rates:** `currency-converter/script.js` uses keyless `https://open.er-api.com/v6/latest/USD` with an embedded 45-currency offline fallback.

---

## 6. Local Build, Verification & Safe CI Deployment (PowerShell 5.1)

```powershell
# 1. Bake static header, footer, tool CTAs & sync sitemap.xml
node scripts/build-static.mjs

# 2. Verify idempotency (exits 0 only when zero files change)
node scripts/build-static.mjs --check

# 3. Run full zero-regression verification gate (0 errors, 0 warnings)
node scripts/verify-site.mjs
```

In `.github/workflows/static.yml` on branch `nwan`, `workflow_dispatch` is active by default while `push.branches: ["nwan"]` is commented out with promotion instructions so `nwan` cannot accidentally overwrite live production while `v5` remains the active auto-deploy branch.
