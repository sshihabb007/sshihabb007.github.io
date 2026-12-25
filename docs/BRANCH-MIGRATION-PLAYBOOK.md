# Branch Migration Playbook (`v3`, `v4`, `v6`, or `main` — Zero-Merge)

> **Purpose:** Safely port `RESUME v5`'s UI/animation-preservation model (`css/content-sections.css`, verbatim `HEAD` visual CSS/theme/security lock, restored AOS animations) together with CRO, OPSEC, CWV, SEO, GEO, build-time static baking, and CI verification upgrades onto another portfolio branch (`v3`, `v4`, `v6`, or `main`) **one branch at a time, WITHOUT running `git merge` between portfolio themes**.

---

## 1. Branch Topology & Non-Merge Rule

All portfolio branches share the `origin` remote (`https://github.com/sshihabb007/sshihabb007.github.io.git`) and deploy to the same live domain (`https://sshihabb007.github.io/`), so **only ONE branch may hold an active `push:` trigger in `.github/workflows/static.yml` at any time**:

| Branch | Architecture Style | Certifications Route | Pages in Sitemap | Default Deploy Trigger |
|---|---|---|---:|---|
| `v5` | Classic minimalist (`css/style.css` + AOS + `js/theme.js` + `js/shihab-security.js` locked to `HEAD`, new sections in `css/content-sections.css`) | `/#certifications` | 16 | `push.branches: ["v5"]` + `workflow_dispatch` |
| `nwan` | Modern editorial (`v6`) + Three.js/WebGL modes locked to `HEAD`, new sections in `css/content-sections.css` | `/front/certifications` | 17 | `workflow_dispatch` (promote manually when ready) |
| `v3` / `v4` / `v6` | Earlier/variant static HTML portfolio branches | Check `front/certifications.html` | 15 or 16 | Keep `workflow_dispatch` ONLY until promoted |
| `main` | Diverged Next.js App Router codebase (`5a0e29f`) | Next.js App Router (`app/`) | Dynamic / Next | Do **NOT** copy static HTML baking directly; port SEO/GEO/CRO metadata into Next.js `layout.tsx` & `metadata` exports |

---

## 2. Pre-Flight Safety Checklist (Before Porting Any Branch)

1. **Create a clean worktree on the target branch** (never overwrite `RESUME v5` or `RESUME nwan`):
   ```powershell
   git worktree add "..\RESUME-<branch>" <branch>
   ```
2. **Tag a rollback snapshot** before editing:
   ```powershell
   git -C "..\RESUME-<branch>" tag "pre-seo-geo-backup-<branch>"
   ```
3. **Verify daily-use binary assets exist and remain untouched:**
   - `compressor/ffmpeg-core.wasm`, `compressor/ffmpeg-core.js`, `compressor/ffmpeg-util.js`, `compressor/ffmpeg.min.js`, `compressor/coi-serviceworker.js`
   - `audio-to-text/jfk.wav`, `audio-to-text/test.wav`
4. **Lock existing visual & security files:** Do NOT rewrite the target branch's `css/style.css`, `js/theme.js`, `js/shihab-security.js`, or animation scripts (`aos` or WebGL). Place all styles for newly added content sections strictly into a standalone `css/content-sections.css`.

---

## 3. Seven-Phase Selective Porting Sequence

### Phase 1 — OPSEC, Owner Security Policy & Keyless APIs
1. Redact any exposed live client admin username or compromised plugin/backdoor filenames in `front/projects.html` and homepage project summaries.
2. Keep `js/shihab-security.js` **enabled** (`ENABLE_SECURITY_PROTECTION = true`) verbatim from the target branch's `HEAD` and ensure `<script src="...js/shihab-security.js" defer></script>` is present on every public content HTML page.
3. Replace any hardcoded ExchangeRate-API key in `currency-converter/script.js` with keyless `https://open.er-api.com/v6/latest/USD` (supporting `data.rates || data.conversion_rates` + 45-currency offline fallback).

### Phase 2 — Static Assets, Manifests, PWA & Service Worker
1. Copy clean raster & SVG assets from `RESUME v5`:
   - `asset/og-card.jpg` (`1200x630`), `asset/Shihab-640.jpg`, `asset/Shihab-{320,640,960}.webp`, `asset/fav.png`, `asset/icon-192.png`, `asset/icon-512.png`
   - `qr-generator/icon.png` (genuine PNG magic bytes `89 50 4E 47`), `qr-generator/icon-192.png`, `qr-generator/icon-512.png`
2. Ensure `.nojekyll`, `.well-known/security.txt`, and `404.html` (`noindex, follow`, root `/` paths) exist.
3. Align all 13 `manifest.json` files so every declared icon `sizes` matches actual PNG IHDR dimensions 100%.
4. Update `sw.js`: bump `CACHE_NAME` (e.g., `sshihabb007-pwa-v35`), precache `./css/content-sections.css?v=1.0` and `./js/shihab-security.js`, keep Network-First navigations with `404.html` offline fallback (`|| Response.error()`), SWR with `event.waitUntil`, and `.wasm`/`.wav`/`.pdf` exclusion. Verify `compressor/index.html` registers ONLY `coi-serviceworker.js` and `qr-generator/index.html` omits `{ scope: '/' }`.

### Phase 3 — Additive-Only CSS & Pre-Compiled Tailwind
1. Copy `css/content-sections.css` from `RESUME v5` and link `css/content-sections.css?v=1.0` cleanly after `css/style.css` on HTML pages where new sections/chrome appear. Never override `:root`, `body`, `body.light-mode`, `html`, bare `h1`-`h6`, `.navbar`, `.btn-*`, `.cursor-*`, or any existing `HEAD` selector.
2. Preserve all original animations (`unpkg.com/aos@2.3.1` CSS + JS + `AOS.init(...)` + `data-aos="..."` on `v5`-style branches).
3. Copy `css/tools-tailwind.min.css` and remove render-blocking `<script src="https://cdn.tailwindcss.com">` from all 12 tool pages.

### Phase 4 — Component Partials & Build-Time Static Baking
1. Copy `scripts/build-static.mjs` and `scripts/verify-site.mjs` into `<target>/scripts/`.
2. Update `components/header.html`, `components/footer.html`, `components/tool-cta.html`, and `js/load-components.js` so links use `{{basePath}}`, target only existing routes on that branch, and skip runtime `fetch()` once baked.
3. Wrap header, footer, and tool-CTA slots with `<!-- @component:*:start -->...<!-- @component:*:end -->`.

### Phase 5 — Page-Level CRO, SEO, JSON-LD & Tool Guides
1. Upgrade `index.html`, `front/projects.html`, `front/contact.html` (and `front/certifications.html` if present) with buyer-first copy, GEO At-a-Glance, 6 Services + comparison table, latest flagship releases (`MHS Download Manager` Rust `v2.1.0` & C# `v1.2.4`, `MASTER VPN PRO v1.4.0`, `MediaMan v2.4.0`, `Driver+ v1.0.1`, `REA Enhanced v7.1.0`, `GamesPark` 30 games, `MHS-CRM`, `AgenticAI-OpenClaw`, `AI-CHATBOT-PROJECT`, `Pricevisible`), `46` skills, resilient zero-data-loss `js/contact-form.js`, Buyer FAQs, and complete JSON-LD `@graph` with API-verified Wikidata QIDs (`Q123688361`, `Q575650`, etc.).
2. Enrich `tools/index.html` and all 12 tool pages with `>= 250` visible editorial words, reference tables, synced `FAQPage` JSON-LD, Related Tools links, and baked contextual Tool-to-Hire CTAs.

### Phase 6 — GEO Discovery Files & Branch-Isolated CI
1. Copy `robots.txt` and root IndexNow key `7f8223fe306b0585ddde3eed44f431cd.txt`.
2. Copy `llms.txt` and `llms-full.txt` matching the branch's certification route (`/#certifications` for `v5`-style branches; `/front/certifications` only if that file exists).
3. Copy `.github/workflows/static.yml` and isolate `push.branches` so only the single live production branch deploys automatically.

### Phase 7 — Automated Local Gate (PowerShell 5.1)
```powershell
node scripts/build-static.mjs
node scripts/build-static.mjs --check
node scripts/verify-site.mjs
```

---

## 4. Branch-Specific Caveats (`main` Next.js Branch)

Because `origin/main` (`5a0e29f`) is a diverged Next.js App Router codebase:
- Do **not** run `scripts/build-static.mjs` on `main`.
- Port `robots.txt`, `llms.txt`, `llms-full.txt`, `7f8223fe306b0585ddde3eed44f431cd.txt`, and `.well-known/security.txt` into `public/` (or `app/robots.ts` & `app/sitemap.ts`), and export typed Next.js `Metadata` + JSON-LD `@graph` components in `app/layout.tsx` and route `page.tsx` files.

---

## 5. Post-Deploy Live Verification Commands (PowerShell 5.1)

```powershell
$urls = @(
  "https://sshihabb007.github.io/",
  "https://sshihabb007.github.io/front/projects",
  "https://sshihabb007.github.io/front/contact",
  "https://sshihabb007.github.io/tools/",
  "https://sshihabb007.github.io/css/content-sections.css",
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
