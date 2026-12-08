# `@mehan/dna` (`v1.2.0`)

Zero-DOM, framework-agnostic parametric token, perceptual OKLCH color math, WCAG 2.2 AA contrast auditing, coalesced undo/redo history, `Intl` formatting, file validation, and W3C Design Tokens (DTCG) engine powering **Mehan Design System**.

Runs identically in Node.js, Edge Workers, Deno, Bun, and modern browsers with **zero runtime dependencies**.

## Installation

```bash
# Install directly from the evergreen GitHub release tarball
pnpm add "https://github.com/alamehan/mehan-design-system/raw/main/release/mehan-dna.tgz"

# Or via @mehan/astryx/dna in React + Meta Astryx apps
import {resolveMehanDna, auditMehanThemeContrast} from '@mehan/astryx/dna';
```

## Core Modules

1. **Atmospheres, Accents & Tactile Materials (`resolveMehanDna`)**
   - 8 canonical neutral atmospheres (`confectionery`, `porcelain`, `stone`, `butter`, `matcha`, `cacao`, `periwinkle`, `obsidian`) strictly obeying monotonic dark-mode optical depth (`socket < well < paper < tray < surface < raised < float`).
   - 10 curated brand accents (`strawberry`, `blueberry`, `mint`, `tangerine`, `grape`, `teal`, `cobalt`, `matcha`, `cacao`, `crimson`), case-insensitive human/LLM display aliases (`royal`, `cherry`, `emerald`, `iris`, `terracotta`, etc. via `MEHAN_ACCENT_ALIASES` & `resolvePresetAccentId`), plus arbitrary `#rrggbb` custom OKLCH seeds.
   - Sculptural 3-stop primary gradients, harmonious 1-shade-darker 3D lips (`candy | subtle | flat`), recessed wells, and multi-layer colored shadows.
2. **Perceptual OKLCH Math & WCAG 2.2 AA Auditor**
   - `hexToOklch`, `oklchToHex`, `mixOklab`, `generateOklchScale`, `suggestOklchHarmonies`, `contrastRatio`, `ensureContrast`, `gradientBandContrast`, `auditMehanThemeContrast`.
3. **Coalesced Undo/Redo State Store (`createHistoryStore`, `createBurstGate`)**
   - Framework-agnostic state history coalescing high-frequency slider/color-picker scrubs into single undo steps (`undo`, `redo`, `transient`, `coalesce`, and idle-rotating `createBurstGate`).
4. **Locale-Memoized `Intl` Formatters & Pure File Validation**
   - `formatNumber`, `formatCompactNumber`, `formatCurrency`, `formatPercent`, `formatBytes`, `formatRelativeTime`, `parseLocalIsoDate`.
   - `validateFile`, `matchesAcceptedType` (MIME, wildcard `type/*`, `.ext`, and byte-size caps with structured issue codes).
5. **Symmetric W3C DTCG Token Export (`exportW3cDesignTokens`)**
   - Exports 1:1 symmetric `color.light` and `color.dark` (25 keys each), `dimension`, and `fontFamily` tokens for Figma Tokens Studio, Penpot, and Style Dictionary.
6. **Pure Floating `2.5D` Scenes & Craft Validators (`renderEmptyScenePreset`, `renderModalVignetteSvg`, `validateEmptyScene`, `validateIdentityIcon`)**
   - Domain-neutral token-driven `2.5D` empty-state vignettes, consequence confirmation vignettes, deterministic SVG ID/class scoping (`compileEmptyScene`), and built-in static craft validators:
     - **Scene Craft Gates (`SG1–SG7` in `validateEmptyScene`):** valid `<svg viewBox>`, floating geometry without opaque background plates, bounded shape budget (`<= 24`), zero raw `#hex`/`rgb()`/`hsl()` literals (must bind `var(--mehan-scene-*)` / `var(--mh-scene-*)`), zero heavy `<filter>`/`<feGaussianBlur>`, `@media (prefers-reduced-motion: reduce)` pause support, and `0%/100%` keyframe loop closure.
     - **Identity Icon Tilecraft Gates (`G1–G6` in `validateIdentityIcon`):** valid `<svg viewBox>`, bounded shape budget (`<= 18`), zero `<text>` elements inside emblems, zero raw color literals, zero heavy SVG blur filters, and reduced-motion compliance when animated.
