# Project Design System & UI Guidelines (`nwan` / `v6`)

This document describes the `nwan` (`v6`) design system, verbatim `HEAD` (`c87b98d`) theme/animation architecture, additive content-section stylesheet, and component conventions across the portfolio, inner pages, and 12 standalone web tools.

## 1. Preserved Core Theme & 11-Mode Animation Files

The visual design, palette, custom cursor, hover transitions, 11-mode Three.js/WebGL animations (including Mode #11 `WezApps`), clean `Inter` heading typography, and owner security policy are owned by:

- `css/style.css` (**verbatim `HEAD`**) — Original Dark Mode (`#070B14` / `#111526` / `#F8FAFC`) and Warm Paper Light Mode (`#F2EFE9` / `#FAF8F2` / `#36312B`), `--primary-color: #3B82F6`, tag colors, social button styles, custom cursor, color switcher, and navbar hover animations.
- `css/home-structure.css` (**verbatim `HEAD`**) — Original `v6` homepage layout, hero orbital portrait, hero typewriter styles, SVG GPA dials, 3D tilt cards, section glows, and contact card styling.
- `css/ayan-animations.css` — All 11 animation modes (`galaxy`, `neural`, `code`, `waves`, `warp`, `tunnel`, `pulse`, `thunder`, `wildfire`, `sketch`, `wezapps`), normal `'Inter'` headings everywhere, Sketch hand-drawn mode, Code Mode `.cyber-cursor`, and WezApps Cyber-HUD tokens & corner brackets.
- `css/inner-theme.css` — Unified 11-mode inner-page theme bridge (`Inter` headings + tucked bottom PWA popup) for `front/projects.html`, `front/certifications.html`, and `front/contact.html`.
- `js/anim/index.js` (**verbatim `HEAD`**) + `js/anim/modes/wezapps.js` — Immediate 11-mode Three.js/WebGL animation bootstrapper for `index.html`, `front/projects.html`, `front/certifications.html`, and `front/contact.html`.
- `js/theme.js` (**verbatim `HEAD`**) — Original Dark/Light switcher, accent color palette controller, back-to-top button, and custom cursor renderer.
- `js/shihab-security.js` (**verbatim `HEAD`**) — Owner-mandated anti-copy/right-click/DevTools guard (`ENABLE_SECURITY_PROTECTION = true`), loaded on all 17 public content pages.

## 2. Additive-Only Content Stylesheet (`css/content-sections.css`)

All styling for newly added commercial, GEO, FAQ, and 12-tool editorial sections lives exclusively in `css/content-sections.css?v=1.0` (precached in `sw.js` `v39`):

- **Strict Isolation Rule:** Never overrides `:root`, `body`, `body.light-mode`, `html`, `h1`–`h6`, `.navbar`, `.btn-*`, `.cursor-*`, or any existing `HEAD` selector.
- **Native Theme Inheritance:** Consumes existing `--shihab-*` and `--bg-*` / `--text-*` / `--border-color` / `--primary-color` variables so new cards adapt automatically across Dark Mode, Light Mode, Color Switcher accents, and all 10 animation modes (including Sketch Mode).
- **Additive Primitives:** `.shihab_avail_pill`, `.shihab_hero_stats--4col`, `.shihab_geo_summary`, `.shihab_compare_table`, `.shihab_process_grid`, `.shihab_faq_list`, `.shihab_cf_row`, `.shihab_cf_fallback_actions`, `.shihab_copy_btn`, `.contact-*`, `.shihab_tool_guide`, `.shihab_table_wrap`, `.shihab_guide_table`, `.shihab_related_tools`, `.shihab_tool_cta`, and `body:not(.shihab-home-v6) .shihab_skip_link`.

## 3. Static-First Components & Tool Styles

- **Build-Time Component Baking:** `scripts/build-static.mjs` stamps `components/header.html`, `components/footer.html`, and `components/tool-cta.html` directly into HTML pages between `<!-- @component:<name>:start -->` and `<!-- @component:<name>:end -->` markers. `js/load-components.js` detects baked landmarks and hydrates interactivity without runtime `fetch()`.
- **Pre-Compiled Tool Tailwind:** All 12 standalone web tools load `css/style.css?v=3.0`, precompiled `css/tools-tailwind.min.css?v=1.0` (zero runtime Tailwind Play CDN), and `css/content-sections.css?v=1.0` (loaded after Tailwind so below-the-fold guide lists/tables/headings render cleanly).
- **Brand Identifiers:** Maintain `shihab`, `mehedi`, and `sshihabb007` naming prefixes for custom IDs, classes, and JS helpers.
