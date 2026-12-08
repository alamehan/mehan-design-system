# AGENTS.md — Universal Multi-Agent Entrypoint for Mehan Design System

> **Applies to:** Claude Code ([`CLAUDE.md`](./CLAUDE.md)), Antigravity / Gemini, OpenAI Codex, Cursor, Windsurf, and any AI coding agent either **(Mode A)** building a downstream product with Mehan Design System or **(Mode B)** maintaining `mehan-design-system` itself.

---

## Mode A · Consumer Compliance Contract (Building Apps *With* Mehan Design System)

Whenever a user points you to `mehan-design-system` (or installs `@mehan/astryx` / `@mehan/portable`), follow these **10 Non-Negotiable Product Laws** across React, Vanilla HTML, Vue, Svelte, and single-HTML prototypes:

1. **Product Identity Lock:** Give the product its own domain name and a sculpted multi-element geometric emblem (`<IconTile motion="hover" size="sm">` or `.mh-icon-tile[data-motion="hover"]` — calm at rest in persistent topbars). **Never** render Mehan Studio's 12-theme picker, a theme-preset badge, or a single-letter `"M"` monogram; expose only an icon-only Moon/Sun Light/Dark toggle in the header.
2. **Zero Raw Unstyled HTML Controls & Zero Ghost Classes:** Never ship raw unstyled `<button>`, `<input>`, `<select>`, or `<textarea>` elements, and never invent ghost `.mh-*` or `.mehan-*` classes. Use `@astryxdesign/core` + `@mehan/astryx` in React (with `@mehan/astryx/eslint` enabled) or verified `.mh-*` classes in `@mehan/portable` (every non-submit HTML button must declare `type="button"`).
3. **Authentic Typography Parity:** Load [`packages/astryx/fonts.css`](./packages/astryx/fonts.css) in React or [`release/mehan-fonts.css`](./release/mehan-fonts.css) (or `node bin/mehan.mjs init --portable --embed-fonts`) in Portable HTML so `Bricolage Grotesque`, `Figtree`, and `Geist Mono` render offline with zero Google Fonts calls.
4. **7-Role Tactile Surface Hierarchy & Custom Widget Derivation:** Build every custom domain widget (timeline, node graph, audio deck, Kanban card) strictly from Mehan's 7 surface roles (`socket < well < paper < tray < surface < raised < float`). Group inner panels inside borderless `tray` (`var(--mehan-tray)` / `.mh-tray`) rather than white card-inside-card, keep `:focus-visible` neutral ink (`Focus != Selection`), and guarantee `>= 44px` touch targets on coarse pointers.
5. **Spatial Shell Ergonomics (Zero `calc(100dvh - ...)`):** Use `<StudioShell>` (`.mh-studio-shell`) for full-viewport creative/IDE studios (`100dvh` zero-outer-scroll flex chain with `minHeight: 0` panes and `PanelToggleButton` `Ctrl/⌘ + \`), or `<WorkspaceLayout>` (`.mh-workspace`) for multi-pane apps, releasing outer height at `<= 560px` (`200%` zoom) and `<= 768px` mobile.
6. **Calm Monochrome-to-Primary Visual Forms:** Use `<ChoiceTiles>` paired with `<VisualTile>` (`88×44` `currentColor` schematics) or `<MaterialGem>` (`22px` 3D spheres) — or `.mh-choice-tiles > .mh-choice` — so unselected choices stay calm neutral and only the selected `aria-checked="true"` choice lights up in brand accent.
7. **Single-Row Segmented Controls & Mobile Sticky Ceiling (`<= 240px`):** Keep `<SegmentedControl>` (`.mh-seg`) strictly single-row (`2–4` concise items); switch `4+` or long mobile options to `<Selector placement="below">` (`.mh-select`) or `.mh-chip-row-scroll`. Never put `aria-selected` on segmented/choice buttons (`role="radio"` uses `aria-checked`), and cap sticky mobile headers/toolbars at `<= 240px`.
8. **Two-Tier Floating 2.5D Empty States (`<= 2` Controls):** Use `<MehanEmptyState scene="workbench | canvas | document | atlas | media | vault" />` (or `.mh-empty` + `[data-mh-empty-scene]`) with **zero** stage baseplate rectangles and **zero** `1px dashed` borders (reserve dashed borders strictly for file dropzones). Limit empty-state actions to **at most 2 top-level controls**, packing extra sample presets into `<SplitButton variant="secondary">` (`.mh-split`).
9. **Role-Based Dialog Dismissal & 2.5D Consequence Vignettes:** Standard `<Dialog>` / `<Drawer>` overlays include `X`, `Escape`, and backdrop click. Irreversible or state-replacing confirmations use `<ConfirmDialog kind="delete | reset | replace | restore" />` (`role="alertdialog"`, top `<ModalVignette>`, **no** `X` button, backdrop-click disabled, `Cancel` auto-focused, verb-first action label, and opener focus restored on close).
10. **Automated Compliance Doctor:** Run `npx -y -p "https://github.com/alamehan/mehan-design-system/raw/main/release/mehan-portable.tgz" mehan doctor .` (or `node bin/mehan.mjs doctor <project-dir>` inside a local clone, plus `window.MehanPortable.audit()` / `?mh-doctor=1` in Portable HTML) before finishing any UI task.

---

## Mode B · Maintainer Read Order & 5 Binding Invariants (Editing `mehan-design-system`)

### 1. Session Read Order

1. **[`README.md`](./README.md)** *(and **[`README.id.md`](./README.id.md)**)* — Architectural thesis (*Meta Astryx's engine × Mehan's tactile soul*), workspace map, and 60-second onboarding paths.
2. **[`CLAUDE.md`](./CLAUDE.md)** — Monorepo responsibilities, component UX discipline, command reference, 6-gate `pnpm verify` pipeline, and **§4 Future Evolution & Auto-Sync Matrix**.
3. **[`packages/astryx/src/createMehanTheme.ts`](./packages/astryx/src/createMehanTheme.ts)** — Official Meta Astryx theme provider mapping perceptual OKLCH DNA (`@mehan/dna`) onto Core component slots.
4. **[`docs/DESIGN-SYSTEM-REPLICATION-PLAYBOOK.md`](./docs/DESIGN-SYSTEM-REPLICATION-PLAYBOOK.md)** — Complete step-by-step blueprint and kickoff prompt when cloning this architecture to create sibling `@alamehan` design systems (HRIS, Project Management, Enterprise SaaS).

### 2. The 5 Binding Invariants

| Lock | Mandatory Rule |
|---|---|
| **Lock 1 · Zero-Fork Meta Astryx Core** | Never fork, vendor, or copy-paste `@astryxdesign/core` components. Always compose or configure official props (`<Selector placement="below">`, `<Collapsible>`, `<Code>`) and style official component slots in [`createMehanTheme.ts`](./packages/astryx/src/createMehanTheme.ts). |
| **Lock 2 · 4-Step Extension Ladder & Pure Domain Neutrality** | Follow **1) Reuse Core -> 2) Compose -> 3) Theme Override -> 4) Extend (`@mehan/astryx`)** strictly when WAI-ARIA behavior or spatial topology genuinely differs. Keep all components and docs 100% universal with zero private-repo bias, and enforce `min-width: 0` inside every flex/grid card boundary. |
| **Lock 3 · 3-Bucket Evergreen Copywriting** | **Bucket 1 (Dynamic UI Badges):** bind live counts from runtime arrays (`{items.length}`) — never hardcode numbers in JSX strings. **Bucket 2 (Cross-File Prose & Static SVGs):** write durable capability-first prose in [`README.md`](./README.md), [`README.id.md`](./README.id.md), [`assets/`](./assets), and AI docs with zero brittle micro-tallies, zero temporal filler (*"new"*, *"recently"*), and zero leaked plumbing jargon (*"zero API keys"*, *"via localStorage"*). **Bucket 3 (Automated Ledgers):** assert exact structural counts inside [`tests/unit/`](./tests/unit) against single-source exports. |
| **Lock 4 · Multi-Viewport Visual QA Before Shipping** | Render every UI, theme, or SVG change in headless Chromium via Playwright across Desktop (`1366×900` Light & Dark), Mobile (`375×812`, `0px` horizontal overflow), and open interactive states (`Selector` popups, `Collapsible` panels, inline `Code`), inspecting actual `.png` screenshots before concluding. |
| **Lock 5 · 5-Command `pnpm verify` + Gate 6 Visual QA & Clean Release Sync** | Every change must pass `pnpm verify` (the 5 automated CLI gates: `pnpm build` -> `pnpm typecheck` -> `pnpm test:unit` -> `pnpm verify:astryx` -> `pnpm test:e2e` with `axe` WCAG 2.2 AA) plus **Gate 6** (Lock 4 Playwright Screenshot Visual QA). Each package builds only its own `dist/`, while [`scripts/pack-release.mjs`](./scripts/pack-release.mjs) assembles [`release/`](./release) (`mehan-{dna,astryx,portable}.tgz` + `mehan-portable-kit.zip`) cleanly. Pushing `main` automatically deploys `apps/studio/dist` to GitHub Pages via [`.github/workflows/deploy-studio.yml`](./.github/workflows/deploy-studio.yml). |
