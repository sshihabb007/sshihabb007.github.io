# Branch Migration Playbook (`v3`, `v4`, `v6`, or `main` — Zero-Merge)

> **Purpose:** Safely port the exact CRO, OPSEC, SEO, GEO, build-time static baking, additive-only styling (`css/content-sections.css`), and CI verification upgrades from `nwan` or `v5` onto another portfolio branch (`v3`, `v4`, `v6`, or `main`) **one branch at a time, WITHOUT running `git merge` between portfolio themes and WITHOUT altering any branch's existing UI design, animations, or `shihab-security.js` protection**.

---

## 1. Branch Topology & Non-Merge Rule

All portfolio themes share the `origin` remote (`https://github.com/sshihabb007/sshihabb007.github.io.git`) and deploy to the same live domain (`https://sshihabb007.github.io/`), so **only ONE branch may hold an active `push:` trigger in `.github/workflows/static.yml` at any time**:

| Branch | Architecture Style | Certifications Route | Pages in Sitemap | Default Deploy Trigger |
|---|---|---|---:|---|
| `nwan` | Modern `v6` portfolio + immediate 10-mode Three.js/WebGL animations + Hero Typewriter | `/front/certifications` | 16 | `workflow_dispatch` (safe; promote manually when ready) |
| `v5` | Classic minimalist (`css/style.css` + AOS animations, zero WebGL) | `/#certifications` | 15 | `push.branches: ["v5"]` + `workflow_dispatch` |
| `v3` / `v4` / `v6` | Earlier/variant static HTML portfolio branches | Check `front/certifications.html` | 15 or 16 | Keep `workflow_dispatch` ONLY until promoted |
| `main` | Diverged Next.js App Router codebase (`5a0e29f`) | Next.js App Router (`app/`) | Dynamic / Next | Do **NOT** copy static HTML baking directly; port SEO/GEO/CRO metadata into Next.js `layout.tsx` & `metadata` exports |

---

## 2. Pre-Flight Safety Checklist (Before Porting Any Branch)

1. **Create a clean worktree or clone on the target branch** (never overwrite `RESUME nwan` or `RESUME v5`):
   ```powershell
   git worktree add "..\RESUME-<branch>" <branch>
   ```
2. **Tag a rollback snapshot** on the target branch before editing:
   ```powershell
   git -C "..\RESUME-<branch>" tag "pre-seo-geo-backup-<branch>"
   ```
3. **Freeze the branch's original UI, animations, and security script:**
   - Do **NOT** rewrite the target branch's existing `css/style.css`, animation CSS/JS (`css/ayan-animations.css`, `css/inner-theme.css`, `css/home-structure.css`, `js/anim/index.js`, or AOS links), `js/theme.js`, or `js/shihab-security.js`.
   - Keep `ENABLE_SECURITY_PROTECTION = true` in `js/shihab-security.js` and keep its `<script src="...js/shihab-security.js" defer></script>` tag on every public content HTML page.
4. **Verify daily-use binary assets exist and remain untouched:**
   - `compressor/ffmpeg-core.wasm`, `compressor/ffmpeg-core.js`, `compressor/ffmpeg-util.js`, `compressor/ffmpeg.min.js`, `compressor/coi-serviceworker.js`
   - `audio-to-text/jfk.wav`, `audio-to-text/test.wav`
5. **Inventory exact routes on the target branch:**
   - Does `front/certifications.html` exist?
   - Which of the 11 tool directories exist?
   - Does the branch use `css/style.css` only (mirror `v5` reference) or `home-structure.css` + `ayan-animations.css` (mirror `nwan` reference)?

---

## 3. Seven-Phase Selective Porting Sequence

### Phase 1 — Security Policy, OPSEC & Keyless APIs
1. Redact any exposed client admin credentials or compromised server filenames in `front/projects.html` (and any homepage project summaries).
2. Keep `js/shihab-security.js` untouched with `ENABLE_SECURITY_PROTECTION = true` and verify `<script src="...js/shihab-security.js" defer></script>` remains present on every public content page.
3. Replace any hardcoded ExchangeRate-API key in `currency-converter/script.js` with keyless `https://open.er-api.com/v6/latest/USD` (supporting `data.rates || data.conversion_rates` + offline fallback).

### Phase 2 — Static Assets, Manifests, PWA & Service Worker
1. Copy clean raster & SVG assets from `RESUME v5` or `RESUME nwan`:
   - `asset/og-card.jpg` (`1200x630`), `asset/Shihab-640.jpg`, `asset/Shihab-{320,640,960}.webp`, `asset/fav.png`, `asset/favicon.svg`, `asset/icon-192.png`, `asset/icon-512.png`
   - `qr-generator/icon.png` (genuine PNG magic bytes `89 50 4E 47`), `qr-generator/icon-192.png`, `qr-generator/icon-512.png`
2. Ensure `.nojekyll`, `.well-known/security.txt`, and `404.html` (`noindex, follow`, root `/` paths) exist.
3. Align all 12 `manifest.json` files so every declared icon `sizes` matches actual PNG IHDR dimensions 100%.
4. Update `sw.js`: bump `CACHE_NAME` (`v35`+), add `./css/content-sections.css?v=1.0` to `STATIC_ASSETS`, keep Network-First navigations with `404.html` offline fallback (`|| Response.error()`), SWR with `event.waitUntil`, and `.wasm`/`.wav`/`.pdf` exclusion. Verify `compressor/index.html` registers ONLY `coi-serviceworker.js` and `qr-generator/index.html` omits `{ scope: '/' }`.

### Phase 3 — Additive-Only New-Section CSS & Pre-Compiled Tailwind
1. Add standalone `css/content-sections.css?v=1.0` styling **only** newly introduced additive classes (`.shihab_geo_*`, `.shihab_compare_*`, `.shihab_process_*`, `.shihab_faq_*`, `.shihab_cf_*`, `.shihab_tool_*`, `.shihab_guide_table`, `.shihab_related_tools`, `.shihab_copy_btn`, `.contact-*`) using the target branch's existing CSS custom properties. Never override `:root`, `body`, `body.light-mode`, `html`, `h1`–`h6`, `.navbar`, `.btn-*`, `.cursor-*`, or any committed `HEAD` selector.
2. Copy `css/tools-tailwind.min.css` and link `../css/content-sections.css?v=1.0` **after** `../css/tools-tailwind.min.css?v=1.0` on all 11 tool pages before removing `<script src="https://cdn.tailwindcss.com">`.

### Phase 4 — Component Partials & Build-Time Static Baking
1. Copy `scripts/build-static.mjs` and `scripts/verify-site.mjs` into `<target>/scripts/`.
2. Update `components/header.html`, `components/footer.html`, `components/tool-cta.html`, and `js/load-components.js` so links use `{{BASE_PATH}}` / `{{basePath}}`, point only to routes that exist on the target branch, and skip runtime `fetch()` when baked in DOM.
3. Wrap header/footer/tool-cta slots on every HTML file with `<!-- @component:<name>:start -->...<!-- @component:<name>:end -->` markers.

### Phase 5 — Page-Level CRO, SEO, JSON-LD & Tool Guides
1. Upgrade `index.html`, `front/projects.html`, `front/contact.html` (and `front/certifications.html` if present) while keeping original animations (10-mode `js/anim/index.js` + Hero Typewriter on `nwan`; AOS animations on `v5`) untouched:
   - Commercial Hero pitch, `Start a Project` CTA, GEO At-a-Glance passage, 6 Services + comparison table, latest flagship releases (`MHS Download Manager Rust v2.1.0 & C# v1.2.4`, `MASTER VPN PRO v1.4.0`, `MediaMan v2.4.0`, `Driver+ v1.0.1`, `REA Enhanced v7.1.0`, `GamesPark` 30-game arcade — GamesPark-only scope), `46` reconciled skills, resilient zero-data-loss contact form, and Buyer FAQs.
   - Complete JSON-LD `@graph` using API-verified Wikidata QIDs (`Q123688361`, `Q575650`, `Q19399674`, `Q56062435`, `Q756100`, `Q978185`, `Q28865`, `Q2370`, `Q192490`, `Q13166`, `Q3510521`), `ImageObject` `primaryImageOfPage`, `SearchAction`, `FAQPage`, `speakable`, and `dateModified`.
   - `30–60c` `<title>`, `120–160c` description, zero `<meta name="keywords">`, `og:*` + `twitter:*` pointing to `og-card.jpg`, `<link rel="alternate" type="text/plain" href="https://sshihabb007.github.io/llms.txt">`, skip link `#main-content`, `1x <h1>`, and zero heading skips.
2. Upgrade `tools/index.html` + all 11 tool pages with `>= 250` visible below-the-fold editorial words (How-To, authoritative reference table, 4–5 FAQs synced to `FAQPage` JSON-LD, Related Tools strip, verified AY 2025–26/2026–27 NBR slabs, and Shotok/Shatak Land Calculator copy).

### Phase 6 — GEO Discovery Files & Branch-Isolated CI
1. Copy `robots.txt` and root IndexNow key `7f8223fe306b0585ddde3eed44f431cd.txt` (same key across all branches serving `sshihabb007.github.io`).
2. Copy `llms.txt` and `llms-full.txt` from the matching branch template (`nwan` if `/front/certifications` exists; `v5` if `/#certifications` only).
3. Copy `.github/workflows/static.yml` and verify branch triggers (`workflow_dispatch:` only while staging a non-live branch).

### Phase 7 — Automated Local Gate (PowerShell 5.1)
```powershell
node scripts/build-static.mjs; node scripts/build-static.mjs --check; node scripts/verify-site.mjs
```

---

## 4. Branch-Specific Caveats (`main` Next.js Branch)

Because `origin/main` (`5a0e29f`) is a diverged Next.js App Router branch rather than static HTML:
- Do **not** run `scripts/build-static.mjs` on `main`.
- Instead, port the canonical data & SEO/GEO contracts natively into Next.js (`public/robots.txt`, `public/llms.txt`, `public/llms-full.txt`, `public/7f8223fe306b0585ddde3eed44f431cd.txt`, `public/.well-known/security.txt`, typed `Metadata` exports, and JSON-LD `@graph` in `app/layout.tsx`).
- Keep `main` excluded from static GitHub Pages deploys unless explicitly building Next.js static export (`output: 'export'`).

---

## 5. Post-Deploy Live Verification Commands (PowerShell 5.1)

After deploying the promoted branch to GitHub Pages, verify HTTP 200 responses and IndexNow reachability:

```powershell
$urls = @(
  "https://sshihabb007.github.io/",
  "https://sshihabb007.github.io/front/projects",
  "https://sshihabb007.github.io/front/certifications",
  "https://sshihabb007.github.io/front/contact",
  "https://sshihabb007.github.io/tools/",
  "https://sshihabb007.github.io/robots.txt",
  "https://sshihabb007.github.io/sitemap.xml",
  "https://sshihabb007.github.io/llms.txt",
  "https://sshihabb007.github.io/llms-full.txt",
  "https://sshihabb007.github.io/7f8223fe306b0585ddde3eed44f431cd.txt",
  "https://sshihabb007.github.io/.well-known/security.txt"
)
foreach ($u in $urls) {
  $code = (Invoke-WebRequest -Uri $u -Method Head -UseBasicParsing).StatusCode
  Write-Output "$code  $u"
}
```
