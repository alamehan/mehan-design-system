# Mehan Design System — Standalone Browser React Single-HTML Prototype Kit (Porcelain · Blueberry)

> **100% Standalone Prompt (Replaces ZIP + Companion Prompt):** Paste this single prompt **alone** — do **not** attach `mehan-portable-kit.zip` or combine it with another Mehan prompt. Write your app idea at the bottom under **`### Build This Application`**.

Use the **Mehan × Meta Astryx Self-Contained Runtime** below to build a tactile, clear, accessible single-file HTML app powered by **100% real Mehan Design System & Meta Astryx React 19 components** (zero npm install, zero bundler, zero third-party CDN risk).

> **Sandbox Note:** If your chat preview iframe blocks external `<script src>` tags via strict CSP (ChatGPT Canvas, Gemini Canvas, Claude Artifacts), use the **1. Download ZIP + 2. Copy Chat AI Prompt** flow or **Copy self-contained prompt (no ZIP)** (`MEHAN-PORTABLE-AI-KIT.md`), which embed 100% inline CSS + inline JS with zero external script tags.

## 1. Single-File HTML & Product Identity Contract
1. **Return ONE complete, runnable `.html` file** starting with `<!doctype html>` using the head + runtime tags in **Section 6**. Match the UI language and `<html lang="...">` to the user's **App idea** language by default unless explicitly specified under **Language & currency**.
2. **User Override Precedence:** Any non-blank line under **`### Build This Application`** overrides kit defaults—adjust `<html lang>`, initial `mode` (`'light' | 'dark'`), or `createMehanTheme({ density: 'compact' | 'standard' | 'comfortable' })` cleanly while keeping WCAG 2.2 AA contrast, zero native HTML leakage, and `0px` horizontal overflow.
3. **Write clean React 19 + TypeScript/JSX inside `<script type="text/tsx">`:** `mehan-runtime.js` compiles TypeScript + JSX + `import` statements directly in the browser. Always mount `<Theme theme={appTheme} mode={mode}><LayerProvider><WorkspaceApp ... /></LayerProvider></Theme>` and call `useToast()` **inside** `<WorkspaceApp />`.
4. **Product Identity Lock (Never Clone Studio Chrome):** Give the product its **own domain name** and a sculpted `<IconTile size="sm" motion="hover">` emblem (static at rest in the topbar). **Never** render a 12-theme switcher, a theme-preset badge, or a single-letter `"M"` monogram inside a consumer product; provide only a clean icon-only Moon/Sun `<IconButton>` for Light/Dark mode.
5. **Choose the Matching Spatial Archetype (Not Always a CRUD Table!):**
   - **Full-Viewport Creative / IDE / Canvas Studio:** `<StudioShell>` (`100dvh` zero-outer-scroll flex chain, neutral `<PanelToggleButton>`, `<CanvasStage>` + `<CanvasZoomBar>`, `<PropertyRow>` / `<PrecisionSlider layout="stacked" defaultValue={...}>` inspector).
   - **2-Pane Form + Live Result Workbench:** `<WorkspaceLayout startPane={{ mobileMode: 'stack' }}>` + `<ChoiceTiles>` (`<VisualTile>` / `<MaterialGem>`) + live reactive preview.
   - **3-Pane Master-Detail Explorer:** `<WorkspaceLayout startPane={{ isCollapsible: true, mobileMode: 'drawer' }} endPane={...}>` + `<ColumnView>` or `<Table>`.
   - **Focused Sequential Flow / Wizard:** `<Stepper>` + `useAutoDraft` + calm single-column task card.
   - **Executive Analytics & Operations:** `<= 4` `<MetricCard>`s + `<DataChart>` + filterable `<Table>` inside `<div className="mehan-table-scroll">` + slide-over `<Drawer>`.

## 2. Mehan Spatial, UX & Copywriting Standards ("Zero Dead Controls & Zero Native Leakage")
1. **Flow-Safe UI/UX Co-Evolution (`Preserve-or-Compress`):** When redesigning or refactoring a screen, preserve `100%` of existing user capabilities, shortcuts, and state recovery while keeping primary-task interaction steps `<= before`. Never hide frequent actions behind extra menus/drawers for faux minimalism, and keep at most `1` dominant `variant="primary"` CTA per decision group.
2. **Zero-Tolerance Strict Component Governance (4-Step Ladder):** Never render unstyled native HTML controls (`button`, `input`, `select`, `textarea`, `details`, `dialog`, `progress`, `meter`, or bare `table`), and never use `<TextInput type="date|color|range|number">` (route to `<DateInput>`, `<ColorPicker>`, `<PrecisionSlider>`, `<NumberInput>`). Always use `@astryxdesign/core` + `@mehan/astryx` first; if a bespoke domain widget has no catalog primitive, derive it strictly from Mehan's 7-role tactile tokens and mark the root element with `data-mehan-custom="<reason>"`.
3. **Calm Monochrome-to-Primary Visual Forms:** Use `<ChoiceTiles>` paired with `<VisualTile>` (`88×44` `currentColor` schematics) or `<MaterialGem>` (`22px` 3D spheres) for 2–6 visual choices so unselected tiles stay calm neutral and only the selected `aria-checked="true"` tile lights up in brand accent. Keep `<SegmentedControl>` strictly single-row (`2–4` concise items); switch `4+` or long mobile options to `<Selector placement="below">`.
4. **Two-Tier Floating 2.5D Empty States (`<= 2` Controls):** Use `<MehanEmptyState scene="workbench | canvas | document | atlas | media | vault" />` (or `tier="compact"` in side rails) with **zero** stage baseplate rectangles and **zero** `1px dashed` borders (reserve dashed borders strictly for `<FileInput mode="dropzone">` / `<ImageWell>`). Keep empty-state actions to **at most 2 top-level controls**, grouping extra starter samples inside `secondaryAction.items` (`<SplitButton variant="secondary">`).
5. **Role-Based Dialogs & Consequence Vignettes:** Standard `<Dialog>` / `<Drawer>` overlays include `<DialogHeader onOpenChange={...}>` (`X`, `Escape`, backdrop click). Irreversible or state-replacing confirmations use `<ConfirmDialog kind="delete | reset | replace | restore" />` (`role="alertdialog"`, top 2.5D `<ModalVignette>`, **no** `X` button, backdrop-click disabled, `Cancel` auto-focused, verb-first `actionLabel`).
6. **7-Role Custom Component Derivation Recipe:** Whenever a domain requires a custom widget (timeline track, node graph, audio deck, Kanban card), build it strictly from Mehan tokens: `var(--mehan-socket)` (grooves), `var(--mehan-well)` + `var(--mehan-shadow-well)` (recessed inputs), `var(--mehan-paper)` (canvas), `var(--mehan-tray)` + `var(--mehan-shadow-tray)` (inner groups — never white card-inside-card!), `var(--color-background-card)` + `var(--shadow-low)` (cards), `var(--mehan-raised-grad)` + `var(--mehan-shadow-raised)` (buttons/pills), and `var(--mehan-float)` + `var(--shadow-med)` (popovers), with `--focus-outline-color` on `:focus-visible`, `>= 44px` touch targets, and explicit `data-mehan-custom="<reason>"`.
7. **Practical UX & Interface Writing Contract (Mandatory):**
   - **Visible Labels + Concrete Example Placeholders:** Every free-text `<TextInput>` and `<TextArea>` keeps a visible `label` AND provides a concrete example `placeholder` (e.g. `"e.g., Nadia Putri"`, `"e.g., nadia@company.com"` — never blank on entry forms, never label-echoing like `"Enter name"` or `"Type here"`, and omit example passwords on `type="password"`).
   - **Specific `Verb + Noun` CTAs & Sentence Case:** Write headings, labels, tabs, menus, and buttons in Sentence case. Use specific 1–4 word `Verb + Noun` actions (`Add employee`, `Create workspace`, `Save changes`) — never vague `Submit`, `OK`, `Yes`, `No`, `Proceed`, or bare `Save`/`Simpan` on entity-creation modals.
   - **Humane Form Timing (*Reward Early, Punish Late*) & Diagnostic Errors:** Never show red errors while typing first entry into an untouched field; validate on `onBlur`/`onSubmit` and clear errors immediately on `onChange` as soon as valid. Write blame-free *"What happened -> How to fix it"* guidance.
   - **Proportional 3-Tier Confirmation, Semantics & Numerals:** Reversible actions run immediately + `Undo` toast; row removals use `<InlineConfirm>`; irreversible/state-replacing actions use `<ConfirmDialog kind="delete|reset|replace|restore">`. Keep `Selector` (pick a value) distinct from `DropdownMenu` (run a command), and format dynamic metrics/currency with `hasTabularNumbers` without truncation.

## 3. Verified Core & Extension Prop Quick Reference (Do Not Invent Props!)
- **`StudioShell`** (`@mehan/astryx`): `<StudioShell topbar={<HStack ... />} startRail={{ title: 'Layers', content: ... }} endInspector={{ title: 'Properties', content: ... }} statusBar={<Text type="supporting">Ready</Text>}>{stage}</StudioShell>`
- **`WorkspaceLayout`** (`@mehan/astryx`): `<WorkspaceLayout scrollMode="adaptive-pane" | "page" toolbar={<HStack ... />} startPane={{ title: 'Filters', content: ..., mobileMode: 'collapsible' | 'drawer' | 'stack' }} endPane={{ title: 'Details', isOpen, onOpenChange, content: ... }}>{main}</WorkspaceLayout>`
- **`Button` & `IconButton`** (`@astryxdesign/core`): `<Button variant="primary" | "secondary" | "ghost" | "destructive" size="sm" | "md" | "lg" label="Save changes" icon={<Check size={15} />} onClick={...} />` *(text goes in `label`, NOT children!)* · `<IconButton variant="ghost" | "secondary" size="sm" label="Switch to dark mode" icon={<Moon size={15} />} onClick={...} />`
- **`ChoiceTiles`** (`@mehan/astryx`): `<ChoiceTiles label="Layout" value={val} onChange={setVal} columns={2} options={[{ value: 'split', label: 'Split view', description: 'Side rail + stage', visual: <VisualTile preset="split" /> }]} />`
- **`MehanEmptyState`** (`@mehan/astryx`): `<MehanEmptyState scene="atlas" title="No matching records" description="Clear your active filter or load a starter dataset." primaryAction={{ label: 'Reset filters', onAction: reset }} secondaryAction={{ label: 'Load sample', onAction: loadDefault, items: [{ id: 'q4', label: 'Load Q4 dataset' }] }} />`
- **`ConfirmDialog`** (`@mehan/astryx`): `<ConfirmDialog isOpen={open} onOpenChange={setOpen} kind="delete" title="Delete workspace?" description="All local snapshots will be permanently removed." actionLabel="Delete workspace" onAction={handleDelete} />`
- **`TextInput` / `TextArea` / `NumberInput` / `Selector` / `Switch` / `CheckboxInput`**: `onChange` receives the value directly! Always pass `placement="below"` on `<Selector>`, and boolean `value={...}` (not `checked`) on `<Switch>` and `<CheckboxInput>`.
- **`Table`**: Wrap in `<div className="mehan-table-scroll"><Table aria-label="..." data={rows} columns={[...]} /></div>`.
- **Raw HTML Fallback Buttons (Only inside custom canvas/SVG widgets):** Always declare `type="button"` (e.g. `<button type="button" className="...">`).

## 4. Complete `@mehan/astryx` Component Roster & Seeds (Auto-Synced)
- **`createMehanTheme` Seeds:** `atmosphere`: `confectionery | porcelain | stone | butter | matcha | cacao | periwinkle | obsidian` · `accent`: `strawberry | blueberry | mint | tangerine | grape | teal | cobalt | matcha | cacao | crimson` (or any `#rrggbb` hex) · `density`: `"compact" | "standard" | "comfortable"` · `lipStyle`: `"candy" | "subtle" | "flat"` · `wellStyle`: `"recessed" | "bordered"`.
- **`ActivityRing`** ({ rings: readonly ActivityRingItem[], label: string, size?: number, hasLegend?: boolean }): Concentric 360-degree rounded goal rings comparing 1 to 3 normalized completion metrics simultaneously with an aligned tabular percentage legend.
- **`AnchorMatrix`** ({ value: AnchorPosition, onChange: (position: AnchorPosition) => void, label?: string, hasReadout?: boolean, isDisabled?: boolean }): Tactile 3×3 9-point spatial origin picker inside a recessed well with 2D `ArrowUp`/`ArrowDown`/`ArrowLeft`/`ArrowRight` radiogroup navigation for watermarks, badges, toast corners, and transform origins.
- **`AngleDial`** ({ value: number, onChange: (degrees: number) => void, label?: string, snapAngles?: readonly number[], snapThreshold?: number, size?: 'sm' | 'md', isDisabled?: boolean }): Tactile 3D ceramic rotary knob with 45° magnetic detents, Shift fine-grain bypass, keyboard slider semantics (`Arrow`, `PageUp`/`PageDown`, `Home`/`End`), and click-to-type tabular degree readout.
- **`CanvasStage`** ({ children: React.ReactNode, backdrop?: 'dots' | 'grid' | 'checkerboard' | 'plain', topStart?: React.ReactNode, topEnd?: React.ReactNode, bottomStart?: React.ReactNode, bottomEnd?: React.ReactNode, transport?: React.ReactNode, ... }): Level-2 recessed spatial viewport (`dots`, `grid`, `checkerboard`, or `plain`) with non-blocking corner HUD slots and an optional docked bottom transport rail.
- **`CanvasZoomBar`** ({ zoom: number, onZoomChange: (zoom: number) => void, min?: number, max?: number, step?: number, onFitToScreen?: () => void, presets?: readonly number[], ... }): Floating tactile HUD zoom toolbar with `-` / `+` steppers, tabular percentage preset menu (`50%`, `100% Reset`, `150%`, `200%`), and optional Fit-to-Screen button for infinite canvases, diagramming tools, and image stages.
- **`ChoiceTiles`** ({ label: string, isLabelHidden?: boolean, value: string, onChange: (nextValue: string) => void, options: readonly ChoiceTileOption[], columns?: 1 | 2 | 3 | 4 | 'auto', density?: 'standard' | 'compact', ... }): Calm monochrome-to-primary radio tile group (`role="radiogroup"`) with roving arrow keys.
- **`VisualTile`** ({ preset?: 'split' | 'grid' | 'stack' | 'canvas' | 'cards', children?: React.ReactNode }): Calm 88x44 `currentColor` schematic preview SVG that lights up in brand accent only when selected.
- **`MaterialGem`** ({ color: string, finish?: 'gloss' | 'matte' | 'metallic', size?: 'sm' | 'md' | 'lg' }): 22px 3D specular material sphere (`gloss | matte | metallic`) for finish or mood tiles.
- **`CodeEditor`** ({ value: string, onChange: (value: string) => void, language?: string, label?: string, minRows?: number, isReadOnly?: boolean, tabSize?: number, ... }): Lightweight monospace code workbench with synchronized tabular line gutter, line-level diagnostics, one-click `CopyButton`, and WCAG 2.1.2 `Esc → Tab` keyboard-trap escape.
- **`ColorPicker`** ({ value: string, onChange: (hex: string) => void, presets?: readonly string[], label?: string, hasAlpha?: boolean, alpha?: number, onAlphaChange?: (alpha: number) => void }): Tactile HSV saturation-value canvas, hue rail, optional checkerboard alpha slider, hex field, progressive browser EyeDropper button, and preset ColorSwatch strip.
- **`ColorSwatch`** ({ color: string, label?: string, isSelected?: boolean, isRainbow?: boolean, size?: 'sm' | 'md' | 'lg', shape?: 'circle' | 'rounded', showLabel?: boolean | 'inline' | 'stack', ... }): A 3D boiled-sweet color swatch button with a rotated specular highlight, inner dark-mode containment ring, and distinct neutral keyboard focus vs. accent selection rings.
- **`ColorWell`** ({ value: string, onChange: (hex: string) => void, label?: string, hasAlpha?: boolean, alpha?: number, onAlphaChange?: (alpha: number) => void, presets?: readonly string[], ... }): Compact inspector color chip with checkerboard alpha preview and tabular hex readout that opens a focus-restoring floating `ColorPicker` popover on click.
- **`ColumnSettingsMenu`** ({ columns: ReadonlyArray<ColumnSettingsOption>, state?: UseTableColumnSettingsStateReturn, activeColumnKeys?: ReadonlyArray<string>, onChangeActiveColumnKeys?: (keys: ReadonlyArray<string>) => void, defaultColumnKeys?: ReadonlyArray<string>, triggerLabel?: string, allowReorder?: boolean, ... }): Ready-to-drop `Popover` companion for Meta Astryx `useTableColumnSettingsState` providing column visibility checkboxes, Up/Down ordering, Show All, and Reset while protecting `isAlwaysVisible` and the last visible column.
- **`ColumnView`** ({ items: ReadonlyArray<ColumnViewNode>, selectedPath?: ReadonlyArray<string>, defaultSelectedPath?: ReadonlyArray<string>, onSelectedPathChange?: (path: string[], activeNode: ColumnViewNode | null) => void, renderDetail?: (node: ColumnViewNode) => React.ReactNode, emptyDetailTitle?: string, label?: string, ... }): Hierarchical multi-column Miller browser (`[Col 1] -> [Col 2] -> [Col 3] -> [Preview]`) with 2D arrow-key roving (`↑↓←→`) on desktop and automatic single-column step-drill on mobile.
- **`CopyButton`** ({ value: string, label?: string, copiedLabel?: string, variant?: 'secondary' | 'ghost' | 'icon', size?: 'sm' | 'md' | 'lg', resetDelayMs?: number, isDisabled?: boolean, ... }): Zero-jitter clipboard action button with focus-safe `file://` fallback, icon morphing, width reservation so neighboring controls never shift, and polite screen-reader confirmation.
- **`DataChart`** ({ categories: ReadonlyArray<string>, series: ReadonlyArray<DataChartSeries>, kind?: 'line' | 'area' | 'bar' | 'horizontal-bar', title?: string, subtitle?: string, valueFormatter?: (value: number) => string, height?: number, ... }): Multi-series Cartesian analytical chart (`line`, `area`, `bar`, and `horizontal-bar`) using Mehan OKLCH categorical colors, interactive series toggles, keyboard/pointer scrub crosshair, and an automatic companion screen-reader `<table>`.
- **`DigitEntry`** ({ value: string, onChange: (value: string) => void, onComplete?: (value: string) => void, length?: number, mode?: 'numeric' | 'alphanumeric', label?: string, hasSeparatorAfter?: number, ... }): Recessed-well verification code / OTP input supporting full clipboard paste distribution (automatically stripping spaces and hyphens), SMS `one-time-code` autofill, smart Backspace step-back, and arrow-key traversal.
- **`EmptyScene`** ({ preset?: 'workbench' | 'canvas' | 'document' | 'atlas' | 'media' | 'vault', svg?: string, size?: 'sm' | 'md' | 'lg' }): Pure floating 2.5D empty-state vignette (`viewBox="0 0 480 240"`) driven by `--mehan-scene-*` tokens.
- **`MehanEmptyState`** ({ title: string, description?: string, tier?: 'hero' | 'compact', scene?: 'workbench' | 'canvas' | 'document' | 'atlas' | 'media' | 'vault', customSceneSvg?: string, icon?: React.ReactNode, primaryAction?: EmptyStatePrimaryAction, ... }): Two-tier (`hero` | `compact`) borderless empty state enforcing the `<= 2`-control `SplitButton` action bar law.
- **`ErrorSummary`** ({ errors: readonly ErrorSummaryItem[], title?: string, onSelectField?: (fieldId: string) => void, autoFocusOnMount?: boolean }): Top-of-form WCAG 3.3.1 validation summary with clickable focus-jumping links directly to each invalid input (`#fieldId`) and blame-free recovery copy.
- **`Gauge`** ({ value: number, min?: number, max?: number, label: string, unit?: string, tone?: 'accent' | 'success' | 'warning' | 'error', size?: 'sm' | 'md' | 'lg' }): 240-degree sculpted radial arc meter with WAI-ARIA `role="meter"` semantics and centered tabular readout for bounded utilization, health scores, and capacity quotas.
- **`GradientPicker`** ({ stops: readonly GradientStop[], onStopsChange: (stops: GradientStop[]) => void, angle?: number, onAngleChange?: (angle: number) => void, kind?: 'linear' | 'radial', onKindChange?: (kind: 'linear' | 'radial') => void, label?: string }): Multi-stop CSS gradient studio with OKLab midpoint stop insertion on rail click, keyboard-steerable spherical stop handles, `ColorWell` stop recoloring, and integrated `AngleDial`.
- **`IconTile`** ({ svg?: string, children?: React.ReactNode, label?: string, size?: 'sm' | 'md' | 'lg' | 'xl', tone?: 'accent' | 'surface' | 'neutral' | 'success' | 'warning' | 'danger', motion?: 'still' | 'hover' | 'loop' }): Tactile 2.5D rounded emblem container (`32px..64px`) with 3D lip depth, deterministic SVG gradient scoping, and calm-at-rest topbar motion discipline.
- **`ImageWell`** ({ value?: string | null, onSelectFile?: (file: File, dataUrl: string) => void, onClear?: () => void, label?: string, hint?: string, accept?: string, aspectRatio?: 'square' | 'landscape' | 'wide', ... }): Tactile image dropzone and preview well supporting click-to-browse, drag-and-drop, direct clipboard `Ctrl+V` paste, checkerboard transparency preview, and blame-free size validation.
- **`InlineConfirm`** ({ triggerLabel: string, confirmLabel?: string, cancelLabel?: string, prompt?: string, onConfirm: () => void, size?: 'sm' | 'md' | 'lg', isDisabled?: boolean }): Lightweight two-step inline confirmation for moderate row-level removals where a modal `AlertDialog` would interrupt flow.
- **`InlineMessage`** ({ message: string, status?: 'info' | 'success' | 'warning' | 'error', fieldId?: string, isLive?: boolean }): Compact field-level feedback line pairing a semantic icon with high-contrast status text (`info`, `success`, `warning`, `error`) without the heavy container chrome of a full-width `Banner`.
- **`MarkdownEditor`** ({ value: string, onChange: (value: string) => void, label?: string, placeholder?: string, minRows?: number, isDisabled?: boolean }): Clean Markdown composer with selection-wrapping toolbar (`Bold`, `Italic`, `Heading`, `Code`, `List`, `Link`), XSS-safe `Write` / `Preview` tabs, and tabular word/character counter.
- **`MetricCard`** ({ label: string, value: ReactNode, delta?: MetricCardDelta, caption?: string, icon?: ReactNode }): Self-contained tactile KPI card with Bricolage Grotesque tabular headline numerals, Geist Mono delta badge, and supporting comparison caption.
- **`MiddleTruncate`** ({ text: string, endChars?: number, monospace?: boolean, copyable?: boolean, copyLabel?: string }): Pure-CSS layout-free middle ellipsis preserving both the leading prefix and trailing `endChars` (file extensions, commit SHAs, key suffixes) while exposing the full string to assistive technology.
- **`ModalVignette`** ({ kind?: 'reset' | 'replace' | 'restore' | 'delete' }): Floating 2.5D consequence vignette (`reset | replace | restore | delete`, `viewBox="0 0 480 168"`).
- **`ConfirmDialog`** ({ isOpen: boolean, onOpenChange: (isOpen: boolean) => void, title: string, description: string, actionLabel: string, cancelLabel?: string, actionVariant?: 'destructive' | 'primary', ... }): Consequence `alertdialog` built on Meta Astryx `Dialog` (`purpose="form"`) with 2.5D vignette, no `X` button, and `Cancel` initial focus.
- **`NotificationCenter`** ({ items: readonly NotificationEntry[], onMarkRead?: (id: string) => void, onMarkAllRead?: () => void, onClearAll?: () => void, label?: string, emptyMessage?: string }): Persistent inbox bell trigger with tabular unread badge opening a focus-restoring popover (`All` / `Unread` filter tabs, `Mark all read`, and calm empty state) so transient toasts never become the only record of events.
- **`PrecisionSlider`** ({ label: string, value: number, min: number, max: number, step?: number, unit?: string, stops?: readonly number[], ... }): Compact 3-column inspector slider with spherical 3D dome knob, Shift 0.25x fine-speed dragging, magnetic stop snapping, bipolar center origin, and click-to-type tabular Geist Mono value editing.
- **`PropertyRow`** ({ label: string, children: React.ReactNode, htmlFor?: string, hint?: React.ReactNode, isModified?: boolean, onReset?: () => void, resetLabel?: string, ... }): Compact horizontal `[Label + InfoTip] [Control] [Modified Reset Dot]` row designed for narrow `260px–340px` inspector sidebars and creative studio panels.
- **`Rating`** ({ value: number, onChange?: (value: number) => void, max?: number, allowHalf?: boolean, allowClear?: boolean, isReadOnly?: boolean, size?: 'sm' | 'md' | 'lg', ... }): Accessible tactile star rating control supporting whole or half-star increments, live pointer preview, `Arrow`/`Home`/`End` slider navigation, click-to-clear, and WCAG-clean read-only display mode.
- **`ShortcutSheet`** ({ isOpen: boolean, onOpenChange: (isOpen: boolean) => void, shortcuts?: ReadonlyArray<ShortcutSheetEntry>, includeRegistered?: boolean, title?: string, subtitle?: string, searchPlaceholder?: string, ... }): Self-documenting keyboard shortcut reference modal built on Meta Astryx `Dialog`, `TextInput`, and `Kbd`, automatically reading live `useMehanShortcuts` and `usePrimaryAction` registrations.
- **`Sparkline`** ({ data: readonly number[], labels?: readonly string[], label: string, variant?: 'line' | 'area' | 'bar', tone?: 'accent' | 'success' | 'warning' | 'error' | 'neutral', width?: number, height?: number, ... }): Inline SVG trend micro-chart (`area`, `line`, or `bar`) with pointer scrub readout and an embedded WCAG 1.1.1 screen-reader `<table>` exposing exact data points.
- **`SplitButton`** ({ label: string, onAction: () => void, items: readonly SplitButtonItem[], onSelectItem?: (id: string) => void, variant?: 'primary' | 'secondary', size?: 'sm' | 'md' | 'lg', icon?: React.ReactNode, ... }): Compound tactile button pairing a high-frequency primary action (e.g. "Export PDF") with an attached roving-focus menu of related variants ("Export Markdown", "Export JSON").
- **`StudioShell`** ({ children: React.ReactNode, topbar?: React.ReactNode, startRail?: StudioShellPaneConfig, endInspector?: StudioShellPaneConfig, statusBar?: React.ReactNode, height?: number | string, stagePadding?: 'padded' | 'flush', ... }): Zero-outer-scroll `100dvh` flex-chain studio frame releasing automatically at `<768px` width, `<=559px` height (`200%` zoom), and print.
- **`PanelToggleButton`** ({ side?: 'start' | 'end', isOpen: boolean, label: string, onToggle: () => void, size?: 'sm' | 'md' }): Strictly neutral `variant="ghost"` rail toggle button so chrome toggles never compete with primary task CTAs.
- **`ThemeSwitch`** ({ value: 'light' | 'dark' | 'system', onChange: (mode: 'light' | 'dark' | 'system') => void, includeSystem?: boolean, size?: 'sm' | 'md' | 'lg', label?: string, lightLabel?: string, darkLabel?: string, ... }): Accessible 2-way or 3-way (`Light` / `Dark` / `Auto`) tactile appearance switcher inside a recessed well with roving arrow-key navigation.
- **`Timeline`** ({ items: readonly TimelineEntry[], label?: string, density?: 'compact' | 'comfortable' }): Semantic `<ol>` chronological event rail with tactile status pins, tabular timestamps, and actor badges for deployment history, order tracking, and audit logs.
- **`TimelineScrubber`** ({ currentTime: number, duration: number, onSeek: (seconds: number) => void, isPlaying?: boolean, onTogglePlay?: () => void, markers?: readonly TimelineMarker[], frameRate?: number, ... }): Studio media & animation playhead scrubber with tabular `MM:SS.ff` timecode, clickable keyframe markers, `Arrow` 1-second seek, and `Shift+Arrow` frame-accurate stepping.
- **`Tour`** ({ steps: readonly TourStepItem[], isOpen: boolean, onOpenChange: (open: boolean) => void, currentStep?: number, onStepChange?: (stepIndex: number) => void, onFinish?: () => void, label?: string }): Non-coercive guided walkthrough coachmark with step counter, `Escape` dismissal, explicit `"Skip tour"` on step 1, `Back` / `Next` / `Finish` controls, and optional `targetSelector` spotlight ring.
- **`WorkspaceLayout`** ({ children: React.ReactNode, toolbar?: React.ReactNode, startPane?: WorkspaceStartPaneConfig, endPane?: WorkspaceEndPaneConfig, footer?: React.ReactNode, scrollMode?: 'adaptive-pane' | 'page', enableShortcuts?: boolean, ... }): Level-1 multi-pane application workbench built directly on Meta Astryx `Layout`, `LayoutPanel`, `ResizeHandle`, and `Drawer` — unifying Form+Result, Workbench, Explorer, and Collection shells.

## 5. Pre-Delivery Self-Audit Checklist
- [ ] Zero Studio theme-picker UI, zero theme badge in the header, and zero `"M"` monogram.
- [ ] Zero `1px dashed` borders on non-dropzone empty states and zero `calc(100dvh - ...)` height math.
- [ ] Zero raw unstyled HTML controls (`<select>`, `<details>`, `<dialog>`, `<progress>`, `<meter>`, bare `<table>`, or `<TextInput type="date|color|range|number">`); custom widgets carry `data-mehan-custom="..."`.
- [ ] Every free-text `<TextInput>` / `<TextArea>` has a visible label + realistic example `placeholder`, buttons use specific `Verb + Noun` Sentence case (zero `Submit` / `OK` / `Yes` / `No` / bare `Save` on create modals), and form errors follow *Reward early, punish late*.
- [ ] Responsive Mobile (`360px–375px`) to Desktop (`1366px+`): multi-column grids/panes stack cleanly `< 768px`, outer `100dvh` locks release at `<= 768px` & `<= 560px` (`200%` zoom), tables wrap in `.mehan-table-scroll`, sticky headers stay `<= 240px`, `SegmentedControl` stays single-row (or switches to `Selector placement="below"`), touch targets stay `>= 44px` on coarse-pointer/touch screens with `16px` inputs (preserving desktop control heights unless requested under **Special requests / overrides**), and outer/inner horizontal overflow is `0px`.
- [ ] Every `<Selector>` has `placement="below"` and every custom HTML `<button type="button">` declares `type="button"`.

## 6. Starter Single-File HTML Template (Build Inside `<script type="text/tsx">`)
```html
<!doctype html>
<html lang="en" data-theme="light">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Product Workspace</title>
  <link rel="icon" href="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2032%2032%22%3E%3Crect%20x%3D%222%22%20y%3D%224%22%20width%3D%2228%22%20height%3D%2226%22%20rx%3D%228%22%20fill%3D%22%231445b2%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%222%22%20width%3D%2228%22%20height%3D%2225%22%20rx%3D%228%22%20fill%3D%22%232563eb%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%228%22%20width%3D%229%22%20height%3D%2213%22%20rx%3D%223%22%20fill%3D%22%23ffffff%22%20opacity%3D%220.92%22%2F%3E%3Crect%20x%3D%2219%22%20y%3D%228%22%20width%3D%225%22%20height%3D%227%22%20rx%3D%222.5%22%20fill%3D%22%23ffffff%22%20opacity%3D%220.65%22%2F%3E%3Ccircle%20cx%3D%2221.5%22%20cy%3D%2218.5%22%20r%3D%222.6%22%20fill%3D%22%23ffffff%22%2F%3E%3C%2Fsvg%3E" />
  <script>
    (function () {
      try {
        var saved = localStorage.getItem('mehan-mode');
        var mode = saved === 'dark' || saved === 'light' ? saved : 'light';
        document.documentElement.dataset.theme = mode;
        document.documentElement.style.colorScheme = mode;
      } catch (e) {}
    })();
  </script>
  <link rel="stylesheet" href="https://alamehan.github.io/mehan-design-system/cdn/mehan-runtime.css" />
</head>
<body data-astryx-theme="mehan-porcelain">
  <div id="root"></div>
  <script src="https://alamehan.github.io/mehan-design-system/cdn/mehan-runtime.js"></script>
  <script type="text/tsx">
    import React, { useMemo, useState } from 'react';
    import { createRoot } from 'react-dom/client';
    import {
      Badge,
      Button,
      Card,
      Drawer,
      DrawerHeader,
      Grid,
      HStack,
      Heading,
      IconButton,
      LayerProvider,
      Layout,
      LayoutContent,
      LayoutFooter,
      Selector,
      Stack,
      Table,
      Text,
      TextInput,
      pixel,
      proportional,
      useToast,
    } from '@astryxdesign/core';
    import { Theme } from '@astryxdesign/core/theme';
    import {
      ChoiceTiles,
      ConfirmDialog,
      DataChart,
      IconTile,
      MehanEmptyState,
      MetricCard,
      StudioShell,
      VisualTile,
      WorkspaceLayout,
      createMehanTheme,
      formatCurrency,
    } from '@mehan/astryx';
    import { Layers, Moon, Plus, Sun } from 'lucide-react';

    const appTheme = createMehanTheme({
      "name": "mehan-porcelain",
      "atmosphere": "porcelain",
      "accent": "blueberry"
    });

    function ProductApp({
      mode,
      onToggleMode,
    }: {
      mode: 'light' | 'dark';
      onToggleMode: () => void;
    }) {
      const showToast = useToast();
      return (
        <div style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
          <header
            style={{
              position: 'sticky',
              top: 0,
              zIndex: 30,
              padding: '10px 20px',
              background: 'var(--color-background-surface)',
              boxShadow: '0 1px 0 var(--mehan-card-hairline)',
            }}
          >
            <HStack hAlign="between" vAlign="center" wrap="wrap" gap={2}>
              <HStack gap={2} vAlign="center">
                <IconTile size="sm" motion="hover">
                  <Layers size={15} />
                </IconTile>
                <Heading level={3}>Product Workspace</Heading>
              </HStack>
              <HStack gap={1.5} vAlign="center">
                <IconButton
                  variant="ghost"
                  size="sm"
                  label={mode === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
                  icon={mode === 'light' ? <Moon size={15} /> : <Sun size={15} />}
                  onClick={onToggleMode}
                />
                <Button
                  variant="primary"
                  size="sm"
                  label="New item"
                  icon={<Plus size={15} />}
                  onClick={() => showToast({ type: 'info', body: 'Ready to create a new item.' })}
                />
              </HStack>
            </HStack>
          </header>

          <main style={{ maxWidth: 1240, width: '100%', margin: '0 auto', padding: '24px 20px', flex: 1 }}>
            {/* Build the domain-authentic interactive product experience here */}
          </main>
        </div>
      );
    }

    function App() {
      const [mode, setMode] = useState<'light' | 'dark'>(
        () => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'),
      );
      const toggleMode = () => {
        const next = mode === 'light' ? 'dark' : 'light';
        setMode(next);
        document.documentElement.dataset.theme = next;
        document.documentElement.style.colorScheme = next;
        try { localStorage.setItem('mehan-mode', next); } catch (e) {}
      };
      return (
        <Theme theme={appTheme} mode={mode}>
          <LayerProvider>
            <ProductApp mode={mode} onToggleMode={toggleMode} />
          </LayerProvider>
        </Theme>
      );
    }

    createRoot(document.getElementById('root')!).render(<App />);
  </script>
</body>
</html>
```

### Build This Application
> Write your app idea after `:` on the first line. Leave any optional line blank after `:` (or delete it) to keep the Mehan kit defaults.
> **AI rule:** Text inside `(...)` is only a hint for the user—NEVER apply anything inside `(...)` unless the user explicitly writes it after `:`.

- **App idea** *(e.g., Team HRIS for 200 employees, or Cafe POS)*: 
- **Main pages / features** *(optional — e.g., Dashboard, Employees, Attendance, Payroll)*: 
- **Language & currency** *(optional — e.g., Bahasa Indonesia · IDR · WIB, or English · USD)*: 
- **Layout style** *(optional — e.g., Sidebar dashboard, 3-column workspace, or compact single page)*: 
- **Special requests / overrides** *(optional — e.g., Start in Dark mode, no emojis, slightly bigger buttons & inputs)*: 
