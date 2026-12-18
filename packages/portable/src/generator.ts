import {
  MEHAN_ACCENT_ALIASES,
  MEHAN_ACCENT_PRESETS,
  MEHAN_ATMOSPHERES,
  ensureContrast,
  mixHex,
  relativeLuminance,
  resolveMehanDna,
  type MehanAtmosphereId,
  type MehanPresetAccentId,
  type MehanThemeOptions,
  type ResolvedMehanDna,
} from '@mehan/dna';
import {MEHAN_ASTRYX_CATALOG} from './astryx-catalog.generated';
import {
  MEHAN_BUNDLED_FONT_FAMILIES,
  buildBundledFontLicenseText,
  buildGoogleFontsCss2Url,
  generatePortableFontsCss,
} from './fonts';
import {CORE_PORTABLE_RULES} from './portable-rules';
import {
  KNOWN_PORTABLE_CLASSES,
  MEHAN_PORTABLE_RUNTIME_JS,
  MEHAN_PORTABLE_RUNTIME_MIN_JS,
} from './runtime.generated';
import {createZipArchive, type ZipEntryInput} from './zip';

export {
  KNOWN_PORTABLE_CLASSES,
  MEHAN_PORTABLE_RUNTIME_JS,
  MEHAN_PORTABLE_RUNTIME_MIN_JS,
};

export interface MehanAiKitOptions extends Partial<MehanThemeOptions> {
  /** Base URL serving `<runtimePrefix>-runtime.css`, `<runtimePrefix>-runtime.js`, and `fonts/*.woff2`. */
  cdnBaseUrl?: string;
  /** Runtime bundle filename prefix (defaults to `'mehan'`; adapts automatically on scope switch). */
  runtimePrefix?: string;
  /** Optional Astryx raw token overrides from Studio Theme Editor. */
  tokens?: Record<string, string>;
  /** Optional Astryx component slot overrides from Studio Theme Editor. */
  components?: Record<string, unknown>;
  /** Initial color mode (`'light'` | `'dark'`). @default 'light' */
  defaultMode?: 'light' | 'dark';
  /** Include progressive Google Fonts `<link>` in self-contained HTML templates. @default true */
  includeGoogleFontsLink?: boolean;
}

export interface MehanPortableCssOptions extends MehanThemeOptions {
  /**
   * When `true` (used strictly inside self-contained single-file HTML templates that
   * always stamp `<html data-theme="light|dark">` + inline toggle JS), omits the
   * redundant `@media (prefers-color-scheme:dark)` duplicate token block (~4.2 KB saved).
   */
  explicitThemeAttrOnly?: boolean;
}

export interface MehanPortableKitOptions extends MehanAiKitOptions {
  /**
   * Optional map of `.woff2` / `LICENSE-*.txt` filename -> raw bytes or text to bundle
   * under `mehan/fonts/` inside `mehan-portable-kit.zip`. Missing SIL OFL-1.1 license files
   * for any included bundled `.woff2` slice are generated automatically.
   */
  fontFiles?: Readonly<Record<string, Uint8Array | string>>;
  /** Optional evergreen `mehan-portable.tgz` raw URL for zero-clone `npx ... mehan doctor .` docs. */
  portableTarballUrl?: string;
  /**
   * Optional one-line app idea pre-filled after the **App idea** line of the
   * `### Build This Application` brief. Honoured by `generateChatAiZipPrompt` only.
   * Line breaks, backticks and parentheses are removed (the brief treats `(...)` as a
   * hint the AI must ignore), whitespace is collapsed, and the text is capped at
   * {@link APP_IDEA_MAX_LENGTH} characters. Omitted or blank keeps the brief unchanged.
   */
  appIdea?: string;
}

/** Maximum length of a pre-filled `appIdea` line. */
export const APP_IDEA_MAX_LENGTH = 240;

/** Normalises a pre-filled app idea into one safe brief line (see `appIdea`). */
export function sanitizeAppIdea(appIdea: string | undefined): string {
  if (!appIdea) return '';
  return appIdea
    .replace(/[\r\n`()]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, APP_IDEA_MAX_LENGTH)
    .trim();
}

const DEFAULT_CDN_BASE_URL = 'https://alamehan.github.io/mehan-design-system/cdn';
const DEFAULT_PORTABLE_TGZ_URL =
  'https://github.com/alamehan/mehan-design-system/raw/main/release/mehan-portable.tgz';

function buildThisApplicationSlot(appIdea?: string): string {
  return `### Build This Application
> Write your app idea after \`:\` on the first line. Leave any optional line blank after \`:\` (or delete it) to keep the Mehan kit defaults.
> **AI rule:** Text inside \`(...)\` is only a hint for the user—NEVER apply anything inside \`(...)\` unless the user explicitly writes it after \`:\`.

- **App idea** *(e.g., Team HRIS for 200 employees, or Cafe POS)*: ${sanitizeAppIdea(appIdea)}
- **Main pages / features** *(optional — e.g., Dashboard, Employees, Attendance, Payroll)*: 
- **Language & currency** *(optional — e.g., Bahasa Indonesia · IDR · WIB, or English · USD)*: 
- **Layout style** *(optional — e.g., Sidebar dashboard, 3-column workspace, or compact single page)*: 
- **Special requests / overrides** *(optional — e.g., Start in Dark mode, no emojis, slightly bigger buttons & inputs)*: `;
}

const BUILD_THIS_APPLICATION_SLOT = buildThisApplicationSlot();

// Worst-case luminance anchors across all 8 atmospheres so standalone
// `:root[data-accent="<id>"]` clears WCAG 2.2 AA (>= 4.5:1) on EVERY atmosphere!
const WORST_CASE_LIGHT_BG = Object.values(MEHAN_ATMOSPHERES).reduce(
  (darkest, atm) =>
    relativeLuminance(atm.light.well) < relativeLuminance(darkest)
      ? atm.light.well
      : darkest,
  MEHAN_ATMOSPHERES.porcelain.light.well,
);

const WORST_CASE_DARK_BG = Object.values(MEHAN_ATMOSPHERES).reduce(
  (brightest, atm) =>
    relativeLuminance(atm.dark.float) > relativeLuminance(brightest)
      ? atm.dark.float
      : brightest,
  MEHAN_ATMOSPHERES.porcelain.dark.surface,
);

function baseParameterizedVarsBlock(
  dna: ResolvedMehanDna,
  mode: 'light' | 'dark',
): string {
  const S = mode === 'light' ? dna.atmosphere.light : dna.atmosphere.dark;
  const M = mode === 'light' ? dna.materials.light : dna.materials.dark;
  const SC = mode === 'light' ? dna.sceneTokens.light : dna.sceneTokens.dark;
  const A = dna.accent;
  const idx = mode === 'light' ? 0 : 1;
  const ctrlMd = dna.sizing.controlMd;
  const ctrlSm = dna.sizing.controlSm;
  const ctrlLg = dna.sizing.controlLg;
  const ctrlFontSm = `${Math.max(12, Math.round((dna.typeBase - 1.5) * 2) / 2)}px`;
  const ctrlFontMd = `${dna.typeBase}px`;
  const ctrlFontLg = `${Math.round((dna.typeBase + 1) * 2) / 2}px`;
  const easeOut =
    dna.motion === 'calm' || dna.motion === 'crisp'
      ? 'cubic-bezier(0.22,1,0.36,1)'
      : dna.motion === 'standard'
        ? 'cubic-bezier(0.2,0.9,0.3,1)'
        : 'cubic-bezier(0.34,1.56,0.64,1)';
  const segSelectedBg =
    dna.segmentedStyle === 'espresso' ? S.inverted : 'var(--mh-raised-grad)';
  const segSelectedInk =
    dna.segmentedStyle === 'espresso'
      ? mode === 'light'
        ? S.onInverted
        : dna.atmosphere.light.ink
      : S.ink;
  const panelLip = mixHex(
    dna.atmosphere.light.surface,
    dna.atmosphere.light.line,
    0.52,
  );
  const sRgb = dna.atmosphere.light.shadowRgb;
  const useParameterizedShadows =
    dna.depth === 1 && dna.lipPx === 3 && dna.wellStyle === 'recessed';

  const shadowVars =
    mode === 'light' && useParameterizedShadows
      ? [
          `--mh-sh-rgb:${sRgb}`,
          `--mh-panel-lip:${panelLip}`,
          '--mh-shadow-tray:inset 0 0 0 1px rgba(var(--mh-sh-rgb),.045)',
          '--mh-shadow-well:inset 0 1px 2px rgba(var(--mh-sh-rgb),.11),inset 0 0 0 1px rgba(var(--mh-sh-rgb),.04),inset 0 -1px 0 rgba(255,255,255,.9)',
          '--mh-shadow-socket:inset 0 1px 2px rgba(var(--mh-sh-rgb),.22),inset 0 0 0 1px rgba(var(--mh-sh-rgb),.06),inset 0 -1px 0 rgba(255,255,255,.9)',
          '--mh-shadow-raised:inset 0 1px 0 #fff,inset 0 -2px 0 var(--mh-line),0 0 0 1px rgba(var(--mh-sh-rgb),.05),0 1px 1px rgba(var(--mh-sh-rgb),.04),0 2px 3px rgba(var(--mh-sh-rgb),.05),0 6px 8px -4px rgba(var(--mh-sh-rgb),.1)',
          '--mh-shadow-raised-hover:inset 0 1px 0 #fff,inset 0 -2px 0 var(--mh-line),0 0 0 1px rgba(var(--mh-sh-rgb),.06),0 2px 3px rgba(var(--mh-sh-rgb),.05),0 5px 8px -2px rgba(var(--mh-sh-rgb),.08),0 12px 16px -6px rgba(var(--mh-sh-rgb),.14)',
          '--mh-shadow-pressed:inset 0 1px 2px rgba(var(--mh-sh-rgb),.18),inset 0 0 0 1px rgba(var(--mh-sh-rgb),.06)',
          '--mh-shadow-card:inset 0 -2px 0 var(--mh-panel-lip),0 0 0 1px rgba(var(--mh-sh-rgb),.04),0 1px 1px rgba(var(--mh-sh-rgb),.03),0 3px 5px rgba(var(--mh-sh-rgb),.04),0 10px 18px -8px rgba(var(--mh-sh-rgb),.08),0 26px 40px -22px rgba(var(--mh-sh-rgb),.16)',
          '--mh-shadow-float:inset 0 1px 0 #fff,0 0 0 1px rgba(var(--mh-sh-rgb),.05),0 2px 4px rgba(var(--mh-sh-rgb),.06),0 8px 16px -4px rgba(var(--mh-sh-rgb),.12),0 24px 44px -16px rgba(var(--mh-sh-rgb),.24)',
          '--mh-shadow-modal:0 0 0 1px rgba(var(--mh-sh-rgb),.05),0 8px 20px rgba(var(--mh-sh-rgb),.12),0 44px 100px -24px rgba(var(--mh-sh-rgb),.38)',
          '--mh-shadow-knob:0 0 0 .5px rgba(var(--mh-sh-rgb),.08),0 1px 1px rgba(var(--mh-sh-rgb),.1),0 2px 4px rgba(var(--mh-sh-rgb),.14),0 5px 8px -3px rgba(var(--mh-sh-rgb),.16)',
          `--mh-p-contact:${A.buttonContactShadow}`,
          `--mh-p-mid:${A.buttonMidShadow}`,
          `--mh-p-glow:${A.buttonGlow}`,
          `--mh-p-press:${A.buttonPressedInner}`,
          '--mh-shadow-primary:inset 0 1px 0 rgba(255,255,255,.36),inset 0 -3px 0 var(--mh-primary-lip),0 1px 1px var(--mh-p-contact),0 3px 5px -1px var(--mh-p-mid),0 9px 14px -6px var(--mh-p-glow)',
          '--mh-shadow-primary-hover:inset 0 1px 0 rgba(255,255,255,.44),inset 0 -3px 0 var(--mh-primary-lip),0 2px 3px var(--mh-p-contact),0 5px 8px -1px var(--mh-p-mid),0 11px 18px -5px var(--mh-p-glow)',
          '--mh-shadow-primary-pressed:inset 0 1px 0 rgba(255,255,255,.18),inset 0 -1px 0 var(--mh-primary-lip),inset 0 2px 4px var(--mh-p-press),0 1px 2px var(--mh-p-contact)',
        ]
      : mode === 'dark' && useParameterizedShadows
        ? [
            `--mh-shadow-tray:${M.shadowTray}`,
            `--mh-shadow-well:${M.shadowWell}`,
            `--mh-shadow-socket:${M.shadowSocket}`,
            `--mh-shadow-raised:${M.shadowRaised}`,
            `--mh-shadow-raised-hover:${M.shadowRaisedHover}`,
            `--mh-shadow-pressed:${M.shadowPressed}`,
            `--mh-shadow-card:${M.shadowCard}`,
            `--mh-shadow-float:${M.shadowFloat}`,
            `--mh-shadow-modal:${M.shadowModal}`,
            `--mh-shadow-knob:${M.shadowKnob}`,
            `--mh-p-mid:${A.buttonMidShadow}`,
            `--mh-p-glow:${A.buttonGlow}`,
            '--mh-shadow-primary:inset 0 1px 0 rgba(255,255,255,.32),inset 0 -3px 0 var(--mh-primary-lip),0 1px 2px rgba(0,0,0,.45),0 3px 6px -1px var(--mh-p-mid),0 9px 16px -6px var(--mh-p-glow)',
            '--mh-shadow-primary-hover:inset 0 1px 0 rgba(255,255,255,.4),inset 0 -3px 0 var(--mh-primary-lip),0 2px 4px rgba(0,0,0,.48),0 5px 9px -1px var(--mh-p-mid),0 11px 20px -5px var(--mh-p-glow)',
            '--mh-shadow-primary-pressed:inset 0 1px 0 rgba(255,255,255,.16),inset 0 -1px 0 var(--mh-primary-lip),inset 0 2px 4px rgba(0,0,0,.45),0 1px 2px rgba(0,0,0,.45)',
          ]
        : [
            `--mh-shadow-tray:${M.shadowTray}`,
            `--mh-shadow-well:${M.shadowWell}`,
            `--mh-shadow-socket:${M.shadowSocket}`,
            `--mh-shadow-raised:${M.shadowRaised}`,
            `--mh-shadow-raised-hover:${M.shadowRaisedHover}`,
            `--mh-shadow-pressed:${M.shadowPressed}`,
            `--mh-shadow-card:${M.shadowCard}`,
            `--mh-shadow-float:${M.shadowFloat}`,
            `--mh-shadow-modal:${M.shadowModal}`,
            `--mh-shadow-knob:${M.shadowKnob}`,
            `--mh-shadow-primary:${M.shadowPrimary}`,
            `--mh-shadow-primary-hover:${M.shadowPrimaryHover}`,
            `--mh-shadow-primary-pressed:${M.shadowPrimaryPressed}`,
          ];

  return [
    `--mh-paper:${S.paper}`,
    `--mh-tray:${S.tray}`,
    `--mh-surface:${S.surface}`,
    `--mh-float:${S.float}`,
    `--mh-well:${S.well}`,
    `--mh-well-hover:${S.wellHover}`,
    `--mh-socket:${S.socket}`,
    `--mh-inverted:${S.inverted}`,
    `--mh-on-inverted:${S.onInverted}`,
    `--mh-line:${S.line}`,
    `--mh-line-strong:${S.lineStrong}`,
    `--mh-card-hairline:${M.cardHairline}`,
    `--mh-ink:${S.ink}`,
    `--mh-ink-2:${S.ink2}`,
    `--mh-ink-3:${S.ink3}`,
    `--mh-ink-disabled:${S.inkDisabled}`,
    `--mh-accent:${mode === 'light' ? A.accentLight : A.accentDark}`,
    `--mh-on-accent:${mode === 'light' ? A.onAccentLight : A.onAccentDark}`,
    ...(mode === 'light' ? [`--mh-on-primary:${A.onAccentLight}`] : []),
    `--mh-accent-text:${mode === 'light' ? A.textLight : A.textDark}`,
    `--mh-accent-muted:${mode === 'light' ? A.mutedLight : A.mutedDark}`,
    `--mh-accent-soft:${mode === 'light' ? A.softSolidLight : A.softSolidDark}`,
    `--mh-primary-grad:${A.buttonGradient}`,
    `--mh-primary-grad-hover:${A.buttonGradientHover}`,
    `--mh-primary-lip:${A.buttonLip}`,
    `--mh-lip-pad:${dna.lipPx}px`,
    `--mh-seg-active-bg:${segSelectedBg}`,
    `--mh-seg-active-ink:${segSelectedInk}`,
    ...(mode === 'light'
      ? [
          `--mh-font-display:"${dna.typography.displayFamily}"`,
          `--mh-font-body:"${dna.typography.bodyFamily}"`,
          `--mh-font-mono:"${dna.typography.monoFamily}"`,
          `--mh-font-base:${dna.typeBase}px`,
          '--mh-focus-ring:0 0 0 2px var(--mh-paper),0 0 0 4px var(--mh-ink)',
          '--mh-selected-ring:0 0 0 2px var(--mh-surface),0 0 0 4px var(--mh-accent)',
          '--mh-scene-card-bg:var(--mh-surface)',
          '--mh-scene-card-sub:var(--mh-well)',
          '--mh-scene-card-edge:var(--mh-line)',
          '--mh-scene-accent:var(--mh-accent)',
          '--mh-scene-accent-soft:var(--mh-accent-soft)',
          '--mh-scene-ink:var(--mh-ink-2)',
          `--mh-r-sm:${dna.radii.inner}`,
          `--mh-r-md:${dna.radii.element}`,
          `--mh-r-lg:${dna.radii.container}`,
          `--mh-r-xl:${dna.radii.page}`,
          `--mh-ctrl-sm:${ctrlSm}`,
          `--mh-ctrl-md:${ctrlMd}`,
          `--mh-ctrl-lg:${ctrlLg}`,
          `--mh-ctrl-font-sm:${ctrlFontSm}`,
          `--mh-ctrl-font-md:${ctrlFontMd}`,
          `--mh-ctrl-font-lg:${ctrlFontLg}`,
          `--mh-ease:${easeOut}`,
        ]
      : []),
    `--mh-raised-grad:${M.raisedGradient}`,
    `--mh-knob-grad:${M.knobGradient}`,
    ...shadowVars,
    `--mh-shadow-danger:${M.shadowDanger}`,
    `--mh-shadow-danger-pressed:${M.shadowDangerPressed}`,
    `--mh-scene-shadow:${SC.shadow}`,
    `--mh-scene-glass-fill:${SC.glassFill}`,
    `--mh-scene-glass-edge:${SC.glassEdge}`,
    `--mh-scene-accent-lip:${SC.accentLip}`,
    `--mh-info:${dna.statuses.info.text[idx]}`,
    `--mh-info-soft:${dna.statuses.info.muted[idx]}`,
    `--mh-success:${dna.statuses.success.text[idx]}`,
    `--mh-success-soft:${dna.statuses.success.muted[idx]}`,
    `--mh-warning:${dna.statuses.warning.text[idx]}`,
    `--mh-warning-soft:${dna.statuses.warning.muted[idx]}`,
    `--mh-danger:${dna.statuses.error.text[idx]}`,
    `--mh-danger-fill:${dna.statuses.error.solid[idx]}`,
    `--mh-danger-soft:${dna.statuses.error.muted[idx]}`,
    `--mh-danger-soft-solid:${dna.statuses.error.softSolid[idx]}`,
  ].join(';');
}

function orthogonalAtmosphereDeltaBlock(
  dna: ResolvedMehanDna,
  mode: 'light' | 'dark',
): string {
  const S = mode === 'light' ? dna.atmosphere.light : dna.atmosphere.dark;
  const M = mode === 'light' ? dna.materials.light : dna.materials.dark;
  const SC = mode === 'light' ? dna.sceneTokens.light : dna.sceneTokens.dark;
  const A = dna.accent;
  const idx = mode === 'light' ? 0 : 1;
  const panelLip = mixHex(
    dna.atmosphere.light.surface,
    dna.atmosphere.light.line,
    0.52,
  );
  return [
    `--mh-paper:${S.paper}`,
    `--mh-tray:${S.tray}`,
    `--mh-surface:${S.surface}`,
    `--mh-float:${S.float}`,
    `--mh-well:${S.well}`,
    `--mh-well-hover:${S.wellHover}`,
    `--mh-socket:${S.socket}`,
    `--mh-inverted:${S.inverted}`,
    `--mh-on-inverted:${S.onInverted}`,
    `--mh-line:${S.line}`,
    `--mh-line-strong:${S.lineStrong}`,
    `--mh-ink:${S.ink}`,
    `--mh-ink-2:${S.ink2}`,
    `--mh-ink-3:${S.ink3}`,
    `--mh-ink-disabled:${S.inkDisabled}`,
    `--mh-seg-active-ink:${S.ink}`,
    `--mh-raised-grad:${M.raisedGradient}`,
    ...(mode === 'light'
      ? [
          `--mh-sh-rgb:${dna.atmosphere.light.shadowRgb}`,
          `--mh-panel-lip:${panelLip}`,
          `--mh-card-hairline:${M.cardHairline}`,
          `--mh-knob-grad:${M.knobGradient}`,
          `--mh-scene-shadow:${SC.shadow}`,
          `--mh-p-contact:${A.buttonContactShadow}`,
          `--mh-p-press:${A.buttonPressedInner}`,
        ]
      : [`--mh-scene-glass-fill:${SC.glassFill}`]),
    `--mh-accent:${mode === 'light' ? A.accentLight : A.accentDark}`,
    `--mh-on-accent:${mode === 'light' ? A.onAccentLight : A.onAccentDark}`,
    ...(A.onAccentLight !== '#ffffff'
      ? [`--mh-on-primary:${A.onAccentLight}`]
      : []),
    `--mh-accent-text:${mode === 'light' ? A.textLight : A.textDark}`,
    `--mh-accent-muted:${mode === 'light' ? A.mutedLight : A.mutedDark}`,
    `--mh-accent-soft:${mode === 'light' ? A.softSolidLight : A.softSolidDark}`,
    `--mh-primary-grad:${A.buttonGradient}`,
    `--mh-primary-grad-hover:${A.buttonGradientHover}`,
    `--mh-primary-lip:${A.buttonLip}`,
    `--mh-p-mid:${A.buttonMidShadow}`,
    `--mh-p-glow:${A.buttonGlow}`,
    `--mh-scene-accent-lip:${SC.accentLip}`,
    `--mh-danger:${dna.statuses.error.text[idx]}`,
    `--mh-danger-soft-solid:${dna.statuses.error.softSolid[idx]}`,
  ].join(';');
}

function orthogonalAccentDeltaBlock(
  dna: ResolvedMehanDna,
  mode: 'light' | 'dark',
): string {
  const A = dna.accent;
  const safeAccentText =
    mode === 'light'
      ? ensureContrast(
          ensureContrast(A.accentLight, WORST_CASE_LIGHT_BG, 4.75, 'darker'),
          A.softSolidLight,
          4.75,
          'darker',
        )
      : ensureContrast(
          ensureContrast(A.textDark, WORST_CASE_DARK_BG, 4.8, 'lighter'),
          A.softSolidDark,
          4.8,
          'lighter',
        );
  const accentVal = mode === 'light' ? A.accentLight : A.accentDark;
  const softVal = mode === 'light' ? A.softSolidLight : A.softSolidDark;
  const lipVal = mode === 'light' ? A.buttonLip : A.shade700;

  return [
    `--mh-accent:${accentVal}`,
    `--mh-on-accent:${mode === 'light' ? A.onAccentLight : A.onAccentDark}`,
    ...(A.onAccentLight !== '#ffffff'
      ? [`--mh-on-primary:${A.onAccentLight}`]
      : []),
    `--mh-accent-text:${safeAccentText}`,
    `--mh-accent-muted:${mode === 'light' ? A.mutedLight : A.mutedDark}`,
    `--mh-accent-soft:${softVal}`,
    `--mh-primary-grad:${A.buttonGradient}`,
    `--mh-primary-grad-hover:${A.buttonGradientHover}`,
    `--mh-primary-lip:${A.buttonLip}`,
    ...(mode === 'light'
      ? [
          `--mh-p-contact:${A.buttonContactShadow}`,
          `--mh-p-press:${A.buttonPressedInner}`,
        ]
      : []),
    `--mh-p-mid:${A.buttonMidShadow}`,
    `--mh-p-glow:${A.buttonGlow}`,
    `--mh-scene-accent-lip:${lipVal}`,
  ].join(';');
}

function getAliasesForPresetAccent(accId: MehanPresetAccentId): string[] {
  const out: string[] = [];
  for (const [alias, target] of Object.entries(MEHAN_ACCENT_ALIASES)) {
    if (target === accId) out.push(alias);
  }
  return out;
}

/**
 * Generates a compact, orthogonal standalone `mehan-portable.css` (`< 95 KB`, down from `354 KB`)
 * supporting all 8 atmospheres (`data-atmosphere`), all 10 standalone or combined brand accents
 * plus human/LLM display aliases (`data-accent`), Light/Dark/System modes, and custom theme seeds
 * with 100% WCAG 2.2 AA contrast.
 */
export function generatePortableCss(
  customOptions?: MehanPortableCssOptions,
): string {
  if (customOptions) {
    const dna = resolveMehanDna(customOptions);
    const darkBlock = baseParameterizedVarsBlock(dna, 'dark');
    const sizeDensityBucket =
      dna.sizeBase <= 32
        ? 'compact'
        : dna.sizeBase >= 42
          ? 'comfortable'
          : dna.density;
    const defaultMdForBucket =
      sizeDensityBucket === 'compact'
        ? 32
        : sizeDensityBucket === 'comfortable'
          ? 42
          : 36;
    const customSizeLock =
      customOptions.sizeBase !== undefined &&
      sizeDensityBucket !== 'standard' &&
      dna.sizeBase !== defaultMdForBucket
        ? [
            `:root[data-density="${sizeDensityBucket}"]{--mh-ctrl-sm:${dna.sizing.controlSm};--mh-ctrl-md:${dna.sizing.controlMd};--mh-ctrl-lg:${dna.sizing.controlLg}}`,
          ]
        : [];
    return [
      `/* Mehan Portable CSS v1.3.3 (${dna.atmosphere.name} · ${dna.accent.name} · ${dna.density} · ${dna.motion}) */`,
      `:root{color-scheme:light;${baseParameterizedVarsBlock(dna, 'light')}}`,
      ...(customOptions.explicitThemeAttrOnly
        ? []
        : [
            `@media (prefers-color-scheme:dark){:root:where(:not([data-theme="light"])){color-scheme:dark;${darkBlock}}}`,
          ]),
      `:root:where([data-theme="dark"]){color-scheme:dark;${darkBlock}}`,
      CORE_PORTABLE_RULES,
      ...customSizeLock,
    ].join('\n');
  }

  const lines: string[] = [
    '/* Mehan Portable CSS v1.3.3 — Orthogonal Tactile Design System (8 Atmospheres + 10 Standalone Accents & Human Aliases) */',
  ];

  const def = resolveMehanDna({
    name: 'mehan-default',
    atmosphere: 'porcelain',
    accent: 'blueberry',
  });
  const atmList = (Object.keys(MEHAN_ATMOSPHERES) as MehanAtmosphereId[]).map(
    atmId => ({
      atmId,
      dna: resolveMehanDna({name: `mh-${atmId}`, atmosphere: atmId}),
    }),
  );
  const accList = (
    Object.keys(MEHAN_ACCENT_PRESETS) as MehanPresetAccentId[]
  ).map(accId => ({
    accId,
    aliases: getAliasesForPresetAccent(accId),
    dna: resolveMehanDna({
      name: `mh-acc-${accId}`,
      atmosphere: 'porcelain',
      accent: accId,
    }),
  }));

  // Tier 1: Base Light (0,1,0) — Porcelain + Blueberry + parameterized shadow templates
  lines.push(
    `:root,:root:where([data-atmosphere="porcelain"]){color-scheme:light;${baseParameterizedVarsBlock(def, 'light')}}`,
  );

  // Tier 2: Light Atmospheres (0,2,0)
  for (const {atmId, dna} of atmList) {
    if (atmId === 'porcelain') continue;
    lines.push(
      `:root[data-atmosphere="${atmId}"]{${orthogonalAtmosphereDeltaBlock(dna, 'light')}}`,
    );
  }

  // Tier 3: Light Standalone Accents (0,2,0) — aliases precede canonical ID right before `{`
  for (const {accId, aliases, dna} of accList) {
    const selectors = [
      ...aliases.map(a => `:root[data-accent="${a}"]`),
      `:root[data-accent="${accId}"]`,
    ].join(',');
    lines.push(`${selectors}{${orthogonalAccentDeltaBlock(dna, 'light')}}`);
  }

  // Tier 4: Base Dark (0,2,0) — activates dark shadow templates for both prefers-color-scheme & [data-theme="dark"]
  const baseDarkVars = baseParameterizedVarsBlock(def, 'dark');
  lines.push(
    `@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){color-scheme:dark;${baseDarkVars}}}`,
    `:root[data-theme="dark"]{color-scheme:dark;${baseDarkVars}}`,
  );

  // Tier 5: Dark Atmospheres (0,3,0)
  for (const {atmId, dna} of atmList) {
    if (atmId === 'porcelain') continue;
    const darkAtmVars = orthogonalAtmosphereDeltaBlock(dna, 'dark');
    lines.push(
      `@media (prefers-color-scheme:dark){:root:not([data-theme="light"])[data-atmosphere="${atmId}"]{${darkAtmVars}}}`,
      `:root[data-theme="dark"][data-atmosphere="${atmId}"]{${darkAtmVars}}`,
    );
  }

  // Tier 6: Dark Standalone Accents (0,3,0) — aliases precede canonical ID right before `{`
  for (const {accId, aliases, dna} of accList) {
    const darkAccVars = orthogonalAccentDeltaBlock(dna, 'dark');
    const mediaSelectors = [
      ...aliases.map(a => `:root:not([data-theme="light"])[data-accent="${a}"]`),
      `:root:not([data-theme="light"])[data-accent="${accId}"]`,
    ].join(',');
    const explicitSelectors = [
      ...aliases.map(a => `:root[data-theme="dark"][data-accent="${a}"]`),
      `:root[data-theme="dark"][data-accent="${accId}"]`,
    ].join(',');
    lines.push(
      `@media (prefers-color-scheme:dark){${mediaSelectors}{${darkAccVars}}}`,
      `${explicitSelectors}{${darkAccVars}}`,
    );
  }

  lines.push(CORE_PORTABLE_RULES);
  return lines.join('\n');
}

function buildPrismFaviconSvg(accentHex: string, lipHex: string): string {
  return encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="2" y="4" width="28" height="26" rx="8" fill="${lipHex}"/><rect x="2" y="2" width="28" height="25" rx="8" fill="${accentHex}"/><rect x="8" y="8" width="9" height="13" rx="3" fill="#ffffff" opacity="0.92"/><rect x="19" y="8" width="5" height="7" rx="2.5" fill="#ffffff" opacity="0.65"/><circle cx="21.5" cy="18.5" r="2.6" fill="#ffffff"/></svg>`,
  );
}

function buildSerializedThemeExpression(
  options: MehanAiKitOptions | undefined,
  dna: ResolvedMehanDna,
): string {
  const themeSeed: Record<string, unknown> = {
    name: `mehan-${dna.atmosphere.id}`,
    atmosphere: dna.atmosphere.id,
    accent: options?.accent ?? dna.accent.seed,
  };
  if (options?.depth !== undefined && options.depth !== 1) {
    themeSeed.depth = options.depth;
  }
  if (options?.radiusScale !== undefined && options.radiusScale !== 1) {
    themeSeed.radiusScale = options.radiusScale;
  }
  if (options?.radiusBase !== undefined && options.radiusBase !== null) {
    themeSeed.radiusBase = options.radiusBase;
  }
  if (options?.spacingBase !== undefined && options.spacingBase !== 4) {
    themeSeed.spacingBase = options.spacingBase;
  }
  if (options?.sizeBase !== undefined && options.sizeBase !== 36) {
    themeSeed.sizeBase = options.sizeBase;
  }
  if (options?.typeBase !== undefined && options.typeBase !== 14) {
    themeSeed.typeBase = options.typeBase;
  }
  if (options?.typeRatio !== undefined && options.typeRatio !== 1.22) {
    themeSeed.typeRatio = options.typeRatio;
  }
  if (options?.headingFont && options.headingFont !== 'Bricolage Grotesque') {
    themeSeed.headingFont = options.headingFont;
  }
  if (options?.bodyFont && options.bodyFont !== 'Figtree') {
    themeSeed.bodyFont = options.bodyFont;
  }
  if (options?.codeFont && options.codeFont !== 'Geist Mono') {
    themeSeed.codeFont = options.codeFont;
  }
  if (options?.density && options.density !== 'standard') {
    themeSeed.density = options.density;
  }
  if (options?.motion && options.motion !== 'expressive') {
    themeSeed.motion = options.motion;
  }
  if (options?.durationStep !== undefined && options.durationStep !== 1) {
    themeSeed.durationStep = options.durationStep;
  }
  if (options?.lipStyle && options.lipStyle !== 'candy') {
    themeSeed.lipStyle = options.lipStyle;
  }
  if (options?.segmentedStyle && options.segmentedStyle !== 'raised') {
    themeSeed.segmentedStyle = options.segmentedStyle;
  }
  if (options?.wellStyle && options.wellStyle !== 'recessed') {
    themeSeed.wellStyle = options.wellStyle;
  }
  if (options?.tokens && Object.keys(options.tokens).length > 0) {
    themeSeed.tokens = options.tokens;
  }
  if (options?.components && Object.keys(options.components).length > 0) {
    themeSeed.components = options.components;
  }
  return `createMehanTheme(${JSON.stringify(themeSeed, null, 2)})`;
}

/**
 * Generates the flagship 1-click AI Prototype Kit (`MEHAN-AI-PROTOTYPE-KIT.md`)
 * powered by the self-contained Mehan × Meta Astryx browser runtime bundle so
 * single-file `.html` prototypes render 100% authentic WAI-ARIA components.
 */
export function generateAiPrototypeKit(options?: MehanAiKitOptions): string {
  const fullOptions: MehanThemeOptions = {
    ...options,
    name: options?.name ?? 'mehan-prototype',
    atmosphere: options?.atmosphere ?? 'porcelain',
  };
  const dna = resolveMehanDna(fullOptions);
  const cdnBase = (options?.cdnBaseUrl ?? DEFAULT_CDN_BASE_URL).replace(/\/+$/, '');
  const prefix = (options?.runtimePrefix ?? 'mehan').replace(/[^a-z0-9-]/gi, '') || 'mehan';
  const defaultMode = options?.defaultMode ?? 'light';
  const themeExpr = buildSerializedThemeExpression(options, dna);
  const atmosphereIds = Object.keys(MEHAN_ATMOSPHERES).join(' | ');
  const accentIds = Object.keys(MEHAN_ACCENT_PRESETS).join(' | ');
  const autoSyncedExtensionLines = MEHAN_ASTRYX_CATALOG.map(entry => {
    const sig = entry.props
      .slice(0, 7)
      .map(p => `${p.name}${p.required ? '' : '?'}: ${p.type}`)
      .join(', ');
    const more = entry.props.length > 7 ? ', ...' : '';
    return `- **\`${entry.name}\`** ({ ${sig}${more} }): ${entry.summary}`;
  }).join('\n');

  return `# Mehan Design System — Standalone Browser React Single-HTML Prototype Kit (${dna.atmosphere.name} · ${dna.accent.name})

> **100% Standalone Prompt (Replaces ZIP + Companion Prompt):** Paste this single prompt **alone** — do **not** attach \`mehan-portable-kit.zip\` or combine it with another Mehan prompt. Write your app idea at the bottom under **\`### Build This Application\`**.

Use the **Mehan × Meta Astryx Self-Contained Runtime** below to build a tactile, clear, accessible single-file HTML app powered by **100% real Mehan Design System & Meta Astryx React 19 components** (zero npm install, zero bundler, zero third-party CDN risk).

> **Sandbox Note:** If your chat preview iframe blocks external \`<script src>\` tags via strict CSP (ChatGPT Canvas, Gemini Canvas, Claude Artifacts), use the **1. Download ZIP + 2. Copy Chat AI Prompt** flow or **Copy self-contained prompt (no ZIP)** (\`MEHAN-PORTABLE-AI-KIT.md\`), which embed 100% inline CSS + inline JS with zero external script tags.

## 1. Single-File HTML & Product Identity Contract
1. **Return ONE complete, runnable \`.html\` file** starting with \`<!doctype html>\` using the head + runtime tags in **Section 6**. Match the UI language and \`<html lang="...">\` to the user's **App idea** language by default unless explicitly specified under **Language & currency**.
2. **User Override Precedence:** Any non-blank line under **\`### Build This Application\`** overrides kit defaults—adjust \`<html lang>\`, initial \`mode\` (\`'light' | 'dark'\`), or \`createMehanTheme({ density: 'compact' | 'standard' | 'comfortable' })\` cleanly while keeping WCAG 2.2 AA contrast, zero native HTML leakage, and \`0px\` horizontal overflow.
3. **Write clean React 19 + TypeScript/JSX inside \`<script type="text/tsx">\`:** \`${prefix}-runtime.js\` compiles TypeScript + JSX + \`import\` statements directly in the browser. Always mount \`<Theme theme={appTheme} mode={mode}><LayerProvider><WorkspaceApp ... /></LayerProvider></Theme>\` and call \`useToast()\` **inside** \`<WorkspaceApp />\`.
4. **Product Identity Lock (Never Clone Studio Chrome):** Give the product its **own domain name** and a sculpted \`<IconTile size="sm" motion="hover">\` emblem (static at rest in the topbar). **Never** render a 12-theme switcher, a theme-preset badge, or a single-letter \`"M"\` monogram inside a consumer product; provide only a clean icon-only Moon/Sun \`<IconButton>\` for Light/Dark mode.
5. **Choose the Matching Spatial Archetype (Not Always a CRUD Table!):**
   - **Full-Viewport Creative / IDE / Canvas Studio:** \`<StudioShell>\` (\`100dvh\` zero-outer-scroll flex chain, neutral \`<PanelToggleButton>\`, \`<CanvasStage>\` + \`<CanvasZoomBar>\`, \`<PropertyRow>\` / \`<PrecisionSlider layout="stacked" defaultValue={...}>\` inspector).
   - **2-Pane Form + Live Result Workbench:** \`<WorkspaceLayout startPane={{ mobileMode: 'stack' }}>\` + \`<ChoiceTiles>\` (\`<VisualTile>\` / \`<MaterialGem>\`) + live reactive preview.
   - **3-Pane Master-Detail Explorer:** \`<WorkspaceLayout startPane={{ isCollapsible: true, mobileMode: 'drawer' }} endPane={...}>\` + \`<ColumnView>\` or \`<Table>\`.
   - **Focused Sequential Flow / Wizard:** \`<Stepper>\` + \`useAutoDraft\` + calm single-column task card.
   - **Executive Analytics & Operations:** \`<= 4\` \`<MetricCard>\`s + \`<DataChart>\` + filterable \`<Table>\` inside \`<div className="mehan-table-scroll">\` + slide-over \`<Drawer>\`.

## 2. Mehan Spatial, UX & Copywriting Standards ("Zero Dead Controls & Zero Native Leakage")
1. **Flow-Safe UI/UX Co-Evolution (\`Preserve-or-Compress\`):** When redesigning or refactoring a screen, preserve \`100%\` of existing user capabilities, shortcuts, and state recovery while keeping primary-task interaction steps \`<= before\`. Never hide frequent actions behind extra menus/drawers for faux minimalism, and keep at most \`1\` dominant \`variant="primary"\` CTA per decision group.
2. **Zero-Tolerance Strict Component Governance (4-Step Ladder):** Never render unstyled native HTML controls (\`button\`, \`input\`, \`select\`, \`textarea\`, \`details\`, \`dialog\`, \`progress\`, \`meter\`, or bare \`table\`), and never use \`<TextInput type="date|color|range|number">\` (route to \`<DateInput>\`, \`<ColorPicker>\`, \`<PrecisionSlider>\`, \`<NumberInput>\`). Always use \`@astryxdesign/core\` + \`@${prefix}/astryx\` first; if a bespoke domain widget has no catalog primitive, derive it strictly from Mehan's 7-role tactile tokens and mark the root element with \`data-mehan-custom="<reason>"\`.
3. **Calm Monochrome-to-Primary Visual Forms:** Use \`<ChoiceTiles>\` paired with \`<VisualTile>\` (\`88×44\` \`currentColor\` schematics) or \`<MaterialGem>\` (\`22px\` 3D spheres) for 2–6 visual choices so unselected tiles stay calm neutral and only the selected \`aria-checked="true"\` tile lights up in brand accent. Keep \`<SegmentedControl>\` strictly single-row (\`2–4\` concise items); switch \`4+\` or long mobile options to \`<Selector placement="below">\`.
4. **Two-Tier Floating 2.5D Empty States (\`<= 2\` Controls):** Use \`<MehanEmptyState scene="workbench | canvas | document | atlas | media | vault" />\` (or \`tier="compact"\` in side rails) with **zero** stage baseplate rectangles and **zero** \`1px dashed\` borders (reserve dashed borders strictly for \`<FileInput mode="dropzone">\` / \`<ImageWell>\`). Keep empty-state actions to **at most 2 top-level controls**, grouping extra starter samples inside \`secondaryAction.items\` (\`<SplitButton variant="secondary">\`).
5. **Role-Based Dialogs & Consequence Vignettes:** Standard \`<Dialog>\` / \`<Drawer>\` overlays include \`<DialogHeader onOpenChange={...}>\` (\`X\`, \`Escape\`, backdrop click). Irreversible or state-replacing confirmations use \`<ConfirmDialog kind="delete | reset | replace | restore" />\` (\`role="alertdialog"\`, top 2.5D \`<ModalVignette>\`, **no** \`X\` button, backdrop-click disabled, \`Cancel\` auto-focused, verb-first \`actionLabel\`).
6. **7-Role Custom Component Derivation Recipe:** Whenever a domain requires a custom widget (timeline track, node graph, audio deck, Kanban card), build it strictly from Mehan tokens: \`var(--mehan-socket)\` (grooves), \`var(--mehan-well)\` + \`var(--mehan-shadow-well)\` (recessed inputs), \`var(--mehan-paper)\` (canvas), \`var(--mehan-tray)\` + \`var(--mehan-shadow-tray)\` (inner groups — never white card-inside-card!), \`var(--color-background-card)\` + \`var(--shadow-low)\` (cards), \`var(--mehan-raised-grad)\` + \`var(--mehan-shadow-raised)\` (buttons/pills), and \`var(--mehan-float)\` + \`var(--shadow-med)\` (popovers), with \`--focus-outline-color\` on \`:focus-visible\`, \`>= 44px\` touch targets, and explicit \`data-mehan-custom="<reason>"\`.
7. **Practical UX & Interface Writing Contract (Mandatory):**
   - **Visible Labels + Concrete Example Placeholders:** Every free-text \`<TextInput>\` and \`<TextArea>\` keeps a visible \`label\` AND provides a concrete example \`placeholder\` (e.g. \`"e.g., Nadia Putri"\`, \`"e.g., nadia@company.com"\` — never blank on entry forms, never label-echoing like \`"Enter name"\` or \`"Type here"\`, and omit example passwords on \`type="password"\`).
   - **Specific \`Verb + Noun\` CTAs & Sentence Case:** Write headings, labels, tabs, menus, and buttons in Sentence case. Use specific 1–4 word \`Verb + Noun\` actions (\`Add employee\`, \`Create workspace\`, \`Save changes\`) — never vague \`Submit\`, \`OK\`, \`Yes\`, \`No\`, \`Proceed\`, or bare \`Save\`/\`Simpan\` on entity-creation modals.
   - **Humane Form Timing (*Reward Early, Punish Late*) & Diagnostic Errors:** Never show red errors while typing first entry into an untouched field; validate on \`onBlur\`/\`onSubmit\` and clear errors immediately on \`onChange\` as soon as valid. Write blame-free *"What happened -> How to fix it"* guidance.
   - **Proportional 3-Tier Confirmation, Semantics & Numerals:** Reversible actions run immediately + \`Undo\` toast; row removals use \`<InlineConfirm>\`; irreversible/state-replacing actions use \`<ConfirmDialog kind="delete|reset|replace|restore">\`. Keep \`Selector\` (pick a value) distinct from \`DropdownMenu\` (run a command), and format dynamic metrics/currency with \`hasTabularNumbers\` without truncation.

## 3. Verified Core & Extension Prop Quick Reference (Do Not Invent Props!)
- **\`StudioShell\`** (\`@mehan/astryx\`): \`<StudioShell topbar={<HStack ... />} startRail={{ title: 'Layers', content: ... }} endInspector={{ title: 'Properties', content: ... }} statusBar={<Text type="supporting">Ready</Text>}>{stage}</StudioShell>\`
- **\`WorkspaceLayout\`** (\`@mehan/astryx\`): \`<WorkspaceLayout scrollMode="adaptive-pane" | "page" toolbar={<HStack ... />} startPane={{ title: 'Filters', content: ..., mobileMode: 'collapsible' | 'drawer' | 'stack' }} endPane={{ title: 'Details', isOpen, onOpenChange, content: ... }}>{main}</WorkspaceLayout>\`
- **\`Button\` & \`IconButton\`** (\`@astryxdesign/core\`): \`<Button variant="primary" | "secondary" | "ghost" | "destructive" size="sm" | "md" | "lg" label="Save changes" icon={<Check size={15} />} onClick={...} />\` *(text goes in \`label\`, NOT children!)* · \`<IconButton variant="ghost" | "secondary" size="sm" label="Switch to dark mode" icon={<Moon size={15} />} onClick={...} />\`
- **\`ChoiceTiles\`** (\`@mehan/astryx\`): \`<ChoiceTiles label="Layout" value={val} onChange={setVal} columns={2} options={[{ value: 'split', label: 'Split view', description: 'Side rail + stage', visual: <VisualTile preset="split" /> }]} />\`
- **\`MehanEmptyState\`** (\`@mehan/astryx\`): \`<MehanEmptyState scene="atlas" title="No matching records" description="Clear your active filter or load a starter dataset." primaryAction={{ label: 'Reset filters', onAction: reset }} secondaryAction={{ label: 'Load sample', onAction: loadDefault, items: [{ id: 'q4', label: 'Load Q4 dataset' }] }} />\`
- **\`ConfirmDialog\`** (\`@mehan/astryx\`): \`<ConfirmDialog isOpen={open} onOpenChange={setOpen} kind="delete" title="Delete workspace?" description="All local snapshots will be permanently removed." actionLabel="Delete workspace" onAction={handleDelete} />\`
- **\`TextInput\` / \`TextArea\` / \`NumberInput\` / \`Selector\` / \`Switch\` / \`CheckboxInput\`**: \`onChange\` receives the value directly! Always pass \`placement="below"\` on \`<Selector>\`, and boolean \`value={...}\` (not \`checked\`) on \`<Switch>\` and \`<CheckboxInput>\`.
- **\`Table\`**: Wrap in \`<div className="mehan-table-scroll"><Table aria-label="..." data={rows} columns={[...]} /></div>\`.
- **Raw HTML Fallback Buttons (Only inside custom canvas/SVG widgets):** Always declare \`type="button"\` (e.g. \`<button type="button" className="...">\`).

## 4. Complete \`@${prefix}/astryx\` Component Roster & Seeds (Auto-Synced)
- **\`createMehanTheme\` Seeds:** \`atmosphere\`: \`${atmosphereIds}\` · \`accent\`: \`${accentIds}\` (or any \`#rrggbb\` hex) · \`density\`: \`"compact" | "standard" | "comfortable"\` · \`lipStyle\`: \`"candy" | "subtle" | "flat"\` · \`wellStyle\`: \`"recessed" | "bordered"\`.
${autoSyncedExtensionLines}

## 5. Pre-Delivery Self-Audit Checklist
- [ ] Zero Studio theme-picker UI, zero theme badge in the header, and zero \`"M"\` monogram.
- [ ] Zero \`1px dashed\` borders on non-dropzone empty states and zero \`calc(100dvh - ...)\` height math.
- [ ] Zero raw unstyled HTML controls (\`<select>\`, \`<details>\`, \`<dialog>\`, \`<progress>\`, \`<meter>\`, bare \`<table>\`, or \`<TextInput type="date|color|range|number">\`); custom widgets carry \`data-mehan-custom="..."\`.
- [ ] Every free-text \`<TextInput>\` / \`<TextArea>\` has a visible label + realistic example \`placeholder\`, buttons use specific \`Verb + Noun\` Sentence case (zero \`Submit\` / \`OK\` / \`Yes\` / \`No\` / bare \`Save\` on create modals), and form errors follow *Reward early, punish late*.
- [ ] Responsive Mobile (\`360px–375px\`) to Desktop (\`1366px+\`): multi-column grids/panes stack cleanly \`< 768px\`, outer \`100dvh\` locks release at \`<= 768px\` & \`<= 560px\` (\`200%\` zoom), tables wrap in \`.mehan-table-scroll\`, sticky headers stay \`<= 240px\`, \`SegmentedControl\` stays single-row (or switches to \`Selector placement="below"\`), touch targets stay \`>= 44px\` on coarse-pointer/touch screens with \`16px\` inputs (preserving desktop control heights unless requested under **Special requests / overrides**), and outer/inner horizontal overflow is \`0px\`.
- [ ] Every \`<Selector>\` has \`placement="below"\` and every custom HTML \`<button type="button">\` declares \`type="button"\`.

## 6. Starter Single-File HTML Template (Build Inside \`<script type="text/tsx">\`)
\`\`\`html
<!doctype html>
<html lang="en" data-theme="${defaultMode}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Product Workspace</title>
  <link rel="icon" href="data:image/svg+xml,${buildPrismFaviconSvg(dna.accent.accentLight, dna.accent.buttonLip)}" />
  <script>
    (function () {
      try {
        var saved = localStorage.getItem('mehan-mode');
        var mode = saved === 'dark' || saved === 'light' ? saved : '${defaultMode}';
        document.documentElement.dataset.theme = mode;
        document.documentElement.style.colorScheme = mode;
      } catch (e) {}
    })();
  </script>
  <link rel="stylesheet" href="${cdnBase}/${prefix}-runtime.css" />
</head>
<body data-astryx-theme="mehan-${dna.atmosphere.id}">
  <div id="root"></div>
  <script src="${cdnBase}/${prefix}-runtime.js"></script>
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

    const appTheme = ${themeExpr.split('\n').join('\n    ')};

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
        () => (document.documentElement.dataset.theme === 'dark' ? 'dark' : '${defaultMode}'),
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
\`\`\`

${BUILD_THIS_APPLICATION_SLOT}
`;
}

/**
 * Generates a complete, immediately runnable single-HTML starter (`mehan-astryx-cdn.html`)
 * using the self-contained Mehan × Meta Astryx runtime bundle — showcasing live KPI cards,
 * SVG DataChart, searchable/filterable Table, slide-over Drawer inspector with Stepper,
 * two-tier 2.5D MehanEmptyState, Toast feedback, and Light/Dark mode switching.
 */
export function generateStarterCdnHtml(options?: MehanAiKitOptions): string {
  const fullOptions: MehanThemeOptions = {
    ...options,
    name: options?.name ?? 'mehan-starter',
    atmosphere: options?.atmosphere ?? 'porcelain',
  };
  const dna = resolveMehanDna(fullOptions);
  const cdnBase = (options?.cdnBaseUrl ?? DEFAULT_CDN_BASE_URL).replace(/\/+$/, '');
  const prefix = (options?.runtimePrefix ?? 'mehan').replace(/[^a-z0-9-]/gi, '') || 'mehan';
  const defaultMode = options?.defaultMode ?? 'light';
  const themeExpr = buildSerializedThemeExpression(options, dna);

  return `<!doctype html>
<html lang="en" data-theme="${defaultMode}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Portfolio Governance — Executive Workspace</title>
    <link rel="icon" href="data:image/svg+xml,${buildPrismFaviconSvg(dna.accent.accentLight, dna.accent.buttonLip)}" />
    <script>
      (function () {
        try {
          var saved = localStorage.getItem('mehan-mode');
          var mode = saved === 'dark' || saved === 'light' ? saved : '${defaultMode}';
          document.documentElement.dataset.theme = mode;
          document.documentElement.style.colorScheme = mode;
        } catch (e) {}
      })();
    </script>
    <link rel="stylesheet" href="${cdnBase}/${prefix}-runtime.css" />
  </head>
  <body data-astryx-theme="mehan-${dna.atmosphere.id}">
    <div id="root"></div>
    <script src="${cdnBase}/${prefix}-runtime.js"></script>
    <script type="text/tsx">
      import React, { useMemo, useState } from 'react';
      import { createRoot } from 'react-dom/client';
      import {
        Avatar,
        Badge,
        Button,
        Card,
        Dialog,
        DialogHeader,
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
        ProgressBar,
        SegmentedControl,
        SegmentedControlItem,
        Selector,
        Stack,
        Step,
        Stepper,
        Table,
        Text,
        TextArea,
        TextInput,
        pixel,
        proportional,
        useToast,
      } from '@astryxdesign/core';
      import { Theme } from '@astryxdesign/core/theme';
      import {
        DataChart,
        IconTile,
        MehanEmptyState,
        MetricCard,
        createMehanTheme,
        formatCurrency,
        useMehanViewport,
      } from '@mehan/astryx';
      import { CheckCircle2, Clock, Layers, Moon, Plus, Sun, TrendingUp, Wallet } from 'lucide-react';

      const appTheme = ${themeExpr.split('\n').join('\n      ')};

      interface InitiativeRow extends Record<string, unknown> {
        id: string;
        title: string;
        owner: string;
        department: 'Product' | 'Engineering' | 'Operations';
        budget: number;
        stage: 0 | 1 | 2;
        status: 'pending' | 'approved' | 'in_review';
        note: string;
      }

      const INITIAL_ROWS: InitiativeRow[] = [
        { id: 'INIT-104', title: 'Unified Checkout Latency Reduction', owner: 'Nadia Kusuma', department: 'Engineering', budget: 48500, stage: 1, status: 'in_review', note: 'Cuts p95 payment confirmation from 1.8s to 420ms across regional edges.' },
        { id: 'INIT-108', title: 'Enterprise Self-Serve Onboarding', owner: 'Raka Pratama', department: 'Product', budget: 36000, stage: 2, status: 'approved', note: 'Guided workspace provisioning with SSO & role templates.' },
        { id: 'INIT-112', title: 'Automated Vendor Reconciliation', owner: 'Sinta Maharani', department: 'Operations', budget: 29400, stage: 0, status: 'pending', note: 'Eliminates manual month-end CSV matching for 140+ suppliers.' },
        { id: 'INIT-119', title: 'Mobile Field Inspector Offline Sync', owner: 'Dimas Wijaya', department: 'Engineering', budget: 54000, stage: 1, status: 'in_review', note: 'Conflict-free delta queue for low-signal warehouse tablets.' },
        { id: 'INIT-123', title: 'Q4 Customer Renewal Health Playbook', owner: 'Ayu Lestari', department: 'Operations', budget: 22000, stage: 2, status: 'approved', note: 'Proactive 60-day usage telemetry alerts for enterprise accounts.' },
      ];

      function StarterWorkspace({
        mode,
        onToggleMode,
      }: {
        mode: 'light' | 'dark';
        onToggleMode: () => void;
      }) {
        const showToast = useToast();
        const { isMobile } = useMehanViewport();
        const [rows, setRows] = useState<InitiativeRow[]>(INITIAL_ROWS);
        const [query, setQuery] = useState('');
        const [statusFilter, setStatusFilter] = useState('all');
        const [deptFilter, setDeptFilter] = useState('all');
        const [selectedId, setSelectedId] = useState<string | null>(null);
        const [createOpen, setCreateOpen] = useState(false);
        const [newTitle, setNewTitle] = useState('');
        const [newOwner, setNewOwner] = useState('');

        const filtered = useMemo(
          () =>
            rows.filter(row => {
              if (statusFilter !== 'all' && row.status !== statusFilter) return false;
              if (deptFilter !== 'all' && row.department !== deptFilter) return false;
              if (query.trim()) {
                const q = query.toLowerCase();
                return (
                  row.title.toLowerCase().includes(q) ||
                  row.owner.toLowerCase().includes(q) ||
                  row.id.toLowerCase().includes(q)
                );
              }
              return true;
            }),
          [rows, query, statusFilter, deptFilter],
        );

        const selected = useMemo(
          () => rows.find(r => r.id === selectedId) ?? null,
          [rows, selectedId],
        );

        const approvedBudget = useMemo(
          () => filtered.filter(r => r.status === 'approved').reduce((acc, r) => acc + r.budget, 0),
          [filtered],
        );
        const totalBudget = useMemo(
          () => filtered.reduce((acc, r) => acc + r.budget, 0),
          [filtered],
        );

        const approveItem = (id: string) => {
          setRows(prev =>
            prev.map(r => (r.id === id ? { ...r, status: 'approved', stage: 2 } : r)),
          );
          showToast({ type: 'info', body: \`Approved \${id} and updated portfolio metrics.\` });
        };

        const handleCreate = () => {
          if (!newTitle.trim()) return;
          const nextId = \`INIT-\${124 + rows.length}\`;
          setRows(prev => [
            {
              id: nextId,
              title: newTitle.trim(),
              owner: newOwner.trim() || 'Nadia Kusuma',
              department: 'Product',
              budget: 32000,
              stage: 0,
              status: 'pending',
              note: 'Newly proposed Q4 initiative.',
            },
            ...prev,
          ]);
          setNewTitle('');
          setNewOwner('');
          setCreateOpen(false);
          showToast({ type: 'info', body: \`Created \${nextId}.\` });
        };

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
              <div style={{ maxWidth: 1240, margin: '0 auto' }}>
                <HStack hAlign="between" vAlign="center" wrap="wrap" gap={2}>
                  <HStack gap={2} vAlign="center">
                    <IconTile size="sm" motion="hover">
                      <Layers size={15} />
                    </IconTile>
                    <Heading level={3}>Portfolio Governance</Heading>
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
                      label="New initiative"
                      icon={<Plus size={15} />}
                      onClick={() => setCreateOpen(true)}
                    />
                  </HStack>
                </HStack>
              </div>
            </header>

            <main style={{ maxWidth: 1240, width: '100%', margin: '0 auto', padding: '24px 20px', flex: 1 }}>
              <Stack gap={4}>
                <Grid columns={{ minWidth: 220, max: 3, repeat: 'fit' }} gap={3}>
                  <MetricCard
                    label="Matching initiatives"
                    value={String(filtered.length)}
                    delta={{ value: \`\${rows.filter(r => r.status === 'approved').length} approved\`, direction: 'up' }}
                    caption="Live filtered portfolio count"
                    icon={<TrendingUp size={16} />}
                  />
                  <MetricCard
                    label="Requested budget"
                    value={formatCurrency(totalBudget, 'USD', 'en-US')}
                    delta={{ value: 'Within Q4 cap', direction: 'flat' }}
                    caption="Sum across visible rows"
                    icon={<Wallet size={16} />}
                  />
                  <MetricCard
                    label="Approved allocation"
                    value={formatCurrency(approvedBudget, 'USD', 'en-US')}
                    delta={{ value: '+18.4%', direction: 'up' }}
                    caption="Ready for disbursement"
                    icon={<CheckCircle2 size={16} />}
                  />
                </Grid>

                <Grid columns={{ minWidth: 300, max: 2, repeat: 'fit' }} gap={3}>
                  <DataChart
                    kind="area"
                    title="Cumulative velocity index"
                    subtitle="Completed milestones vs. quarterly plan"
                    categories={['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov']}
                    series={[
                      { id: 'delivered', label: 'Delivered', values: [28, 39, 52, 68, 81, 94] },
                      { id: 'plan', label: 'Planned', values: [25, 36, 48, 62, 75, 88] },
                    ]}
                    height={196}
                  />
                  <Card elevation="low">
                    <Stack gap={3}>
                      <Heading level={4}>Quarterly budget envelope</Heading>
                      <Text type="supporting" color="secondary">
                        Approved initiatives automatically update utilization against the $220,000 Q4 ceiling.
                      </Text>
                      <ProgressBar
                        value={Math.min(100, Math.round((approvedBudget / 220000) * 100))}
                        label="Approved ceiling utilization"
                        hasValueLabel
                        variant="accent"
                      />
                      <HStack gap={2} vAlign="center">
                        <Clock size={14} />
                        <Text type="supporting" color="secondary">
                          Click any row below to open the slide-over approval Drawer.
                        </Text>
                      </HStack>
                    </Stack>
                  </Card>
                </Grid>

                <Card elevation="low">
                  <Stack gap={3}>
                    <HStack hAlign="between" vAlign="end" wrap="wrap" gap={2}>
                      <div style={{ flex: '1 1 240px', minWidth: 0 }}>
                        <TextInput
                          label="Search initiatives"
                          size="sm"
                          placeholder="Filter by ID, title, or owner..."
                          value={query}
                          onChange={setQuery}
                        />
                      </div>
                      <HStack gap={2} vAlign="end" wrap="wrap">
                        {isMobile ? (
                          <div style={{ width: 156 }}>
                            <Selector
                              label="Status filter"
                              isLabelHidden
                              size="sm"
                              placement="below"
                              value={statusFilter}
                              onChange={val => val && setStatusFilter(val)}
                              options={[
                                { value: 'all', label: 'All statuses' },
                                { value: 'in_review', label: 'In review' },
                                { value: 'approved', label: 'Approved' },
                                { value: 'pending', label: 'Pending' },
                              ]}
                            />
                          </div>
                        ) : (
                          <SegmentedControl
                            label="Status filter"
                            size="sm"
                            value={statusFilter}
                            onChange={setStatusFilter}
                          >
                            <SegmentedControlItem value="all" label="All" />
                            <SegmentedControlItem value="in_review" label="In review" />
                            <SegmentedControlItem value="approved" label="Approved" />
                            <SegmentedControlItem value="pending" label="Pending" />
                          </SegmentedControl>
                        )}
                        <div style={{ width: 176 }}>
                          <Selector
                            label="Department"
                            isLabelHidden
                            size="sm"
                            placement="below"
                            value={deptFilter}
                            onChange={val => val && setDeptFilter(val)}
                            options={[
                              { value: 'all', label: 'All departments' },
                              { value: 'Engineering', label: 'Engineering' },
                              { value: 'Product', label: 'Product' },
                              { value: 'Operations', label: 'Operations' },
                            ]}
                          />
                        </div>
                      </HStack>
                    </HStack>

                    {filtered.length === 0 ? (
                      <MehanEmptyState
                        scene="atlas"
                        title="No matching initiatives"
                        description="Adjust your search query or reset filters to view all portfolio items."
                        primaryAction={{
                          label: 'Reset filters',
                          onAction: () => {
                            setQuery('');
                            setStatusFilter('all');
                            setDeptFilter('all');
                          },
                        }}
                      />
                    ) : (
                      <div className="mehan-table-scroll">
                        <Table
                          aria-label="Strategic initiatives"
                          data={filtered}
                          hasHover
                          columns={[
                            {
                              key: 'title',
                              header: 'Initiative',
                              width: proportional(1.8, { minWidth: 210 }),
                              renderCell: row => (
                                <Stack gap={0.5}>
                                  <Text weight="semibold">{row.title}</Text>
                                  <Text type="supporting" color="secondary">{row.id} · {row.department}</Text>
                                </Stack>
                              ),
                            },
                            {
                              key: 'owner',
                              header: 'Owner',
                              width: proportional(1.1, { minWidth: 150 }),
                              renderCell: row => (
                                <HStack gap={1.5} vAlign="center">
                                  <Avatar name={row.owner} size="sm" />
                                  <Text>{row.owner}</Text>
                                </HStack>
                              ),
                            },
                            {
                              key: 'status',
                              header: 'Status',
                              width: proportional(0.9, { minWidth: 116 }),
                              renderCell: row => (
                                <Badge
                                  variant={
                                    row.status === 'approved'
                                      ? 'success'
                                      : row.status === 'in_review'
                                        ? 'info'
                                        : 'warning'
                                  }
                                  label={
                                    row.status === 'approved'
                                      ? 'Approved'
                                      : row.status === 'in_review'
                                        ? 'In review'
                                        : 'Pending'
                                  }
                                />
                              ),
                            },
                            {
                              key: 'budget',
                              header: 'Budget',
                              width: proportional(0.8, { minWidth: 108 }),
                              renderCell: row => (
                                <Text weight="semibold" hasTabularNumbers>
                                  {formatCurrency(row.budget, 'USD', 'en-US')}
                                </Text>
                              ),
                            },
                            {
                              key: 'actions',
                              header: '',
                              width: pixel(104),
                              renderCell: row => (
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  label="Review"
                                  onClick={() => setSelectedId(row.id)}
                                />
                              ),
                            },
                          ]}
                        />
                      </div>
                    )}
                  </Stack>
                </Card>
              </Stack>
            </main>

            <Drawer
              isOpen={selected != null}
              onOpenChange={open => !open && setSelectedId(null)}
              label={selected ? \`Review \${selected.title}\` : 'Initiative review'}
              width={440}
            >
              <Layout
                header={
                  <DrawerHeader
                    title={selected?.title ?? ''}
                    subtitle={selected ? \`\${selected.id} · \${selected.owner}\` : ''}
                    onOpenChange={open => !open && setSelectedId(null)}
                  />
                }
                content={
                  <LayoutContent>
                    {selected && (
                      <Stack gap={4}>
                        <Stepper
                          activeStep={selected.stage}
                          onStepClick={idx =>
                            setRows(prev =>
                              prev.map(r =>
                                r.id === selected.id ? { ...r, stage: idx as 0 | 1 | 2 } : r,
                              ),
                            )
                          }
                        >
                          <Step step={0} label="Submitted" />
                          <Step step={1} label="Review" />
                          <Step step={2} label="Approved" />
                        </Stepper>
                        <TextArea
                          label="Executive summary"
                          placeholder="e.g., Cuts p95 checkout latency across regional edges."
                          value={selected.note}
                          onChange={val =>
                            setRows(prev =>
                              prev.map(r => (r.id === selected.id ? { ...r, note: val } : r)),
                            )
                          }
                          rows={4}
                        />
                      </Stack>
                    )}
                  </LayoutContent>
                }
                footer={
                  <LayoutFooter>
                    <HStack hAlign="end" gap={2}>
                      <Button
                        variant="secondary"
                        label="Close"
                        onClick={() => setSelectedId(null)}
                      />
                      {selected && selected.status !== 'approved' && (
                        <Button
                          variant="primary"
                          label="Approve initiative"
                          onClick={() => approveItem(selected.id)}
                        />
                      )}
                    </HStack>
                  </LayoutFooter>
                }
              />
            </Drawer>

            <Dialog
              isOpen={createOpen}
              onOpenChange={setCreateOpen}
              width={460}
              purpose="form"
            >
              <Layout
                header={<DialogHeader title="Propose new initiative" onOpenChange={setCreateOpen} />}
                content={
                  <LayoutContent>
                    <Stack gap={3}>
                      <TextInput
                        label="Initiative title"
                        placeholder="e.g., Regional Edge Cache Rollout"
                        value={newTitle}
                        onChange={setNewTitle}
                      />
                      <TextInput
                        label="Executive sponsor"
                        placeholder="e.g., Nadia Kusuma"
                        value={newOwner}
                        onChange={setNewOwner}
                      />
                    </Stack>
                  </LayoutContent>
                }
                footer={
                  <LayoutFooter>
                    <HStack hAlign="end" gap={2}>
                      <Button variant="ghost" label="Cancel" onClick={() => setCreateOpen(false)} />
                      <Button variant="primary" label="Add initiative" onClick={handleCreate} />
                    </HStack>
                  </LayoutFooter>
                }
              />
            </Dialog>
          </div>
        );
      }

      function App() {
        const [mode, setMode] = useState<'light' | 'dark'>(
          () => (document.documentElement.dataset.theme === 'dark' ? 'dark' : '${defaultMode}'),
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
              <StarterWorkspace mode={mode} onToggleMode={toggleMode} />
            </LayerProvider>
          </Theme>
        );
      }

      createRoot(document.getElementById('root')!).render(<App />);
    </script>
  </body>
</html>
`;
}

/**
 * Generates the Self-Contained Portable HTML/CSS & Chat AI Prototype Kit
 * (`MEHAN-PORTABLE-AI-KIT.md`) with 100% inline CSS + minified inline JS (`0` external
 * `<script src>` or `*.github.io` `<link>` tags that ChatGPT Canvas, Gemini Canvas, and
 * Claude Artifacts block via CSP), progressive Google Fonts `<link>`, 2.5D empty-state &
 * consequence vignettes, all 5 spatial archetypes, and Closed-Vocabulary `.mh-*` rules.
 */
export function generateOfflineAiPrototypeKit(
  options?: MehanAiKitOptions,
): string {
  const fullOptions: MehanThemeOptions = {
    ...options,
    name: options?.name ?? 'mehan-prototype',
    atmosphere: options?.atmosphere ?? 'porcelain',
  };
  const dna = resolveMehanDna(fullOptions);
  const defaultMode = options?.defaultMode ?? 'light';
  const googleFontsUrl =
    options?.includeGoogleFontsLink === false
      ? null
      : buildGoogleFontsCss2Url([
          dna.typography.displayFamily,
          dna.typography.bodyFamily,
          dna.typography.monoFamily,
        ]);
  const googleFontsBlock = googleFontsUrl
    ? [
        '  <!-- Progressive Google Fonts preview (whitelisted in ChatGPT/Claude/Gemini sandboxes; remove these 2 lines for strict air-gapped offline use) -->',
        '  <link rel="preconnect" href="https://fonts.googleapis.com" />',
        `  <link rel="stylesheet" href="${googleFontsUrl}" />`,
      ].join('\n')
    : '';
  const compactCss = generatePortableCss({
    ...fullOptions,
    name: dna.name,
    atmosphere: dna.atmosphere.id,
    accent: dna.accent.seed,
    explicitThemeAttrOnly: true,
  });

  return `# Mehan Design System — Standalone Self-Contained Chat AI & Portable HTML Kit (${dna.atmosphere.name} · ${dna.accent.name})

> **100% Standalone Prompt (No ZIP Required — Replaces Steps 1 & 2):** Paste this single prompt **alone** — do **not** attach \`mehan-portable-kit.zip\` or combine it with another Mehan prompt. Write your app idea at the very bottom under **\`### Build This Application\`**.

Use the embedded **Mehan Portable CSS + Minified Progressive Runtime** below to build a tactile, clear, accessible single-file HTML app (or Vue / Svelte / HTMX / lightweight React view) that renders **100% natively inside ChatGPT Canvas, Gemini Canvas, Claude Artifacts, and local offline browsers** with zero external \`<script src>\` tags, zero build step, and 100% Mehan visual & UX compliance.

## 1. Visual Surfaces, Closed Vocabulary, UX Writing & Responsive Laws (Non-Negotiable)
1. **Closed Vocabulary — Never Invent Utility Classes (Zero Native HTML Leakage):** \`.mh-*\` is a semantic component kit, **NOT** Tailwind. Never invent classes like \`.mh-flex\`, \`.mh-p-4\`, \`.mh-text-sm\`, \`.mh-btn-outline\`, or \`.mh-card-header\`. Every interactive \`button\`, \`input\`, \`select\`, \`textarea\`, \`details\`, \`dialog\`, \`progress\`, \`meter\`, and \`table\` must carry an official \`.mh-*\` class (or explicit \`data-mh-custom="<reason>"\` when built strictly from \`var(--mh-*)\` tokens). Note: \`<select class="mh-select">\` automatically hydrates into a tactile custom floating Listbox (top-layer \`<dialog>\`-safe!) with zero stiff OS-native dropdown chrome. Ensure \`window.MehanPortable.audit()\` returns \`{ ok: true, issues: [] }\`.
2. **Flow-Safe UI/UX Co-Evolution (\`Preserve-or-Compress\`) & Responsive Containment (\`360px–1366px+\`):** Preserve \`100%\` of user tasks, shortcuts, and state recovery; keep primary-task steps \`<= before\` and \`<= 1\` dominant \`.mh-btn-primary\` CTA per decision group (\`.mh-modal-footer\`, \`.mh-empty-actions\`). Across mobile (\`360px–375px\`) to desktop (\`1366px+\`), stack multi-column grids/panes cleanly below \`768px\`, release \`100dvh\` locks at \`<= 768px\` & \`<= 560px\` (\`200%\` zoom), wrap wide data in \`.mh-table-wrap\` / \`.mh-chip-row-scroll\`, cap sticky mobile headers at \`<= 240px\`, keep touch targets \`>= 44px\` on coarse-pointer/touch screens with \`16px\` inputs (already automatic via \`@media (pointer: coarse)\`—do not inflate desktop control heights unless requested under **Special requests / overrides**), clamp floating menus to the viewport, and guarantee \`0px\` outer or inner horizontal overflow.
   - **Language & User Override Precedence:** Match UI language and \`<html lang="...">\` to the user's **App idea** language by default unless specified under **Language & currency**. Keep the embedded Mehan CSS verbatim; apply any non-blank optional brief overrides cleanly via \`<html lang>\`, \`data-theme="light|dark"\`, \`data-density="compact|standard|comfortable"\`, or targeted \`--mh-*\` CSS variable overrides in a small \`<style>\` block after the kit CSS—while preserving WCAG 2.2 AA contrast, \`0px\` overflow, and \`MehanPortable.audit()\` = \`0\` issues.
3. **Practical UX & Interface Writing Contract:**
   - **Visible Labels + Concrete Example Placeholders:** Every free-text \`<input>\` and \`<textarea>\` has a visible \`<label>\` AND a concrete example \`placeholder\` (\`e.g., Nadia Putri\`, \`e.g., nadia@company.com\`, \`mis. Rilis Q4\` — never empty on blank entry forms, never label-echoing like \`"Enter name"\` / \`"Type here"\`, and omit sample passwords on \`type="password"\`).
   - **Specific \`Verb + Noun\` CTAs & Sentence Case:** Write headings, labels, tabs, menus, buttons, and short \`<= 2\`-word \`<th>\` headers in Sentence case. Use specific 1–4 word \`Verb + Noun\` CTAs (\`Add employee\`, \`Create gate\`, \`Save changes\`) — never vague \`Submit\`, \`OK\`, \`Yes\`, \`No\`, \`Proceed\`, or bare \`Save\`/\`Simpan\` on entity-creation modals.
   - **Humane Form Timing (*Reward Early, Punish Late*) & Diagnostic Errors:** Validate untouched inputs on \`blur\`/\`submit\`, never while typing the first entry; clear \`.mh-field-error\` + \`aria-invalid="true"\` immediately on \`input\` once valid. State *what went wrong* and *how to fix it* without blaming the user.
   - **Proportional Confirmation, Numerals & Dialog Scroll:** Reversible actions execute immediately + \`Undo\` toast; irreversible/state-replacing actions use \`role="alertdialog"\` + matching \`[data-mh-vignette="delete|reset|replace|restore"]\`. Use \`.mh-mono\` / \`tabular-nums\` for dynamic metrics without ellipsis truncation, and scroll dialogs inside \`.mh-scroll-body\`.
4. **Product Identity Lock:** Give the app its own domain title and a sculpted \`.mh-icon-tile\` multi-layer geometric SVG emblem (\`data-size="sm" data-motion="hover"\` — calm at rest in topbars; never a single-letter \`<text>\` \`"M"\` monogram). **Never** render a 12-theme picker or theme-preset badge; use an icon-only Moon/Sun \`<button type="button" class="mh-icon-btn is-ghost" data-mh-theme-toggle aria-label="Toggle color mode">\` in the header.
5. **7-Role Tactile Surface Hierarchy (Zero Hard Outlines):**
   - Page background: \`var(--mh-paper)\` · Primary card: \`.mh-card\` (\`var(--mh-surface)\` + \`var(--mh-shadow-card)\`) · Inner grouping box: \`.mh-tray\` (\`var(--mh-tray)\` + \`var(--mh-shadow-tray)\` — never nest white \`.mh-card\` inside \`.mh-card\`) · Recessed input/track: \`.mh-well\` (\`var(--mh-well)\` + \`var(--mh-shadow-well)\`) · Control groove: \`var(--mh-socket)\` · Raised button/pill: \`var(--mh-raised-grad)\` + \`var(--mh-shadow-raised)\` · Floating overlay: \`var(--mh-float)\`.
   - **Custom Component Derivation:** Build any custom domain widget (timeline, node graph, audio deck, Kanban card) strictly from these 7 token roles, with neutral \`--mh-ink\` \`:focus-visible\` outlines (\`Focus != Selection\`), \`>= 44px\` coarse-pointer hit areas, and explicit \`data-mh-custom="<reason>"\`.
6. **Choose the Matching Spatial Archetype:**
   - **Full-Viewport Creative / IDE Studio:** \`.mh-studio-shell\` (\`100dvh\` zero-outer-scroll flex chain: \`.mh-studio-topbar\` + \`.mh-studio-body\` > \`aside.mh-studio-rail\` + \`.mh-studio-stage\` + \`aside.mh-studio-rail.is-end\` + \`.mh-studio-statusbar\`), toggled via \`<button type="button" class="mh-panel-toggle" data-mh-panel-toggle="left-rail" aria-label="Toggle explorer">\` (\`Ctrl/⌘ + \\\`).
   - **2-Pane Form + Live Result:** \`.mh-workspace.is-2col\` (\`.mh-ws-pane\` + \`.mh-ws-main\`).
   - **3-Pane Explorer:** \`.mh-workspace\` or \`.mh-column-view\` + \`<dialog class="mh-drawer">\`.
   - **Focused Wizard / Utility:** \`.mh-stepper > .mh-step\` + centered \`.mh-card\`.
   - **Operations / Analytics Dashboard:** \`<= 4\` \`.mh-metric\` cards + \`.mh-chart\` + \`.mh-table-wrap > .mh-table\` + slide-over \`<dialog class="mh-drawer">\`.
7. **Every HTML Button Must Declare \`type="button"\`** (unless submitting a \`<form>\` via \`type="submit"\`), and **never** put \`aria-selected\` on segmented/choice buttons (use \`role="radiogroup"\` + \`role="radio" aria-checked="true|false"\`).

## 2. Verified \`.mh-*\` Component Markup Recipes
- **Buttons & SplitButton (\`<= 2\` top-level actions per empty state / section header):**
  \`<button type="button" class="mh-btn mh-btn-primary">Create project</button>\` · \`<div class="mh-split"><button type="button" class="mh-btn mh-btn-secondary">Load sample</button><button type="button" class="mh-btn mh-btn-secondary" data-mh-split-trigger aria-label="More sample options" aria-expanded="false">▾</button><div class="mh-split-menu" hidden><button type="button" class="mh-split-item">Load Q4 roadmap</button><button type="button" class="mh-split-item">Load blank template</button></div></div>\`
- **Recessed Inputs, Validation Feedback, Custom Select, Check/Radio & 3D Range Slider:**
  \`<label class="mh-field"><span class="mh-label">Project title</span><input class="mh-input" placeholder="e.g., Edge telemetry" aria-describedby="title-err" /><span class="mh-field-error" id="title-err" hidden>Add a short project title before continuing.</span></label>\` · \`<select class="mh-select" aria-label="Region"><option value="ap">Asia Pacific</option></select>\` · \`<label class="mh-check-row"><input type="checkbox" class="mh-check" checked /><span>Auto-save draft</span></label>\` · \`<input type="range" class="mh-range" min="0" max="100" value="64" aria-label="Opacity" />\`
- **Calm Monochrome-to-Primary Visual Choice Tiles & Single-Row Segmented Control:**
  \`<div class="mh-choice-tiles" role="radiogroup" aria-label="Layout"><button type="button" role="radio" aria-checked="true" class="mh-choice is-active"><span class="mh-choice-visual"><svg class="mh-visual-tile" viewBox="0 0 88 44"><rect x="8" y="7" width="22" height="30" rx="4" fill="currentColor" opacity=".22" stroke="currentColor" stroke-width="1.4"/><rect x="35" y="7" width="45" height="30" rx="4" fill="currentColor" opacity=".11" stroke="currentColor" stroke-width="1.4"/></svg></span><span class="mh-choice-title">Split workbench</span><span class="mh-choice-desc">Side rail + live preview</span></button><button type="button" role="radio" aria-checked="false" class="mh-choice"><span class="mh-material-gem" style="--mh-gem:#2563eb"></span><span class="mh-choice-title">Canvas stage</span><span class="mh-choice-desc">Interactive viewport</span></button></div>\`
  \`<div class="mh-seg" role="radiogroup" aria-label="Status"><button type="button" role="radio" aria-checked="true" class="is-active">All</button><button type="button" role="radio" aria-checked="false">Active</button></div>\` *(keep \`.mh-seg\` to 2–4 short items; use \`.mh-select\` or \`.mh-chip-row-scroll > .mh-chip\` on narrow mobile screens).*
- **Two-Tier Floating 2.5D Empty State (Zero Dashed Borders! Reserve \`.mh-dropzone\` strictly for file upload):**
  \`<div class="mh-empty"><div class="mh-empty-scene" data-mh-empty-scene="workbench"></div><h3 class="mh-h3">No active workflows yet</h3><p class="mh-muted">Create your first workflow or load a sample dataset to inspect live metrics.</p><div class="mh-empty-actions"><button type="button" class="mh-btn mh-btn-primary">Create workflow</button><button type="button" class="mh-btn mh-btn-secondary">Load sample</button></div></div>\` *(available scenes: \`workbench | canvas | document | atlas | media | vault\`; compact rail tier: \`.mh-empty-compact\`).*
- **Structured Non-Self-Scrolling Drawer & Consequence \`alertdialog\` Modal (with 2.5D Vignette):**
  - Drawer: \`<button type="button" class="mh-btn mh-btn-secondary mh-btn-sm" data-mh-drawer-open="detail-drawer">Inspect</button>\` + \`<dialog id="detail-drawer" class="mh-drawer" aria-label="Details"><div class="mh-modal-header"><strong class="mh-h3">Details</strong><button type="button" class="mh-icon-btn is-ghost" data-mh-drawer-close aria-label="Close">✕</button></div><div class="mh-scroll-body mh-modal-body">...</div><div class="mh-modal-footer"><button type="button" class="mh-btn mh-btn-secondary" data-mh-drawer-close>Close</button></div></dialog>\`
  - Consequence Confirm (\`role="alertdialog"\`, **no** header \`✕\` button, backdrop-click blocked, \`Cancel\` auto-focused): \`<dialog id="confirm-dlg" class="mh-modal" role="alertdialog" aria-labelledby="c-title" aria-describedby="c-desc"><div class="mh-scroll-body"><div data-mh-vignette="delete"></div><div class="mh-modal-body"><h2 id="c-title" class="mh-h2">Delete production key?</h2><p id="c-desc" class="mh-muted">Connected workers will stop authenticating immediately.</p></div></div><div class="mh-modal-footer"><button type="button" class="mh-btn mh-btn-ghost" data-mh-modal-close>Cancel</button><button type="button" class="mh-btn mh-btn-danger">Delete key</button></div></dialog>\` *(available vignettes: \`reset | replace | restore | delete\`).*
- **Tabs, Toast & Built-In Compliance Self-Audit:**
  \`<div class="mh-tabs" role="tablist"><button type="button" role="tab" aria-selected="true" class="mh-tab is-active" data-tab="overview">Overview</button><button type="button" role="tab" aria-selected="false" class="mh-tab" data-tab="activity">Activity</button></div>\` · \`window.mhToast('Changes saved', { undoLabel: 'Undo', onUndo: () => ... })\` · run \`window.MehanPortable.audit()\` (or open with \`?mh-doctor=1\`) to verify \`{ ok: true, issues: [] }\`.

## 3. Complete Self-Contained Single-File HTML Starter (CSP-Safe Inline CSS + Runtime)
\`\`\`html
<!doctype html>
<html lang="en" data-theme="${defaultMode}" data-density="${dna.density}" data-motion="${dna.motion}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Workspace Application</title>
  <link rel="icon" href="data:image/svg+xml,${buildPrismFaviconSvg(dna.accent.accentLight, dna.accent.buttonLip)}" />
${googleFontsBlock ? `${googleFontsBlock}\n` : ''}  <style>
${compactCss}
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
      <!-- Build domain-authentic interactive UI here using semantic .mh-* components -->
    </main>
  </div>
  <script>
${MEHAN_PORTABLE_RUNTIME_MIN_JS}
  </script>
</body>
</html>
\`\`\`

${BUILD_THIS_APPLICATION_SLOT}
`;
}

/**
 * Generates a complete, domain-neutral single-file HTML reference application
 * (`examples/reference-single-file.html`) demonstrating `.mh-studio-shell`, calm
 * `.mh-choice-tiles` (`.mh-visual-tile` + `.mh-material-gem`), 2.5D `[data-mh-empty-scene]`,
 * `.mh-split`, structured `<dialog class="mh-drawer">`, and consequence `role="alertdialog"`
 * `[data-mh-vignette="delete"]` — passing `mehan doctor` and `MehanPortable.audit()` with `0` issues.
 */
export function generatePortableReferenceHtml(
  options?: MehanAiKitOptions,
): string {
  const fullOptions: MehanThemeOptions = {
    ...options,
    name: options?.name ?? 'mehan-reference',
    atmosphere: options?.atmosphere ?? 'porcelain',
  };
  const dna = resolveMehanDna(fullOptions);
  const defaultMode = options?.defaultMode ?? 'light';
  const googleFontsUrl =
    options?.includeGoogleFontsLink === true
      ? buildGoogleFontsCss2Url([
          dna.typography.displayFamily,
          dna.typography.bodyFamily,
          dna.typography.monoFamily,
        ])
      : null;
  const googleFontsBlock = googleFontsUrl
    ? `  <link rel="preconnect" href="https://fonts.googleapis.com" />\n  <link rel="stylesheet" href="${googleFontsUrl}" />\n`
    : '';
  const compactCss = generatePortableCss({
    ...fullOptions,
    name: dna.name,
    atmosphere: dna.atmosphere.id,
    accent: dna.accent.seed,
    explicitThemeAttrOnly: true,
  });

  return `<!doctype html>
<html lang="en" data-theme="${defaultMode}" data-density="${dna.density}" data-motion="${dna.motion}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Release Readiness Workbench</title>
  <link rel="icon" href="data:image/svg+xml,${buildPrismFaviconSvg(dna.accent.accentLight, dna.accent.buttonLip)}" />
${googleFontsBlock}  <style>
${compactCss}
  </style>
</head>
<body>
  <div class="mh-studio-shell">
    <header class="mh-studio-topbar">
      <div class="mh-row">
        <button type="button" class="mh-panel-toggle" data-mh-panel-toggle="explorer-rail" aria-expanded="true" aria-label="Toggle explorer rail">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><line x1="9" y1="3" x2="9" y2="21"/></svg>
        </button>
        <span class="mh-icon-tile" data-size="sm" data-motion="hover" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>
        </span>
        <strong class="mh-h3">Release Readiness Workbench</strong>
        <span class="mh-badge mh-badge-accent">v2.4 Gate</span>
      </div>
      <div class="mh-row">
        <button type="button" class="mh-icon-btn is-ghost" data-mh-theme-toggle aria-label="Toggle color mode">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
        </button>
        <button type="button" class="mh-btn mh-btn-secondary mh-btn-sm" data-mh-drawer-open="create-check-drawer">New check</button>
        <button type="button" class="mh-btn mh-btn-primary mh-btn-sm" id="btn-approve-next">Approve next</button>
      </div>
    </header>

    <div class="mh-studio-body">
      <aside id="explorer-rail" class="mh-studio-rail" aria-label="Readiness filters">
        <div class="mh-scroll-body mh-stack" style="padding:14px">
          <div class="mh-stack" style="gap:6px">
            <span class="mh-label">Gate filter</span>
            <div class="mh-seg" role="radiogroup" aria-label="Filter checks" id="status-filter">
              <button type="button" role="radio" aria-checked="true" class="is-active" data-filter="all">All</button>
              <button type="button" role="radio" aria-checked="false" data-filter="ready">Ready</button>
              <button type="button" role="radio" aria-checked="false" data-filter="blocked">Blocked</button>
            </div>
          </div>

          <label class="mh-field">
            <span class="mh-label">Search checks</span>
            <input class="mh-input" id="search-input" placeholder="Filter by gate or owner..." />
          </label>

          <div class="mh-stack" style="gap:6px">
            <span class="mh-label">Rollout topology</span>
            <div class="mh-choice-tiles" data-cols="1" role="radiogroup" aria-label="Rollout topology">
              <button type="button" role="radio" aria-checked="true" class="mh-choice is-active">
                <span class="mh-choice-visual">
                  <svg class="mh-visual-tile" viewBox="0 0 88 44" aria-hidden="true">
                    <rect x="8" y="8" width="22" height="28" rx="4" fill="currentColor" opacity=".24" stroke="currentColor" stroke-width="1.4" />
                    <rect x="35" y="8" width="45" height="28" rx="4" fill="currentColor" opacity=".11" stroke="currentColor" stroke-width="1.4" />
                  </svg>
                </span>
                <span class="mh-choice-title">Staged regional canary</span>
                <span class="mh-choice-desc">5% traffic hold before global promotion</span>
              </button>
              <button type="button" role="radio" aria-checked="false" class="mh-choice">
                <span class="mh-material-gem" style="--mh-gem:${dna.accent.accentLight}"></span>
                <span class="mh-choice-title">Atomic blue-green swap</span>
                <span class="mh-choice-desc">Instant traffic switch with warm standby</span>
              </button>
            </div>
          </div>
        </div>
      </aside>

      <main class="mh-studio-stage">
        <div class="mh-stack">
          <div class="mh-grid-3">
            <div class="mh-metric">
              <span class="mh-muted">Verified gates</span>
              <span class="mh-metric-value" id="metric-ready">2 / 3</span>
              <span class="mh-badge mh-badge-success" style="align-self:flex-start">On schedule</span>
            </div>
            <div class="mh-metric">
              <span class="mh-muted">P95 edge latency</span>
              <span class="mh-metric-value">142 ms</span>
              <span class="mh-muted">Target threshold &le; 180 ms</span>
            </div>
            <div class="mh-metric">
              <span class="mh-muted">Canary traffic</span>
              <span class="mh-metric-value" id="metric-traffic">15%</span>
              <div class="mh-progress" aria-hidden="true"><div class="mh-progress-fill" id="traffic-bar" style="width:15%"></div></div>
            </div>
          </div>

          <section class="mh-card mh-stack" aria-labelledby="gates-heading">
            <div class="mh-between">
              <div>
                <h1 id="gates-heading" class="mh-h2">Deployment checklist</h1>
                <p class="mh-muted">Verify automated gates before promoting the production bundle.</p>
                <span class="mh-badge mh-badge-info" id="canary-status-badge" style="margin-top:6px">Canary promotion · Asia Pacific edge checks active</span>
              </div>
              <button type="button" class="mh-btn mh-btn-ghost mh-btn-sm" data-mh-modal-open="reset-confirm-dlg">Reset gates</button>
            </div>

            <div class="mh-table-wrap" id="table-container">
              <table class="mh-table" aria-label="Deployment readiness gates">
                <thead>
                  <tr>
                    <th>Gate</th>
                    <th>Owner</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody id="gates-tbody"></tbody>
              </table>
            </div>

            <div class="mh-empty" id="empty-state" hidden>
              <div class="mh-empty-scene" data-mh-empty-scene="workbench"></div>
              <h2 class="mh-h3">No matching readiness gates</h2>
              <p class="mh-muted">Clear your search filter or load a starter gate template to continue.</p>
              <div class="mh-empty-actions">
                <button type="button" class="mh-btn mh-btn-primary" id="btn-clear-filters">Reset filters</button>
                <div class="mh-split">
                  <button type="button" class="mh-btn mh-btn-secondary" id="btn-load-sample">Load sample</button>
                  <button type="button" class="mh-btn mh-btn-secondary" data-mh-split-trigger aria-label="More sample templates" aria-expanded="false">&#9662;</button>
                  <div class="mh-split-menu" hidden>
                    <button type="button" class="mh-split-item" data-sample="security">Add security audit gate</button>
                    <button type="button" class="mh-split-item" data-sample="schema">Add schema migration check</button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      <aside class="mh-studio-rail is-end" aria-label="Canary parameters">
        <div class="mh-scroll-body mh-stack" style="padding:14px">
          <strong class="mh-h3">Canary parameters</strong>
          <div class="mh-tray mh-stack" style="gap:10px">
            <div class="mh-property-row">
              <label class="mh-label" for="region-select">Region</label>
              <select id="region-select" class="mh-select">
                <option value="ap-southeast">Asia Pacific</option>
                <option value="eu-central">Europe Central</option>
                <option value="us-east">North America</option>
              </select>
            </div>
            <div class="mh-property-row">
              <label class="mh-label" for="traffic-range">Traffic %</label>
              <input id="traffic-range" type="range" class="mh-range" min="5" max="100" step="5" value="15" />
            </div>
            <div class="mh-between">
              <span class="mh-label" id="auto-rollback-lbl">Auto-rollback</span>
              <button type="button" role="switch" aria-checked="true" aria-labelledby="auto-rollback-lbl" class="mh-switch is-on"></button>
            </div>
          </div>
        </div>
      </aside>
    </div>

    <footer class="mh-studio-statusbar">
      <span>Toggle explorer rail with <kbd class="mh-kbd">Ctrl+\\</kbd></span>
      <span class="mh-mono" id="audit-readout">Compliance: verified</span>
    </footer>
  </div>

  <dialog id="create-check-drawer" class="mh-drawer" aria-label="Add readiness gate">
    <div class="mh-modal-header">
      <strong class="mh-h3">Add readiness gate</strong>
      <button type="button" class="mh-icon-btn is-ghost" data-mh-drawer-close aria-label="Close drawer">&#10005;</button>
    </div>
    <div class="mh-scroll-body mh-modal-body mh-stack">
      <label class="mh-field">
        <span class="mh-label">Gate title</span>
        <input class="mh-input" id="new-gate-title" placeholder="e.g., Zero-downtime index check" aria-describedby="new-gate-title-err" />
        <span class="mh-field-error" id="new-gate-title-err" hidden>Add a short gate title so reviewers know what to verify.</span>
      </label>
      <label class="mh-field">
        <span class="mh-label">Owner</span>
        <input class="mh-input" id="new-gate-owner" placeholder="e.g., Platform Reliability" />
      </label>
      <label class="mh-field">
        <span class="mh-label">Rollout tier</span>
        <select class="mh-select" id="new-gate-tier">
          <option value="canary">Regional canary (5%)</option>
          <option value="staging">Pre-production staging</option>
          <option value="global">Global production</option>
        </select>
      </label>
    </div>
    <div class="mh-modal-footer">
      <button type="button" class="mh-btn mh-btn-ghost" data-mh-drawer-close>Cancel</button>
      <button type="button" class="mh-btn mh-btn-primary" id="btn-save-gate">Add readiness gate</button>
    </div>
  </dialog>

  <dialog id="reset-confirm-dlg" class="mh-modal" role="alertdialog" aria-labelledby="rc-title" aria-describedby="rc-desc">
    <div class="mh-scroll-body">
      <div data-mh-vignette="reset"></div>
      <div class="mh-modal-body mh-stack" style="gap:6px">
        <h2 id="rc-title" class="mh-h2">Reset all gate approvals?</h2>
        <p id="rc-desc" class="mh-muted">Every approved gate will return to pending review before promotion can proceed.</p>
      </div>
    </div>
    <div class="mh-modal-footer">
      <button type="button" class="mh-btn mh-btn-ghost" data-mh-modal-close>Cancel</button>
      <button type="button" class="mh-btn mh-btn-danger" id="btn-confirm-reset">Reset approvals</button>
    </div>
  </dialog>

  <script>
${MEHAN_PORTABLE_RUNTIME_MIN_JS}
  </script>
  <script>
    (function () {
      var initialGates = [
        { id: 'G-101', title: 'Database migration dry-run', owner: 'Storage Core', status: 'ready' },
        { id: 'G-102', title: 'WCAG 2.2 AA contrast & keyboard check', owner: 'Design Systems', status: 'ready' },
        { id: 'G-103', title: 'Regional edge rate-limit rehearsal', owner: 'Edge Networking', status: 'blocked' }
      ];
      var gates = initialGates.map(function (g) { return Object.assign({}, g); });
      var activeFilter = 'all';
      var query = '';

      var tbody = document.getElementById('gates-tbody');
      var tableWrap = document.getElementById('table-container');
      var emptyEl = document.getElementById('empty-state');
      var readyMetric = document.getElementById('metric-ready');

      function render() {
        var readyCount = gates.filter(function (g) { return g.status === 'ready'; }).length;
        readyMetric.textContent = readyCount + ' / ' + gates.length;

        var visible = gates.filter(function (g) {
          if (activeFilter !== 'all' && g.status !== activeFilter) return false;
          if (query && (g.title + ' ' + g.owner).toLowerCase().indexOf(query) === -1) return false;
          return true;
        });

        tbody.innerHTML = '';
        if (visible.length === 0) {
          tableWrap.hidden = true;
          emptyEl.hidden = false;
          window.MehanPortable.hydrate(emptyEl);
          return;
        }
        tableWrap.hidden = false;
        emptyEl.hidden = true;

        visible.forEach(function (g) {
          var tr = document.createElement('tr');
          var tdTitle = document.createElement('td');
          tdTitle.innerHTML = '<strong></strong><div class="mh-muted mh-mono"></div>';
          tdTitle.querySelector('strong').textContent = g.title;
          tdTitle.querySelector('div').textContent = g.id;

          var tdOwner = document.createElement('td');
          tdOwner.textContent = g.owner;

          var tdStatus = document.createElement('td');
          var badge = document.createElement('span');
          badge.className = 'mh-badge ' + (g.status === 'ready' ? 'mh-badge-success' : 'mh-badge-warning');
          badge.textContent = g.status === 'ready' ? 'Ready' : 'Blocked';
          tdStatus.appendChild(badge);

          var tdAction = document.createElement('td');
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'mh-btn mh-btn-secondary mh-btn-sm';
          btn.textContent = g.status === 'ready' ? 'Mark blocked' : 'Approve';
          btn.addEventListener('click', function () {
            g.status = g.status === 'ready' ? 'blocked' : 'ready';
            render();
            window.mhToast(g.id + ' marked ' + g.status + '.');
          });
          tdAction.appendChild(btn);

          tr.appendChild(tdTitle);
          tr.appendChild(tdOwner);
          tr.appendChild(tdStatus);
          tr.appendChild(tdAction);
          tbody.appendChild(tr);
        });
      }

      document.getElementById('status-filter').addEventListener('click', function (e) {
        var btn = e.target.closest('button[data-filter]');
        if (!btn) return;
        activeFilter = btn.getAttribute('data-filter') || 'all';
        render();
      });

      document.getElementById('search-input').addEventListener('input', function (e) {
        query = String(e.target.value || '').trim().toLowerCase();
        render();
      });

      document.getElementById('btn-clear-filters').addEventListener('click', function () {
        activeFilter = 'all';
        query = '';
        document.getElementById('search-input').value = '';
        var allBtn = document.querySelector('#status-filter button[data-filter="all"]');
        if (allBtn) allBtn.click();
        render();
      });

      document.getElementById('btn-load-sample').addEventListener('click', function () {
        gates.push({ id: 'G-' + (101 + gates.length), title: 'Synthetic failover verification', owner: 'SRE Ops', status: 'ready' });
        activeFilter = 'all';
        query = '';
        document.getElementById('search-input').value = '';
        render();
        window.mhToast('Added starter gate.');
      });

      document.querySelectorAll('[data-sample]').forEach(function (item) {
        item.addEventListener('click', function () {
          var kind = item.getAttribute('data-sample');
          gates.push({
            id: 'G-' + (101 + gates.length),
            title: kind === 'security' ? 'Dependency provenance signature check' : 'Backward-compatible schema diff',
            owner: kind === 'security' ? 'AppSec' : 'Data Platform',
            status: 'ready'
          });
          activeFilter = 'all';
          query = '';
          render();
          window.mhToast('Template gate added.');
        });
      });

      document.getElementById('traffic-range').addEventListener('input', function (e) {
        var pct = String(e.target.value || '15') + '%';
        document.getElementById('metric-traffic').textContent = pct;
        document.getElementById('traffic-bar').style.width = pct;
      });

      document.getElementById('btn-approve-next').addEventListener('click', function () {
        var next = gates.find(function (g) { return g.status !== 'ready'; });
        if (!next) {
          window.mhToast('All gates are already verified.');
          return;
        }
        next.status = 'ready';
        render();
        window.mhToast('Approved ' + next.id + '.');
      });

      var gateTitleInput = document.getElementById('new-gate-title');
      var gateTitleErr = document.getElementById('new-gate-title-err');
      var gateTitleTouched = false;

      function syncGateTitleError(forceShow) {
        var valid = String(gateTitleInput.value || '').trim().length > 0;
        var show = !valid && (forceShow || gateTitleTouched);
        gateTitleErr.hidden = !show;
        if (show) gateTitleInput.setAttribute('aria-invalid', 'true');
        else gateTitleInput.removeAttribute('aria-invalid');
        return valid;
      }

      // Reward early, punish late: validate on blur/submit and clear immediately on input once valid
      gateTitleInput.addEventListener('blur', function () {
        gateTitleTouched = true;
        syncGateTitleError(false);
      });
      gateTitleInput.addEventListener('input', function () {
        if (gateTitleTouched) syncGateTitleError(false);
      });

      document.getElementById('btn-save-gate').addEventListener('click', function () {
        var ownerEl = document.getElementById('new-gate-owner');
        gateTitleTouched = true;
        if (!syncGateTitleError(true)) {
          gateTitleInput.focus();
          return;
        }
        var title = String(gateTitleInput.value || '').trim();
        gates.push({
          id: 'G-' + (101 + gates.length),
          title: title,
          owner: String(ownerEl.value || '').trim() || 'Platform Engineering',
          status: 'blocked'
        });
        gateTitleInput.value = '';
        gateTitleTouched = false;
        syncGateTitleError(false);
        ownerEl.value = '';
        document.getElementById('create-check-drawer').close();
        render();
        window.mhToast('Added readiness gate.');
      });

      document.getElementById('btn-confirm-reset').addEventListener('click', function () {
        var snapshot = gates.map(function (g) { return g.status; });
        gates.forEach(function (g) { g.status = 'blocked'; });
        document.getElementById('reset-confirm-dlg').close();
        render();
        window.mhToast('All gates reset to blocked.', {
          undoLabel: 'Undo',
          onUndo: function () {
            gates.forEach(function (g, i) { g.status = snapshot[i] || 'ready'; });
            render();
          }
        });
      });

      render();
    })();
  </script>
</body>
</html>
`;
}

export interface MehanConsumerRulesOptions extends MehanPortableKitOptions {
  /** Target consumer stack: framework-free Portable HTML or React 19 + Meta Astryx. */
  track?: 'portable' | 'react';
  /** Package scope prefix (defaults to `@mehan`). */
  scope?: string;
}

/**
 * Single source of truth for `.agents/rules/mehan-design-system.md` shared by
 * `mehan-portable-kit.zip` and `bin/mehan.mjs init` (`--portable` & React).
 */
export function buildConsumerAgentRulesMarkdown(
  options?: MehanConsumerRulesOptions,
): string {
  const isReact = options?.track === 'react';
  const scope = options?.scope?.startsWith('@') ? options.scope : '@mehan';
  const fullOptions: MehanThemeOptions = {
    ...options,
    name: options?.name ?? (isReact ? 'mehan-app' : 'mehan-portable'),
    atmosphere: options?.atmosphere ?? 'porcelain',
  };
  const dna = resolveMehanDna(fullOptions);
  const portableTgzUrl = options?.portableTarballUrl ?? DEFAULT_PORTABLE_TGZ_URL;

  return `# Mehan Design System — Consumer UI & UX Compliance Contract (${dna.atmosphere.name} · ${dna.accent.name})

> Active across Antigravity (\`.agents/rules/\`), Claude Code (\`CLAUDE.md\`), Cursor / Codex / Windsurf (\`AGENTS.md\`), and Chat AI attachments.

1. **Product Identity Lock:**
   - Give this product its own domain title and a sculpted multi-layer SVG emblem (${isReact ? '`<IconTile size="sm" motion="hover">`' : '`.mh-icon-tile[data-size="sm"][data-motion="hover"]`'} — calm at rest in topbars; never a single-letter \`<text>\` \`"M"\` monogram).
   - Never render Mehan Studio's 12-theme picker or a theme-preset badge in product headers; expose only an icon-only Moon/Sun Light/Dark toggle (${isReact ? '`<IconButton>`' : '`[data-mh-theme-toggle]`'}).
2. **Closed Vocabulary & Zero-Tolerance Strict Component Governance (4-Step Ladder):**
   - **Step 1 (Reuse First):** Never leave raw unstyled \`<button>\`, \`<input>\`, \`<select>\`, \`<textarea>\`, \`<details>\`, \`<dialog>\`, \`<progress>\`, \`<meter>\`, or bare \`<table>\` elements (${isReact ? `use \`@astryxdesign/core\` + \`${scope}/astryx\`, never raw \`<select>\` or \`<TextInput type="date|color|range|number">\`, and enable \`${scope}/astryx/eslint\`` : 'use official `.mh-*` classes: `.mh-btn`, `.mh-icon-btn`, `.mh-panel-toggle`, `.mh-input`, `.mh-select` [auto-hydrates into custom floating Listbox], `.mh-textarea`, `.mh-check`, `.mh-radio`, `.mh-range`, `.mh-switch`, `.mh-choice`, `.mh-chip`, `.mh-tab`, `.mh-table`, `.mh-modal`/`.mh-drawer`, and declare `type="button"` on non-submit HTML buttons'}).
   - **Step 2 (Compose):** Compose existing catalog primitives before inventing bespoke markup.
   - **Step 3 (Foundation-Sealed Custom Widget):** Only when no catalog component exists, derive strictly from Mehan's 7 tactile surface roles (\`socket < well < paper < tray < surface < raised < float\` — never nest white cards inside white cards), neutral \`:focus-visible\` ink (\`Focus != Selection\`), and \`>= 44px\` coarse-pointer targets, AND mark the root element with ${isReact ? '`data-mehan-custom="<reason>"`' : '`data-mh-custom="<reason>"`'}.
   - **Step 4 (Closed Vocabulary):** \`.mh-*\` is a semantic component kit, **not** Tailwind. Never invent ghost classes like \`.mh-flex\`, \`.mh-p-4\`, \`.mh-text-sm\`, or \`.mh-btn-outline\`.
3. **Practical UX & Interface Writing Contract (12-Chapter Standard):**
   - **Visible Labels + Concrete Example Placeholders:** Every free-text input and textarea keeps a visible label AND a realistic example \`placeholder\` (\`e.g., Nadia Putri\`, \`e.g., nadia@company.com\`, \`mis. Rilis Q4\` — never empty on blank entry forms, never label-echoing like \`"Enter name"\` / \`"Type here"\`, and omit sample passwords on \`type="password"\`).
   - **Specific \`Verb + Noun\` CTAs & Sentence Case:** Write headings, labels, tabs, menus, buttons, and short \`<= 2\`-word \`<th>\` headers in Sentence case. Use specific 1–4 word \`Verb + Noun\` actions (\`Add employee\`, \`Create gate\`, \`Save changes\`) — never vague \`Submit\`, \`OK\`, \`Yes\`, \`No\`, \`Proceed\`, or bare \`Save\`/\`Simpan\` on entity-creation modals.
   - **Humane Form Timing (*Reward Early, Punish Late*) & Diagnostic Errors:** Validate untouched inputs on \`blur\`/\`submit\`, never while typing first entry; clear errors immediately on \`input\`/\`change\` once valid. State *what happened* and *how to fix it* without blaming the user.
   - **Proportional Confirmation, Numerals & Dialog Scroll:** Reversible actions run immediately + \`Undo\` toast; row removals use inline confirmation; irreversible/state-replacing confirmations use ${isReact ? '`<ConfirmDialog kind="delete|reset|replace|restore">`' : '`<dialog class="mh-modal" role="alertdialog">` + `[data-mh-vignette="delete|reset|replace|restore"]`'} (no header \`✕\` button, backdrop-click blocked, \`Cancel\` auto-focused). Format dynamic metrics/currency with \`tabular-nums\` without truncation, and scroll dialogs inside inner content containers (${isReact ? '`<LayoutContent>`' : '`.mh-scroll-body`'}).
4. **Flow-Safe UX (\`Preserve-or-Compress\`) & Responsive Mobile-to-Desktop Containment (\`360px–1366px+\`):**
   - Preserve \`100%\` of existing user capabilities, shortcuts, and state recovery with primary-task steps \`<= before\` and \`<= 1\` dominant primary CTA per decision group (\`.mh-modal-footer\`, \`.mh-empty-actions\`).
   - Use ${isReact ? '`<StudioShell>` or `<WorkspaceLayout>`' : '`.mh-studio-shell` or `.mh-workspace`'} with zero \`calc(100dvh - ...)\` math. Stack multi-column grids/panes below \`768px\`, release \`100dvh\` locks at \`<= 768px\` & \`<= 560px\` (\`200%\` zoom), wrap wide data in ${isReact ? '`.mehan-table-scroll`' : '`.mh-table-wrap` / `.mh-chip-row-scroll`'}, cap sticky mobile headers at \`<= 240px\`, keep touch targets \`>= 44px\` on coarse-pointer/touch screens with \`16px\` inputs (without inflating desktop control heights unless requested), clamp popovers/menus inside the viewport, and guarantee \`0px\` outer/inner horizontal overflow.
5. **Calm Monochrome-to-Primary Visual Forms & 2-Tier Floating 2.5D Empty States:**
   - Use ${isReact ? '`<ChoiceTiles>` (`<VisualTile>` / `<MaterialGem>`)' : '`.mh-choice-tiles > .mh-choice` (`role="radiogroup"` + `role="radio" aria-checked="true|false"` — never `aria-selected`)'} so unselected tiles stay calm neutral and only the selected choice lights up in brand accent. Keep segmented controls single-row (\`2–4\` short labels); switch \`4+\` or long mobile options to ${isReact ? '`<Selector placement="below">`' : '`.mh-select` (hydrated Listbox)'}.
   - Empty states use ${isReact ? '`<MehanEmptyState scene="workbench|canvas|document|atlas|media|vault" />`' : '`.mh-empty` + `[data-mh-empty-scene="workbench|canvas|document|atlas|media|vault"]`'} with **zero** \`dashed\` borders (reserve dashed borders strictly for file dropzones) and \`<= 2\` top-level action buttons (group extra sample presets in a secondary \`SplitButton\` / \`.mh-split\`).
6. **Automated Compliance Verification (\`0\` Issues Required):**
   - ${isReact ? `Enable \`${scope}/astryx/eslint\` (when ESLint is present) and verify ` : 'In browser runtime verify `window.MehanPortable.audit()` returns `{ ok: true, issues: [] }` (or open with `?mh-doctor=1`), and in '}terminal / CI (zero clone required):
     \`\`\`bash
     npx -y -p "${portableTgzUrl}" mehan doctor .
     \`\`\`
`;
}

export function buildPortableAgentRuleMarkdown(
  options?: MehanPortableKitOptions,
): string {
  return buildConsumerAgentRulesMarkdown({...options, track: 'portable'});
}

function buildChatAiZipPromptBody(
  dna: ResolvedMehanDna,
  defaultMode: 'light' | 'dark',
  googleFontsUrl: string | null,
  appIdea?: string,
): string {
  const fontsSnippet = googleFontsUrl
    ? `  <link rel="preconnect" href="https://fonts.googleapis.com" />\n  <link rel="stylesheet" href="${googleFontsUrl}" />`
    : '  <!-- Uses active Mehan typography stack -->';

  return `Read the attached **\`mehan-portable-kit.zip\`** archive thoroughly before writing code—specifically:
1. \`examples/reference-single-file.html\` (golden reference implementation passing \`MehanPortable.audit()\` with \`0\` issues)
2. \`mehan/mehan-theme.css\` (exact tactile CSS tokens & semantic \`.mh-*\` component rules for **${dna.atmosphere.name} · ${dna.accent.name}**)
3. \`mehan/mehan-portable.min.js\` (progressive runtime for 2.5D empty scenes, consequence vignettes, dialogs, drawers, tabs, segmented controls, toasts, and \`window.MehanPortable.audit()\`)
4. \`.agents/rules/mehan-design-system.md\` (strict UI, UX, accessibility, and spatial laws)

### Output & Sandbox CSP Contract (Mandatory so Live Canvas / Artifact Preview Works!)
- Return **ONE complete, self-contained, runnable \`.html\` file** starting with \`<!doctype html>\` and \`<html lang="<match user language>" data-theme="${defaultMode}" data-density="${dna.density}" data-motion="${dna.motion}">\`. Match UI language and \`<html lang>\` to the user's **App idea** language by default unless explicitly specified under **Language & currency**.
- **Embed \`mehan/mehan-theme.css\` verbatim inside \`<style>...</style>\`** and **embed \`mehan/mehan-portable.min.js\` verbatim inside \`<script>...</script>\`**. Do **NOT** link external \`*.github.io\` stylesheets or scripts (ChatGPT Canvas, Gemini Canvas, and Claude Artifacts block external scripts/stylesheets via CSP!).
- **User Override Precedence:** Any non-blank line under **\`### Build This Application\`** overrides kit defaults. Keep \`mehan/mehan-theme.css\` intact verbatim; apply user preferences cleanly via \`<html lang>\`, \`data-theme="light|dark"\`, \`data-density="compact|standard|comfortable"\` (\`32px | 36px | 42px\`), or targeted \`--mh-*\` CSS variable overrides inside a small custom \`<style>\` block after \`mehan-theme.css\` (never hack global \`button { min-height }\`, and never break WCAG 2.2 AA contrast, \`0px\` overflow, or \`MehanPortable.audit()\`).
- Include this progressive Google Fonts block in \`<head>\` so live preview renders authentic **${dna.typography.displayFamily}** / **${dna.typography.bodyFamily}** / **${dna.typography.monoFamily}** typography:
\`\`\`html
${fontsSnippet}
\`\`\`
- **Closed Vocabulary (Anti-Tailwind Rule):** \`.mh-*\` is a semantic component kit, NOT Tailwind. Never invent classes like \`.mh-flex\`, \`.mh-p-4\`, \`.mh-btn-outline\`, or \`.mh-text-sm\`. Use only real classes from \`mehan/mehan-theme.css\` plus standard CSS / \`var(--mh-*)\` tokens for custom domain widgets.
- **Strict Mehan Craft, UX Writing & Responsive Checklist:**
  1. Product Identity: Custom domain title + multi-layer SVG \`.mh-icon-tile\` (\`data-size="sm" data-motion="hover"\`), icon-only \`[data-mh-theme-toggle]\` Moon/Sun button, zero theme-picker chrome, zero \`<text>\` single-letter monograms.
  2. Zero Native HTML Leakage: Every \`<button>\`, \`<input>\`, \`<select>\`, \`<textarea>\`, \`<details>\`, \`<dialog>\`, \`<progress>\`, \`<meter>\`, and \`<table>\` carries an official \`.mh-*\` class (or \`data-mh-custom="<reason>"\` when built strictly from \`var(--mh-*)\` tokens). \`<select class="mh-select">\` automatically hydrates into a custom floating Listbox (no stiff OS dropdown!). Every \`<button>\` declares \`type="button"\` (or \`type="submit"\`), and \`.mh-seg\` / \`.mh-choice-tiles\` use \`role="radiogroup"\` + \`role="radio" aria-checked="true|false"\` (never \`aria-selected\`).
  3. Practical UX & Interface Writing: Every free-text \`<input>\` / \`<textarea>\` has a visible \`<label>\` + concrete example \`placeholder\` (\`e.g., Nadia Putri\`, \`e.g., nadia@company.com\` — never empty on blank entry forms, never label-echoing \`"Enter name"\` / \`"Type here"\`, and omit sample passwords on \`type="password"\`). Use Sentence case and specific 1–4 word \`Verb + Noun\` CTAs (\`Add employee\`, \`Create gate\` — never \`Submit\`, \`OK\`, \`Yes\`, \`No\`, \`Proceed\`, or bare \`Save\`/\`Simpan\` on create modals). Validate forms *Reward early, punish late* (\`.mh-field-error\` + \`aria-invalid="true"\` on \`blur\`/\`submit\`, cleared immediately on \`input\`), and format dynamic metrics with \`.mh-mono\` / \`tabular-nums\`.
  4. Flow-Safe UX, Empty States & Consequence Dialogs: Preserve 100% of user tasks without hiding frequent controls behind extra menus; keep \`<= 1\` \`.mh-btn-primary\` per decision group; use \`.mh-empty\` + \`<div class="mh-empty-scene" data-mh-empty-scene="workbench|canvas|document|atlas|media|vault"></div>\` with zero \`dashed\` borders and \`<= 2\` top-level buttons (group extra samples in \`.mh-split\`); irreversible/state-replacing confirmations use \`<dialog class="mh-modal" role="alertdialog">\` + \`<div data-mh-vignette="delete|reset|replace|restore"></div>\` with no header \`✕\` button and scroll inside \`.mh-scroll-body\`.
  5. Responsive Mobile (\`360px–375px\`) to Desktop (\`1366px+\`): stack multi-column grids/panes \`< 768px\`, release \`100dvh\` locks at \`<= 768px\` & \`<= 560px\` (\`200%\` zoom), wrap wide data in \`.mh-table-wrap\` / \`.mh-chip-row-scroll\`, cap sticky mobile headers at \`<= 240px\`, keep touch targets \`>= 44px\` on coarse-pointer/touch screens with \`16px\` inputs (already automatic via \`@media (pointer: coarse)\` in \`mehan-theme.css\`—do NOT inflate desktop control heights unless requested under **Special requests / overrides**), clamp popovers/menus, ensure \`0px\` outer/inner horizontal overflow, and verify \`window.MehanPortable.audit()\` returns \`{ ok: true, issues: [] }\`.

${buildThisApplicationSlot(appIdea)}
`;
}

/**
 * Generates the clean, paste-ready companion prompt body paired with
 * `mehan-portable-kit.zip` (zero human wrapper instructions) so Studio's
 * 1-click Copy button and `PROMPT-CHAT-AI.md` share a single source of truth.
 */
export function generateChatAiZipPrompt(
  options?: MehanPortableKitOptions,
): string {
  const fullOptions: MehanThemeOptions = {
    ...options,
    name: options?.name ?? 'mehan-portable',
    atmosphere: options?.atmosphere ?? 'porcelain',
  };
  const dna = resolveMehanDna(fullOptions);
  const defaultMode = options?.defaultMode ?? 'light';
  const googleFontsUrl =
    options?.includeGoogleFontsLink === false
      ? null
      : buildGoogleFontsCss2Url([
          dna.typography.displayFamily,
          dna.typography.bodyFamily,
          dna.typography.monoFamily,
        ]);
  return buildChatAiZipPromptBody(dna, defaultMode, googleFontsUrl, options?.appIdea);
}

function buildChatAiZipPromptMarkdown(
  dna: ResolvedMehanDna,
  defaultMode: 'light' | 'dark',
  googleFontsUrl: string | null,
): string {
  return `# Prompt Chat AI — Mehan Design System (${dna.atmosphere.name} · ${dna.accent.name})

> **Cara Pakai (ChatGPT / Gemini / Claude Web):**
> 1. Lampirkan file **\`mehan-portable-kit.zip\`** langsung ke chat (tidak perlu diekstrak).
> 2. Klik **2. Salin Prompt Chat AI** di Live Studio — atau salin seluruh teks di bawah garis \`---\` — lalu isi **\`App idea\`** di bagian **\`### Build This Application\`** paling bawah (baris opsional boleh dibiarkan kosong).

---

${buildChatAiZipPromptBody(dna, defaultMode, googleFontsUrl)}`;
}

function buildPortableQuickstartReadme(
  dna: ResolvedMehanDna,
  portableTgzUrl: string,
): string {
  return `# Mehan Design System — Portable & Chat AI Kit (${dna.atmosphere.name} · ${dna.accent.name})

Paket ini siap dipakai langsung di **Chat AI (ChatGPT, Gemini, Claude)**, **proyek web lokal tanpa bundler**, maupun **AI Coding IDE (Cursor, Claude Code, Antigravity, Windsurf, Codex)**.

---

## Bahasa Indonesia — 3 Cara Pakai (30 Detik)

### 1. Chat AI (ChatGPT Web · Gemini Web · Claude Web)
1. **Jangan ekstrak ZIP ini** — langsung lampirkan file \`mehan-portable-kit.zip\` ke sesi chat AI.
2. Klik **2. Salin Prompt Chat AI** di Live Studio (atau salin isi **\`PROMPT-CHAT-AI.md\`**), tempel ke chat, lalu tulis aplikasi yang ingin dibuat di baris paling bawah.
3. AI akan membaca contoh emas \`examples/reference-single-file.html\`, \`mehan/mehan-theme.css\`, serta \`mehan/mehan-portable.min.js\` langsung dari ZIP dan menghasilkan **1 file \`.html\` mandiri** yang tampil utuh di Canvas / Artifacts tanpa terblokir CSP!

### 2. Proyek Web Lokal (HTML · Vue · Svelte · HTMX · Laravel / Go / Rails)
1. Ekstrak ZIP ini ke folder proyekmu, lalu klik dua kali **\`index.html\`** (atau \`examples/reference-single-file.html\`) di browser.
2. Atau pasang/perbarui kapan saja langsung lewat terminal tanpa \`git clone\`:
   \`\`\`bash
   npx -y -p "${portableTgzUrl}" mehan init . --portable --atmosphere ${dna.atmosphere.id} --accent "${dna.accent.seed}"
   \`\`\`

### 3. AI Coding IDE & Pemeriksaan Kepatuhan (\`mehan doctor\`)
- File **\`AGENTS.md\`**, **\`CLAUDE.md\`**, dan **\`.agents/rules/mehan-design-system.md\`** di paket ini otomatis dibaca oleh Cursor, Claude Code, Antigravity, Codex, dan Windsurf sejak perintah pertama.
- Cek kepatuhan visual & aksesibilitas kapan saja:
  - **Di Browser:** tambahkan \`?mh-doctor=1\` di akhir URL atau jalankan \`window.MehanPortable.audit()\` di DevTools Console.
  - **Di Terminal:**
    \`\`\`bash
    npx -y -p "${portableTgzUrl}" mehan doctor .
    \`\`\`

---

## English — 3 Ways to Use (30 Seconds)

1. **Chat AI (ChatGPT / Gemini / Claude):** Attach \`mehan-portable-kit.zip\` directly to your chat (no extraction needed), click **2. Copy Chat AI Prompt** in Live Studio (or paste \`PROMPT-CHAT-AI.md\`), and describe your app at the bottom. Output renders natively inside ChatGPT Canvas, Gemini Canvas, and Claude Artifacts with zero CSP blocks.
2. **Local Web Project (Zero Bundler):** Extract this archive and open \`index.html\` (or copy the \`mehan/\` folder into any HTML, Vue, Svelte, HTMX, or backend template project).
3. **AI Coding IDEs & Compliance Doctor:** \`AGENTS.md\`, \`CLAUDE.md\`, and \`.agents/rules/mehan-design-system.md\` enforce Mehan rules automatically on Turn 0. Run \`npx -y -p "${portableTgzUrl}" mehan doctor .\` anytime to verify \`0\` issues.
`;
}

function buildLocalStarterIndexHtml(
  dna: ResolvedMehanDna,
  defaultMode: 'light' | 'dark',
): string {
  return `<!doctype html>
<html lang="en" data-theme="${defaultMode}" data-density="${dna.density}" data-motion="${dna.motion}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Mehan Portable Starter — ${dna.atmosphere.name} · ${dna.accent.name}</title>
  <link rel="icon" href="data:image/svg+xml,${buildPrismFaviconSvg(dna.accent.accentLight, dna.accent.buttonLip)}" />
  <link rel="stylesheet" href="./mehan/mehan-fonts.css" />
  <link rel="stylesheet" href="./mehan/mehan-theme.css" />
</head>
<body>
  <div class="mh-app-frame">
    <header class="mh-topbar">
      <div class="mh-row">
        <span class="mh-icon-tile" data-size="sm" data-motion="hover" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>
        </span>
        <strong class="mh-h2">Product Workspace</strong>
        <span class="mh-badge">Workspace</span>
      </div>
      <div class="mh-row">
        <button type="button" class="mh-icon-btn is-ghost" data-mh-theme-toggle aria-label="Toggle color mode">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
        </button>
        <button type="button" class="mh-btn mh-btn-primary mh-btn-sm" data-mh-toast="Mehan Portable runtime active!">Test toast</button>
      </div>
    </header>

    <main class="mh-container mh-stack">
      <section class="mh-card mh-stack">
        <div class="mh-between">
          <div>
            <h1 class="mh-h1">Ready to build</h1>
            <p class="mh-muted">Edit <code class="mh-code">index.html</code> or inspect <code class="mh-code">examples/reference-single-file.html</code> for a full interactive workbench.</p>
          </div>
          <a class="mh-btn mh-btn-secondary mh-btn-sm" href="./examples/reference-single-file.html">Open full reference app</a>
        </div>
        <div class="mh-empty">
          <div class="mh-empty-scene" data-mh-empty-scene="workbench"></div>
          <h2 class="mh-h3">Zero build step required</h2>
          <p class="mh-muted">Tactile surfaces, self-hosted WOFF2 typography, WAI-ARIA dialogs, and 2.5D empty scenes work out of the box.</p>
        </div>
      </section>
    </main>
  </div>
  <script src="./mehan/mehan-portable.min.js"></script>
</body>
</html>
`;
}

/**
 * Assembles the complete virtual file tree for `mehan-portable-kit.zip`
 * (`PROMPT-CHAT-AI.md`, `README-QUICKSTART.md`, `AGENTS.md`, `CLAUDE.md`,
 * `.agents/rules/mehan-design-system.md`, `index.html`, `examples/reference-single-file.html`,
 * `mehan/mehan-theme.css`, `mehan/mehan-portable.css`, `mehan/mehan-portable.min.js`,
 * `mehan/mehan-fonts.css`, and `mehan/fonts/*` WOFF2 + SIL OFL-1.1 license files).
 */
export function buildPortableKitFiles(
  options?: MehanPortableKitOptions,
): ZipEntryInput[] {
  const fullOptions: MehanThemeOptions = {
    ...options,
    name: options?.name ?? 'mehan-portable',
    atmosphere: options?.atmosphere ?? 'porcelain',
  };
  const dna = resolveMehanDna(fullOptions);
  const defaultMode = options?.defaultMode ?? 'light';
  const portableTgzUrl = options?.portableTarballUrl ?? DEFAULT_PORTABLE_TGZ_URL;
  const googleFontsUrl =
    options?.includeGoogleFontsLink === false
      ? null
      : buildGoogleFontsCss2Url([
          dna.typography.displayFamily,
          dna.typography.bodyFamily,
          dna.typography.monoFamily,
        ]);

  const themeCss = generatePortableCss({
    ...fullOptions,
    name: dna.name,
    atmosphere: dna.atmosphere.id,
    accent: dna.accent.seed,
  });
  const fullPortableCss = generatePortableCss();
  const agentRulesMd = buildPortableAgentRuleMarkdown(options);
  const agentPointerMd = [
    '# Mehan Design System — AI Agent Pointer',
    '',
    'Before generating or editing UI code in this workspace, read and strictly obey **[.agents/rules/mehan-design-system.md](.agents/rules/mehan-design-system.md)**.',
    '',
    `- Verify zero compliance issues via \`npx -y -p "${portableTgzUrl}" mehan doctor .\` or \`window.MehanPortable.audit()\`.`,
    '',
  ].join('\n');

  const providedFontFiles = options?.fontFiles ?? {};
  const providedWoff2Names = Object.keys(providedFontFiles).filter(name =>
    name.toLowerCase().endsWith('.woff2'),
  );
  const fontsCss = generatePortableFontsCss({
    fontBaseUrl: './fonts',
    ...(providedWoff2Names.length > 0
      ? {availableFiles: providedWoff2Names}
      : {
          families: [
            dna.typography.displayFamily,
            dna.typography.bodyFamily,
            dna.typography.monoFamily,
          ],
        }),
  });

  const entries: ZipEntryInput[] = [
    {
      path: 'PROMPT-CHAT-AI.md',
      data: buildChatAiZipPromptMarkdown(dna, defaultMode, googleFontsUrl),
    },
    {
      path: 'README-QUICKSTART.md',
      data: buildPortableQuickstartReadme(dna, portableTgzUrl),
    },
    {
      path: 'AGENTS.md',
      data: agentPointerMd,
    },
    {
      path: 'CLAUDE.md',
      data: agentPointerMd,
    },
    {
      path: '.agents/rules/mehan-design-system.md',
      data: agentRulesMd,
    },
    {
      path: 'index.html',
      data: buildLocalStarterIndexHtml(dna, defaultMode),
    },
    {
      path: 'examples/reference-single-file.html',
      data: generatePortableReferenceHtml({
        ...options,
        includeGoogleFontsLink: false,
      }),
    },
    {
      path: 'mehan/mehan-theme.css',
      data: themeCss,
    },
    {
      path: 'mehan/mehan-portable.css',
      data: fullPortableCss,
    },
    {
      path: 'mehan/mehan-portable.min.js',
      data: MEHAN_PORTABLE_RUNTIME_MIN_JS,
    },
    {
      path: 'mehan/mehan-fonts.css',
      data: fontsCss,
    },
  ];

  const writtenFontPaths = new Set<string>();
  for (const [fileName, fileData] of Object.entries(providedFontFiles)) {
    const cleanName = fileName.replace(/^.*[\\/]/, '');
    if (!cleanName) continue;
    entries.push({
      path: `mehan/fonts/${cleanName}`,
      data: fileData,
    });
    writtenFontPaths.add(cleanName);
  }

  // Guarantee SIL OFL-1.1 license files accompany every bundled WOFF2 family (including offline browser `file://` extraction)
  if (providedWoff2Names.length > 0) {
    const woffSet = new Set(providedWoff2Names);
    for (const meta of MEHAN_BUNDLED_FONT_FAMILIES) {
      if (
        meta.slices.some(s => woffSet.has(s.file)) &&
        !writtenFontPaths.has(meta.licenseFile)
      ) {
        entries.push({
          path: `mehan/fonts/${meta.licenseFile}`,
          data: buildBundledFontLicenseText(meta),
        });
        writtenFontPaths.add(meta.licenseFile);
      }
    }
  }

  return entries;
}

/**
 * Generates the self-contained `mehan-portable-kit.zip` archive (`Uint8Array`)
 * identically in Node.js build pipelines and offline/online web browsers.
 */
export function generatePortableKitZip(
  options?: MehanPortableKitOptions,
): Uint8Array {
  return createZipArchive(buildPortableKitFiles(options));
}
