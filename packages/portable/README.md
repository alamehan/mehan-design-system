# `@mehan/portable` (`v1.1.1`)

Full-parity framework-free CSS + progressive JS engine (`mehan-portable.css` + `mehan-fonts.css` + `mehan-portable.js`), real-engine single-HTML AI Prototype Kit (`MEHAN-AI-PROTOTYPE-KIT.md`), universal zero-network HTML AI Kit (`MEHAN-PORTABLE-AI-KIT.md`), and W3C Design Tokens bridge for **Mehan Design System**.

Use `@mehan/portable` across two complementary tracks:
1. **Framework-Free & Lightweight Apps (`mehan-fonts.css` + `mehan-portable.css` + `mehan-portable.js` + `MEHAN-PORTABLE-AI-KIT.md`):** Drop directly into **Vanilla HTML, lightweight React/Preact without StyleX, Vue, Svelte, Astro, HTMX, Rails, Laravel, or Go templates**, or paste `MEHAN-PORTABLE-AI-KIT.md` into any AI chat (Claude Artifacts, ChatGPT Canvas, Gemini) for zero-external-script single-HTML apps with authentic Mehan typography, 7-role tactile depth, 2.5D empty scenes, and consequence modal vignettes.
2. **Real-Engine Single-HTML Prototypes (`MEHAN-AI-PROTOTYPE-KIT.md` + `mehan-astryx-cdn.html`):** Generate single-file `.html` prototypes running 100% real `@astryxdesign/core` + `@mehan/astryx` React 19 components (`StudioShell`, `WorkspaceLayout`, `ChoiceTiles`, `MehanEmptyState`, `ConfirmDialog`, `DataChart`, `Table`, `Drawer`, `Toast`) via `/cdn/mehan-runtime.{css,js}` with zero npm setup.

## Installation & Usage

```html
<!-- Framework-free / Portable track (with bundled SIL OFL-1.1 WOFF2 typography) -->
<link rel="stylesheet" href="./mehan-fonts.css" />
<link rel="stylesheet" href="./mehan-portable.css" />
<script src="./mehan-portable.js" defer></script>

<!-- Or Real-Engine Single-HTML Prototype (<script type="text/tsx">) -->
<link rel="stylesheet" href="https://alamehan.github.io/mehan-design-system/cdn/mehan-runtime.css" />
<script src="https://alamehan.github.io/mehan-design-system/cdn/mehan-runtime.js"></script>
```

Or scaffold via CLI:

```bash
# Emit standalone mehan-portable.css + mehan-fonts.css + fonts/*.woff2 + mehan-portable.js + AI agent rules
node ./bin/mehan.mjs init ./my-site --portable --atmosphere porcelain --accent blueberry

# Inline active heading/body/code WOFF2 fonts as base64 data URIs (with OFL-1.1 notices)
node ./bin/mehan.mjs init ./my-site --portable --embed-fonts

# Run compliance & accessibility doctor against any HTML / JSX / Vue / Svelte project
node ./bin/mehan.mjs doctor ./my-site
```

## Included `.mh-*` Standalone Primitives & Runtime Ergonomics

- **Surfaces, Shells & Workspaces:** `.mh-studio-shell` (`100dvh` zero-outer-scroll flex-chain + `<768px` / `200%`-zoom auto-release), `.mh-panel-toggle`, `.mh-topbar`, `.mh-app-frame`, `.mh-shell`, `.mh-workspace`, `.mh-canvas-stage`, `.mh-card`, `.mh-tray`, `.mh-well`, `.mh-scroll-body`, `.mh-property-row`
- **Actions & Calm Visual Forms:** `.mh-btn` (`primary`, `secondary`, `ghost`, `danger`), `.mh-split` + `.mh-split-menu`, `.mh-copy-btn`, `.mh-input`, `.mh-select` (custom chevron + `36px` padding + dark `<option>`), `.mh-textarea`, `.mh-check`, `.mh-radio`, `input[type="range"].mh-range`, single-row `.mh-seg` (`radiogroup` / `radio`), `.mh-switch`, `.mh-choice-tiles` (`.mh-choice` + `.mh-visual-tile` + `.mh-material-gem`), `.mh-swatch`, `.mh-swatch-choice`, `.mh-chip` + `.mh-chip-row-scroll`, `.mh-anchor-grid`, `.mh-otp`
- **2.5D Craft, Data, Overlays & Feedback:** `[data-mh-empty-scene]` + `.mh-empty` / `.mh-empty-compact`, `.mh-dropzone`, `[data-mh-vignette]` + structured `dialog.mh-modal` (`role="alertdialog"` guard + focus restoration), `dialog.mh-drawer`, `.mh-icon-tile`, `.mh-metric`, `.mh-chart`, `.mh-hbar`, `.mh-progress`, `.mh-table-wrap` / `.mh-table-scroll` > `.mh-table`, `.mh-column-view`, `.mh-timeline`, `.mh-stepper`, `.mh-avatar`, `.mh-badge`, `.mh-alert-{info,success,warning,danger}`, `.mh-error-summary`, `.mh-inline-msg`, `window.mhToast(...)` (`4.5s`/`8s` hover-pausable), and `window.MehanPortable.audit()`.
