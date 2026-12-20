# `@mehan/astryx` (`v1.7.0`)

Official provider and tactile extension layer on top of **Meta Astryx (`@astryxdesign/core ~0.7.17`)** — keeping every Meta Astryx WAI-ARIA primitive intact while adding curated OKLCH tactile atmospheres, brand accents, parametric + slot-level theming (`createMehanTheme`), self-hosted OFL WOFF2 font families, universal workspace & creative components, ergonomic runtime hooks, and AI-indexed UX guides.

## Quick Setup

> **Peer & Runtime Prerequisites:** `react >= 19.0.0`, `react-dom >= 19.0.0`, `@astryxdesign/core ~0.7.17`, `@stylexjs/stylex ^0.19.0`, and `Node.js >= 22.13.0` for `npx` / `@astryxdesign/cli` tooling.

```tsx
import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import '@mehan/astryx/fonts.css';
import '@mehan/astryx/themes/mehan-porcelain.css';
import '@mehan/astryx/styles.css';

import {LayerProvider} from '@astryxdesign/core';
import {Theme} from '@astryxdesign/core/theme';
import {mehanPorcelainTheme} from '@mehan/astryx/themes/mehan-porcelain';

export function AppProviders({children}: {children: React.ReactNode}) {
  return (
    <Theme theme={mehanPorcelainTheme} mode="system">
      <LayerProvider>{children}</LayerProvider>
    </Theme>
  );
}
```

## Universal Extension Components & Workspaces (`@mehan/astryx`)

1. **Workspace, Stage & Inspector Layouts:** `StudioShell` (`100dvh` zero-outer-scroll app/studio frame with `PanelToggleButton` & automatic `<768px` / `200%`-zoom scroll release), `WorkspaceLayout` (adaptive multi-panel workbench on Astryx `Layout` + `LayoutPanel` + `ResizeHandle` + `Drawer`), `CanvasStage` (recessed interactive viewport + HUD + transport), `PropertyRow` (narrow-panel inspector row with `InfoTip` & 1-click reset)
2. **Actions & Viewport Triggers:** `SplitButton`, `CopyButton`, `InlineConfirm`, `CanvasZoomBar`
3. **Form, Color, Spatial & Rich Editors:** `ChoiceTiles` (`VisualTile` + `MaterialGem`), `DigitEntry` (`OtpInput`), `Rating`, `PrecisionSlider` (inline or stacked with 1-click default reset), `AngleDial`, `AnchorMatrix`, `TimelineScrubber`, `ColorSwatch` (with optional inline/stack label), `ColorWell`, `ColorPicker` (with `hasAlpha`), `GradientPicker` (`formatGradientCss`), `ImageWell`, `CodeEditor` (WCAG 2.1.2 `Esc -> Tab`), `MarkdownEditor`
4. **Content, Tables, Hierarchy & Data Viz:** `IconTile` (`2.5D` identity emblem with `still | hover | loop` motion), `EmptyScene` & `MehanEmptyState` (pure floating `2.5D` vignettes + `<= 2`-action grammar), `MiddleTruncate`, `ColumnSettingsMenu` (paired with Astryx `useTableColumnSettingsState`), `ColumnView` (2D-keyboard Miller columns), `Timeline`, `MetricCard`, `DataChart` (`line | area | bar | horizontal-bar` + SR `<table>`), `Sparkline`, `Gauge`, `ActivityRing`
5. **Feedback, Overlays & Theme Utilities:** `ModalVignette` & `ConfirmDialog` (role-based `alertdialog` confirmation with `2.5D` consequence vignette), `InlineMessage`, `ErrorSummary`, `ShortcutSheet` (`?` modal wired to `useMehanShortcuts`), `NotificationCenter`, `Tour`, `ThemeSwitch`
6. **Compliance ESLint Plugin (`@mehan/astryx/eslint`):** Zero-tolerance flat-config AST rules (`no-raw-controls` covering `<button>`, `<input>`, `<select>`, `<textarea>`, `<details>`, `<dialog>`, `<progress>`, `<meter>`, bare `<table>`, dynamic `className` bypasses, and `<TextInput type="date|color|range|number">` with explicit `data-mehan-custom` opt-in; plus `no-calc-viewport-offset` and `no-dashed-empty-state`) enforcing Mehan component and viewport hygiene at build time.

## Ergonomic Runtime Hooks & `@mehan/astryx/dna`

- **Shortcuts:** `useMehanShortcuts`, `usePrimaryAction`, `useRegisteredShortcuts`, `formatShortcutKeys`, `isTypingTarget`
- **Viewport, Scroll & Motion:** `useMehanViewport`, `MEHAN_MEDIA_QUERIES`, `useNestedWheelChaining`, `handleNestedWheel`
- **Form Resilience:** `useAutoDraft`, `useUnsavedGuard`
- **Theme, History & File I/O:** `MEHAN_THEME_INIT_SCRIPT`, `useMehanThemeMode`, `useHistoryStore`, `copyTextSafe`, `readFileText`, `pickFiles`, `downloadBlob`, `downloadJson`
- **DNA (`@mehan/astryx/dna`):** `createMehanTheme`, `resolveMehanDna`, `auditMehanThemeContrast`, `createHistoryStore`, `createBurstGate`, `renderEmptyScenePreset`, `compileEmptyScene`, `validateEmptyScene`, `renderModalVignetteSvg`, `inferModalVignetteKind`, `validateIdentityIcon`, `validateFile`, `exportW3cDesignTokens`, `formatNumber`, `formatCurrency`, `formatBytes`, `formatRelativeTime`

## AI Agent Guides (`astryx docs`) & Single-HTML Browser Runtime

- `mehan-design-rules` · `mehan-ux-complexity` · `mehan-copy-and-states` · `mehan-ergonomics-and-motion` · `mehan-forms-and-i18n` · `mehan-page-archetypes` · `mehan-runtime-hooks`
- Every component exported from [`src/index.ts`](./src/index.ts) and documented via `src/components/*/*.doc.mjs` is automatically bundled into `/cdn/mehan-runtime.{css,js}` and synced into `@mehan/portable`'s `MEHAN-AI-PROTOTYPE-KIT.md` during `pnpm build`.
