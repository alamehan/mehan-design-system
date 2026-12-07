# `@mehan/dna` (`v1.1.1`)

Zero-DOM, framework-agnostic parametric token, perceptual OKLCH color math, WCAG 2.2 AA contrast auditing, coalesced undo/redo history, `Intl` formatting, file validation, and W3C Design Tokens (DTCG) engine powering **Mehan Design System**.

Runs identically in Node.js, Edge Workers, Deno, Bun, and modern browsers with **zero runtime dependencies**.

## Installation

```bash
# Install directly from GitHub release tarball
pnpm add "https://github.com/alamehan/mehan-design-system/raw/main/release/mehan-dna-1.1.1.tgz"

# Or via @mehan/astryx/dna in React + Meta Astryx apps
import {resolveMehanDna, auditMehanThemeContrast} from '@mehan/astryx/dna';
```

## Core Modules

1. **Atmospheres, Accents & Tactile Materials (`resolveMehanDna`)**
   - 8 canonical neutral atmospheres (`confectionery`, `porcelain`, `stone`, `butter`, `matcha`, `cacao`, `periwinkle`, `obsidian`) strictly obeying monotonic dark-mode optical depth (`socket < well < paper < tray < surface < raised < float`).
   - 10 curated brand accents (`strawberry`, `blueberry`, `mint`, `tangerine`, `grape`, `teal`, `cobalt`, `matcha`, `cacao`, `crimson`) plus arbitrary `#rrggbb` custom OKLCH seeds.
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
   - Domain-neutral token-driven `2.5D` empty-state vignettes, consequence confirmation vignettes, deterministic SVG ID scoping (`compileEmptyScene`), and `SG1–SG7` / `G1–G6` static craft validators.
