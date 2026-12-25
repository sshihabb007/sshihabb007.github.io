# Project Design System & UI Guidelines (`RESUME v5`)

This document is the single source of truth for the `v5` branch's preserved classic minimalist UI structure, color combinations, custom cursor, AOS scroll animations, and strictly additive content-section stylesheet (`css/content-sections.css`).

> **Non-Negotiable UI Preservation Rule:** `css/style.css`, `js/theme.js`, and `js/shihab-security.js` are locked verbatim to committed `HEAD` (`13964cb`). All new buyer/editorial/tool sections are styled exclusively via additive classes in `css/content-sections.css` that inherit classic `v5` CSS custom properties without overriding `:root`, `body`, `body.light-mode`, `html`, `h1`-`h6`, `.navbar`, `.btn-*`, `.cursor-*`, or any `HEAD` selector.

## 1. Typography
- **Primary Font Family**: `'Inter', system-ui, -apple-system, sans-serif`
- **Font Weights**: `400` (Regular), `500` (Medium), `600` (Semi-bold), `700` (Bold), `800` (Extra-bold)
- **Line Height**: `1.5` globally (`1.65`–`1.7` inside additive editorial guides, FAQs, and At-a-Glance cards).

## 2. Color Palette & Themes (`css/style.css` — Preserved Classic `v5`)

Both Dark Mode (default) and Light Mode (`body.light-mode`) are controlled via CSS variables attached to `:root` and `body.light-mode` in `css/style.css` and toggled by `js/theme.js`.

### Dark Mode (Default)
- **Background (Main)**: `#070B14` (`--bg-dark`)
- **Background (Cards/Sections)**: `#111526` (`--bg-card`)
- **Background (Hover State)**: `#1A2033` (`--bg-hover`)
- **Border Color**: `#1F293B` (`--border-color`)
- **Text (Main)**: `#F8FAFC` (`--text-main`)
- **Text (Muted)**: `#94A3B8` (`--text-muted`)

### Light Mode (`body.light-mode`)
- **Background (Main)**: `#F2EFE9` (`--bg-dark`)
- **Background (Cards/Sections)**: `#FAF8F2` (`--bg-card`)
- **Background (Hover State)**: `#E8E4DB` (`--bg-hover`)
- **Border Color**: `#D5CFC4` (`--border-color`)
- **Text (Main)**: `#36312B` (`--text-main`)
- **Text (Muted)**: `#736C61` (`--text-muted`)

### Core Brand & Tag Tokens
- **Primary Accent**: `#3B82F6` (`--primary-color`), `--cursor-color: #3B82F6`
- **Brand Gradient**: `linear-gradient(135deg, var(--primary-color) 0%, #8B5CF6 100%)`
- **Tags**: Green `#10B981`, Orange `#F59E0B`, Pink `#EC4899`, Blue `#3B82F6`, Purple `#A855F7`
- **Social Buttons**: LinkedIn `#0077b5`, GitHub `#24292e`, Email `#ea4335`, Facebook `#1877f2`

---

## 3. Preserved Animations, Custom Cursor & Owner Security Script
- **AOS (`unpkg.com/aos@2.3.1`):** Preserved verbatim on `index.html`, `front/projects.html`, and `front/contact.html` (`aos.css`, `aos.js`, `AOS.init({ duration: 800, once: true })`, and `data-aos="fade-up" | "fade-right" | "fade-left"`).
- **Classic Custom Cursor & Hover Scale:** Preserved verbatim in `css/style.css` and `js/theme.js` (`.cursor-dot` + `.cursor-outline` on pointer devices; automatic fallback on `(pointer: coarse)` touchscreens; classic `1.02` hover scale and `slideDown` navbar entrance).
- **Owner Security Policy (`js/shihab-security.js`):** Kept **enabled** (`ENABLE_SECURITY_PROTECTION = true`) verbatim from `HEAD` and included on all 16 public HTML pages (input/textarea/select remain right-click enabled for copy/paste inside forms).

---

## 4. Additive-Only Stylesheet (`css/content-sections.css`)
All new commercial, GEO, FAQ, contact form, and tool-guide sections live in `css/content-sections.css?v=1.0` and use ONLY new additive classes (`.shihab_*`, `.hero-pitch`, `.stat-value`):
- **GEO At-a-Glance Summary:** `.shihab_band`, `.shihab_geo_summary`, `.shihab_geo_summary_head`, `.shihab_freshness`
- **Services, Comparison Table & Engagement Models:** `.shihab_services_grid`, `.shihab_service_card`, `.shihab_table_wrap`, `.shihab_compare_table`, `.shihab_engagement_strip`, `.shihab_engagement_card`
- **FAQ Accordion:** `.shihab_faq_list` (`<details>`/`<summary>`)
- **Contact Shell & Zero-Loss Lead Form:** `.shihab_contact_shell`, `.shihab_contact_card`, `.shihab_contact_avatar`, `.shihab_contact_form`, `.shihab_form_grid`, `.shihab_form_field`, `.shihab_form_status`, `.shihab_form_fallback_actions`, `.shihab_copy_btn`
- **12-Tool Guides & Tool-to-Hire CTA:** `.shihab_tool_guide`, `.shihab_tool_cta`, `.shihab_project_cta_row`
- **Static-Baked Chrome & Accessibility Helpers:** `.shihab_skip_link`, `.shihab_site_footer`, `.shihab_theme_btn`, `.shihab_nav_cta`, `.shihab_pwa_banner`, `.shihab_sidebar_title`, `.shihab_project_title`

---

## 5. Utility Tools & Static Baking Rules
1. **Static-Baked Components (`scripts/build-static.mjs`):** Wrap header, footer, and contextual Tool-to-Hire CTAs in `@component:*:start/end` markers so zero runtime `/components/*.html` fetches are required.
2. **Pre-Compiled Tailwind (`css/tools-tailwind.min.css`):** Standalone utility tools use compiled `../css/tools-tailwind.min.css?v=1.0` alongside `../css/style.css?v=3.0` and `../css/content-sections.css?v=1.0` (never runtime `cdn.tailwindcss.com`).
3. **Preserve `shihab`, `mehedi`, and `sshihabb007` prefixes** for new classes, IDs, and scripts.
4. **Daily-use offline tools remain intact:** Never delete `compressor/ffmpeg-core.wasm`, `compressor/ffmpeg-*.js`, `compressor/coi-serviceworker.js`, or `audio-to-text/{jfk,test}.wav`.
