# Project Design System & UI Guidelines (v3.0 — uupm.cc Architecture)

This document serves as the single source of truth for the portfolio's UI structure, color tokens, typography, glassmorphism surfaces, and component patterns.

## 1. Typography
- **Display & Headings (`h1`–`h4`, `.font-heading`)**: `'Space Grotesk', ui-sans-serif, system-ui, sans-serif` (weights `500`, `600`, `700`)
- **Body & UI Controls**: `'DM Sans', 'Inter', ui-sans-serif, system-ui, sans-serif` (weights `400`, `500`, `600`, `700`)
- **Code & Terminal**: `'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`

## 2. Color Palette & Themes
Controlled via CSS custom properties on `:root` (Dark Mode default) and `body.light-mode` (Light Mode), while preserving legacy variable bridges (`--bg-dark`, `--bg-card`, `--bg-hover`, `--border-color`, `--text-main`, `--text-muted`, `--primary-color`) for all 12 standalone utility tools.

### Dark Mode (Default)
- **Canvas Background**: `#0B0B10` (`--uupm-bg` / `--bg-dark`)
- **Alternating Section Surface**: `#121218` (`--uupm-surface` / `--bg-card`)
- **Elevated Glass Surface**: `rgba(17, 24, 39, 0.85)` (`--uupm-surface-elevated`)
- **Interactive Glass Surface**: `rgba(255, 255, 255, 0.05)` → hover `rgba(255, 255, 255, 0.09)`
- **Borders**: `rgba(255, 255, 255, 0.10)` / `#1E293B` (`--border-color`)
- **Primary Text**: `#F8FAFC` (`--text-main`)
- **Muted Text**: `#94A3B8` (`--text-muted`)

### Light Mode (`body.light-mode`)
- **Canvas Background**: `#F8FAFC` (`--uupm-bg` / `--bg-dark`)
- **Alternating Section Surface**: `#FFFFFF` (`--uupm-surface` / `--bg-card`)
- **Glass Surface**: `rgba(255, 255, 255, 0.85)` → hover `rgba(255, 255, 255, 0.98)`
- **Borders**: `rgba(226, 232, 240, 0.90)` / `#E2E8F0`
- **Primary Text**: `#0F172A` (`--text-main`)
- **Muted Text**: `#475569` (`--text-muted`)

### Brand & Accent Tokens
- **Primary**: `#2563EB` (`--color-primary` / `--primary-color`)
- **Primary Light**: `#3B82F6`
- **Primary Dark**: `#1D4ED8`
- **Accent**: `#F97316` (Orange)
- **Signature Display Gradient (`.gradient-text`)**: `linear-gradient(90deg, var(--primary-color) 0%, #3B82F6 48%, #F97316 100%)`

## 3. Core Visual Primitives
- **Aurora Background (`.aurora-bg`)**: Layered cobalt-blue and warm-orange radial gradients paired with subtle ambient blurred floating orbs (`.shihab_orb_blue`, `.shihab_orb_orange`), automatically paused under `prefers-reduced-motion: reduce`.
- **Glass Cards (`.glass-card` / `.glass-card-hover`)**: `16px` border radius, `backdrop-filter: blur(16px)`, subtle border highlights, and soft primary-tinted hover elevation.
- **Buttons**:
  - `.btn-primary`: Electric-blue linear gradient (`#2563EB` → `#3B82F6`), white text, `12px` radius.
  - `.btn-secondary` / `.btn-outline`: Translucent frosted glass surface with crisp subtle border.

## 4. Structural Layout
- **Floating Pill Navbar (`.navbar`)**: Fixed `top: 16px`, `max-width: 1152px`, `rounded-2xl` frosted glass (`blur(24px)`), gradient geometric SVG emblem, desktop links with gradient-highlighted `Tools` dropdown, theme toggle (`#sshihabb007-theme-toggle`), GitHub star pill, `Contact` CTA, and accessible slide-down mobile drawer (`#shihab_mobile_drawer`).
  - Portfolio aurora pages carry `<body class="shihab_aurora_page">` so the navbar floats seamlessly over full-bleed aurora headers.
  - Standalone tool pages omit that class and automatically receive `.shihab_nav_spacer` (`92px` desktop / `82px` mobile) so no tool header is ever overlapped.
- **Section Cadence (`index.html`)**: Alternates `--uupm-bg` (`#0B0B10`) and `--uupm-surface` (`#121218`) across:
  1. Full-Viewport Aurora Hero (pills, identity chip, 2-line gradient H1, live terminal bar, CTAs, 6 KPI glass cards)
  2. Core Capabilities (`3×2` grid)
  3. Core Tech Stacks (`4×2` grid + Git language & creative/soft-skills strip)
  4. Career & Academic Journey (6-step vertical numbered cards with down-arrow connectors)
  5. Interactive 28+ Projects Gallery (domain + release-type filters, visual cards, Load More, native `<dialog>` detail viewer)
  6. Interactive Web Tools Suite (`3×2` showcase + quick-launch pills for all 12 tool routes)
  7. Verified Google Credentials & Academic References (tinted band + horizontal Accredible Wallet banner)
  8. Final Aurora CTA
  9. 5-Column Structured Footer (`components/footer.html`)

## 5. Engineering Rules
1. Never hardcode theme colors for layout surfaces—always reference CSS custom properties so Dark & Light toggling stays WCAG AA compliant.
2. Keep custom JS/CSS identifiers prefixed with `shihab_`, `mehedi_`, or `sshihabb007_`.
3. Maintain full keyboard accessibility (`focus-visible`, `aria-expanded`, Escape-dismissible dropdowns/drawers/modals) and `prefers-reduced-motion: reduce` support.
