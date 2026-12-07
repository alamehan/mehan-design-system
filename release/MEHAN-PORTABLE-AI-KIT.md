# Mehan Design System — Universal Zero-Network Portable HTML/CSS Kit (Porcelain · Blueberry)

Use the embedded **Mehan Portable CSS + Progressive Runtime** below to build a tactile, clear, accessible single-file HTML app (or Vue / Svelte / HTMX / lightweight React view) that runs **with zero external `<script>` dependencies, zero build step, and 100% Mehan visual & UX compliance**.

## 1. Visual Surfaces, Buttons & UX Standards (Non-Negotiable Product Laws)
1. **Product Identity Lock:** Give the app its own domain title and a sculpted `.mh-icon-tile` geometric emblem (`data-size="sm" data-motion="hover"` — calm at rest in topbars). **Never** render a 12-theme picker, a theme-preset badge, or a single-letter `"M"` monogram; use an icon-only Moon/Sun `<button type="button" class="mh-icon-btn is-ghost" data-mh-theme-toggle aria-label="Toggle color mode">` in the header.
2. **7-Role Tactile Surface Hierarchy (Zero Hard Outlines):**
   - Page background: `var(--mh-paper)` · Primary card: `.mh-card` (`var(--mh-surface)` + `var(--mh-shadow-card)`) · Inner grouping box: `.mh-tray` (`var(--mh-tray)` + `var(--mh-shadow-tray)` — never nest white `.mh-card` inside `.mh-card`) · Recessed input/track: `.mh-well` (`var(--mh-well)` + `var(--mh-shadow-well)`) · Control groove: `var(--mh-socket)` · Raised button/pill: `var(--mh-raised-grad)` + `var(--mh-shadow-raised)` · Floating overlay: `var(--mh-float)`.
   - **Custom Component Derivation:** Build any custom domain widget (timeline, node graph, audio deck, Kanban card) strictly from these 7 token roles, with neutral `--mh-ink` `:focus-visible` outlines (`Focus != Selection`) and `>= 44px` coarse-pointer hit areas.
3. **Choose the Matching Spatial Archetype:**
   - **Full-Viewport Creative / IDE Studio:** `.mh-studio-shell` (`100dvh` zero-outer-scroll flex chain: `.mh-studio-topbar` + `.mh-studio-body` > `aside.mh-studio-rail` + `.mh-studio-stage` + `aside.mh-studio-rail.is-end` + `.mh-studio-statusbar`), toggled via `<button type="button" class="mh-panel-toggle" data-mh-panel-toggle="left-rail" aria-label="Toggle explorer">` (`Ctrl/⌘ + \`).
   - **2-Pane Form + Live Result:** `.mh-workspace.is-2col` (`.mh-ws-pane` + `.mh-ws-main`).
   - **3-Pane Explorer:** `.mh-workspace` or `.mh-column-view` + `<dialog class="mh-drawer">`.
   - **Focused Wizard / Utility:** `.mh-stepper > .mh-step` + centered `.mh-card`.
   - **Operations / Analytics Dashboard:** `<= 4` `.mh-metric` cards + `.mh-chart` + `.mh-table-wrap > .mh-table` + slide-over `<dialog class="mh-drawer">`.
4. **Every HTML Button Must Declare `type="button"`** (unless submitting a `<form>` via `type="submit"`), and **never** put `aria-selected` on segmented/choice buttons (use `role="radiogroup"` + `role="radio" aria-checked="true|false"`).

## 2. Verified `.mh-*` Component Markup Recipes
- **Buttons & SplitButton (`<= 2` top-level actions per empty state / section header):**
  `<button type="button" class="mh-btn mh-btn-primary">Create project</button>` · `<div class="mh-split"><button type="button" class="mh-btn mh-btn-secondary">Load sample</button><button type="button" class="mh-btn mh-btn-secondary" data-mh-split-trigger aria-label="More sample options" aria-expanded="false">▾</button><div class="mh-split-menu" hidden><button type="button" class="mh-split-item">Load Q4 roadmap</button><button type="button" class="mh-split-item">Load blank template</button></div></div>`
- **Recessed Inputs, Custom Select, Check/Radio & 3D Range Slider:**
  `<label class="mh-field"><span class="mh-label">Project title</span><input class="mh-input" placeholder="For example: Edge telemetry" /></label>` · `<select class="mh-select" aria-label="Region"><option value="ap">Asia Pacific</option></select>` · `<label class="mh-check-row"><input type="checkbox" class="mh-check" checked /><span>Auto-save draft</span></label>` · `<input type="range" class="mh-range" min="0" max="100" value="64" aria-label="Opacity" />`
- **Calm Monochrome-to-Primary Visual Choice Tiles & Single-Row Segmented Control:**
  `<div class="mh-choice-tiles" role="radiogroup" aria-label="Layout"><button type="button" role="radio" aria-checked="true" class="mh-choice is-active"><span class="mh-choice-visual"><svg class="mh-visual-tile" viewBox="0 0 88 44"><rect x="8" y="7" width="22" height="30" rx="4" fill="currentColor" opacity=".22" stroke="currentColor" stroke-width="1.4"/><rect x="35" y="7" width="45" height="30" rx="4" fill="currentColor" opacity=".11" stroke="currentColor" stroke-width="1.4"/></svg></span><span class="mh-choice-title">Split workbench</span><span class="mh-choice-desc">Side rail + live preview</span></button><button type="button" role="radio" aria-checked="false" class="mh-choice"><span class="mh-material-gem" style="--mh-gem:#2563eb"></span><span class="mh-choice-title">Canvas stage</span><span class="mh-choice-desc">Interactive viewport</span></button></div>`
  `<div class="mh-seg" role="radiogroup" aria-label="Status"><button type="button" role="radio" aria-checked="true" class="is-active">All</button><button type="button" role="radio" aria-checked="false">Active</button></div>` *(keep `.mh-seg` to 2–4 short items; use `.mh-select` or `.mh-chip-row-scroll > .mh-chip` on narrow mobile screens).*
- **Two-Tier Floating 2.5D Empty State (Zero Dashed Borders! Reserve `.mh-dropzone` strictly for file upload):**
  `<div class="mh-empty"><div class="mh-empty-scene" data-mh-empty-scene="workbench"></div><h3 class="mh-h3">No active workflows yet</h3><p class="mh-muted">Create your first workflow or load a sample dataset to inspect live metrics.</p><div class="mh-empty-actions"><button type="button" class="mh-btn mh-btn-primary">Create workflow</button><button type="button" class="mh-btn mh-btn-secondary">Load sample</button></div></div>` *(available scenes: `workbench | canvas | document | atlas | media | vault`; compact rail tier: `.mh-empty-compact`).*
- **Structured Non-Self-Scrolling Drawer & Consequence `alertdialog` Modal (with 2.5D Vignette):**
  - Drawer: `<button type="button" class="mh-btn mh-btn-secondary mh-btn-sm" data-mh-drawer-open="detail-drawer">Inspect</button>` + `<dialog id="detail-drawer" class="mh-drawer" aria-label="Details"><div class="mh-modal-header"><strong class="mh-h3">Details</strong><button type="button" class="mh-icon-btn is-ghost" data-mh-drawer-close aria-label="Close">✕</button></div><div class="mh-scroll-body mh-modal-body">...</div><div class="mh-modal-footer"><button type="button" class="mh-btn mh-btn-secondary" data-mh-drawer-close>Close</button></div></dialog>`
  - Consequence Confirm (`role="alertdialog"`, **no** `X` button, backdrop-click blocked, `Cancel` auto-focused): `<dialog id="confirm-dlg" class="mh-modal" role="alertdialog" aria-labelledby="c-title" aria-describedby="c-desc"><div class="mh-scroll-body"><div data-mh-vignette="delete"></div><div class="mh-modal-body"><h2 id="c-title" class="mh-h2">Delete production key?</h2><p id="c-desc" class="mh-muted">Connected workers will stop authenticating immediately.</p></div></div><div class="mh-modal-footer"><button type="button" class="mh-btn mh-btn-ghost" data-mh-modal-close>Cancel</button><button type="button" class="mh-btn mh-btn-danger">Delete key</button></div></dialog>` *(available vignettes: `reset | replace | restore | delete`).*
- **Tabs, Toast & Built-In Compliance Self-Audit:**
  `<div class="mh-tabs" role="tablist"><button type="button" role="tab" aria-selected="true" class="mh-tab is-active" data-tab="overview">Overview</button><button type="button" role="tab" aria-selected="false" class="mh-tab" data-tab="activity">Activity</button></div>` · `window.mhToast('Changes saved', { undoLabel: 'Undo', onUndo: () => ... })` · run `window.MehanPortable.audit()` in the console to verify `{ ok: true, issues: [] }`.

## 3. Complete Self-Contained Single-File HTML Starter
```html
<!doctype html>
<html lang="en" data-theme="light" data-density="standard" data-motion="expressive">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Workspace Application</title>
  <link rel="icon" href="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2032%2032%22%3E%3Crect%20x%3D%222%22%20y%3D%224%22%20width%3D%2228%22%20height%3D%2226%22%20rx%3D%228%22%20fill%3D%22%231445b2%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%222%22%20width%3D%2228%22%20height%3D%2225%22%20rx%3D%228%22%20fill%3D%22%232563eb%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%228%22%20width%3D%229%22%20height%3D%2213%22%20rx%3D%223%22%20fill%3D%22%23ffffff%22%20opacity%3D%220.92%22%2F%3E%3Crect%20x%3D%2219%22%20y%3D%228%22%20width%3D%225%22%20height%3D%227%22%20rx%3D%222.5%22%20fill%3D%22%23ffffff%22%20opacity%3D%220.65%22%2F%3E%3Ccircle%20cx%3D%2221.5%22%20cy%3D%2218.5%22%20r%3D%222.6%22%20fill%3D%22%23ffffff%22%2F%3E%3C%2Fsvg%3E" />
  <style>
/*!
 * Mehan Design System — Self-Hosted Typefaces (SIL Open Font License 1.1 / OFL-1.1)
 * Note: Bundled font binaries/data URIs are licensed under SIL OFL-1.1 (distinct from the MIT code license):
 * - Bricolage Grotesque: Copyright (c) Mathieu Triay — SIL Open Font License 1.1 (OFL-1.1, see LICENSE-Bricolage-Grotesque.txt)
 * - Figtree: Copyright (c) Erik Kennedy — SIL Open Font License 1.1 (OFL-1.1, see LICENSE-Figtree.txt)
 * - Geist Mono: Copyright (c) Vercel, Inc. — SIL Open Font License 1.1 (OFL-1.1, see LICENSE-Geist-Mono.txt)
 */
@font-face{font-family:'Bricolage Grotesque';font-style:normal;font-display:swap;font-weight:200 800;src:url('https://alamehan.github.io/mehan-design-system/cdn/fonts/bricolage-grotesque-latin-ext-opsz-normal.woff2') format('woff2');unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF}
@font-face{font-family:'Bricolage Grotesque';font-style:normal;font-display:swap;font-weight:200 800;src:url('https://alamehan.github.io/mehan-design-system/cdn/fonts/bricolage-grotesque-latin-opsz-normal.woff2') format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@font-face{font-family:'Figtree';font-style:normal;font-display:swap;font-weight:300 900;src:url('https://alamehan.github.io/mehan-design-system/cdn/fonts/figtree-latin-ext-wght-normal.woff2') format('woff2');unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF}
@font-face{font-family:'Figtree';font-style:normal;font-display:swap;font-weight:300 900;src:url('https://alamehan.github.io/mehan-design-system/cdn/fonts/figtree-latin-wght-normal.woff2') format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@font-face{font-family:'Geist Mono';font-style:normal;font-display:swap;font-weight:400;src:url('https://alamehan.github.io/mehan-design-system/cdn/fonts/geist-mono-latin-ext-400-normal.woff2') format('woff2');unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF}
@font-face{font-family:'Geist Mono';font-style:normal;font-display:swap;font-weight:400;src:url('https://alamehan.github.io/mehan-design-system/cdn/fonts/geist-mono-latin-400-normal.woff2') format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@font-face{font-family:'Geist Mono';font-style:normal;font-display:swap;font-weight:500;src:url('https://alamehan.github.io/mehan-design-system/cdn/fonts/geist-mono-latin-ext-500-normal.woff2') format('woff2');unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF}
@font-face{font-family:'Geist Mono';font-style:normal;font-display:swap;font-weight:500;src:url('https://alamehan.github.io/mehan-design-system/cdn/fonts/geist-mono-latin-500-normal.woff2') format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@font-face{font-family:'Geist Mono';font-style:normal;font-display:swap;font-weight:600;src:url('https://alamehan.github.io/mehan-design-system/cdn/fonts/geist-mono-latin-ext-600-normal.woff2') format('woff2');unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF}
@font-face{font-family:'Geist Mono';font-style:normal;font-display:swap;font-weight:600;src:url('https://alamehan.github.io/mehan-design-system/cdn/fonts/geist-mono-latin-600-normal.woff2') format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@font-face{font-family:'Geist Mono';font-style:normal;font-display:swap;font-weight:700;src:url('https://alamehan.github.io/mehan-design-system/cdn/fonts/geist-mono-latin-ext-700-normal.woff2') format('woff2');unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF}
@font-face{font-family:'Geist Mono';font-style:normal;font-display:swap;font-weight:700;src:url('https://alamehan.github.io/mehan-design-system/cdn/fonts/geist-mono-latin-700-normal.woff2') format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
/* Mehan Portable CSS v1.1.1 (Porcelain · Custom (#2563eb) · standard · expressive) */
:root{color-scheme:light;--mh-paper:#f5f8fc;--mh-tray:#f8fafc;--mh-surface:#ffffff;--mh-float:#ffffff;--mh-well:#edf2f7;--mh-well-hover:#e2e8f0;--mh-socket:#dbe3ee;--mh-inverted:#0f172a;--mh-on-inverted:#f8fafc;--mh-line:#e2e8f0;--mh-line-strong:#64748b;--mh-card-hairline:#0f172a0f;--mh-ink:#0f172a;--mh-ink-2:#334155;--mh-ink-3:#475569;--mh-ink-disabled:#94a3b8;--mh-accent:#225fe7;--mh-on-accent:#ffffff;--mh-accent-text:#225fe7;--mh-accent-muted:#225fe721;--mh-accent-soft:#ebf2ff;--mh-primary-grad:linear-gradient(180deg, #326ff2 0%, #225fe7 40%, #114ed3 100%);--mh-primary-grad-hover:linear-gradient(180deg, #4480ff 0%, #225fe7 55%, #114ed3 100%);--mh-primary-lip:#1042ae;--mh-lip-pad:3px;--mh-seg-active-bg:var(--mh-raised-grad);--mh-seg-active-ink:#0f172a;--mh-font-display:"Bricolage Grotesque";--mh-font-body:"Figtree";--mh-font-mono:"Geist Mono";--mh-font-base:14px;--mh-focus-ring:0 0 0 2px var(--mh-paper),0 0 0 4px var(--mh-ink);--mh-selected-ring:0 0 0 2px var(--mh-surface),0 0 0 4px var(--mh-accent);--mh-scene-card-bg:var(--mh-surface);--mh-scene-card-sub:var(--mh-well);--mh-scene-card-edge:var(--mh-line);--mh-scene-accent:var(--mh-accent);--mh-scene-accent-soft:var(--mh-accent-soft);--mh-scene-ink:var(--mh-ink-2);--mh-r-sm:7px;--mh-r-md:10px;--mh-r-lg:16px;--mh-r-xl:24px;--mh-ctrl-sm:32px;--mh-ctrl-md:36px;--mh-ctrl-lg:44px;--mh-ctrl-font-sm:12.5px;--mh-ctrl-font-md:14px;--mh-ctrl-font-lg:15px;--mh-ease:cubic-bezier(0.34,1.56,0.64,1);--mh-raised-grad:linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);--mh-knob-grad:radial-gradient(circle at 36% 28%, #ffffff 0%, #ffffff 38%, #f5f8fc 70%, #dfe6ef 100%);--mh-sh-rgb:15, 23, 42;--mh-panel-lip:#f0f3f7;--mh-shadow-tray:inset 0 0 0 1px rgba(var(--mh-sh-rgb),.045);--mh-shadow-well:inset 0 1px 2px rgba(var(--mh-sh-rgb),.11),inset 0 0 0 1px rgba(var(--mh-sh-rgb),.04),inset 0 -1px 0 rgba(255,255,255,.9);--mh-shadow-socket:inset 0 1px 2px rgba(var(--mh-sh-rgb),.22),inset 0 0 0 1px rgba(var(--mh-sh-rgb),.06),inset 0 -1px 0 rgba(255,255,255,.9);--mh-shadow-raised:inset 0 1px 0 #fff,inset 0 -2px 0 var(--mh-line),0 0 0 1px rgba(var(--mh-sh-rgb),.05),0 1px 1px rgba(var(--mh-sh-rgb),.04),0 2px 3px rgba(var(--mh-sh-rgb),.05),0 6px 8px -4px rgba(var(--mh-sh-rgb),.1);--mh-shadow-raised-hover:inset 0 1px 0 #fff,inset 0 -2px 0 var(--mh-line),0 0 0 1px rgba(var(--mh-sh-rgb),.06),0 2px 3px rgba(var(--mh-sh-rgb),.05),0 5px 8px -2px rgba(var(--mh-sh-rgb),.08),0 12px 16px -6px rgba(var(--mh-sh-rgb),.14);--mh-shadow-pressed:inset 0 1px 2px rgba(var(--mh-sh-rgb),.18),inset 0 0 0 1px rgba(var(--mh-sh-rgb),.06);--mh-shadow-card:inset 0 -2px 0 var(--mh-panel-lip),0 0 0 1px rgba(var(--mh-sh-rgb),.04),0 1px 1px rgba(var(--mh-sh-rgb),.03),0 3px 5px rgba(var(--mh-sh-rgb),.04),0 10px 18px -8px rgba(var(--mh-sh-rgb),.08),0 26px 40px -22px rgba(var(--mh-sh-rgb),.16);--mh-shadow-float:inset 0 1px 0 #fff,0 0 0 1px rgba(var(--mh-sh-rgb),.05),0 2px 4px rgba(var(--mh-sh-rgb),.06),0 8px 16px -4px rgba(var(--mh-sh-rgb),.12),0 24px 44px -16px rgba(var(--mh-sh-rgb),.24);--mh-shadow-modal:0 0 0 1px rgba(var(--mh-sh-rgb),.05),0 8px 20px rgba(var(--mh-sh-rgb),.12),0 44px 100px -24px rgba(var(--mh-sh-rgb),.38);--mh-shadow-knob:0 0 0 .5px rgba(var(--mh-sh-rgb),.08),0 1px 1px rgba(var(--mh-sh-rgb),.1),0 2px 4px rgba(var(--mh-sh-rgb),.14),0 5px 8px -3px rgba(var(--mh-sh-rgb),.16);--mh-p-contact:rgba(20, 57, 136, 0.22);--mh-p-mid:rgba(17, 78, 211, 0.28);--mh-p-glow:rgba(17, 78, 211, 0.42);--mh-p-press:rgba(14, 41, 99, 0.32);--mh-shadow-primary:inset 0 1px 0 rgba(255,255,255,.36),inset 0 -3px 0 var(--mh-primary-lip),0 1px 1px var(--mh-p-contact),0 3px 5px -1px var(--mh-p-mid),0 9px 14px -6px var(--mh-p-glow);--mh-shadow-primary-hover:inset 0 1px 0 rgba(255,255,255,.44),inset 0 -3px 0 var(--mh-primary-lip),0 2px 3px var(--mh-p-contact),0 5px 8px -1px var(--mh-p-mid),0 11px 18px -5px var(--mh-p-glow);--mh-shadow-primary-pressed:inset 0 1px 0 rgba(255,255,255,.18),inset 0 -1px 0 var(--mh-primary-lip),inset 0 2px 4px var(--mh-p-press),0 1px 2px var(--mh-p-contact);--mh-shadow-danger:inset 0 1px 0 #ffffff, inset 0 -2px 0 rgba(185, 28, 28, 0.18), 0 0 0 1px rgba(185, 28, 28, 0.08), 0 1px 1px rgba(185, 28, 28, 0.08), 0 5px 8px -4px rgba(185, 28, 28, 0.24);--mh-shadow-danger-pressed:inset 0 1px 2px rgba(185, 28, 28, 0.22), inset 0 0 0 1px rgba(185, 28, 28, 0.12);--mh-scene-shadow:rgba(15, 23, 42, 0.08);--mh-scene-glass-fill:rgba(255, 255, 255, 0.78);--mh-scene-glass-edge:rgba(255, 255, 255, 0.94);--mh-scene-accent-lip:#1042ae;--mh-info:#1957bb;--mh-info-soft:#0076b31f;--mh-success:#056947;--mh-success-soft:#15805821;--mh-warning:#904b00;--mh-warning-soft:#d9770626;--mh-danger:#b21115;--mh-danger-fill:#dc2626;--mh-danger-soft:#dc26261f;--mh-danger-soft-solid:#fee8e8}
@media (prefers-color-scheme:dark){:root:where(:not([data-theme="light"])){color-scheme:dark;--mh-paper:#0e1525;--mh-tray:#121b2f;--mh-surface:#162138;--mh-float:#1e2c48;--mh-well:#0a101d;--mh-well-hover:#121b2e;--mh-socket:#060a12;--mh-inverted:#f8fafc;--mh-on-inverted:#0e1525;--mh-line:#283856;--mh-line-strong:#687da3;--mh-card-hairline:rgba(255, 255, 255, 0.065);--mh-ink:#f8fafc;--mh-ink-2:#cbd5e1;--mh-ink-3:#a3b4cc;--mh-ink-disabled:#5c6f8e;--mh-accent:#82adff;--mh-on-accent:#14110f;--mh-accent-text:#91b7ff;--mh-accent-muted:#82adff33;--mh-accent-soft:#101e3b;--mh-primary-grad:linear-gradient(180deg, #326ff2 0%, #225fe7 40%, #114ed3 100%);--mh-primary-grad-hover:linear-gradient(180deg, #4480ff 0%, #225fe7 55%, #114ed3 100%);--mh-primary-lip:#1042ae;--mh-lip-pad:3px;--mh-seg-active-bg:var(--mh-raised-grad);--mh-seg-active-ink:#f8fafc;--mh-raised-grad:linear-gradient(180deg, #223150 0%, #1b2842 100%);--mh-knob-grad:radial-gradient(circle at 36% 28%, #ffffff 0%, #f1f5f9 40%, #cbd5e1 72%, #94a3b8 100%);--mh-shadow-tray:inset 0 0 0 1px rgba(255, 255, 255, 0.045);--mh-shadow-well:inset 0 1px 2px rgba(0, 0, 0, 0.60), inset 0 0 0 1px rgba(0, 0, 0, 0.25), inset 0 -1px 0 rgba(255, 255, 255, 0.08);--mh-shadow-socket:inset 0 1px 2px rgba(0, 0, 0, 0.72), inset 0 0 0 1px rgba(255, 255, 255, 0.05), inset 0 -1px 0 rgba(255, 255, 255, 0.14);--mh-shadow-raised:inset 0 1px 0 rgba(255, 255, 255, 0.10), inset 0 -2px 0 rgba(0, 0, 0, 0.34), 0 0 0 1px rgba(255, 255, 255, 0.05), 0 1px 2px rgba(0, 0, 0, 0.320), 0 2px 4px rgba(0, 0, 0, 0.280), 0 5px 9px -3px rgba(0, 0, 0, 0.400);--mh-shadow-raised-hover:inset 0 1px 0 rgba(255, 255, 255, 0.14), inset 0 -2px 0 rgba(0, 0, 0, 0.34), 0 0 0 1px rgba(255, 255, 255, 0.08), 0 2px 3px rgba(0, 0, 0, 0.360), 0 5px 9px -2px rgba(0, 0, 0, 0.360), 0 10px 14px -4px rgba(0, 0, 0, 0.500);--mh-shadow-pressed:inset 0 1px 3px rgba(0, 0, 0, 0.56), inset 0 0 0 1px rgba(255, 255, 255, 0.05);--mh-shadow-card:inset 0 1px 0 rgba(255, 255, 255, 0.07), 0 0 0 1px rgba(255, 255, 255, 0.05), 0 2px 4px rgba(0, 0, 0, 0.300), 0 6px 12px -4px rgba(0, 0, 0, 0.350), 0 14px 28px -10px rgba(0, 0, 0, 0.500), 0 30px 48px -24px rgba(0, 0, 0, 0.600);--mh-shadow-float:inset 0 1px 0 rgba(255, 255, 255, 0.09), 0 0 0 1px rgba(255, 255, 255, 0.06), 0 2px 6px rgba(0, 0, 0, 0.360), 0 8px 18px -4px rgba(0, 0, 0, 0.480), 0 20px 48px -14px rgba(0, 0, 0, 0.680);--mh-shadow-modal:inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 0 0 1px rgba(255, 255, 255, 0.06), 0 8px 20px rgba(0, 0, 0, 0.500), 0 44px 100px -24px rgba(0, 0, 0, 0.720);--mh-shadow-knob:0 0 0 0.5px rgba(0, 0, 0, 0.35), 0 1px 2px rgba(0, 0, 0, 0.500), 0 2px 4px rgba(0, 0, 0, 0.420), 0 4px 7px -2px rgba(0, 0, 0, 0.450);--mh-p-mid:rgba(17, 78, 211, 0.28);--mh-p-glow:rgba(17, 78, 211, 0.42);--mh-shadow-primary:inset 0 1px 0 rgba(255,255,255,.32),inset 0 -3px 0 var(--mh-primary-lip),0 1px 2px rgba(0,0,0,.45),0 3px 6px -1px var(--mh-p-mid),0 9px 16px -6px var(--mh-p-glow);--mh-shadow-primary-hover:inset 0 1px 0 rgba(255,255,255,.4),inset 0 -3px 0 var(--mh-primary-lip),0 2px 4px rgba(0,0,0,.48),0 5px 9px -1px var(--mh-p-mid),0 11px 20px -5px var(--mh-p-glow);--mh-shadow-primary-pressed:inset 0 1px 0 rgba(255,255,255,.16),inset 0 -1px 0 var(--mh-primary-lip),inset 0 2px 4px rgba(0,0,0,.45),0 1px 2px rgba(0,0,0,.45);--mh-shadow-danger:inset 0 1px 0 rgba(255, 255, 255, 0.08), inset 0 -2px 0 rgba(0, 0, 0, 0.38), 0 0 0 1px rgba(248, 113, 113, 0.18), 0 1px 2px rgba(0, 0, 0, 0.35), 0 5px 10px -4px rgba(0, 0, 0, 0.45);--mh-shadow-danger-pressed:inset 0 1px 3px rgba(0, 0, 0, 0.55), inset 0 0 0 1px rgba(248, 113, 113, 0.18);--mh-scene-shadow:rgba(0, 0, 0, 0.38);--mh-scene-glass-fill:#1e2c48c7;--mh-scene-glass-edge:rgba(255, 255, 255, 0.14);--mh-scene-accent-lip:#114ed3;--mh-info:#7cb3ff;--mh-info-soft:#38bdf82e;--mh-success:#5cd6a9;--mh-success-soft:#4ade802e;--mh-warning:#ffb562;--mh-warning-soft:#fbbf242e;--mh-danger:#ff8b82;--mh-danger-fill:#f87171;--mh-danger-soft:#f871712e;--mh-danger-soft-solid:#31141d}}
:root:where([data-theme="dark"]){color-scheme:dark;--mh-paper:#0e1525;--mh-tray:#121b2f;--mh-surface:#162138;--mh-float:#1e2c48;--mh-well:#0a101d;--mh-well-hover:#121b2e;--mh-socket:#060a12;--mh-inverted:#f8fafc;--mh-on-inverted:#0e1525;--mh-line:#283856;--mh-line-strong:#687da3;--mh-card-hairline:rgba(255, 255, 255, 0.065);--mh-ink:#f8fafc;--mh-ink-2:#cbd5e1;--mh-ink-3:#a3b4cc;--mh-ink-disabled:#5c6f8e;--mh-accent:#82adff;--mh-on-accent:#14110f;--mh-accent-text:#91b7ff;--mh-accent-muted:#82adff33;--mh-accent-soft:#101e3b;--mh-primary-grad:linear-gradient(180deg, #326ff2 0%, #225fe7 40%, #114ed3 100%);--mh-primary-grad-hover:linear-gradient(180deg, #4480ff 0%, #225fe7 55%, #114ed3 100%);--mh-primary-lip:#1042ae;--mh-lip-pad:3px;--mh-seg-active-bg:var(--mh-raised-grad);--mh-seg-active-ink:#f8fafc;--mh-raised-grad:linear-gradient(180deg, #223150 0%, #1b2842 100%);--mh-knob-grad:radial-gradient(circle at 36% 28%, #ffffff 0%, #f1f5f9 40%, #cbd5e1 72%, #94a3b8 100%);--mh-shadow-tray:inset 0 0 0 1px rgba(255, 255, 255, 0.045);--mh-shadow-well:inset 0 1px 2px rgba(0, 0, 0, 0.60), inset 0 0 0 1px rgba(0, 0, 0, 0.25), inset 0 -1px 0 rgba(255, 255, 255, 0.08);--mh-shadow-socket:inset 0 1px 2px rgba(0, 0, 0, 0.72), inset 0 0 0 1px rgba(255, 255, 255, 0.05), inset 0 -1px 0 rgba(255, 255, 255, 0.14);--mh-shadow-raised:inset 0 1px 0 rgba(255, 255, 255, 0.10), inset 0 -2px 0 rgba(0, 0, 0, 0.34), 0 0 0 1px rgba(255, 255, 255, 0.05), 0 1px 2px rgba(0, 0, 0, 0.320), 0 2px 4px rgba(0, 0, 0, 0.280), 0 5px 9px -3px rgba(0, 0, 0, 0.400);--mh-shadow-raised-hover:inset 0 1px 0 rgba(255, 255, 255, 0.14), inset 0 -2px 0 rgba(0, 0, 0, 0.34), 0 0 0 1px rgba(255, 255, 255, 0.08), 0 2px 3px rgba(0, 0, 0, 0.360), 0 5px 9px -2px rgba(0, 0, 0, 0.360), 0 10px 14px -4px rgba(0, 0, 0, 0.500);--mh-shadow-pressed:inset 0 1px 3px rgba(0, 0, 0, 0.56), inset 0 0 0 1px rgba(255, 255, 255, 0.05);--mh-shadow-card:inset 0 1px 0 rgba(255, 255, 255, 0.07), 0 0 0 1px rgba(255, 255, 255, 0.05), 0 2px 4px rgba(0, 0, 0, 0.300), 0 6px 12px -4px rgba(0, 0, 0, 0.350), 0 14px 28px -10px rgba(0, 0, 0, 0.500), 0 30px 48px -24px rgba(0, 0, 0, 0.600);--mh-shadow-float:inset 0 1px 0 rgba(255, 255, 255, 0.09), 0 0 0 1px rgba(255, 255, 255, 0.06), 0 2px 6px rgba(0, 0, 0, 0.360), 0 8px 18px -4px rgba(0, 0, 0, 0.480), 0 20px 48px -14px rgba(0, 0, 0, 0.680);--mh-shadow-modal:inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 0 0 1px rgba(255, 255, 255, 0.06), 0 8px 20px rgba(0, 0, 0, 0.500), 0 44px 100px -24px rgba(0, 0, 0, 0.720);--mh-shadow-knob:0 0 0 0.5px rgba(0, 0, 0, 0.35), 0 1px 2px rgba(0, 0, 0, 0.500), 0 2px 4px rgba(0, 0, 0, 0.420), 0 4px 7px -2px rgba(0, 0, 0, 0.450);--mh-p-mid:rgba(17, 78, 211, 0.28);--mh-p-glow:rgba(17, 78, 211, 0.42);--mh-shadow-primary:inset 0 1px 0 rgba(255,255,255,.32),inset 0 -3px 0 var(--mh-primary-lip),0 1px 2px rgba(0,0,0,.45),0 3px 6px -1px var(--mh-p-mid),0 9px 16px -6px var(--mh-p-glow);--mh-shadow-primary-hover:inset 0 1px 0 rgba(255,255,255,.4),inset 0 -3px 0 var(--mh-primary-lip),0 2px 4px rgba(0,0,0,.48),0 5px 9px -1px var(--mh-p-mid),0 11px 20px -5px var(--mh-p-glow);--mh-shadow-primary-pressed:inset 0 1px 0 rgba(255,255,255,.16),inset 0 -1px 0 var(--mh-primary-lip),inset 0 2px 4px rgba(0,0,0,.45),0 1px 2px rgba(0,0,0,.45);--mh-shadow-danger:inset 0 1px 0 rgba(255, 255, 255, 0.08), inset 0 -2px 0 rgba(0, 0, 0, 0.38), 0 0 0 1px rgba(248, 113, 113, 0.18), 0 1px 2px rgba(0, 0, 0, 0.35), 0 5px 10px -4px rgba(0, 0, 0, 0.45);--mh-shadow-danger-pressed:inset 0 1px 3px rgba(0, 0, 0, 0.55), inset 0 0 0 1px rgba(248, 113, 113, 0.18);--mh-scene-shadow:rgba(0, 0, 0, 0.38);--mh-scene-glass-fill:#1e2c48c7;--mh-scene-glass-edge:rgba(255, 255, 255, 0.14);--mh-scene-accent-lip:#114ed3;--mh-info:#7cb3ff;--mh-info-soft:#38bdf82e;--mh-success:#5cd6a9;--mh-success-soft:#4ade802e;--mh-warning:#ffb562;--mh-warning-soft:#fbbf242e;--mh-danger:#ff8b82;--mh-danger-fill:#f87171;--mh-danger-soft:#f871712e;--mh-danger-soft-solid:#31141d}
*,*::before,*::after{box-sizing:border-box}
:root{scrollbar-color:var(--mh-line-strong) transparent}
*{scrollbar-width:thin}
:root[data-density="compact"]{--mh-ctrl-sm:28px;--mh-ctrl-md:32px;--mh-ctrl-lg:40px}
:root[data-motion="calm"]{--mh-ease:cubic-bezier(0.22,1,0.36,1)}
:root[data-lip="subtle"]{--mh-lip-pad:2px}
:root[data-lip="flat"]{--mh-lip-pad:0px}
:root[data-well="bordered"]{--mh-shadow-well:inset 0 0 0 1px var(--mh-line-strong);--mh-shadow-tray:inset 0 0 0 1px var(--mh-line)}
html,body{margin:0;min-height:100%;background:var(--mh-paper);color:var(--mh-ink);font:400 var(--mh-font-base,14px)/1.5 var(--mh-font-body,"Figtree"),ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased}
h1,h2,h3,h4,p{margin:0}
p,li,dd,figcaption{text-wrap:pretty}
button,input,select,textarea{font:inherit;color:inherit}
button>svg,a>svg{flex-shrink:0}
.mh-sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.mh-display,.mh-h1,.mh-h2,.mh-h3{font-family:var(--mh-font-display,"Bricolage Grotesque"),var(--mh-font-body,"Figtree"),ui-sans-serif,system-ui,sans-serif;letter-spacing:-0.025em;text-wrap:balance}
.mh-display{font-size:clamp(28px,4vw,42px);line-height:1.12;font-weight:700;letter-spacing:-0.03em}
.mh-h1{font-size:26px;line-height:1.22;font-weight:700}
.mh-h2{font-size:19px;line-height:1.26;font-weight:600}
.mh-h3{font-size:15px;line-height:1.34;font-weight:600}
.mh-muted{color:var(--mh-ink-3);font-size:13px}
.mh-mono{font-family:var(--mh-font-mono,"Geist Mono"),ui-monospace,"SFMono-Regular",Menlo,monospace;font-variant-numeric:tabular-nums;font-size:12px}
.mh-code{font:500 0.88em/1.25 var(--mh-font-mono,"Geist Mono"),monospace;padding:1px 5px;border-radius:5px;background:var(--mh-well);box-shadow:var(--mh-shadow-tray);color:var(--mh-ink)}
.mh-blockquote{margin:0;padding:12px 14px 12px 16px;border-left:3.5px solid var(--mh-accent);border-radius:4px var(--mh-r-md) var(--mh-r-md) 4px;background:var(--mh-tray);color:var(--mh-ink)}
details.mh-disclosure{border-radius:var(--mh-r-md);border:0;background:var(--mh-tray);box-shadow:var(--mh-shadow-tray);padding:10px 14px}
details.mh-disclosure>summary{cursor:pointer;font-family:var(--mh-font-display,"Bricolage Grotesque"),sans-serif;font-weight:600;list-style:none}
details.mh-disclosure>summary::-webkit-details-marker{display:none}
.mh-kbd{display:inline-flex;align-items:center;padding:3px 7px;border-radius:6px;background:var(--mh-raised-grad);box-shadow:var(--mh-shadow-raised);border:0;font:600 11px/1 var(--mh-font-mono,"Geist Mono"),monospace;color:var(--mh-ink-2)}

/* Layout & Zero-Outer-Scroll Studio Shell */
.mh-app-frame{min-height:100dvh;display:flex;flex-direction:column}
.mh-container{max-width:1160px;width:100%;margin:0 auto;padding:24px}
.mh-topbar{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:52px;padding:8px 20px;background:var(--mh-surface);box-shadow:0 1px 0 var(--mh-card-hairline);position:sticky;top:0;z-index:20}
.mh-shell{flex:1 1 auto;min-height:0;display:grid;grid-template-columns:236px minmax(0,1fr)}
.mh-sidebar{background:var(--mh-tray);box-shadow:inset -1px 0 0 var(--mh-card-hairline);padding:14px;display:flex;flex-direction:column;gap:4px;min-height:0;overflow-y:auto}
.mh-main{padding:24px;min-width:0;min-height:0}
.mh-studio-shell{height:100dvh;display:flex;flex-direction:column;width:100%;min-width:0;background:var(--mh-paper);overflow:hidden}
.mh-studio-topbar{flex:none;display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:48px;max-height:52px;padding:6px 14px;background:var(--mh-surface);box-shadow:0 1px 0 var(--mh-card-hairline);z-index:20}
.mh-studio-body{flex:1 1 auto;min-height:0;min-width:0;display:flex;align-items:stretch}
.mh-studio-rail{flex:none;width:272px;min-height:0;display:flex;flex-direction:column;background:var(--mh-tray);box-shadow:inset -1px 0 0 var(--mh-card-hairline)}
.mh-studio-rail.is-end{width:308px;box-shadow:inset 1px 0 0 var(--mh-card-hairline)}
.mh-studio-rail[hidden]{display:none!important}
.mh-studio-stage{flex:1 1 auto;min-width:0;min-height:0;padding:18px;box-sizing:border-box;overflow:auto;background:var(--mh-paper)}
.mh-studio-stage[data-stage-padding="flush"],.mh-studio-stage:has(>.mh-canvas-stage:only-child){padding:0}
.mh-studio-statusbar{flex:none;min-height:30px;padding:4px 14px;display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;color:var(--mh-ink-2);background:var(--mh-tray);box-shadow:inset 0 1px 0 var(--mh-card-hairline)}
.mh-scroll-body{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;border-radius:0}
.mh-panel-toggle{width:var(--mh-ctrl-sm,32px);height:var(--mh-ctrl-sm,32px);padding:0;border:0;border-radius:var(--mh-r-sm);background:transparent;color:var(--mh-ink-2);display:inline-grid;place-items:center;cursor:pointer;transition:background-color 140ms ease,color 140ms ease}
.mh-panel-toggle:hover:not(:disabled){background:var(--mh-well);color:var(--mh-ink)}
.mh-stack{display:flex;flex-direction:column;gap:14px}
.mh-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.mh-between{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.mh-grid-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.mh-grid-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
.mh-grid-4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
.mh-divider{height:1px;background:var(--mh-line);border:0;margin:8px 0}

/* 7-Role Tactile Surfaces (Borderless Tone Steps + Feathered Elevation) */
.mh-card{min-width:0;max-width:100%;background:var(--mh-surface);border:0;border-radius:var(--mh-r-lg);box-shadow:var(--mh-shadow-card);padding:18px}
.mh-card .mh-card,.mh-tray{background:var(--mh-tray);border:0;border-radius:var(--mh-r-md);padding:12px;box-shadow:var(--mh-shadow-tray)}
.mh-well{background:var(--mh-well);border:0;box-shadow:var(--mh-shadow-well);border-radius:var(--mh-r-md);padding:12px}
.mh-swatch-row{display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:6px 6px 8px}

/* Silky-Smooth Tactile Push Buttons */
.mh-btn{height:var(--mh-ctrl-md,36px);padding:0 15px;border:0;border-radius:var(--mh-r-md);display:inline-flex;align-items:center;justify-content:center;gap:7px;font-size:var(--mh-ctrl-font-md,14px);line-height:1.2;font-weight:600;white-space:nowrap;cursor:pointer;text-decoration:none;transition:transform 150ms var(--mh-ease),box-shadow 150ms ease,background-image 150ms ease,background-color 150ms ease}
.mh-btn-sm{height:var(--mh-ctrl-sm,32px);padding:0 12px;font-size:var(--mh-ctrl-font-sm,12.5px)}
.mh-btn-lg{height:var(--mh-ctrl-lg,44px);padding:0 19px;font-size:var(--mh-ctrl-font-lg,15px);border-radius:calc(var(--mh-r-md) + 2px)}
.mh-btn-primary{color:var(--mh-on-accent,#fff);background-color:var(--mh-accent);background-image:var(--mh-primary-grad);box-shadow:var(--mh-shadow-primary);padding-bottom:var(--mh-lip-pad,3px)}
.mh-btn-primary:hover:not(:disabled){background-image:var(--mh-primary-grad-hover);box-shadow:var(--mh-shadow-primary-hover)}
.mh-btn-primary:active:not(:disabled){transform:translateY(1.5px);padding-bottom:min(var(--mh-lip-pad,1px),1px);box-shadow:var(--mh-shadow-primary-pressed);transition-duration:80ms}
.mh-btn-secondary{color:var(--mh-ink);background-color:var(--mh-surface);background-image:var(--mh-raised-grad);box-shadow:var(--mh-shadow-raised);padding-bottom:min(var(--mh-lip-pad,2px),2px)}
.mh-btn-secondary:hover:not(:disabled){box-shadow:var(--mh-shadow-raised-hover)}
.mh-btn-secondary:active:not(:disabled){transform:translateY(1px);padding-bottom:0;box-shadow:var(--mh-shadow-pressed);transition-duration:80ms}
.mh-btn-ghost{background:transparent;color:var(--mh-ink-2)}
.mh-btn-ghost:hover:not(:disabled){background:var(--mh-well);color:var(--mh-ink)}
.mh-btn-danger{color:var(--mh-danger);background:var(--mh-danger-soft-solid);box-shadow:var(--mh-shadow-danger);padding-bottom:min(var(--mh-lip-pad,2px),2px)}
.mh-btn-danger:active:not(:disabled){transform:translateY(1px);padding-bottom:0;box-shadow:var(--mh-shadow-danger-pressed);transition-duration:80ms}
@media (hover:hover) and (prefers-reduced-motion:no-preference){.mh-btn-primary:hover:not(:disabled),.mh-btn-secondary:hover:not(:disabled),.mh-btn-danger:hover:not(:disabled){transform:translateY(-1px)}}
.mh-btn:disabled{opacity:.48;cursor:default;transform:none}
.mh-icon-btn{width:var(--mh-ctrl-md,36px);height:var(--mh-ctrl-md,36px);padding:0;padding-bottom:2px;border-radius:var(--mh-r-md);display:inline-grid;place-items:center;border:0;background:var(--mh-raised-grad);box-shadow:var(--mh-shadow-raised);color:var(--mh-ink);cursor:pointer}
.mh-icon-btn.is-ghost{background:transparent;box-shadow:none;padding-bottom:0;color:var(--mh-ink-2)}
.mh-icon-btn.is-ghost:hover:not(:disabled){background:var(--mh-well);color:var(--mh-ink)}

/* Focus != Selection: Neutral High-Contrast Ink Focus Ring, Brand Accent Selection Ring */
.mh-btn:focus-visible,.mh-icon-btn:focus-visible,.mh-panel-toggle:focus-visible,.mh-seg button:focus-visible,.mh-choice:focus-visible,.mh-chip:focus-visible,.mh-switch:focus-visible,.mh-check:focus-visible,.mh-radio:focus-visible,.mh-range:focus-visible,.mh-tab:focus-visible,.mh-swatch:focus-visible,.mh-swatch-choice:focus-visible,.mh-nav-item:focus-visible,.mh-anchor-grid button:focus-visible,.mh-cv-item:focus-visible,.mh-split-item:focus-visible,details.mh-disclosure>summary:focus-visible{outline:2px solid var(--mh-ink);outline-offset:2px}

/* Borderless Recessed-Well Form Controls + Custom Select Chevron + Socket Check/Radio/Range */
.mh-field{display:flex;flex-direction:column;gap:6px;min-width:0}
.mh-label{font-size:var(--mh-ctrl-font-sm,12.5px);font-weight:600;color:var(--mh-ink-2);display:flex;align-items:center;justify-content:space-between;gap:8px}
.mh-input,.mh-select,.mh-textarea{width:100%;min-width:0;border:0;outline:none;border-radius:var(--mh-r-md);background-color:var(--mh-well);box-shadow:var(--mh-shadow-well);color:var(--mh-ink);font-size:var(--mh-ctrl-font-md,14px);transition:box-shadow 140ms ease}
.mh-input{height:var(--mh-ctrl-md,36px);padding:0 12px}
.mh-select{height:var(--mh-ctrl-md,36px);padding:0 36px 0 12px;appearance:none;-webkit-appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 11px center;background-size:15px 15px;cursor:pointer}
.mh-select option{background-color:var(--mh-float);color:var(--mh-ink)}
.mh-textarea{min-height:84px;padding:9px 12px;resize:vertical;overscroll-behavior-y:auto}
.mh-input::placeholder,.mh-textarea::placeholder{color:var(--mh-ink-3)}
.mh-input:focus-visible,.mh-select:focus-visible,.mh-textarea:focus-visible{box-shadow:var(--mh-shadow-well),0 0 0 2px var(--mh-ink)}
.mh-input[aria-invalid="true"],.mh-select[aria-invalid="true"],.mh-textarea[aria-invalid="true"]{box-shadow:var(--mh-shadow-well),0 0 0 1.5px var(--mh-danger)}
.mh-check-row{display:inline-flex;align-items:center;gap:8px;font-size:13.5px;cursor:pointer}
input[type="checkbox"].mh-check,input[type="radio"].mh-radio{appearance:none;-webkit-appearance:none;width:18px;height:18px;margin:0;flex:none;border:0;background-color:var(--mh-socket);box-shadow:var(--mh-shadow-socket);display:inline-grid;place-items:center;cursor:pointer;transition:background-color 140ms ease,box-shadow 140ms ease}
input[type="checkbox"].mh-check{border-radius:5px}
input[type="radio"].mh-radio{border-radius:999px}
input[type="checkbox"].mh-check:checked,input[type="radio"].mh-radio:checked{background-color:var(--mh-accent);background-image:var(--mh-primary-grad);box-shadow:inset 0 1px 0 rgba(255,255,255,.36),inset 0 -2px 0 var(--mh-primary-lip)}
input[type="checkbox"].mh-check:checked::after{content:"";width:5px;height:9px;border:solid var(--mh-on-accent,#fff);border-width:0 2px 2px 0;transform:rotate(45deg) translate(-0.5px,-1px)}
input[type="radio"].mh-radio:checked::after{content:"";width:7px;height:7px;border-radius:999px;background:var(--mh-on-accent,#fff)}
input[type="range"].mh-range{appearance:none;-webkit-appearance:none;width:100%;height:7px;margin:8px 0;border-radius:999px;background:var(--mh-socket);box-shadow:var(--mh-shadow-socket);cursor:pointer}
input[type="range"].mh-range::-webkit-slider-thumb{appearance:none;-webkit-appearance:none;width:20px;height:20px;border-radius:999px;border:0;background:var(--mh-knob-grad);box-shadow:var(--mh-shadow-knob);transition:transform 120ms var(--mh-ease)}
input[type="range"].mh-range::-moz-range-thumb{width:20px;height:20px;border-radius:999px;border:0;background:var(--mh-knob-grad);box-shadow:var(--mh-shadow-knob)}
input[type="range"].mh-range:hover::-webkit-slider-thumb{transform:scale(1.07)}

/* Single-Row Segmented Control (role="radiogroup" + role="radio" aria-checked), Switch, Chip & Swatch */
.mh-seg{display:inline-flex;flex-wrap:nowrap;align-items:center;gap:2px;padding:3px;max-width:100%;overflow-x:auto;scrollbar-width:none;border-radius:var(--mh-r-md);background:var(--mh-well);box-shadow:var(--mh-shadow-well)}
.mh-seg::-webkit-scrollbar{display:none}
.mh-seg button{flex:none;height:calc(var(--mh-ctrl-md,36px) - 6px);padding:0 12px;border:0;border-radius:var(--mh-r-sm);background:transparent;color:var(--mh-ink-2);font-size:var(--mh-ctrl-font-md,14px);font-weight:600;white-space:nowrap;cursor:pointer}
.mh-seg button[aria-checked="true"],.mh-seg button.is-active{background:var(--mh-seg-active-bg,var(--mh-raised-grad));color:var(--mh-seg-active-ink,var(--mh-ink));box-shadow:var(--mh-shadow-raised)}
.mh-chip-row-scroll{display:flex;flex-wrap:nowrap;align-items:center;gap:7px;width:100%;max-width:100%;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:none;padding:2px 0}
.mh-chip-row-scroll::-webkit-scrollbar{display:none}
.mh-chip{flex:none;height:var(--mh-ctrl-sm,32px);padding:0 12px;border:0;border-radius:999px;background:var(--mh-tray);box-shadow:var(--mh-shadow-tray);color:var(--mh-ink-2);font-size:12.5px;font-weight:600;white-space:nowrap;display:inline-flex;align-items:center;gap:6px;cursor:pointer;transition:background-color 140ms ease,box-shadow 140ms ease,color 140ms ease}
.mh-chip:hover:not(:disabled){background:var(--mh-well);color:var(--mh-ink)}
.mh-chip[aria-pressed="true"],.mh-chip.is-active{background:var(--mh-accent-soft);color:var(--mh-accent-text);box-shadow:inset 0 0 0 1.5px var(--mh-accent)}
.mh-switch{width:38px;height:22px;padding:0;border:0;border-radius:999px;background:var(--mh-socket);box-shadow:var(--mh-shadow-socket);position:relative;cursor:pointer;transition:background 180ms ease}
.mh-switch::after{content:"";position:absolute;top:2px;left:2px;width:18px;height:18px;border-radius:50%;background:var(--mh-knob-grad);box-shadow:var(--mh-shadow-knob);transition:transform 180ms var(--mh-ease)}
.mh-switch[aria-checked="true"],.mh-switch.is-on{background:var(--mh-primary-grad)}
.mh-switch[aria-checked="true"]::after,.mh-switch.is-on::after{transform:translateX(16px)}
.mh-swatch{width:30px;height:30px;border:0;border-radius:50%;position:relative;flex:none;cursor:pointer;box-shadow:inset 0 -2px 0 rgba(0,0,0,.16),inset 0 0 0 1px rgba(0,0,0,.08),0 2px 4px rgba(0,0,0,.15);transition:transform 140ms var(--mh-ease)}
.mh-swatch::after{content:"";position:absolute;left:21%;top:15%;width:34%;height:22%;border-radius:999px;background:rgba(255,255,255,.52);transform:rotate(-28deg);pointer-events:none}
.mh-swatch:hover{transform:scale(1.08)}
.mh-swatch.is-selected,.mh-swatch[aria-pressed="true"]{box-shadow:var(--mh-selected-ring)}
.mh-swatch-choice{display:inline-flex;align-items:center;gap:8px;padding:5px 10px 5px 6px;border:0;border-radius:var(--mh-r-md);background:var(--mh-tray);box-shadow:var(--mh-shadow-tray);color:var(--mh-ink);font-size:12.5px;font-weight:600;cursor:pointer}
.mh-swatch-choice[aria-pressed="true"],.mh-swatch-choice.is-selected{background:var(--mh-accent-soft);box-shadow:inset 0 0 0 2px var(--mh-accent)}

/* Calm Monochrome-to-Primary Visual Forms (.mh-choice-tiles, .mh-visual-tile, .mh-material-gem) */
.mh-choice-tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;width:100%;min-width:0}
.mh-choice-tiles[data-cols="1"]{grid-template-columns:minmax(0,1fr)}
.mh-choice-tiles[data-cols="3"]{grid-template-columns:repeat(3,minmax(0,1fr))}
.mh-choice-tiles[data-cols="4"]{grid-template-columns:repeat(4,minmax(0,1fr))}
.mh-choice-tiles[data-cols="auto"]{grid-template-columns:repeat(auto-fit,minmax(152px,1fr))}
.mh-choice{display:flex;flex-direction:column;align-items:flex-start;gap:8px;width:100%;min-width:0;padding:11px 12px;border:0;border-radius:var(--mh-r-lg);background:var(--mh-tray);box-shadow:var(--mh-shadow-tray);color:var(--mh-ink);text-align:left;cursor:pointer;transition:background-color 140ms ease,box-shadow 140ms ease}
.mh-choice:hover:not(:disabled):not([aria-checked="true"]){background:var(--mh-well)}
.mh-choice[aria-checked="true"],.mh-choice.is-active{background:var(--mh-accent-soft);box-shadow:inset 0 0 0 2px var(--mh-accent)}
.mh-choice-visual{display:inline-flex;color:var(--mh-ink-2);transition:color 140ms ease}
.mh-choice[aria-checked="true"] .mh-choice-visual,.mh-choice.is-active .mh-choice-visual{color:var(--mh-accent-text)}
.mh-choice-title{font-size:13px;font-weight:600;line-height:1.3;color:var(--mh-ink)}
.mh-choice-desc{font-size:12px;line-height:1.38;color:var(--mh-ink-2)}
.mh-visual-tile{display:block;width:88px;height:44px;max-width:100%}
.mh-material-gem{position:relative;display:inline-block;width:22px;height:22px;border-radius:999px;background:var(--mh-gem,var(--mh-accent));box-shadow:inset 0 -2px 3px rgba(0,0,0,.24),inset 0 0 0 1px rgba(0,0,0,.10),0 2px 4px rgba(0,0,0,.14)}
.mh-material-gem::after{content:"";position:absolute;left:20%;top:14%;width:36%;height:24%;border-radius:999px;background:rgba(255,255,255,.58);transform:rotate(-26deg)}

/* KPI Metric Card, Badges, Status Alerts, 2.5D Empty States, Dropzone, IconTile, Tabs, Table & Modals */
.mh-metric{min-width:0;max-width:100%;background:var(--mh-surface);border:0;border-radius:var(--mh-r-lg);box-shadow:var(--mh-shadow-card);padding:16px 18px;display:flex;flex-direction:column;gap:6px}
.mh-metric-value{font:700 28px/1.15 var(--mh-font-display,"Bricolage Grotesque"),sans-serif;letter-spacing:-0.03em;font-variant-numeric:tabular-nums}
.mh-badge{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:999px;font-size:11.5px;font-weight:600;white-space:nowrap;background:var(--mh-well);color:var(--mh-ink-2)}
.mh-badge-accent{background:var(--mh-accent-soft);color:var(--mh-accent-text)}
.mh-badge-info{background:var(--mh-info-soft);color:var(--mh-info)}
.mh-badge-success{background:var(--mh-success-soft);color:var(--mh-success)}
.mh-badge-warning{background:var(--mh-warning-soft);color:var(--mh-warning)}
.mh-badge-danger{background:var(--mh-danger-soft);color:var(--mh-danger)}
.mh-avatar{width:34px;height:34px;border-radius:999px;display:inline-grid;place-items:center;flex:none;font:700 12.5px/1 var(--mh-font-display,"Bricolage Grotesque"),sans-serif;background:var(--mh-accent-soft);color:var(--mh-accent-text);box-shadow:var(--mh-shadow-tray)}
.mh-icon-tile{width:40px;height:40px;border-radius:12px;display:inline-grid;place-items:center;flex:none;background-color:var(--mh-accent);background-image:var(--mh-primary-grad);color:var(--mh-on-accent,#fff);box-shadow:var(--mh-shadow-primary);overflow:hidden;transition:transform 150ms var(--mh-ease)}
.mh-icon-tile[data-size="sm"]{width:32px;height:32px;border-radius:9px}
.mh-icon-tile[data-size="lg"]{width:52px;height:52px;border-radius:15px}
.mh-icon-tile[data-tone="surface"]{background:var(--mh-raised-grad);color:var(--mh-accent-text);box-shadow:var(--mh-shadow-raised)}
.mh-icon-tile[data-motion="still"] svg *,.mh-icon-tile[data-motion="hover"] svg *{animation-play-state:paused}
.mh-icon-tile[data-motion="hover"]:hover,*:hover>.mh-icon-tile[data-motion="hover"]{transform:translateY(-1px) scale(1.03)}
.mh-icon-tile[data-motion="hover"]:hover svg *,*:hover>.mh-icon-tile[data-motion="hover"] svg *{animation-play-state:running}
.mh-progress{height:8px;width:100%;border-radius:999px;background:var(--mh-socket);box-shadow:var(--mh-shadow-socket);overflow:hidden}
.mh-progress-fill{height:100%;border-radius:999px;background:var(--mh-primary-grad);transition:width 220ms var(--mh-ease)}
.mh-stepper{display:flex;align-items:center;gap:10px;flex-wrap:wrap;list-style:none;margin:0;padding:0}
.mh-step{display:inline-flex;align-items:center;gap:7px;font-size:12.5px;font-weight:600;color:var(--mh-ink-3)}
.mh-step::before{content:attr(data-step);width:22px;height:22px;border-radius:999px;display:inline-grid;place-items:center;font:700 11px/1 var(--mh-font-mono,"Geist Mono"),monospace;background:var(--mh-well);color:var(--mh-ink-2)}
.mh-step.is-active{color:var(--mh-ink)}
.mh-step.is-active::before{background:var(--mh-accent);color:var(--mh-on-accent,#fff)}
.mh-step.is-done{color:var(--mh-success)}
.mh-step.is-done::before{content:"✓";background:var(--mh-success-soft);color:var(--mh-success)}
.mh-empty,.mh-empty-hero{padding:28px 20px;text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;border-radius:var(--mh-r-lg);border:0;background:transparent}
.mh-empty-compact{padding:14px 16px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:8px;border-radius:var(--mh-r-md);border:0;background:var(--mh-tray);box-shadow:var(--mh-shadow-tray)}
.mh-empty-scene,[data-mh-empty-scene]{display:flex;align-items:center;justify-content:center;width:100%;max-width:224px;margin:0 auto}
.mh-empty-scene svg,[data-mh-empty-scene] svg{display:block;width:100%;height:auto;overflow:visible}
.mh-empty-actions{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px;margin-top:2px}
.mh-dropzone{padding:22px 16px;text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;border-radius:var(--mh-r-lg);border:1.5px dashed var(--mh-line-strong);background:var(--mh-well);cursor:pointer;transition:border-color 140ms ease,background-color 140ms ease}
.mh-dropzone:hover,.mh-dropzone[data-dragover="true"]{border-color:var(--mh-accent);background:var(--mh-accent-soft)}
.mh-alert{padding:11px 14px;border-radius:var(--mh-r-md);background:var(--mh-info-soft);color:var(--mh-ink);font-size:13px;display:flex;gap:10px;align-items:flex-start}
.mh-alert-info{background:var(--mh-info-soft);color:var(--mh-ink)}
.mh-alert-success{background:var(--mh-success-soft);color:var(--mh-ink)}
.mh-alert-warning{background:var(--mh-warning-soft);color:var(--mh-ink)}
.mh-alert-danger{background:var(--mh-danger-soft);color:var(--mh-ink)}
.mh-tabs{display:flex;gap:18px;border-bottom:1px solid var(--mh-line);overflow-x:auto;scrollbar-width:none}
.mh-tabs::-webkit-scrollbar{display:none}
.mh-tab{height:var(--mh-ctrl-md,36px);padding:0 2px;border:0;background:transparent;color:var(--mh-ink-2);font-size:13px;font-weight:600;white-space:nowrap;position:relative;cursor:pointer}
.mh-tab[aria-selected="true"],.mh-tab.is-active{color:var(--mh-ink)}
.mh-tab[aria-selected="true"]::after,.mh-tab.is-active::after{content:"";position:absolute;left:0;right:0;bottom:-1px;height:2.5px;border-radius:999px;background:var(--mh-accent)}
.mh-table-scroll{width:100%;max-width:100%;overflow-x:auto;overscroll-behavior-x:contain;overscroll-behavior-y:auto}
.mh-table-wrap{overflow-x:auto;overscroll-behavior-x:contain;overscroll-behavior-y:auto;border-radius:var(--mh-r-lg);border:0;background:var(--mh-surface);box-shadow:var(--mh-shadow-card)}
.mh-table{width:100%;border-collapse:collapse;font-size:13px;font-variant-numeric:tabular-nums}
.mh-table th,.mh-table td{padding:10px 14px;text-align:left;border-bottom:1px solid var(--mh-line)}
.mh-table th{font-size:12px;font-weight:600;letter-spacing:-0.005em;color:var(--mh-ink-2);background:var(--mh-tray);border-bottom:1px solid var(--mh-line-strong);white-space:nowrap}
.mh-table tr:last-child td{border-bottom:0}
.mh-nav-item{height:var(--mh-ctrl-md,36px);padding:0 10px;border-radius:var(--mh-r-sm);display:flex;align-items:center;gap:9px;border:0;background:transparent;color:var(--mh-ink-2);font-size:13px;font-weight:600;cursor:pointer;text-decoration:none;width:100%;text-align:left}
.mh-nav-item:hover{background:var(--mh-well);color:var(--mh-ink)}
.mh-nav-item.is-active,.mh-nav-item[aria-current="page"]{background:var(--mh-accent-soft);color:var(--mh-accent-text)}
dialog.mh-modal{border:0;overscroll-behavior:contain;border-radius:var(--mh-r-xl);background:var(--mh-float);color:var(--mh-ink);box-shadow:var(--mh-shadow-modal);padding:22px;max-width:460px;width:calc(100% - 32px)}
dialog.mh-modal[open]:has(.mh-scroll-body){padding:0;overflow:hidden;display:flex;flex-direction:column;max-height:min(86dvh,720px)}
dialog.mh-modal::backdrop{background:rgba(15,12,10,.46);backdrop-filter:blur(3px)}
dialog.mh-drawer{border:0;margin:0 0 0 auto;max-height:100dvh;height:100dvh;max-width:440px;width:calc(100% - 40px);padding:20px;border-radius:var(--mh-r-xl) 0 0 var(--mh-r-xl);background:var(--mh-float);color:var(--mh-ink);box-shadow:var(--mh-shadow-modal);overscroll-behavior:contain}
dialog.mh-drawer[open]:has(.mh-scroll-body){padding:0;overflow:hidden;display:flex;flex-direction:column}
dialog.mh-drawer::backdrop{background:rgba(15,12,10,.36);backdrop-filter:blur(2px)}
.mh-modal-header{flex:none;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:16px 22px 12px;border-bottom:1px solid var(--mh-line)}
.mh-modal-body{padding:18px 22px}
.mh-modal-footer{flex:none;display:flex;align-items:center;justify-content:flex-end;flex-wrap:wrap;gap:8px;padding:12px 22px 16px;background:var(--mh-tray);border-top:1px solid var(--mh-line)}
dialog.mh-cmd-palette{border:0;padding:0;overflow:hidden;border-radius:var(--mh-r-xl);background:var(--mh-float);color:var(--mh-ink);box-shadow:var(--mh-shadow-modal);max-width:540px;width:calc(100% - 32px)}
dialog.mh-cmd-palette::backdrop{background:rgba(15,12,10,.42);backdrop-filter:blur(3px)}
.mh-cmd-input-row{display:flex;align-items:center;gap:10px;padding:12px 16px;border-bottom:1px solid var(--mh-line);color:var(--mh-ink-2)}
.mh-cmd-input{flex:1;min-width:0;border:0;outline:none;box-shadow:none;background:transparent;font:500 14.5px/1.4 var(--mh-font-body,"Figtree"),sans-serif;color:var(--mh-ink)}
.mh-cmd-list{padding:8px;display:flex;flex-direction:column;gap:2px;max-height:320px;overflow-y:auto;overscroll-behavior:contain}
.mh-cmd-group{font-size:11.5px;font-weight:600;letter-spacing:-0.005em;color:var(--mh-ink-2);padding:6px 10px 4px}
.mh-cmd-item{width:100%;min-height:40px;padding:8px 12px;border:0;border-radius:var(--mh-r-md);background:transparent;color:var(--mh-ink);display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:13.5px;font-weight:500;cursor:pointer;text-align:left}
.mh-cmd-item:hover,.mh-cmd-item.is-active,.mh-cmd-item[aria-selected="true"]{background:var(--mh-accent-soft);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--mh-accent) 24%,transparent)}
.mh-cmd-footer{display:flex;align-items:center;gap:16px;padding:9px 14px;font-size:12px;color:var(--mh-ink-2);background:var(--mh-tray);border-top:1px solid var(--mh-line)}
.mh-modal-vignette,[data-mh-vignette]{display:flex;align-items:center;justify-content:center;width:100%;padding:10px 16px 0;background:var(--mh-tray)}
.mh-modal-vignette svg,[data-mh-vignette] svg{display:block;width:100%;max-width:256px;height:auto;overflow:visible}
body:has(dialog[open]) :is(.mh-empty-scene svg *,[data-mh-empty-scene] svg *,.mh-icon-tile svg *){animation-play-state:paused!important}
.mh-toast-stack{position:fixed;right:18px;bottom:18px;z-index:99;display:flex;flex-direction:column;gap:8px;pointer-events:none;max-width:min(380px,calc(100vw - 32px))}
.mh-toast{pointer-events:auto;padding:10px 14px;border-radius:var(--mh-r-md);background:var(--mh-inverted);color:var(--mh-on-inverted);box-shadow:var(--mh-shadow-float);font-size:13px;font-weight:600;display:flex;align-items:center;justify-content:space-between;gap:12px}
.mh-split{display:inline-flex;align-items:stretch;position:relative}
.mh-split>.mh-btn:first-child{border-top-right-radius:0;border-bottom-right-radius:0}
.mh-split>.mh-btn:nth-child(2){border-top-left-radius:0;border-bottom-left-radius:0;padding-inline:9px;border-left:1px solid rgba(255,255,255,.24)}
.mh-split>.mh-btn-secondary:nth-child(2){border-left-color:var(--mh-line)}
.mh-split-menu{position:absolute;top:calc(100% + 6px);right:0;z-index:60;min-width:196px;padding:5px;border-radius:var(--mh-r-md);background:var(--mh-float);box-shadow:var(--mh-shadow-float);display:flex;flex-direction:column;gap:2px;overscroll-behavior:contain}
.mh-split-menu[hidden]{display:none!important}
.mh-split-item{width:100%;min-height:34px;padding:6px 10px;border:0;border-radius:var(--mh-r-sm);background:transparent;color:var(--mh-ink);font-size:13px;font-weight:500;text-align:left;display:flex;flex-direction:column;gap:1px;cursor:pointer}
.mh-split-item:hover{background:var(--mh-well)}
.mh-copy-btn[data-copied="true"]{color:var(--mh-success)}
.mh-mid-trunc{display:inline-flex;align-items:baseline;max-width:100%;min-width:0;overflow:hidden}
.mh-mid-head{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mh-mid-tail{flex:0 0 auto;white-space:nowrap}
.mh-anchor-grid{display:inline-grid;grid-template-columns:repeat(3,22px);grid-template-rows:repeat(3,22px);gap:3px;padding:4px;border-radius:var(--mh-r-sm);background:var(--mh-well);box-shadow:var(--mh-shadow-well)}
.mh-anchor-grid button{border:0;border-radius:5px;background:transparent;display:grid;place-items:center;cursor:pointer;padding:0}
.mh-anchor-grid button::after{content:"";width:5px;height:5px;border-radius:999px;background:var(--mh-ink-3)}
.mh-anchor-grid button[aria-checked="true"]{background:var(--mh-surface);box-shadow:var(--mh-shadow-raised)}
.mh-anchor-grid button[aria-checked="true"]::after{width:8px;height:8px;background:var(--mh-accent)}
.mh-otp{display:inline-flex;gap:6px;align-items:center}
.mh-otp input{width:38px;height:42px;border:1.5px solid transparent;border-radius:var(--mh-r-sm);background:var(--mh-well);box-shadow:var(--mh-shadow-well);text-align:center;font:700 16px/1 var(--mh-font-mono,"Geist Mono"),monospace;color:var(--mh-ink);outline:none}
.mh-otp input:focus,.mh-otp input:focus-visible{border-color:var(--mh-ink);box-shadow:var(--mh-shadow-well),0 0 0 2px var(--mh-ink)}
.mh-error-summary{padding:12px 14px;border-radius:var(--mh-r-md);background:var(--mh-danger-soft);color:var(--mh-ink);display:flex;flex-direction:column;gap:6px}
.mh-inline-msg{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:500;color:var(--mh-info)}
.mh-inline-msg.is-error{color:var(--mh-danger)}
.mh-inline-msg.is-success{color:var(--mh-success)}
.mh-timeline{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}
.mh-timeline li{position:relative;padding-left:20px;font-size:13px}
.mh-timeline li::before{content:"";position:absolute;left:0;top:5px;width:9px;height:9px;border-radius:999px;background:var(--mh-accent)}
.mh-zoom-bar{display:inline-flex;align-items:center;gap:4px;padding:4px;border-radius:999px;background:var(--mh-float);box-shadow:var(--mh-shadow-card)}
.mh-workspace{display:grid;grid-template-columns:256px minmax(0,1fr) 292px;border-radius:var(--mh-r-lg);border:0;background:var(--mh-surface);box-shadow:var(--mh-shadow-card);overflow:hidden}
.mh-workspace.is-2col{grid-template-columns:264px minmax(0,1fr)}
.mh-ws-pane{padding:14px;background:var(--mh-tray);box-shadow:inset -1px 0 0 var(--mh-card-hairline);display:flex;flex-direction:column;gap:10px}
.mh-ws-pane.is-end{box-shadow:inset 1px 0 0 var(--mh-card-hairline)}
.mh-ws-main{padding:18px;min-width:0;display:flex;flex-direction:column;gap:14px}
.mh-canvas-stage{position:relative;min-height:260px;padding:20px;display:grid;place-items:center;border-radius:var(--mh-r-lg);border:0;background-color:var(--mh-well);background-image:radial-gradient(color-mix(in srgb,var(--mh-ink-3) 26%,transparent) 1.1px,transparent 1.1px);background-size:18px 18px;box-shadow:var(--mh-shadow-well);overflow:hidden}
.mh-cs-hud{position:absolute;right:12px;bottom:12px;display:inline-flex;gap:6px;z-index:2}
.mh-property-row{display:grid;grid-template-columns:108px minmax(0,1fr);align-items:center;gap:8px;min-height:32px}
.mh-property-row>.mh-label{margin:0}
.mh-chart{background:var(--mh-surface);border:0;border-radius:var(--mh-r-lg);box-shadow:var(--mh-shadow-card);padding:14px 16px;display:flex;flex-direction:column;gap:10px}
.mh-hbar{display:grid;grid-template-columns:minmax(100px,150px) minmax(0,1fr) auto;align-items:center;gap:10px;font-size:12.5px}
.mh-hbar-track{height:9px;border-radius:999px;background:var(--mh-socket);overflow:hidden}
.mh-hbar-fill{height:100%;border-radius:999px;background:var(--mh-accent)}
.mh-column-view{display:flex;align-items:stretch;border-radius:var(--mh-r-lg);border:0;background:var(--mh-surface);box-shadow:var(--mh-shadow-card);overflow-x:auto}
.mh-cv-col{list-style:none;margin:0;padding:6px;min-width:180px;flex:1 1 180px;border-right:1px solid var(--mh-line);display:flex;flex-direction:column;gap:2px}
.mh-cv-col:last-child{border-right:0}
.mh-cv-item{width:100%;min-height:32px;padding:5px 9px;border:0;border-radius:var(--mh-r-sm);background:transparent;display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:13px;font-weight:500;cursor:pointer;text-align:left}
.mh-cv-item:hover{background:var(--mh-well)}
.mh-cv-item[aria-selected="true"],.mh-cv-item.is-active{background:var(--mh-accent-soft);color:var(--mh-accent-text);font-weight:600}
@media (max-width:860px),(max-height:559px){.mh-shell{grid-template-columns:1fr;min-height:auto}.mh-sidebar{display:none}.mh-studio-shell{height:auto!important;overflow:visible}.mh-studio-body{flex-direction:column}.mh-studio-rail,.mh-studio-rail.is-end{width:100%;box-shadow:inset 0 -1px 0 var(--mh-card-hairline)}.mh-workspace,.mh-workspace.is-2col{grid-template-columns:1fr}.mh-ws-pane,.mh-ws-pane.is-end{box-shadow:inset 0 -1px 0 var(--mh-card-hairline)}.mh-grid-2,.mh-grid-3,.mh-grid-4{grid-template-columns:1fr}.mh-choice-tiles[data-cols="3"],.mh-choice-tiles[data-cols="4"]{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:767px){.mh-topbar,.mh-studio-topbar{max-height:240px;flex-wrap:wrap}}
@media (pointer:coarse){.mh-btn,.mh-icon-btn,.mh-panel-toggle,.mh-input,.mh-select,.mh-nav-item,.mh-chip,.mh-choice,.mh-split-item{min-height:44px}.mh-panel-toggle{width:44px;height:44px}.mh-input,.mh-select,.mh-textarea{font-size:16px}input[type="checkbox"].mh-check,input[type="radio"].mh-radio{width:24px;height:24px}}
@media (prefers-contrast:more){.mh-card,.mh-tray,.mh-metric,.mh-table-wrap,.mh-input,.mh-select,.mh-textarea,.mh-btn-secondary,.mh-choice,.mh-chip,details.mh-disclosure,.mh-column-view,.mh-studio-shell{outline:1px solid var(--mh-line-strong)}}
@media (forced-colors:active){.mh-btn,.mh-card,.mh-tray,.mh-metric,.mh-table-wrap,.mh-input,.mh-select,.mh-textarea,.mh-switch,.mh-choice,.mh-chip,details.mh-disclosure{border:1px solid CanvasText}.mh-seg button[aria-checked="true"],.mh-choice[aria-checked="true"],.mh-tab[aria-selected="true"],.mh-swatch.is-selected{outline:2px solid Highlight}.mh-swatch,.mh-material-gem{forced-color-adjust:none}}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{transition-duration:.01ms!important}.mh-btn-primary:hover,.mh-btn-secondary:hover,.mh-btn-danger:hover,.mh-swatch:hover,.mh-icon-tile:hover{transform:none!important}.mh-empty-scene svg *,[data-mh-empty-scene] svg *,.mh-modal-vignette svg *,[data-mh-vignette] svg *,.mh-icon-tile svg *{animation:none!important}}
@media print{.mh-topbar,.mh-studio-topbar,.mh-studio-statusbar,.mh-sidebar,[data-mh-theme-toggle],dialog.mh-modal,dialog.mh-drawer,.mh-toast-stack{display:none!important}.mh-shell,.mh-studio-shell{display:block!important;height:auto!important;min-height:auto!important;overflow:visible!important}body{background:#fff!important;color:#000!important}.mh-card,.mh-metric,.mh-table-wrap,tr,pre{break-inside:avoid;box-shadow:none!important}}
  </style>
</head>
<body>
  <div class="mh-app-frame">
    <header class="mh-topbar">
      <div class="mh-row">
        <span class="mh-icon-tile" data-size="sm" data-motion="hover" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>
        </span>
        <strong class="mh-h2">Workspace Application</strong>
      </div>
      <div class="mh-row">
        <button type="button" class="mh-icon-btn is-ghost" data-mh-theme-toggle aria-label="Toggle color mode">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
        </button>
      </div>
    </header>
    <main class="mh-container mh-stack">
      <!-- Build domain-authentic interactive UI here -->
    </main>
  </div>
  <script>
/* Mehan Portable Progressive Runtime v1.1.1 (Zero Dependencies) */
(function () {
  var SCENES = {"workbench":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 480 240\" role=\"img\" aria-hidden=\"true\"><style>\n    .mhs-p-workbench-s-float-a { transform-box: fill-box; transform-origin: center; animation: mhs-p-workbench-kf-float-a 4.8s ease-in-out infinite; }\n    .mhs-p-workbench-s-float-b { transform-box: fill-box; transform-origin: center; animation: mhs-p-workbench-kf-float-b 4.8s ease-in-out infinite; }\n    .mhs-p-workbench-s-pulse { transform-box: fill-box; transform-origin: center; animation: mhs-p-workbench-kf-pulse 4.8s ease-in-out infinite; }\n    \n    @keyframes mhs-p-workbench-kf-float-a { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, -5px, 0); } }\n    @keyframes mhs-p-workbench-kf-float-b { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, 4px, 0); } }\n    @keyframes mhs-p-workbench-kf-pulse { 0%, 100% { transform: scale(1); opacity: 0.72; } 50% { transform: scale(1.06); opacity: 1; } }\n    @media (prefers-reduced-motion: reduce) {\n      .mhs-p-workbench-s-float-a, .mhs-p-workbench-s-float-b, .mhs-p-workbench-s-pulse { animation: none !important; }\n    }\n  </style>\n        <ellipse cx=\"240\" cy=\"204\" rx=\"108\" ry=\"13\" fill=\"var(--mehan-scene-shadow, var(--mh-scene-shadow))\" />\n        <g class=\"mhs-p-workbench-s-float-b\">\n          <rect x=\"132\" y=\"64\" width=\"156\" height=\"106\" rx=\"16\" fill=\"var(--mehan-scene-card-sub, var(--mh-scene-card-sub))\" stroke=\"var(--mehan-scene-card-edge, var(--mh-scene-card-edge))\" stroke-width=\"1.5\" />\n          <rect x=\"150\" y=\"84\" width=\"64\" height=\"9\" rx=\"4.5\" fill=\"var(--mehan-scene-card-edge, var(--mh-scene-card-edge))\" />\n          <rect x=\"150\" y=\"102\" width=\"112\" height=\"8\" rx=\"4\" fill=\"var(--mehan-scene-card-edge, var(--mh-scene-card-edge))\" opacity=\"0.65\" />\n        </g>\n        <g class=\"mhs-p-workbench-s-float-a\">\n          <rect x=\"168\" y=\"82\" width=\"176\" height=\"110\" rx=\"18\" fill=\"var(--mehan-scene-card-bg, var(--mh-scene-card-bg))\" stroke=\"var(--mehan-scene-card-edge, var(--mh-scene-card-edge))\" stroke-width=\"1.5\" />\n          <rect x=\"186\" y=\"101\" width=\"42\" height=\"28\" rx=\"8\" fill=\"var(--mehan-scene-accent-soft, var(--mh-scene-accent-soft))\" stroke=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" stroke-width=\"1.25\" />\n          <rect x=\"238\" y=\"104\" width=\"84\" height=\"9\" rx=\"4.5\" fill=\"var(--mehan-scene-ink, var(--mh-scene-ink))\" opacity=\"0.78\" />\n          <rect x=\"238\" y=\"120\" width=\"58\" height=\"7\" rx=\"3.5\" fill=\"var(--mehan-scene-card-edge, var(--mh-scene-card-edge))\" />\n          <rect x=\"186\" y=\"144\" width=\"138\" height=\"30\" rx=\"9\" fill=\"var(--mehan-scene-card-sub, var(--mh-scene-card-sub))\" />\n        </g>\n        <g class=\"mhs-p-workbench-s-pulse\">\n          <rect x=\"296\" y=\"54\" width=\"60\" height=\"34\" rx=\"12\" fill=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" />\n          <path d=\"M319 71h14M326 64v14\" stroke=\"var(--mehan-scene-card-bg, var(--mh-scene-card-bg))\" stroke-width=\"2.4\" stroke-linecap=\"round\" />\n        </g></svg>","canvas":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 480 240\" role=\"img\" aria-hidden=\"true\"><style>\n    .mhs-p-canvas-s-float-a { transform-box: fill-box; transform-origin: center; animation: mhs-p-canvas-kf-float-a 4.8s ease-in-out infinite; }\n    .mhs-p-canvas-s-float-b { transform-box: fill-box; transform-origin: center; animation: mhs-p-canvas-kf-float-b 4.8s ease-in-out infinite; }\n    .s-pulse { transform-box: fill-box; transform-origin: center; animation: mhs-p-canvas-kf-pulse 4.8s ease-in-out infinite; }\n    \n    @keyframes mhs-p-canvas-kf-float-a { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, -5px, 0); } }\n    @keyframes mhs-p-canvas-kf-float-b { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, 4px, 0); } }\n    @keyframes mhs-p-canvas-kf-pulse { 0%, 100% { transform: scale(1); opacity: 0.72; } 50% { transform: scale(1.06); opacity: 1; } }\n    @media (prefers-reduced-motion: reduce) {\n      .mhs-p-canvas-s-float-a, .mhs-p-canvas-s-float-b, .s-pulse { animation: none !important; }\n    }\n  </style>\n        <ellipse cx=\"240\" cy=\"204\" rx=\"104\" ry=\"12\" fill=\"var(--mehan-scene-shadow, var(--mh-scene-shadow))\" />\n        <g class=\"mhs-p-canvas-s-float-a\">\n          <rect x=\"148\" y=\"58\" width=\"184\" height=\"122\" rx=\"18\" fill=\"var(--mehan-scene-card-bg, var(--mh-scene-card-bg))\" stroke=\"var(--mehan-scene-card-edge, var(--mh-scene-card-edge))\" stroke-width=\"1.5\" />\n          <rect x=\"164\" y=\"74\" width=\"152\" height=\"90\" rx=\"11\" fill=\"var(--mehan-scene-card-sub, var(--mh-scene-card-sub))\" />\n          <path d=\"M182 142 C 206 94, 258 94, 296 122\" fill=\"none\" stroke=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" stroke-width=\"2.5\" stroke-linecap=\"round\" />\n          <line x1=\"206\" y1=\"94\" x2=\"182\" y2=\"142\" stroke=\"var(--mehan-scene-ink, var(--mh-scene-ink))\" stroke-width=\"1.2\" opacity=\"0.45\" />\n          <circle cx=\"182\" cy=\"142\" r=\"5\" fill=\"var(--mehan-scene-card-bg, var(--mh-scene-card-bg))\" stroke=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" stroke-width=\"2.2\" />\n          <circle cx=\"206\" cy=\"94\" r=\"4.5\" fill=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" />\n          <circle cx=\"296\" cy=\"122\" r=\"5\" fill=\"var(--mehan-scene-card-bg, var(--mh-scene-card-bg))\" stroke=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" stroke-width=\"2.2\" />\n        </g>\n        <g class=\"mhs-p-canvas-s-float-b\">\n          <rect x=\"288\" y=\"140\" width=\"64\" height=\"44\" rx=\"13\" fill=\"var(--mehan-scene-glass-fill, var(--mh-scene-glass-fill))\" stroke=\"var(--mehan-scene-glass-edge, var(--mh-scene-glass-edge))\" stroke-width=\"1.5\" />\n          <circle cx=\"310\" cy=\"162\" r=\"9\" fill=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" />\n          <circle cx=\"332\" cy=\"162\" r=\"9\" fill=\"var(--mehan-scene-accent-soft, var(--mh-scene-accent-soft))\" stroke=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" stroke-width=\"1.4\" />\n        </g></svg>","document":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 480 240\" role=\"img\" aria-hidden=\"true\"><style>\n    .mhs-p-document-s-float-a { transform-box: fill-box; transform-origin: center; animation: mhs-p-document-kf-float-a 4.8s ease-in-out infinite; }\n    .mhs-p-document-s-float-b { transform-box: fill-box; transform-origin: center; animation: mhs-p-document-kf-float-b 4.8s ease-in-out infinite; }\n    .mhs-p-document-s-pulse { transform-box: fill-box; transform-origin: center; animation: mhs-p-document-kf-pulse 4.8s ease-in-out infinite; }\n    \n    @keyframes mhs-p-document-kf-float-a { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, -5px, 0); } }\n    @keyframes mhs-p-document-kf-float-b { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, 4px, 0); } }\n    @keyframes mhs-p-document-kf-pulse { 0%, 100% { transform: scale(1); opacity: 0.72; } 50% { transform: scale(1.06); opacity: 1; } }\n    @media (prefers-reduced-motion: reduce) {\n      .mhs-p-document-s-float-a, .mhs-p-document-s-float-b, .mhs-p-document-s-pulse { animation: none !important; }\n    }\n  </style>\n        <ellipse cx=\"240\" cy=\"205\" rx=\"94\" ry=\"12\" fill=\"var(--mehan-scene-shadow, var(--mh-scene-shadow))\" />\n        <g class=\"mhs-p-document-s-float-b\">\n          <rect x=\"152\" y=\"56\" width=\"136\" height=\"128\" rx=\"16\" fill=\"var(--mehan-scene-card-sub, var(--mh-scene-card-sub))\" stroke=\"var(--mehan-scene-card-edge, var(--mh-scene-card-edge))\" stroke-width=\"1.5\" />\n        </g>\n        <g class=\"mhs-p-document-s-float-a\">\n          <rect x=\"174\" y=\"48\" width=\"144\" height=\"140\" rx=\"18\" fill=\"var(--mehan-scene-card-bg, var(--mh-scene-card-bg))\" stroke=\"var(--mehan-scene-card-edge, var(--mh-scene-card-edge))\" stroke-width=\"1.5\" />\n          <rect x=\"196\" y=\"72\" width=\"52\" height=\"10\" rx=\"5\" fill=\"var(--mehan-scene-accent-soft, var(--mh-scene-accent-soft))\" />\n          <rect x=\"196\" y=\"94\" width=\"98\" height=\"8\" rx=\"4\" fill=\"var(--mehan-scene-ink, var(--mh-scene-ink))\" opacity=\"0.72\" />\n          <rect x=\"196\" y=\"111\" width=\"84\" height=\"8\" rx=\"4\" fill=\"var(--mehan-scene-card-edge, var(--mh-scene-card-edge))\" />\n          <rect x=\"196\" y=\"128\" width=\"92\" height=\"8\" rx=\"4\" fill=\"var(--mehan-scene-card-edge, var(--mh-scene-card-edge))\" opacity=\"0.8\" />\n          <rect x=\"196\" y=\"152\" width=\"64\" height=\"16\" rx=\"8\" fill=\"var(--mehan-scene-card-sub, var(--mh-scene-card-sub))\" />\n        </g>\n        <g class=\"mhs-p-document-s-pulse\">\n          <circle cx=\"318\" cy=\"84\" r=\"21\" fill=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" />\n          <path d=\"M311 84l5 5 10-10\" fill=\"none\" stroke=\"var(--mehan-scene-card-bg, var(--mh-scene-card-bg))\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" />\n        </g></svg>","atlas":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 480 240\" role=\"img\" aria-hidden=\"true\"><style>\n    .mhs-p-atlas-s-float-a { transform-box: fill-box; transform-origin: center; animation: mhs-p-atlas-kf-float-a 4.8s ease-in-out infinite; }\n    .mhs-p-atlas-s-float-b { transform-box: fill-box; transform-origin: center; animation: mhs-p-atlas-kf-float-b 4.8s ease-in-out infinite; }\n    .mhs-p-atlas-s-pulse { transform-box: fill-box; transform-origin: center; animation: mhs-p-atlas-kf-pulse 4.8s ease-in-out infinite; }\n    \n    @keyframes mhs-p-atlas-kf-float-a { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, -5px, 0); } }\n    @keyframes mhs-p-atlas-kf-float-b { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, 4px, 0); } }\n    @keyframes mhs-p-atlas-kf-pulse { 0%, 100% { transform: scale(1); opacity: 0.72; } 50% { transform: scale(1.06); opacity: 1; } }\n    @media (prefers-reduced-motion: reduce) {\n      .mhs-p-atlas-s-float-a, .mhs-p-atlas-s-float-b, .mhs-p-atlas-s-pulse { animation: none !important; }\n    }\n  </style>\n        <ellipse cx=\"240\" cy=\"204\" rx=\"102\" ry=\"12\" fill=\"var(--mehan-scene-shadow, var(--mh-scene-shadow))\" />\n        <g class=\"mhs-p-atlas-s-float-b\">\n          <rect x=\"138\" y=\"84\" width=\"128\" height=\"84\" rx=\"16\" fill=\"var(--mehan-scene-card-sub, var(--mh-scene-card-sub))\" stroke=\"var(--mehan-scene-card-edge, var(--mh-scene-card-edge))\" stroke-width=\"1.5\" />\n          <rect x=\"156\" y=\"104\" width=\"76\" height=\"8\" rx=\"4\" fill=\"var(--mehan-scene-card-edge, var(--mh-scene-card-edge))\" />\n          <rect x=\"156\" y=\"120\" width=\"54\" height=\"8\" rx=\"4\" fill=\"var(--mehan-scene-card-edge, var(--mh-scene-card-edge))\" opacity=\"0.7\" />\n        </g>\n        <g class=\"mhs-p-atlas-s-float-a\">\n          <rect x=\"192\" y=\"64\" width=\"148\" height=\"106\" rx=\"18\" fill=\"var(--mehan-scene-card-bg, var(--mh-scene-card-bg))\" stroke=\"var(--mehan-scene-card-edge, var(--mh-scene-card-edge))\" stroke-width=\"1.5\" />\n          <circle cx=\"256\" cy=\"112\" r=\"28\" fill=\"var(--mehan-scene-accent-soft, var(--mh-scene-accent-soft))\" stroke=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" stroke-width=\"2.4\" />\n          <circle cx=\"256\" cy=\"112\" r=\"11\" fill=\"var(--mehan-scene-card-bg, var(--mh-scene-card-bg))\" stroke=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" stroke-width=\"1.8\" />\n          <line x1=\"276\" y1=\"132\" x2=\"294\" y2=\"150\" stroke=\"var(--mehan-scene-accent-lip, var(--mh-scene-accent-lip))\" stroke-width=\"4.5\" stroke-linecap=\"round\" />\n        </g>\n        <g class=\"mhs-p-atlas-s-pulse\">\n          <circle cx=\"176\" cy=\"68\" r=\"10\" fill=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" />\n          <circle cx=\"348\" cy=\"142\" r=\"7\" fill=\"var(--mehan-scene-accent-soft, var(--mh-scene-accent-soft))\" stroke=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" stroke-width=\"1.6\" />\n        </g></svg>","media":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 480 240\" role=\"img\" aria-hidden=\"true\"><style>\n    .mhs-p-media-s-float-a { transform-box: fill-box; transform-origin: center; animation: mhs-p-media-kf-float-a 4.8s ease-in-out infinite; }\n    .mhs-p-media-s-float-b { transform-box: fill-box; transform-origin: center; animation: mhs-p-media-kf-float-b 4.8s ease-in-out infinite; }\n    .s-pulse { transform-box: fill-box; transform-origin: center; animation: mhs-p-media-kf-pulse 4.8s ease-in-out infinite; }\n    \n    @keyframes mhs-p-media-kf-float-a { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, -5px, 0); } }\n    @keyframes mhs-p-media-kf-float-b { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, 4px, 0); } }\n    @keyframes mhs-p-media-kf-pulse { 0%, 100% { transform: scale(1); opacity: 0.72; } 50% { transform: scale(1.06); opacity: 1; } }\n    @media (prefers-reduced-motion: reduce) {\n      .mhs-p-media-s-float-a, .mhs-p-media-s-float-b, .s-pulse { animation: none !important; }\n    }\n  </style>\n        <ellipse cx=\"240\" cy=\"204\" rx=\"104\" ry=\"12\" fill=\"var(--mehan-scene-shadow, var(--mh-scene-shadow))\" />\n        <g class=\"mhs-p-media-s-float-a\">\n          <rect x=\"148\" y=\"62\" width=\"184\" height=\"116\" rx=\"20\" fill=\"var(--mehan-scene-card-bg, var(--mh-scene-card-bg))\" stroke=\"var(--mehan-scene-card-edge, var(--mh-scene-card-edge))\" stroke-width=\"1.5\" />\n          <rect x=\"164\" y=\"78\" width=\"152\" height=\"84\" rx=\"13\" fill=\"var(--mehan-scene-card-sub, var(--mh-scene-card-sub))\" />\n          <circle cx=\"240\" cy=\"120\" r=\"24\" fill=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" />\n          <polygon points=\"235,110 235,130 251,120\" fill=\"var(--mehan-scene-card-bg, var(--mh-scene-card-bg))\" />\n        </g>\n        <g class=\"mhs-p-media-s-float-b\">\n          <rect x=\"284\" y=\"48\" width=\"66\" height=\"34\" rx=\"11\" fill=\"var(--mehan-scene-glass-fill, var(--mh-scene-glass-fill))\" stroke=\"var(--mehan-scene-glass-edge, var(--mh-scene-glass-edge))\" stroke-width=\"1.5\" />\n          <rect x=\"298\" y=\"60\" width=\"8\" height=\"11\" rx=\"4\" fill=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" />\n          <rect x=\"312\" y=\"56\" width=\"8\" height=\"15\" rx=\"4\" fill=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" opacity=\"0.78\" />\n          <rect x=\"326\" y=\"62\" width=\"8\" height=\"9\" rx=\"4\" fill=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" opacity=\"0.55\" />\n        </g></svg>","vault":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 480 240\" role=\"img\" aria-hidden=\"true\"><style>\n    .mhs-p-vault-s-float-a { transform-box: fill-box; transform-origin: center; animation: mhs-p-vault-kf-float-a 4.8s ease-in-out infinite; }\n    .s-float-b { transform-box: fill-box; transform-origin: center; animation: mhs-p-vault-kf-float-b 4.8s ease-in-out infinite; }\n    .mhs-p-vault-s-pulse { transform-box: fill-box; transform-origin: center; animation: mhs-p-vault-kf-pulse 4.8s ease-in-out infinite; }\n    \n    @keyframes mhs-p-vault-kf-float-a { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, -5px, 0); } }\n    @keyframes mhs-p-vault-kf-float-b { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, 4px, 0); } }\n    @keyframes mhs-p-vault-kf-pulse { 0%, 100% { transform: scale(1); opacity: 0.72; } 50% { transform: scale(1.06); opacity: 1; } }\n    @media (prefers-reduced-motion: reduce) {\n      .mhs-p-vault-s-float-a, .s-float-b, .mhs-p-vault-s-pulse { animation: none !important; }\n    }\n  </style>\n        <ellipse cx=\"240\" cy=\"204\" rx=\"96\" ry=\"12\" fill=\"var(--mehan-scene-shadow, var(--mh-scene-shadow))\" />\n        <g class=\"mhs-p-vault-s-float-a\">\n          <rect x=\"166\" y=\"66\" width=\"148\" height=\"116\" rx=\"20\" fill=\"var(--mehan-scene-card-bg, var(--mh-scene-card-bg))\" stroke=\"var(--mehan-scene-card-edge, var(--mh-scene-card-edge))\" stroke-width=\"1.5\" />\n          <path d=\"M218 96 V84 a22 22 0 0 1 44 0 v12\" fill=\"none\" stroke=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" stroke-width=\"3.2\" stroke-linecap=\"round\" />\n          <rect x=\"204\" y=\"96\" width=\"72\" height=\"58\" rx=\"14\" fill=\"var(--mehan-scene-accent-soft, var(--mh-scene-accent-soft))\" stroke=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" stroke-width=\"1.8\" />\n          <circle cx=\"240\" cy=\"121\" r=\"6\" fill=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" />\n          <line x1=\"240\" y1=\"127\" x2=\"240\" y2=\"139\" stroke=\"var(--mehan-scene-accent-lip, var(--mh-scene-accent-lip))\" stroke-width=\"3\" stroke-linecap=\"round\" />\n        </g>\n        <g class=\"mhs-p-vault-s-pulse\">\n          <rect x=\"286\" y=\"54\" width=\"46\" height=\"26\" rx=\"13\" fill=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" />\n          <circle cx=\"309\" cy=\"67\" r=\"5\" fill=\"var(--mehan-scene-card-bg, var(--mh-scene-card-bg))\" />\n        </g></svg>"};
  var VIGNETTES = {"reset":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 480 168\" role=\"img\" aria-hidden=\"true\"><style>\n    .mhs-pv-reset-s-float-a { transform-box: fill-box; transform-origin: center; animation: mhs-pv-reset-kf-float-a 4.8s ease-in-out infinite; }\n    .s-float-b { transform-box: fill-box; transform-origin: center; animation: mhs-pv-reset-kf-float-b 4.8s ease-in-out infinite; }\n    .s-pulse { transform-box: fill-box; transform-origin: center; animation: mhs-pv-reset-kf-pulse 4.8s ease-in-out infinite; }\n    \n    @keyframes mhs-pv-reset-kf-float-a { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, -5px, 0); } }\n    @keyframes mhs-pv-reset-kf-float-b { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, 4px, 0); } }\n    @keyframes mhs-pv-reset-kf-pulse { 0%, 100% { transform: scale(1); opacity: 0.72; } 50% { transform: scale(1.06); opacity: 1; } }\n    @media (prefers-reduced-motion: reduce) {\n      .mhs-pv-reset-s-float-a, .s-float-b, .s-pulse { animation: none !important; }\n    }\n  </style>\n        <ellipse cx=\"240\" cy=\"144\" rx=\"84\" ry=\"10\" fill=\"var(--mehan-scene-shadow, var(--mh-scene-shadow))\" />\n        <g class=\"mhs-pv-reset-s-float-a\">\n          <rect x=\"172\" y=\"34\" width=\"136\" height=\"94\" rx=\"18\" fill=\"var(--mehan-scene-card-bg, var(--mh-scene-card-bg))\" stroke=\"var(--mehan-scene-card-edge, var(--mh-scene-card-edge))\" stroke-width=\"1.5\" />\n          <circle cx=\"240\" cy=\"81\" r=\"25\" fill=\"var(--color-warning-muted, var(--mh-warning-soft))\" />\n          <path d=\"M224 77 a17 17 0 1 1 5 15\" fill=\"none\" stroke=\"var(--color-warning, var(--mh-warning))\" stroke-width=\"2.6\" stroke-linecap=\"round\" />\n          <polygon points=\"219,70 219,82 230,78\" fill=\"var(--color-warning, var(--mh-warning))\" />\n        </g></svg>","replace":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 480 168\" role=\"img\" aria-hidden=\"true\"><style>\n    .mhs-pv-replace-s-float-a { transform-box: fill-box; transform-origin: center; animation: mhs-pv-replace-kf-float-a 4.8s ease-in-out infinite; }\n    .mhs-pv-replace-s-float-b { transform-box: fill-box; transform-origin: center; animation: mhs-pv-replace-kf-float-b 4.8s ease-in-out infinite; }\n    .s-pulse { transform-box: fill-box; transform-origin: center; animation: mhs-pv-replace-kf-pulse 4.8s ease-in-out infinite; }\n    \n    @keyframes mhs-pv-replace-kf-float-a { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, -5px, 0); } }\n    @keyframes mhs-pv-replace-kf-float-b { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, 4px, 0); } }\n    @keyframes mhs-pv-replace-kf-pulse { 0%, 100% { transform: scale(1); opacity: 0.72; } 50% { transform: scale(1.06); opacity: 1; } }\n    @media (prefers-reduced-motion: reduce) {\n      .mhs-pv-replace-s-float-a, .mhs-pv-replace-s-float-b, .s-pulse { animation: none !important; }\n    }\n  </style>\n        <ellipse cx=\"240\" cy=\"144\" rx=\"90\" ry=\"10\" fill=\"var(--mehan-scene-shadow, var(--mh-scene-shadow))\" />\n        <g class=\"mhs-pv-replace-s-float-b\">\n          <rect x=\"156\" y=\"42\" width=\"114\" height=\"78\" rx=\"15\" fill=\"var(--mehan-scene-card-sub, var(--mh-scene-card-sub))\" stroke=\"var(--mehan-scene-card-edge, var(--mh-scene-card-edge))\" stroke-width=\"1.5\" opacity=\"0.72\" />\n        </g>\n        <g class=\"mhs-pv-replace-s-float-a\">\n          <rect x=\"202\" y=\"32\" width=\"122\" height=\"86\" rx=\"16\" fill=\"var(--mehan-scene-card-bg, var(--mh-scene-card-bg))\" stroke=\"var(--color-warning, var(--mh-warning))\" stroke-width=\"1.75\" />\n          <rect x=\"220\" y=\"52\" width=\"54\" height=\"9\" rx=\"4.5\" fill=\"var(--color-warning-muted, var(--mh-warning-soft))\" />\n          <rect x=\"220\" y=\"69\" width=\"84\" height=\"8\" rx=\"4\" fill=\"var(--mehan-scene-ink, var(--mh-scene-ink))\" opacity=\"0.7\" />\n          <path d=\"M180 82h34m-8-7l8 7-8 7\" fill=\"none\" stroke=\"var(--color-warning, var(--mh-warning))\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" />\n        </g></svg>","restore":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 480 168\" role=\"img\" aria-hidden=\"true\"><style>\n    .mhs-pv-restore-s-float-a { transform-box: fill-box; transform-origin: center; animation: mhs-pv-restore-kf-float-a 4.8s ease-in-out infinite; }\n    .mhs-pv-restore-s-float-b { transform-box: fill-box; transform-origin: center; animation: mhs-pv-restore-kf-float-b 4.8s ease-in-out infinite; }\n    .s-pulse { transform-box: fill-box; transform-origin: center; animation: mhs-pv-restore-kf-pulse 4.8s ease-in-out infinite; }\n    \n    @keyframes mhs-pv-restore-kf-float-a { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, -5px, 0); } }\n    @keyframes mhs-pv-restore-kf-float-b { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, 4px, 0); } }\n    @keyframes mhs-pv-restore-kf-pulse { 0%, 100% { transform: scale(1); opacity: 0.72; } 50% { transform: scale(1.06); opacity: 1; } }\n    @media (prefers-reduced-motion: reduce) {\n      .mhs-pv-restore-s-float-a, .mhs-pv-restore-s-float-b, .s-pulse { animation: none !important; }\n    }\n  </style>\n        <ellipse cx=\"240\" cy=\"144\" rx=\"88\" ry=\"10\" fill=\"var(--mehan-scene-shadow, var(--mh-scene-shadow))\" />\n        <g class=\"mhs-pv-restore-s-float-b\">\n          <rect x=\"164\" y=\"88\" width=\"152\" height=\"38\" rx=\"12\" fill=\"var(--mehan-scene-card-sub, var(--mh-scene-card-sub))\" stroke=\"var(--mehan-scene-card-edge, var(--mh-scene-card-edge))\" stroke-width=\"1.5\" />\n        </g>\n        <g class=\"mhs-pv-restore-s-float-a\">\n          <rect x=\"182\" y=\"28\" width=\"116\" height=\"76\" rx=\"16\" fill=\"var(--mehan-scene-card-bg, var(--mh-scene-card-bg))\" stroke=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" stroke-width=\"1.75\" />\n          <circle cx=\"240\" cy=\"66\" r=\"19\" fill=\"var(--mehan-scene-accent-soft, var(--mh-scene-accent-soft))\" />\n          <path d=\"M240 76V56m-8 8l8-8 8 8\" fill=\"none\" stroke=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" />\n        </g></svg>","delete":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 480 168\" role=\"img\" aria-hidden=\"true\"><style>\n    .mhs-pv-delete-s-float-a { transform-box: fill-box; transform-origin: center; animation: mhs-pv-delete-kf-float-a 4.8s ease-in-out infinite; }\n    .s-float-b { transform-box: fill-box; transform-origin: center; animation: mhs-pv-delete-kf-float-b 4.8s ease-in-out infinite; }\n    .s-pulse { transform-box: fill-box; transform-origin: center; animation: mhs-pv-delete-kf-pulse 4.8s ease-in-out infinite; }\n    \n    @keyframes mhs-pv-delete-kf-float-a { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, -5px, 0); } }\n    @keyframes mhs-pv-delete-kf-float-b { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, 4px, 0); } }\n    @keyframes mhs-pv-delete-kf-pulse { 0%, 100% { transform: scale(1); opacity: 0.72; } 50% { transform: scale(1.06); opacity: 1; } }\n    @media (prefers-reduced-motion: reduce) {\n      .mhs-pv-delete-s-float-a, .s-float-b, .s-pulse { animation: none !important; }\n    }\n  </style>\n        <ellipse cx=\"240\" cy=\"144\" rx=\"86\" ry=\"10\" fill=\"var(--mehan-scene-shadow, var(--mh-scene-shadow))\" />\n        <g class=\"mhs-pv-delete-s-float-a\">\n          <rect x=\"174\" y=\"32\" width=\"132\" height=\"96\" rx=\"18\" fill=\"var(--mehan-scene-card-bg, var(--mh-scene-card-bg))\" stroke=\"var(--mehan-scene-card-edge, var(--mh-scene-card-edge))\" stroke-width=\"1.5\" />\n          <rect x=\"208\" y=\"54\" width=\"64\" height=\"56\" rx=\"12\" fill=\"var(--color-error-muted, var(--mh-danger-soft))\" stroke=\"var(--color-error, var(--mh-danger))\" stroke-width=\"1.75\" />\n          <line x1=\"201\" y1=\"54\" x2=\"279\" y2=\"54\" stroke=\"var(--color-error, var(--mh-danger))\" stroke-width=\"2.4\" stroke-linecap=\"round\" />\n          <path d=\"M229 54v-6a5 5 0 0 1 5-5h12a5 5 0 0 1 5 5v6\" fill=\"none\" stroke=\"var(--color-error, var(--mh-danger))\" stroke-width=\"2\" />\n          <line x1=\"232\" y1=\"69\" x2=\"232\" y2=\"95\" stroke=\"var(--color-error, var(--mh-danger))\" stroke-width=\"2.2\" stroke-linecap=\"round\" />\n          <line x1=\"248\" y1=\"69\" x2=\"248\" y2=\"95\" stroke=\"var(--color-error, var(--mh-danger))\" stroke-width=\"2.2\" stroke-linecap=\"round\" />\n        </g></svg>"};
  var dialogOpeners = new WeakMap();
  var hydrateSeq = 0;

  try {
    var saved = localStorage.getItem('mehan-mode');
    if (saved === 'dark' || saved === 'light') {
      document.documentElement.setAttribute('data-theme', saved);
      document.documentElement.style.colorScheme = saved;
    }
  } catch (e) {}

  function scopeSvgIds(svg, uid) {
    return String(svg).replace(/mhs-[a-zA-Z0-9_-]+-/g, 'mhs-' + uid + '-');
  }

  function hydrate(root) {
    var scope = root && root.querySelectorAll ? root : document;
    scope.querySelectorAll('[data-mh-empty-scene]').forEach(function (el) {
      var key = el.getAttribute('data-mh-empty-scene') || 'workbench';
      if (el.getAttribute('data-mh-hydrated') === key && el.querySelector('svg')) return;
      var raw = SCENES[key] || SCENES.workbench;
      hydrateSeq += 1;
      el.innerHTML = scopeSvgIds(raw, 'es' + hydrateSeq);
      el.setAttribute('aria-hidden', 'true');
      el.setAttribute('data-mh-hydrated', key);
    });
    scope.querySelectorAll('[data-mh-vignette]').forEach(function (el) {
      var key = el.getAttribute('data-mh-vignette') || 'reset';
      if (el.getAttribute('data-mh-hydrated') === key && el.querySelector('svg')) return;
      var raw = VIGNETTES[key] || VIGNETTES.reset;
      hydrateSeq += 1;
      el.innerHTML = scopeSvgIds(raw, 'vg' + hydrateSeq);
      el.setAttribute('aria-hidden', 'true');
      el.setAttribute('data-mh-hydrated', key);
    });
    scope.querySelectorAll('.mh-seg').forEach(function (seg) {
      if (!seg.getAttribute('role')) seg.setAttribute('role', 'radiogroup');
      var btns = Array.from(seg.querySelectorAll('button'));
      var activeIdx = btns.findIndex(function (b) {
        return b.getAttribute('aria-checked') === 'true' || b.getAttribute('aria-selected') === 'true' || b.classList.contains('is-active');
      });
      if (activeIdx === -1 && btns.length > 0) activeIdx = 0;
      btns.forEach(function (b, idx) {
        var on = idx === activeIdx;
        b.setAttribute('role', 'radio');
        b.removeAttribute('aria-selected');
        b.setAttribute('aria-checked', String(on));
        b.tabIndex = on ? 0 : -1;
        b.classList.toggle('is-active', on);
      });
    });
    scope.querySelectorAll('.mh-choice-tiles').forEach(function (grp) {
      if (!grp.getAttribute('role')) grp.setAttribute('role', 'radiogroup');
      var tiles = Array.from(grp.querySelectorAll('.mh-choice'));
      var activeIdx = tiles.findIndex(function (b) {
        return b.getAttribute('aria-checked') === 'true' || b.classList.contains('is-active');
      });
      if (activeIdx === -1 && tiles.length > 0) activeIdx = 0;
      tiles.forEach(function (b, idx) {
        var on = idx === activeIdx;
        b.setAttribute('role', 'radio');
        b.removeAttribute('aria-selected');
        b.setAttribute('aria-checked', String(on));
        b.tabIndex = on ? 0 : -1;
        b.classList.toggle('is-active', on);
      });
    });
    scope.querySelectorAll('.mh-tabs').forEach(function (bar) {
      if (!bar.getAttribute('role')) bar.setAttribute('role', 'tablist');
      var tabs = Array.from(bar.querySelectorAll('.mh-tab'));
      var activeIdx = tabs.findIndex(function (t) {
        return t.getAttribute('aria-selected') === 'true' || t.classList.contains('is-active');
      });
      if (activeIdx === -1 && tabs.length > 0) activeIdx = 0;
      tabs.forEach(function (t, idx) {
        var on = idx === activeIdx;
        t.setAttribute('role', 'tab');
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        t.classList.toggle('is-active', on);
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { hydrate(document); });
  } else {
    hydrate(document);
  }

  window.mhToast = function (message, options) {
    var opts = options && typeof options === 'object' ? options : {};
    var stack = document.querySelector('.mh-toast-stack');
    if (!stack) {
      stack = document.createElement('div');
      stack.className = 'mh-toast-stack';
      stack.setAttribute('role', 'status');
      stack.setAttribute('aria-live', 'polite');
      document.body.appendChild(stack);
    }
    while (stack.children.length >= 3) {
      stack.firstElementChild.remove();
    }
    var item = document.createElement('div');
    item.className = 'mh-toast';
    var span = document.createElement('span');
    span.textContent = String(message || '');
    item.appendChild(span);
    if (opts.undoLabel && typeof opts.onUndo === 'function') {
      var undoBtn = document.createElement('button');
      undoBtn.type = 'button';
      undoBtn.className = 'mh-btn mh-btn-sm mh-btn-secondary';
      undoBtn.textContent = String(opts.undoLabel);
      undoBtn.addEventListener('click', function () {
        opts.onUndo();
        item.remove();
      });
      item.appendChild(undoBtn);
    }
    stack.appendChild(item);
    var duration = typeof opts.duration === 'number'
      ? opts.duration
      : (opts.type === 'error' || opts.undoLabel ? 8000 : 4500);
    var remaining = duration;
    var startedAt = Date.now();
    var timer = setTimeout(function () { item.remove(); }, remaining);
    function pause() {
      clearTimeout(timer);
      remaining = Math.max(800, remaining - (Date.now() - startedAt));
    }
    function resume() {
      startedAt = Date.now();
      clearTimeout(timer);
      timer = setTimeout(function () { item.remove(); }, remaining);
    }
    item.addEventListener('mouseenter', pause);
    item.addEventListener('mouseleave', resume);
    item.addEventListener('focusin', pause);
    item.addEventListener('focusout', resume);
    return item;
  };

  function closeAllSplitMenus(except) {
    document.querySelectorAll('.mh-split-menu:not([hidden])').forEach(function (menu) {
      if (menu === except) return;
      menu.hidden = true;
      var trig = menu.parentElement && menu.parentElement.querySelector('[data-mh-split-trigger]');
      if (trig) trig.setAttribute('aria-expanded', 'false');
    });
  }

  function closeDialogAndRestore(dlg) {
    if (!dlg) return;
    var opener = dialogOpeners.get(dlg);
    dlg.close();
    if (opener && typeof opener.focus === 'function') {
      opener.focus();
    }
  }

  function selectRadioButton(group, chosen, selector) {
    var items = Array.from(group.querySelectorAll(selector));
    items.forEach(function (b) {
      var on = b === chosen;
      b.setAttribute('role', 'radio');
      b.removeAttribute('aria-selected');
      b.setAttribute('aria-checked', String(on));
      b.tabIndex = on ? 0 : -1;
      b.classList.toggle('is-active', on);
    });
  }

  document.addEventListener('click', function (e) {
    var target = e.target;
    if (!(target instanceof Element)) return;

    if (!target.closest('.mh-split')) {
      closeAllSplitMenus(null);
    }

    if (target instanceof HTMLDialogElement && (target.classList.contains('mh-modal') || target.classList.contains('mh-drawer'))) {
      if (target.getAttribute('role') === 'alertdialog' || target.hasAttribute('data-mh-alert')) {
        return;
      }
      var r = target.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
        closeDialogAndRestore(target);
        return;
      }
    }

    var splitTrigger = target.closest('[data-mh-split-trigger]');
    if (splitTrigger) {
      var wrap = splitTrigger.closest('.mh-split');
      var menu = wrap && wrap.querySelector('.mh-split-menu');
      if (menu) {
        var opening = menu.hidden;
        closeAllSplitMenus(menu);
        menu.hidden = !opening;
        splitTrigger.setAttribute('aria-expanded', String(opening));
        if (opening) {
          var firstItem = menu.querySelector('.mh-split-item, button');
          if (firstItem) firstItem.focus();
        }
      }
      return;
    }

    if (target.closest('.mh-split-item')) {
      closeAllSplitMenus(null);
    }

    var segBtn = target.closest('.mh-seg button');
    if (segBtn && segBtn.parentElement) {
      selectRadioButton(segBtn.parentElement, segBtn, 'button');
    }

    var choiceBtn = target.closest('.mh-choice-tiles .mh-choice');
    if (choiceBtn) {
      var cGroup = choiceBtn.closest('.mh-choice-tiles');
      if (cGroup) selectRadioButton(cGroup, choiceBtn, '.mh-choice');
    }

    var chip = target.closest('.mh-chip[aria-pressed]');
    if (chip) {
      var nextChip = chip.getAttribute('aria-pressed') !== 'true';
      chip.setAttribute('aria-pressed', String(nextChip));
      chip.classList.toggle('is-active', nextChip);
    }

    var sw = target.closest('.mh-switch');
    if (sw) {
      var next = sw.getAttribute('aria-checked') !== 'true';
      sw.setAttribute('aria-checked', String(next));
      sw.classList.toggle('is-on', next);
    }

    var tab = target.closest('.mh-tab[data-tab], .mh-tabs .mh-tab');
    if (tab && tab.parentElement) {
      var tabId = tab.getAttribute('data-tab');
      tab.parentElement.querySelectorAll('.mh-tab').forEach(function (t) {
        var active = t === tab;
        t.setAttribute('role', 'tab');
        t.setAttribute('aria-selected', String(active));
        t.tabIndex = active ? 0 : -1;
        t.classList.toggle('is-active', active);
      });
      if (tabId) {
        document.querySelectorAll('[data-tab-panel]').forEach(function (p) {
          if (p instanceof HTMLElement) {
            p.hidden = p.getAttribute('data-tab-panel') !== tabId;
          }
        });
      }
    }

    var panelBtn = target.closest('[data-mh-panel-toggle]');
    if (panelBtn) {
      var railId = panelBtn.getAttribute('data-mh-panel-toggle');
      var rail = railId ? document.getElementById(railId) : document.querySelector('.mh-studio-rail');
      if (rail instanceof HTMLElement) {
        rail.hidden = !rail.hidden;
        panelBtn.setAttribute('aria-expanded', String(!rail.hidden));
      }
    }

    var openBtn = target.closest('[data-mh-modal-open],[data-mh-drawer-open]');
    if (openBtn instanceof HTMLElement) {
      var dlgId = openBtn.getAttribute('data-mh-modal-open') || openBtn.getAttribute('data-mh-drawer-open') || '';
      var dlg = document.getElementById(dlgId);
      if (dlg instanceof HTMLDialogElement && typeof dlg.showModal === 'function') {
        dialogOpeners.set(dlg, openBtn);
        hydrate(dlg);
        dlg.showModal();
        if (dlg.getAttribute('role') === 'alertdialog' || dlg.hasAttribute('data-mh-alert')) {
          var cancelBtn = dlg.querySelector('[data-mh-modal-close]');
          if (cancelBtn instanceof HTMLElement) cancelBtn.focus();
        }
      }
    }

    var closeBtn = target.closest('[data-mh-modal-close],[data-mh-drawer-close]');
    if (closeBtn) {
      var parentDlg = closeBtn.closest('dialog');
      if (parentDlg instanceof HTMLDialogElement) {
        closeDialogAndRestore(parentDlg);
      }
    }

    var themeBtn = target.closest('[data-mh-theme-toggle], .mh-theme-toggle');
    if (themeBtn) {
      var root = document.documentElement;
      var isDark = root.getAttribute('data-theme') === 'dark' ||
        (!root.getAttribute('data-theme') && matchMedia('(prefers-color-scheme: dark)').matches);
      var nextMode = isDark ? 'light' : 'dark';
      root.setAttribute('data-theme', nextMode);
      root.style.colorScheme = nextMode;
      try { localStorage.setItem('mehan-mode', nextMode); } catch (err) {}
    }

    var copyBtn = target.closest('[data-mh-copy]');
    if (copyBtn) {
      var payload = copyBtn.getAttribute('data-mh-copy') || '';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(payload).catch(function () {});
      }
      copyBtn.setAttribute('data-copied', 'true');
      setTimeout(function () { copyBtn.removeAttribute('data-copied'); }, 1800);
    }

    var anchorCell = target.closest('.mh-anchor-grid button');
    if (anchorCell && anchorCell.parentElement) {
      anchorCell.parentElement.querySelectorAll('button').forEach(function (b) {
        b.setAttribute('aria-checked', b === anchorCell ? 'true' : 'false');
      });
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.isComposing || e.keyCode === 229) return;
    var target = e.target;

    if (e.key === 'Escape') {
      var openMenu = document.querySelector('.mh-split-menu:not([hidden])');
      if (openMenu) {
        e.preventDefault();
        closeAllSplitMenus(null);
        return;
      }
    }

    if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key === '\\') {
      if (document.querySelector('dialog[open]')) return;
      var toggle = document.querySelector('[data-mh-panel-toggle]');
      if (toggle instanceof HTMLElement) {
        e.preventDefault();
        toggle.click();
        return;
      }
    }

    if (target instanceof HTMLElement) {
      var rovingGroup = target.closest('.mh-seg, .mh-choice-tiles, .mh-tabs, .mh-split-menu');
      if (rovingGroup) {
        var isMenu = rovingGroup.classList.contains('mh-split-menu');
        var isTabs = rovingGroup.classList.contains('mh-tabs');
        var itemSel = isMenu
          ? '.mh-split-item, button'
          : isTabs
            ? '.mh-tab'
            : rovingGroup.classList.contains('mh-choice-tiles')
              ? '.mh-choice'
              : 'button';
        var items = Array.from(rovingGroup.querySelectorAll(itemSel)).filter(function (el) {
          return !el.hasAttribute('disabled');
        });
        var idx = items.indexOf(target);
        if (idx !== -1 && items.length > 0) {
          var nextIdx = -1;
          if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
            nextIdx = (idx + 1) % items.length;
          } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
            nextIdx = (idx - 1 + items.length) % items.length;
          } else if (e.key === 'Home') {
            nextIdx = 0;
          } else if (e.key === 'End') {
            nextIdx = items.length - 1;
          }
          if (nextIdx !== -1) {
            e.preventDefault();
            var nextEl = items[nextIdx];
            nextEl.focus();
            if (!isMenu) nextEl.click();
            return;
          }
        }
      }
    }

    if (target instanceof HTMLInputElement && target.closest('.mh-otp')) {
      if (e.key === 'Backspace' && !target.value && target.previousElementSibling instanceof HTMLInputElement) {
        target.previousElementSibling.focus();
      }
    }
  });

  document.addEventListener('close', function (e) {
    var dlg = e.target;
    if (dlg instanceof HTMLDialogElement) {
      var opener = dialogOpeners.get(dlg);
      if (opener && typeof opener.focus === 'function') opener.focus();
    }
  }, true);

  document.addEventListener('wheel', function (e) {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
    var t = e.target;
    if (!(t instanceof Element)) return;
    var box = t.closest('.mh-table-scroll, .mh-table-wrap, textarea.mh-textarea, pre');
    if (!(box instanceof HTMLElement)) return;
    var maxScroll = box.scrollHeight - box.clientHeight;
    if (maxScroll <= 1) return;
    var atTop = e.deltaY < 0 && box.scrollTop <= 0;
    var atBottom = e.deltaY > 0 && box.scrollTop >= maxScroll - 1;
    if (atTop || atBottom) {
      window.scrollBy({top: e.deltaY, behavior: 'auto'});
    }
  }, {passive: true});

  document.addEventListener('input', function (e) {
    var input = e.target;
    if (!(input instanceof HTMLInputElement) || !input.closest('.mh-otp')) return;
    var digit = input.value.replace(/[^0-9a-zA-Z]/g, '').slice(-1);
    input.value = digit;
    if (digit && input.nextElementSibling instanceof HTMLInputElement) {
      input.nextElementSibling.focus();
    }
  });

  document.addEventListener('paste', function (e) {
    var input = e.target;
    if (!(input instanceof HTMLInputElement) || !input.closest('.mh-otp')) return;
    var text = (e.clipboardData ? e.clipboardData.getData('text') : '').replace(/[\s-]+/g, '');
    if (!text) return;
    e.preventDefault();
    var cells = Array.from(input.closest('.mh-otp').querySelectorAll('input'));
    var startIdx = Math.max(0, cells.indexOf(input));
    for (var i = 0; i < text.length && startIdx + i < cells.length; i++) {
      cells[startIdx + i].value = text[i];
    }
    var focusIdx = Math.min(cells.length - 1, startIdx + text.length);
    if (cells[focusIdx]) cells[focusIdx].focus();
  });

  function audit(root) {
    var scope = root && root.querySelectorAll ? root : document;
    var issues = [];
    scope.querySelectorAll('button, input, select, textarea').forEach(function (el) {
      if (el.hasAttribute('hidden')) return;
      if (el.tagName === 'INPUT' && el.getAttribute('type') === 'hidden') return;
      if (el.tagName === 'BUTTON' && !el.getAttribute('type')) {
        issues.push('Button missing explicit type="button|submit": ' + (el.textContent || '').trim().slice(0, 32));
      }
      if (el.tagName === 'BUTTON' && el.hasAttribute('aria-selected')) {
        var role = el.getAttribute('role') || '';
        if (!/^(tab|option|treeitem|gridcell|row|columnheader)$/.test(role)) {
          issues.push('Illegal aria-selected on button element without tab/option role.');
        }
      }
      if (el.closest('.mh-otp, .mh-seg, .mh-anchor-grid')) return;
      var cls = el.className || '';
      if (typeof cls === 'string' && !/\b(mh-|mehan-|astryx-)/.test(cls)) {
        issues.push('Raw unstyled <' + el.tagName.toLowerCase() + '> missing Mehan class.');
      }
    });
    var overflow = document.documentElement.scrollWidth - window.innerWidth;
    if (overflow > 2) {
      issues.push('Horizontal viewport overflow: +' + Math.round(overflow) + 'px');
    }
    return {ok: issues.length === 0, issues: issues};
  }

  window.MehanPortable = {
    version: '1.1.1',
    hydrate: hydrate,
    toast: window.mhToast,
    audit: audit,
  };
})();
  </script>
</body>
</html>
```
