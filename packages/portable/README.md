# `@mehan/portable` (`v1.4.1`)

Full-parity framework-free CSS + minified progressive JS engine (`mehan-portable.css` + `mehan-fonts.css` + `mehan-portable.min.js`), 1-click Chat AI & Web bundle (`mehan-portable-kit.zip`), CSP-safe self-contained HTML AI Kit (`MEHAN-PORTABLE-AI-KIT.md`), real-engine browser React AI Kit (`MEHAN-AI-PROTOTYPE-KIT.md`), standalone `npx` CLI, and W3C Design Tokens bridge for **Mehan Design System**.

Use `@mehan/portable` across two complementary tracks:
1. **Framework-Free & Lightweight Apps (`mehan-portable-kit.zip` or `mehan-fonts.css` + `mehan-portable.css` + `mehan-portable.min.js` + `MEHAN-PORTABLE-AI-KIT.md`):** Extract `mehan-portable-kit.zip` (zero Node.js required) or drop `./mehan/*` directly into **Vanilla HTML, lightweight React/Preact without StyleX, Vue, Svelte, Astro, HTMX, Rails, Laravel, or Go templates** — or attach `mehan-portable-kit.zip` + `PROMPT-CHAT-AI.md` (or paste `MEHAN-PORTABLE-AI-KIT.md`) into ChatGPT, Gemini, or Claude for CSP-safe single-HTML apps with authentic Mehan typography, 7-role tactile depth, 2.5D empty scenes, and consequence modal vignettes.
2. **Real-Engine Single-HTML Prototypes (`MEHAN-AI-PROTOTYPE-KIT.md` + `mehan-astryx-cdn.html`):** Generate single-file `.html` prototypes running 100% real `@astryxdesign/core` + `@mehan/astryx` React 19 components (`StudioShell`, `WorkspaceLayout`, `ChoiceTiles`, `MehanEmptyState`, `ConfirmDialog`, `DataChart`, `Table`, `Drawer`, `Toast`) via `/cdn/mehan-runtime.{css,js}` with zero npm setup.

## Installation & Usage

```html
<!-- Framework-free / Portable track (extracted from mehan-portable-kit.zip or mehan init . --portable) -->
<link rel="stylesheet" href="./mehan/mehan-fonts.css" />
<link rel="stylesheet" href="./mehan/mehan-theme.css" /> <!-- or ./mehan/mehan-portable.css for all 8 atmospheres + 10 accents -->
<script src="./mehan/mehan-portable.min.js" defer></script>

<!-- Or Real-Engine Single-HTML Prototype (<script type="text/tsx">) -->
<link rel="stylesheet" href="https://alamehan.github.io/mehan-design-system/cdn/mehan-runtime.css" />
<script src="https://alamehan.github.io/mehan-design-system/cdn/mehan-runtime.js"></script>
```

Or scaffold & audit in any directory with zero `git clone` via `npx` *(requires `Node.js >= 22.13.0`)*:

```bash
# Scaffold ./mehan/ (CSS, WOFF2 fonts, minified runtime, starter index.html & AI agent rules)
npx -y -p "https://github.com/alamehan/mehan-design-system/raw/main/release/mehan-portable.tgz" mehan init . --portable --atmosphere porcelain --accent blueberry

# Inline active heading/body/code WOFF2 fonts as base64 data URIs (with OFL-1.1 notices)
npx -y -p "https://github.com/alamehan/mehan-design-system/raw/main/release/mehan-portable.tgz" mehan init . --portable --embed-fonts

# Run compliance & accessibility doctor against any HTML / JSX / Vue / Svelte project
npx -y -p "https://github.com/alamehan/mehan-design-system/raw/main/release/mehan-portable.tgz" mehan doctor .
```

## Included `.mh-*` Standalone Primitives & Runtime Ergonomics

- **Surfaces, Shells & Workspaces:** `.mh-studio-shell` (`100dvh` zero-outer-scroll flex-chain + `<768px` / `200%`-zoom auto-release), `.mh-panel-toggle`, `.mh-topbar`, `.mh-app-frame`, `.mh-shell`, `.mh-workspace`, `.mh-canvas-stage`, `.mh-card`, `.mh-tray`, `.mh-well`, `.mh-scroll-body`, `.mh-property-row`
- **Actions & Calm Visual Forms:** `.mh-btn` (`primary`, `secondary`, `ghost`, `danger`), `.mh-split` + viewport-clamped `.mh-split-menu`, `.mh-copy-btn`, `.mh-input`, `.mh-select` (transparently hydrates to a tactile custom floating Listbox with full WAI-ARIA keyboard support & `<dialog>` top-layer isolation), `.mh-textarea`, `.mh-check`, `.mh-radio`, `input[type="range"].mh-range`, single-row `.mh-seg` (`radiogroup` / `radio`), `.mh-switch`, `.mh-choice-tiles` (`.mh-choice` + `.mh-visual-tile` + `.mh-material-gem`), `.mh-swatch`, `.mh-swatch-choice`, `.mh-chip` + `.mh-chip-row-scroll`, `.mh-anchor-grid`, `.mh-otp`
- **2.5D Craft, Data, Overlays & Feedback:** `[data-mh-empty-scene]` + `.mh-empty` / `.mh-empty-compact`, `.mh-dropzone`, `[data-mh-vignette]` + structured `dialog.mh-modal` (`role="alertdialog"` guard + focus restoration), `dialog.mh-drawer`, `.mh-icon-tile`, `.mh-metric`, `.mh-chart`, `.mh-hbar`, `.mh-progress`, `.mh-table-wrap` / `.mh-table-scroll` > `.mh-table`, `.mh-column-view`, `.mh-timeline`, `.mh-stepper`, `.mh-avatar`, `.mh-badge`, `.mh-alert-{info,success,warning,danger}`, `.mh-error-summary`, `.mh-inline-msg`, `window.mhToast(...)` (`4.5s`/`8s` hover-pausable), and `window.MehanPortable.audit()`.
