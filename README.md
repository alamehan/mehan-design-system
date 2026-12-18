<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/readme-header-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./assets/readme-header-light.svg" />
    <img alt="Mehan Design System — @alamehan 2.5D kinetic banner" src="./assets/readme-header-light.svg" width="100%" />
  </picture>

  <p>
    <strong>English</strong> · <a href="./README.id.md">Bahasa Indonesia →</a>
    &nbsp;&nbsp;·&nbsp;&nbsp;
    <a href="https://alamehan.github.io/mehan-design-system/"><strong>✨ Open Live Studio</strong></a> ·
    <a href="./STUDIO.html">Offline STUDIO.html</a> ·
    <a href="https://alamehan.github.io/">Portfolio</a> ·
    <a href="./LICENSE">MIT License</a>
  </p>
</div>

> 🎨 Accessible, tactile UI & UX design system built on Meta Astryx — 12 live themes & 1-click export to React, HTML, AI & Figma — crafted by @alamehan
>
> `design-system` `ui-components` `design-tokens` `react` `tailwindcss` `wcag` `figma` `ai-ready`

---

## Why Mehan Design System Exists

Teams building modern digital products often get stuck between two painful choices: spend months building basic buttons, dropdowns, and dialogs from scratch — which look fine in static mockups yet break on keyboard focus, mobile screens, or dark mode — or adopt a generic component kit that feels cold, flat, and identical to everything else.

**Mehan Design System** takes a smarter, craft-driven path. Underneath, it stands directly on **[Meta Astryx](https://astryx.atmeta.com)** — Meta's proven open-source component foundation — so reliability and keyboard accessibility work out of the box from day one. On top of that rock-solid engine, **100% of original Product Design and Engineering care** goes into *how a product actually feels to humans*: crisp architectural porcelain surfaces, satisfying tactile buttons, harmonious sizing across every control, 12 ready-made visual moods, and clear bilingual (English and Indonesian) UX writing guidance.

---

## Try It Right Now

| What you want to do | Where to go |
|---|---|
| **Explore all 12 visual moods, live components & sample app screens** | Visit **[alamehan.github.io/mehan-design-system](https://alamehan.github.io/mehan-design-system/)** |
| **Open the full interactive Studio offline without internet** | Download and double-click **[STUDIO.html](./STUDIO.html)** |
| **Turn an app idea into a working prototype inside ChatGPT, Gemini, or Claude** | Download **[mehan-portable-kit.zip](./release/mehan-portable-kit.zip)**, attach it directly to your chat, and click **2. Copy Chat AI Prompt** in Live Studio *(or paste `PROMPT-CHAT-AI.md` / [MEHAN-PORTABLE-AI-KIT.md](./release/MEHAN-PORTABLE-AI-KIT.md))* |
| **Pair this UI system with ready-made AI playbooks or replicate its architecture** | Visit **[Mehan Skills Studio](https://alamehan.github.io/mehan-skills/)** ([GitHub](https://github.com/alamehan/mehan-skills)) · **[Replication Playbook](./docs/DESIGN-SYSTEM-REPLICATION-PLAYBOOK.md)** |

---

## Highlights

- **12 Ready-Made Visual Moods with Automatic Readability:** Starts with crisp *Porcelain SaaS* (Bricolage Grotesque, Figtree, and Geist Mono) and switches in one click to warm *Confectionery*, calm *Kyoto Matcha*, or sleek *Obsidian Linear* — balanced automatically in both Light and Dark modes.
- **Consistent Proportions & Mobile-Ready Ergonomics Across Every Control:** Buttons, inputs (`16px` touch-safe), tactile floating dropdowns (even in framework-free HTML), segmented tabs, clamped menus, and responsive containers share unified heights, corner curves, and text sizes so screens adapt smoothly with `0px` overflow from `360px` phones to widescreen displays.
- **Real Workspace & Creative Building Blocks:** Beyond everyday forms and tables, Mehan includes multi-panel app layouts, interactive stages, charts, color & gradient pickers, code/markdown editors, and auto-saved form drafts.
- **Tune Live, Use Anywhere:** Customize colors, bundled open-source fonts, and corner roundness right inside the live **Theme Editor**, then export in one click to **React / Tailwind**, **Vanilla HTML**, **AI Chats**, or **Figma**.
- **Human-First UX & Interface Writing Guide:** Includes a practical 12-chapter bilingual guide covering calm layouts, helpful error recovery, and clear button copy for both designers and AI coding assistants.

---

## For Developers & Technical Details

<details>
<summary><strong>🛠️ 30-Second Quickstart (Chat AI, Portable Web &amp; React / Next.js)</strong></summary>

### 1. Chat AI Prototyping (ChatGPT, Gemini, Claude — Zero Sandbox CSP Blocks)
1. Download **[`mehan-portable-kit.zip`](./release/mehan-portable-kit.zip)** (or click **1. Download Kit (.zip)** in Live Studio to embed your custom theme).
2. Attach the `.zip` directly to ChatGPT, Gemini, or Claude (no extraction required), click **2. Copy Chat AI Prompt** in Live Studio (or paste `PROMPT-CHAT-AI.md` from inside the archive), and describe your application.
3. The AI reads the golden reference `examples/reference-single-file.html`, `mehan/mehan-theme.css`, and `mehan/mehan-portable.min.js` directly from the archive and returns a self-contained `.html` app that renders natively inside ChatGPT Canvas, Gemini Canvas, and Claude Artifacts. *(Need a standalone no-ZIP alternative that replaces Steps 1 & 2 completely? Open the chevron `▾` menu next to Copy Chat AI Prompt to copy [`MEHAN-PORTABLE-AI-KIT.md`](./release/MEHAN-PORTABLE-AI-KIT.md) or [`MEHAN-AI-PROTOTYPE-KIT.md`](./release/MEHAN-AI-PROTOTYPE-KIT.md) and paste it alone with your app idea at the bottom.)*

### 2. Portable Web (HTML, Vue, Svelte, Astro, HTMX, Backend — Zero Bundler)
Extract **[`mehan-portable-kit.zip`](./release/mehan-portable-kit.zip)** into your project folder (zero Node.js required), or scaffold and audit directly via `npx` (`Node.js >= 22.13`) with zero `git clone`:

```bash
npx -y -p "https://github.com/alamehan/mehan-design-system/raw/main/release/mehan-portable.tgz" mehan init . --portable
npx -y -p "https://github.com/alamehan/mehan-design-system/raw/main/release/mehan-portable.tgz" mehan doctor .
```

- **Standalone Assets in [`release/`](./release):** [`mehan-fonts.css`](./release/mehan-fonts.css) + [`mehan-portable.css`](./release/mehan-portable.css) + [`mehan-portable.min.js`](./release/mehan-portable.min.js) + [`mehan-tokens.w3c.json`](./release/mehan-tokens.w3c.json) (Figma W3C tokens).

### 3. React 19, Next.js, or Vite (`@mehan/astryx` + `@astryxdesign/core`)
Scaffold `MehanProvider.tsx`, `mehan.css`, and multi-agent compliance rules (`.agents/rules/mehan-design-system.md`, `AGENTS.md`, `CLAUDE.md`) in any **React 19 (`>= 19.0.0`)** project (`Node.js >= 22.13`) with zero local clone, then install from the evergreen GitHub release tarball:

```bash
npx -y -p "https://github.com/alamehan/mehan-design-system/raw/main/release/mehan-portable.tgz" mehan init . --github
pnpm add @astryxdesign/core@~0.7.17 @stylexjs/stylex@^0.19.0 lucide-react "https://github.com/alamehan/mehan-design-system/raw/main/release/mehan-astryx.tgz"
pnpm add -D @astryxdesign/cli@~0.7.17
pnpm exec astryx init --features agents
```

*(Tip: Replace `/raw/main/` with `/raw/<commit-or-tag>/` in `package.json` whenever you want an immutable pinned tarball lock.)*

</details>

<details>
<summary><strong>🎨 All 12 Curated Themes, System Architecture &amp; Repository Map</strong></summary>

### Curated Theme Presets

| Theme | Character | Atmosphere | Heading / Body Font | Visual Feel |
|---|---|---|---|---|
| **Porcelain SaaS** *(Default)* | Signature Default | `porcelain` | `Bricolage Grotesque` / `Figtree` | Crisp porcelain white & classic blue 3D buttons |
| **Confectionery** | Warm Creative | `confectionery` | `Bricolage Grotesque` / `Figtree` | Warm cream paper & friendly berry-pink 3D buttons |
| **Espresso Berry** | Tactile Compact | `confectionery` | `Bricolage Grotesque` / `Figtree` | Compact `32px` sizing & bold espresso active tabs |
| **Sunlit Butter** | Warm & Bright | `butter` | `Outfit` / `Outfit` | Sunny buttercream canvas & crisp cobalt buttons |
| **Kyoto Matcha** | Calm & Organic | `matcha` | `Bricolage Grotesque` / `Figtree` | Soft sage-tea paper & deep moss dark mode |
| **Artisanal Cacao** | Editorial Serif | `cacao` | `Fraunces` / `Albert Sans` | Warm oat-latte canvas, roasted cacao & literary serif |
| **Cloud Y2K Pop** | Playful & Soft | `periwinkle` | `Poppins` / `Poppins` | Airy lavender-ice & playful rounded geometry |
| **Obsidian Linear** | Sleek Engineering | `obsidian` | `Albert Sans` / `JetBrains Mono` | Titanium mist & carbon black with crisp corners |
| **Stone Editorial** | Quiet Workspace | `stone` | `Fraunces` / `Figtree` | Warm sandstone & calm teal for reading and AI tools |
| **Solar Citrus** | Creative Studio | `butter` | `Bricolage Grotesque` / `Outfit` | Golden warmth paired with vibrant tangerine energy |
| **Nordic Fjord** | Crisp Analytics | `porcelain` | `Montserrat` / `Figtree` | High-clarity porcelain & cool fjord teal for fintech |
| **Velvet Crimson** | Bold Culture | `stone` | `Fraunces` / `Figtree` | Soft alabaster stone paired with rich ruby contrast |

### Monorepo Architecture

```mermaid
flowchart LR
  dna["@mehan/dna<br/>Color Math · Contrast · W3C"] --> ast["@mehan/astryx<br/>Astryx Themes · Extensions · Fonts"]
  dna --> prt["@mehan/portable<br/>Standalone CSS/JS · AI Kit"]
  ast --> stu["apps/studio<br/>Interactive Bilingual Studio"]
  prt --> stu
  stu --> web["GitHub Pages + Offline STUDIO.html"]
  ast --> rel["release/*.tgz + W3C JSON<br/>(via scripts/pack-release.mjs)"]
  prt --> rel
```

| Path | Role |
|---|---|
| [`packages/dna`](./packages/dna) | `@mehan/dna` — Perceptual OKLCH color engine, atmospheres, accents, WCAG 2.2 AA contrast auditor, undo/redo store, `Intl` formatters, and W3C token exporter. |
| [`packages/astryx`](./packages/astryx) | `@mehan/astryx` — Official Meta Astryx theme provider (`createMehanTheme`), prebuilt themes, workspace & creative extensions, runtime hooks, offline WOFF2 fonts, and AI agent docs. |
| [`packages/portable`](./packages/portable) | `@mehan/portable` — Framework-free `.mh-*` CSS generator, progressive JS runtime, AI Prototype Kit generator, and single-HTML starter builder. |
| [`apps/studio`](./apps/studio) | `@mehan/studio` — Interactive bilingual (`EN`/`ID`) Studio organized into `components/`, `views/`, `catalog/`, `templates/`, `theme-editor/`, and `gallery/` (the Overview Showcase of live example screens). |
| [`bin/mehan.mjs`](./bin/mehan.mjs) | Cross-platform project scaffolding, compliance doctor & token CLI (`init`, `doctor`, `tokens`, `ai-kit`, `set-scope`). |
| [`scripts/`](./scripts) | [`pack-release.mjs`](./scripts/pack-release.mjs) release bundler plus one-click Windows (`.cmd`) and macOS/Linux (`.command`) launchers. |
| [`release/`](./release) | Evergreen tarballs (`mehan-dna.tgz`, `mehan-astryx.tgz`, `mehan-portable.tgz`), 1-click `mehan-portable-kit.zip`, Portable CSS/Fonts/JS, AI Kits, CDN HTML, and W3C tokens. |
| [`docs/`](./docs) | **[`DESIGN-SYSTEM-REPLICATION-PLAYBOOK.md`](./docs/DESIGN-SYSTEM-REPLICATION-PLAYBOOK.md)** — Complete blueprint for building sibling domain design systems. |
| [`tests/`](./tests) | [`tests/unit/`](./tests/unit) (Vitest contrast, CLI & repo-hygiene proofs) and [`tests/e2e/`](./tests/e2e) (Playwright visual & `axe` WCAG 2.2 AA suites). |

Run `pnpm install && pnpm verify` *(requires `Node.js >= 22.13.0` and `pnpm >= 10`; or double-click [`scripts/verify-windows.cmd`](./scripts/verify-windows.cmd) / [`scripts/verify-mac-linux.command`](./scripts/verify-mac-linux.command))* to run the full automated verification pipeline (`build`, `typecheck`, `mehan doctor`, `test:unit`, `verify:astryx`, and `test:e2e`).

</details>

<details>
<summary><strong>🧭 Design Boundaries, Version Stability &amp; Replication Guide</strong></summary>

- **Pinned Core Stability (`@astryxdesign/core ~0.7.17`):** Versions are pinned intentionally so upstream updates never unexpectedly shift focus behavior or styling; upgrades are tested explicitly via `pnpm verify`.
- **Zero Forked Core Primitives:** Standard controls (`Button`, `Dialog`, `Selector`, `Table`, `Tabs`) stay 100% native Meta Astryx primitives styled through official theme slots (`createMehanTheme.ts`).
- **Separate Sibling Systems for Distinct Domains:** Mehan is crafted for modern SaaS apps, creative studios, and AI workspaces. To standardize high-density enterprise systems with distinct domain widgets (such as **HRIS**, **Project Management**, or **ERP**), follow **[`docs/DESIGN-SYSTEM-REPLICATION-PLAYBOOK.md`](./docs/DESIGN-SYSTEM-REPLICATION-PLAYBOOK.md)** alongside [`AGENTS.md`](./AGENTS.md) and [`CLAUDE.md`](./CLAUDE.md).
- **Companion AI Agent Playbooks:** Pair Mehan Design System with **[Mehan Skills](https://github.com/alamehan/mehan-skills)** ([Live Studio](https://alamehan.github.io/mehan-skills/)) — portable single-file `SKILL.md` playbooks built on this same Porcelain SaaS foundation.

</details>

---

Designed and built with care by **[M. Raihan Rafiiful Allaam (@alamehan)](https://alamehan.github.io)** — *Product Designer & Product Engineer*. Released under the [MIT License](./LICENSE) (see [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md)).
