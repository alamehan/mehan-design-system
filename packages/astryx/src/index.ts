// 1 · Parametric DNA, OKLCH Color Math, W3C Tokens, 2.5D Scenes & Open Astryx Theme Builder
export {
  EMPTY_SCENE_PRESET_IDS,
  MEHAN_ACCENT_ALIASES,
  MEHAN_ACCENT_PRESETS,
  MEHAN_ATMOSPHERE_IDS,
  MEHAN_ATMOSPHERES,
  MODAL_VIGNETTE_KINDS,
  auditMehanThemeContrast,
  buildMehanThemeConfig,
  compileEmptyScene,
  contrastRatio,
  createBurstGate,
  createHistoryStore,
  createMehanBaseTheme,
  createMehanTheme,
  defaultAccentForAtmosphere,
  ensureContrast,
  exportW3cDesignTokens,
  formatBytes,
  formatCompactNumber,
  formatCurrency,
  formatNumber,
  formatPercent,
  formatRelativeTime,
  generateOklchScale,
  gradientBandContrast,
  hexToOklch,
  hexToRgb,
  hexToRgbaCss,
  inferModalVignetteKind,
  isEmptyScenePresetId,
  isMehanAtmosphereId,
  isModalVignetteKind,
  isPresetAccent,
  matchesAcceptedType,
  mehanIconRegistry,
  mergeMehanComponentStyles,
  mixHex,
  mixOklab,
  normalizeHex,
  oklchToHex,
  parseLocalIsoDate,
  relativeLuminance,
  renderEmptyScenePreset,
  renderModalVignetteSvg,
  resolveMehanAccent,
  resolveMehanDna,
  resolvePresetAccentId,
  rgbToHex,
  scopeSceneSvg,
  suggestOklchHarmonies,
  validateEmptyScene,
  validateFile,
  validateIdentityIcon,
  withHexAlpha,
  type AtmosphereModeScale,
  type BurstGate,
  type CategoricalFamilyStops,
  type ContrastAuditCheck,
  type CraftValidationIssue,
  type CraftValidationResult,
  type CreateBurstGateOptions,
  type CreateHistoryStoreOptions,
  type EmptyScenePresetId,
  type FileMetadataLike,
  type FileValidationIssueCode,
  type FileValidationResult,
  type FileValidationRule,
  type HistoryEntry,
  type HistorySnapshot,
  type HistoryStore,
  type HistoryUpdateOptions,
  type MehanAccentPreset,
  type MehanAstryxThemeOptions,
  type MehanAtmosphere,
  type MehanAtmosphereId,
  type MehanContrastAuditReport,
  type MehanDensity,
  type MehanLipStyle,
  type MehanModeMaterials,
  type MehanMotion,
  type MehanPresetAccentId,
  type MehanSceneTokens,
  type MehanSegmentedStyle,
  type MehanThemeOptions,
  type MehanWellStyle,
  type ModalVignetteKind,
  type OklchColor,
  type OklchHarmonies,
  type OklchShadeStop,
  type ResolvedMehanAccent,
  type ResolvedMehanDna,
  type RgbColor,
  type W3cTokenDocument,
  type W3cTokenLeaf,
} from './dna';

// 2 · Ergonomic Runtime Hooks & Client File I/O (UX Laws U1–U5)
export {
  MEHAN_THEME_INIT_SCRIPT,
  copyTextSafe,
  formatShortcutKeys,
  isApplePlatform,
  isTypingTarget,
  useHistoryStore,
  useMehanThemeMode,
  type MehanThemeModePreference,
  type UseMehanThemeModeOptions,
  type UseMehanThemeModeResult,
} from './runtime';

export {
  getRegisteredShortcuts,
  matchesShortcutEvent,
  useMehanShortcuts,
  usePrimaryAction,
  useRegisteredShortcuts,
  type MehanShortcutBinding,
  type RegisteredShortcutItem,
  type UsePrimaryActionOptions,
} from './hooks/shortcuts';

export {
  canConsumeVerticalWheel,
  handleNestedWheel,
  useNestedWheelChaining,
  type WheelEventLike,
} from './hooks/scroll';

export {
  useAutoDraft,
  useUnsavedGuard,
  type DraftStorageLike,
  type UseAutoDraftOptions,
  type UseAutoDraftResult,
} from './hooks/draft';

export {
  MEHAN_MEDIA_QUERIES,
  useMehanViewport,
  type MehanViewportState,
} from './hooks/viewport';

export {
  downloadBlob,
  downloadJson,
  pickFiles,
  readFileText,
  type PickFilesOptions,
} from './hooks/fileIo';

// 3 · Structure, Workspace & Stage Extensions (Layout)
export {
  StudioShell,
  PanelToggleButton,
  type PanelToggleButtonProps,
  type StudioShellPaneConfig,
  type StudioShellProps,
} from './components/StudioShell/StudioShell';
export {
  WorkspaceLayout,
  type WorkspaceEndPaneConfig,
  type WorkspaceLayoutProps,
  type WorkspaceStartPaneConfig,
} from './components/WorkspaceLayout/WorkspaceLayout';
export {
  CanvasStage,
  type CanvasStageBackdrop,
  type CanvasStageProps,
} from './components/CanvasStage/CanvasStage';
export {
  PropertyRow,
  type PropertyRowProps,
} from './components/PropertyRow/PropertyRow';

// 4 · Actions & Viewport Triggers
export {
  SplitButton,
  type SplitButtonItem,
  type SplitButtonProps,
} from './components/SplitButton/SplitButton';
export {CopyButton, type CopyButtonProps} from './components/CopyButton/CopyButton';
export {
  InlineConfirm,
  type InlineConfirmProps,
} from './components/InlineConfirm/InlineConfirm';
export {
  CanvasZoomBar,
  type CanvasZoomBarProps,
} from './components/CanvasZoomBar/CanvasZoomBar';

// 5 · Form, Color, Spatial & Rich Editor Controls
export {
  ChoiceTiles,
  MaterialGem,
  VisualTile,
  type ChoiceTileOption,
  type ChoiceTilesProps,
  type MaterialGemProps,
  type VisualTilePreset,
  type VisualTileProps,
} from './components/ChoiceTiles/ChoiceTiles';
export {
  DigitEntry,
  DigitEntry as OtpInput,
  type DigitEntryProps,
  type DigitEntryProps as OtpInputProps,
} from './components/DigitEntry/DigitEntry';
export {Rating, type RatingProps} from './components/Rating/Rating';
export {
  PrecisionSlider,
  type PrecisionSliderProps,
} from './components/PrecisionSlider/PrecisionSlider';
export {AngleDial, type AngleDialProps} from './components/AngleDial/AngleDial';
export {
  AnchorMatrix,
  type AnchorMatrixProps,
  type AnchorPosition,
} from './components/AnchorMatrix/AnchorMatrix';
export {
  TimelineScrubber,
  type TimelineMarker,
  type TimelineScrubberProps,
} from './components/TimelineScrubber/TimelineScrubber';
export {ColorSwatch, type ColorSwatchProps} from './components/ColorSwatch/ColorSwatch';
export {ColorWell, type ColorWellProps} from './components/ColorWell/ColorWell';
export {ColorPicker, type ColorPickerProps} from './components/ColorPicker/ColorPicker';
export {
  GradientPicker,
  formatGradientCss,
  type GradientPickerProps,
  type GradientStop,
} from './components/GradientPicker/GradientPicker';
export {ImageWell, type ImageWellProps} from './components/ImageWell/ImageWell';
export {
  CodeEditor,
  type CodeDiagnostic,
  type CodeEditorProps,
} from './components/CodeEditor/CodeEditor';
export {
  MarkdownEditor,
  type MarkdownEditorProps,
} from './components/MarkdownEditor/MarkdownEditor';

// 6 · Content, Identity Icons, Empty Scenes, Tables, Hierarchy & Data Visualization
export {
  IconTile,
  type IconTileMotion,
  type IconTileProps,
  type IconTileSize,
  type IconTileTone,
} from './components/IconTile/IconTile';
export {
  EmptyScene,
  MehanEmptyState,
  type EmptySceneProps,
  type EmptyStatePrimaryAction,
  type EmptyStateSecondaryAction,
  type MehanEmptyStateProps,
} from './components/EmptyScene/EmptyScene';
export {
  MiddleTruncate,
  type MiddleTruncateProps,
} from './components/MiddleTruncate/MiddleTruncate';
export {
  ColumnSettingsMenu,
  type ColumnSettingsMenuProps,
} from './components/ColumnSettingsMenu/ColumnSettingsMenu';
export {
  ColumnView,
  type ColumnViewNode,
  type ColumnViewProps,
} from './components/ColumnView/ColumnView';
export {
  Timeline,
  type TimelineEntry,
  type TimelineProps,
} from './components/Timeline/Timeline';
export {
  MetricCard,
  type MetricCardDelta,
  type MetricCardProps,
} from './components/MetricCard/MetricCard';
export {
  DataChart,
  type DataChartKind,
  type DataChartProps,
  type DataChartSeries,
} from './components/DataChart/DataChart';
export {Sparkline, type SparklineProps} from './components/Sparkline/Sparkline';
export {Gauge, type GaugeProps} from './components/Gauge/Gauge';
export {
  ActivityRing,
  type ActivityRingItem,
  type ActivityRingProps,
} from './components/ActivityRing/ActivityRing';

// 7 · Feedback, Overlays & Theme Utilities
export {
  ConfirmDialog,
  ModalVignette,
  type ConfirmDialogProps,
  type ModalVignetteProps,
} from './components/ModalVignette/ModalVignette';
export {
  InlineMessage,
  type InlineMessageProps,
} from './components/InlineMessage/InlineMessage';
export {
  ErrorSummary,
  type ErrorSummaryItem,
  type ErrorSummaryProps,
} from './components/ErrorSummary/ErrorSummary';
export {
  ShortcutSheet,
  type ShortcutSheetEntry,
  type ShortcutSheetProps,
} from './components/ShortcutSheet/ShortcutSheet';
export {
  NotificationCenter,
  type NotificationCenterProps,
  type NotificationEntry,
} from './components/NotificationCenter/NotificationCenter';
export {
  Tour,
  type TourProps,
  type TourStepItem,
} from './components/Tour/Tour';
export {ThemeSwitch, type ThemeSwitchProps} from './components/ThemeSwitch/ThemeSwitch';
