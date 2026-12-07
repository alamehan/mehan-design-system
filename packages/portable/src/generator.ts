import {
  EMPTY_SCENE_PRESET_IDS,
  MEHAN_ACCENT_PRESETS,
  MEHAN_ATMOSPHERES,
  MODAL_VIGNETTE_KINDS,
  ensureContrast,
  mixHex,
  relativeLuminance,
  renderEmptyScenePreset,
  renderModalVignetteSvg,
  resolveMehanDna,
  type EmptyScenePresetId,
  type MehanAtmosphereId,
  type MehanPresetAccentId,
  type MehanThemeOptions,
  type ModalVignetteKind,
  type ResolvedMehanDna,
} from '@mehan/dna';
import {MEHAN_ASTRYX_CATALOG} from './astryx-catalog.generated';
import {generatePortableFontsCss} from './fonts';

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
}

const DEFAULT_CDN_BASE_URL = 'https://alamehan.github.io/mehan-design-system/cdn';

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

const SELECT_CHEVRON_URI = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`;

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

const CORE_PORTABLE_RULES = `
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
.mh-select{height:var(--mh-ctrl-md,36px);padding:0 36px 0 12px;appearance:none;-webkit-appearance:none;background-image:${SELECT_CHEVRON_URI};background-repeat:no-repeat;background-position:right 11px center;background-size:15px 15px;cursor:pointer}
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
`.trim();

/**
 * Generates a compact, orthogonal standalone `mehan-portable.css` (`< 55 KB`, down from `354 KB`)
 * supporting all 8 atmospheres (`data-atmosphere`), all 10 standalone or combined brand accents
 * (`data-accent`), Light/Dark/System modes, and custom theme seeds with 100% WCAG 2.2 AA contrast.
 */
export function generatePortableCss(customOptions?: MehanThemeOptions): string {
  if (customOptions) {
    const dna = resolveMehanDna(customOptions);
    return [
      `/* Mehan Portable CSS v1.1.1 (${dna.atmosphere.name} · ${dna.accent.name} · ${dna.density} · ${dna.motion}) */`,
      `:root{color-scheme:light;${baseParameterizedVarsBlock(dna, 'light')}}`,
      `@media (prefers-color-scheme:dark){:root:where(:not([data-theme="light"])){color-scheme:dark;${baseParameterizedVarsBlock(dna, 'dark')}}}`,
      `:root:where([data-theme="dark"]){color-scheme:dark;${baseParameterizedVarsBlock(dna, 'dark')}}`,
      CORE_PORTABLE_RULES,
    ].join('\n');
  }

  const lines: string[] = [
    '/* Mehan Portable CSS v1.1.1 — Orthogonal Tactile Design System (8 Atmospheres + 10 Standalone Accents) */',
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

  // Tier 3: Light Standalone Accents (0,2,0) — overrides both Base and Light Atmospheres
  for (const {accId, dna} of accList) {
    lines.push(
      `:root[data-accent="${accId}"]{${orthogonalAccentDeltaBlock(dna, 'light')}}`,
    );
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

  // Tier 6: Dark Standalone Accents (0,3,0) — overrides both Base Dark and Dark Atmospheres
  for (const {accId, dna} of accList) {
    const darkAccVars = orthogonalAccentDeltaBlock(dna, 'dark');
    lines.push(
      `@media (prefers-color-scheme:dark){:root:not([data-theme="light"])[data-accent="${accId}"]{${darkAccVars}}}`,
      `:root[data-theme="dark"][data-accent="${accId}"]{${darkAccVars}}`,
    );
  }

  lines.push(CORE_PORTABLE_RULES);
  return lines.join('\n');
}

const PORTABLE_EMPTY_SCENES: Record<EmptyScenePresetId, string> = Object.fromEntries(
  EMPTY_SCENE_PRESET_IDS.map(id => [id, renderEmptyScenePreset(id, `p-${id}`)]),
) as Record<EmptyScenePresetId, string>;

const PORTABLE_MODAL_VIGNETTES: Record<ModalVignetteKind, string> = Object.fromEntries(
  MODAL_VIGNETTE_KINDS.map(k => [k, renderModalVignetteSvg(k, `pv-${k}`)]),
) as Record<ModalVignetteKind, string>;

export const MEHAN_PORTABLE_RUNTIME_JS = `
/* Mehan Portable Progressive Runtime v1.1.1 (Zero Dependencies) */
(function () {
  var SCENES = ${JSON.stringify(PORTABLE_EMPTY_SCENES)};
  var VIGNETTES = ${JSON.stringify(PORTABLE_MODAL_VIGNETTES)};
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

    if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key === '\\\\') {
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
    var text = (e.clipboardData ? e.clipboardData.getData('text') : '').replace(/[\\s-]+/g, '');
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
      if (typeof cls === 'string' && !/\\b(mh-|mehan-|astryx-)/.test(cls)) {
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
`.trim();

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

  return `# Mehan Design System — Real-Engine Single-HTML Prototype Kit (${dna.atmosphere.name} · ${dna.accent.name})

Use the **Mehan × Meta Astryx Self-Contained Runtime** below to build a tactile, clear, accessible single-file HTML app powered by **100% real Mehan Design System & Meta Astryx React 19 components** (zero npm install, zero bundler, zero third-party CDN risk).

> **Sandbox Note:** If your chat preview iframe blocks external \`<script src>\` tags via strict CSP, switch to \`MEHAN-PORTABLE-AI-KIT.md\` (\`node bin/mehan.mjs ai-kit --offline\`), which embeds 100% inline CSS + inline JS with zero external script tags.

## 1. Single-File HTML & Product Identity Contract
1. **Return ONE complete, runnable \`.html\` file** starting with \`<!doctype html>\` using the head + runtime tags in **Section 6**.
2. **Write clean React 19 + TypeScript/JSX inside \`<script type="text/tsx">\`:** \`${prefix}-runtime.js\` compiles TypeScript + JSX + \`import\` statements directly in the browser. Always mount \`<Theme theme={appTheme} mode={mode}><LayerProvider><WorkspaceApp ... /></LayerProvider></Theme>\` and call \`useToast()\` **inside** \`<WorkspaceApp />\`.
3. **Product Identity Lock (Never Clone Studio Chrome):** Give the product its **own domain name** and a sculpted \`<IconTile size="sm" motion="hover">\` emblem (static at rest in the topbar). **Never** render a 12-theme switcher, a theme-preset badge, or a single-letter \`"M"\` monogram inside a consumer product; provide only a clean icon-only Moon/Sun \`<IconButton>\` for Light/Dark mode.
4. **Choose the Matching Spatial Archetype (Not Always a CRUD Table!):**
   - **Full-Viewport Creative / IDE / Canvas Studio:** \`<StudioShell>\` (\`100dvh\` zero-outer-scroll flex chain, neutral \`<PanelToggleButton>\`, \`<CanvasStage>\` + \`<CanvasZoomBar>\`, \`<PropertyRow>\` / \`<PrecisionSlider layout="stacked" defaultValue={...}>\` inspector).
   - **2-Pane Form + Live Result Workbench:** \`<WorkspaceLayout startPane={{ mobileMode: 'stack' }}>\` + \`<ChoiceTiles>\` (\`<VisualTile>\` / \`<MaterialGem>\`) + live reactive preview.
   - **3-Pane Master-Detail Explorer:** \`<WorkspaceLayout startPane={{ isCollapsible: true, mobileMode: 'drawer' }} endPane={...}>\` + \`<ColumnView>\` or \`<Table>\`.
   - **Focused Sequential Flow / Wizard:** \`<Stepper>\` + \`useAutoDraft\` + calm single-column task card.
   - **Executive Analytics & Operations:** \`<= 4\` \`<MetricCard>\`s + \`<DataChart>\` + filterable \`<Table>\` inside \`<div className="mehan-table-scroll">\` + slide-over \`<Drawer>\`.

## 2. Mehan Spatial, UX & Copywriting Standards ("Zero Dead Controls")
1. **Calm Monochrome-to-Primary Visual Forms:** Use \`<ChoiceTiles>\` paired with \`<VisualTile>\` (\`88×44\` \`currentColor\` schematics) or \`<MaterialGem>\` (\`22px\` 3D spheres) for 2–6 visual choices so unselected tiles stay calm neutral and only the selected \`aria-checked="true"\` tile lights up in brand accent. Keep \`<SegmentedControl>\` strictly single-row (\`2–4\` concise items); switch \`4+\` or long mobile options to \`<Selector placement="below">\`.
2. **Two-Tier Floating 2.5D Empty States (\`<= 2\` Controls):** Use \`<MehanEmptyState scene="workbench | canvas | document | atlas | media | vault" />\` (or \`tier="compact"\` in side rails) with **zero** stage baseplate rectangles and **zero** \`1px dashed\` borders (reserve dashed borders strictly for \`<FileInput mode="dropzone">\` / \`<ImageWell>\`). Keep empty-state actions to **at most 2 top-level controls**, grouping extra starter samples inside \`secondaryAction.items\` (\`<SplitButton variant="secondary">\`).
3. **Role-Based Dialogs & Consequence Vignettes:** Standard \`<Dialog>\` / \`<Drawer>\` overlays include \`<DialogHeader onOpenChange={...}>\` (\`X\`, \`Escape\`, backdrop click). Irreversible or state-replacing confirmations use \`<ConfirmDialog kind="delete | reset | replace | restore" />\` (\`role="alertdialog"\`, top 2.5D \`<ModalVignette>\`, **no** \`X\` button, backdrop-click disabled, \`Cancel\` auto-focused, verb-first \`actionLabel\`).
4. **7-Role Custom Component Derivation Recipe:** Whenever a domain requires a custom widget (timeline track, node graph, audio deck, Kanban card), build it strictly from Mehan tokens: \`var(--mehan-socket)\` (grooves), \`var(--mehan-well)\` + \`var(--mehan-shadow-well)\` (recessed inputs), \`var(--mehan-paper)\` (canvas), \`var(--mehan-tray)\` + \`var(--mehan-shadow-tray)\` (inner groups — never white card-inside-card!), \`var(--color-background-card)\` + \`var(--shadow-low)\` (cards), \`var(--mehan-raised-grad)\` + \`var(--mehan-shadow-raised)\` (buttons/pills), and \`var(--mehan-float)\` + \`var(--shadow-med)\` (popovers), with \`--focus-outline-color\` on \`:focus-visible\` and \`>= 44px\` touch targets.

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
- **\`createMehanTheme\` Seeds:** \`atmosphere\`: \`${atmosphereIds}\` · \`accent\`: \`${accentIds}\` (or any \`#rrggbb\` hex) · \`density\`: \`"standard" | "compact"\` · \`lipStyle\`: \`"candy" | "subtle" | "flat"\` · \`wellStyle\`: \`"recessed" | "bordered"\`.
${autoSyncedExtensionLines}

## 5. Pre-Delivery Self-Audit Checklist
- [ ] Zero Studio theme-picker UI, zero theme badge in the header, and zero \`"M"\` monogram.
- [ ] Zero \`1px dashed\` borders on non-dropzone empty states and zero \`calc(100dvh - ...)\` height math.
- [ ] Mobile \`375px\`: sticky header \`<= 240px\`, \`SegmentedControl\` stays single-row (or switches to \`Selector placement="below"\`), and \`0px\` horizontal overflow.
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
 * Generates the Universal Zero-Network Portable HTML/CSS AI Prototype Kit
 * (`MEHAN-PORTABLE-AI-KIT.md`) with 100% inline CSS + inline JS, progressive
 * SIL OFL-1.1 `@font-face` rules, 2.5D empty-state & consequence vignettes,
 * all 5 product archetypes, and the 7-Role Custom Component Foundation Recipe.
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
  const cdnBase = (options?.cdnBaseUrl ?? DEFAULT_CDN_BASE_URL).replace(/\/+$/, '');
  const fontsCss = generatePortableFontsCss({
    fontBaseUrl: `${cdnBase}/fonts`,
    families: [
      dna.typography.displayFamily,
      dna.typography.bodyFamily,
      dna.typography.monoFamily,
    ],
  });
  const compactCss = generatePortableCss({
    ...fullOptions,
    name: dna.name,
    atmosphere: dna.atmosphere.id,
    accent: dna.accent.seed,
  });

  return `# Mehan Design System — Universal Zero-Network Portable HTML/CSS Kit (${dna.atmosphere.name} · ${dna.accent.name})

Use the embedded **Mehan Portable CSS + Progressive Runtime** below to build a tactile, clear, accessible single-file HTML app (or Vue / Svelte / HTMX / lightweight React view) that runs **with zero external \`<script>\` dependencies, zero build step, and 100% Mehan visual & UX compliance**.

## 1. Visual Surfaces, Buttons & UX Standards (Non-Negotiable Product Laws)
1. **Product Identity Lock:** Give the app its own domain title and a sculpted \`.mh-icon-tile\` geometric emblem (\`data-size="sm" data-motion="hover"\` — calm at rest in topbars). **Never** render a 12-theme picker, a theme-preset badge, or a single-letter \`"M"\` monogram; use an icon-only Moon/Sun \`<button type="button" class="mh-icon-btn is-ghost" data-mh-theme-toggle aria-label="Toggle color mode">\` in the header.
2. **7-Role Tactile Surface Hierarchy (Zero Hard Outlines):**
   - Page background: \`var(--mh-paper)\` · Primary card: \`.mh-card\` (\`var(--mh-surface)\` + \`var(--mh-shadow-card)\`) · Inner grouping box: \`.mh-tray\` (\`var(--mh-tray)\` + \`var(--mh-shadow-tray)\` — never nest white \`.mh-card\` inside \`.mh-card\`) · Recessed input/track: \`.mh-well\` (\`var(--mh-well)\` + \`var(--mh-shadow-well)\`) · Control groove: \`var(--mh-socket)\` · Raised button/pill: \`var(--mh-raised-grad)\` + \`var(--mh-shadow-raised)\` · Floating overlay: \`var(--mh-float)\`.
   - **Custom Component Derivation:** Build any custom domain widget (timeline, node graph, audio deck, Kanban card) strictly from these 7 token roles, with neutral \`--mh-ink\` \`:focus-visible\` outlines (\`Focus != Selection\`) and \`>= 44px\` coarse-pointer hit areas.
3. **Choose the Matching Spatial Archetype:**
   - **Full-Viewport Creative / IDE Studio:** \`.mh-studio-shell\` (\`100dvh\` zero-outer-scroll flex chain: \`.mh-studio-topbar\` + \`.mh-studio-body\` > \`aside.mh-studio-rail\` + \`.mh-studio-stage\` + \`aside.mh-studio-rail.is-end\` + \`.mh-studio-statusbar\`), toggled via \`<button type="button" class="mh-panel-toggle" data-mh-panel-toggle="left-rail" aria-label="Toggle explorer">\` (\`Ctrl/⌘ + \\\`).
   - **2-Pane Form + Live Result:** \`.mh-workspace.is-2col\` (\`.mh-ws-pane\` + \`.mh-ws-main\`).
   - **3-Pane Explorer:** \`.mh-workspace\` or \`.mh-column-view\` + \`<dialog class="mh-drawer">\`.
   - **Focused Wizard / Utility:** \`.mh-stepper > .mh-step\` + centered \`.mh-card\`.
   - **Operations / Analytics Dashboard:** \`<= 4\` \`.mh-metric\` cards + \`.mh-chart\` + \`.mh-table-wrap > .mh-table\` + slide-over \`<dialog class="mh-drawer">\`.
4. **Every HTML Button Must Declare \`type="button"\`** (unless submitting a \`<form>\` via \`type="submit"\`), and **never** put \`aria-selected\` on segmented/choice buttons (use \`role="radiogroup"\` + \`role="radio" aria-checked="true|false"\`).

## 2. Verified \`.mh-*\` Component Markup Recipes
- **Buttons & SplitButton (\`<= 2\` top-level actions per empty state / section header):**
  \`<button type="button" class="mh-btn mh-btn-primary">Create project</button>\` · \`<div class="mh-split"><button type="button" class="mh-btn mh-btn-secondary">Load sample</button><button type="button" class="mh-btn mh-btn-secondary" data-mh-split-trigger aria-label="More sample options" aria-expanded="false">▾</button><div class="mh-split-menu" hidden><button type="button" class="mh-split-item">Load Q4 roadmap</button><button type="button" class="mh-split-item">Load blank template</button></div></div>\`
- **Recessed Inputs, Custom Select, Check/Radio & 3D Range Slider:**
  \`<label class="mh-field"><span class="mh-label">Project title</span><input class="mh-input" placeholder="For example: Edge telemetry" /></label>\` · \`<select class="mh-select" aria-label="Region"><option value="ap">Asia Pacific</option></select>\` · \`<label class="mh-check-row"><input type="checkbox" class="mh-check" checked /><span>Auto-save draft</span></label>\` · \`<input type="range" class="mh-range" min="0" max="100" value="64" aria-label="Opacity" />\`
- **Calm Monochrome-to-Primary Visual Choice Tiles & Single-Row Segmented Control:**
  \`<div class="mh-choice-tiles" role="radiogroup" aria-label="Layout"><button type="button" role="radio" aria-checked="true" class="mh-choice is-active"><span class="mh-choice-visual"><svg class="mh-visual-tile" viewBox="0 0 88 44"><rect x="8" y="7" width="22" height="30" rx="4" fill="currentColor" opacity=".22" stroke="currentColor" stroke-width="1.4"/><rect x="35" y="7" width="45" height="30" rx="4" fill="currentColor" opacity=".11" stroke="currentColor" stroke-width="1.4"/></svg></span><span class="mh-choice-title">Split workbench</span><span class="mh-choice-desc">Side rail + live preview</span></button><button type="button" role="radio" aria-checked="false" class="mh-choice"><span class="mh-material-gem" style="--mh-gem:#2563eb"></span><span class="mh-choice-title">Canvas stage</span><span class="mh-choice-desc">Interactive viewport</span></button></div>\`
  \`<div class="mh-seg" role="radiogroup" aria-label="Status"><button type="button" role="radio" aria-checked="true" class="is-active">All</button><button type="button" role="radio" aria-checked="false">Active</button></div>\` *(keep \`.mh-seg\` to 2–4 short items; use \`.mh-select\` or \`.mh-chip-row-scroll > .mh-chip\` on narrow mobile screens).*
- **Two-Tier Floating 2.5D Empty State (Zero Dashed Borders! Reserve \`.mh-dropzone\` strictly for file upload):**
  \`<div class="mh-empty"><div class="mh-empty-scene" data-mh-empty-scene="workbench"></div><h3 class="mh-h3">No active workflows yet</h3><p class="mh-muted">Create your first workflow or load a sample dataset to inspect live metrics.</p><div class="mh-empty-actions"><button type="button" class="mh-btn mh-btn-primary">Create workflow</button><button type="button" class="mh-btn mh-btn-secondary">Load sample</button></div></div>\` *(available scenes: \`workbench | canvas | document | atlas | media | vault\`; compact rail tier: \`.mh-empty-compact\`).*
- **Structured Non-Self-Scrolling Drawer & Consequence \`alertdialog\` Modal (with 2.5D Vignette):**
  - Drawer: \`<button type="button" class="mh-btn mh-btn-secondary mh-btn-sm" data-mh-drawer-open="detail-drawer">Inspect</button>\` + \`<dialog id="detail-drawer" class="mh-drawer" aria-label="Details"><div class="mh-modal-header"><strong class="mh-h3">Details</strong><button type="button" class="mh-icon-btn is-ghost" data-mh-drawer-close aria-label="Close">✕</button></div><div class="mh-scroll-body mh-modal-body">...</div><div class="mh-modal-footer"><button type="button" class="mh-btn mh-btn-secondary" data-mh-drawer-close>Close</button></div></dialog>\`
  - Consequence Confirm (\`role="alertdialog"\`, **no** \`X\` button, backdrop-click blocked, \`Cancel\` auto-focused): \`<dialog id="confirm-dlg" class="mh-modal" role="alertdialog" aria-labelledby="c-title" aria-describedby="c-desc"><div class="mh-scroll-body"><div data-mh-vignette="delete"></div><div class="mh-modal-body"><h2 id="c-title" class="mh-h2">Delete production key?</h2><p id="c-desc" class="mh-muted">Connected workers will stop authenticating immediately.</p></div></div><div class="mh-modal-footer"><button type="button" class="mh-btn mh-btn-ghost" data-mh-modal-close>Cancel</button><button type="button" class="mh-btn mh-btn-danger">Delete key</button></div></dialog>\` *(available vignettes: \`reset | replace | restore | delete\`).*
- **Tabs, Toast & Built-In Compliance Self-Audit:**
  \`<div class="mh-tabs" role="tablist"><button type="button" role="tab" aria-selected="true" class="mh-tab is-active" data-tab="overview">Overview</button><button type="button" role="tab" aria-selected="false" class="mh-tab" data-tab="activity">Activity</button></div>\` · \`window.mhToast('Changes saved', { undoLabel: 'Undo', onUndo: () => ... })\` · run \`window.MehanPortable.audit()\` in the console to verify \`{ ok: true, issues: [] }\`.

## 3. Complete Self-Contained Single-File HTML Starter
\`\`\`html
<!doctype html>
<html lang="en" data-theme="${options?.defaultMode ?? 'light'}" data-density="${dna.density}" data-motion="${dna.motion}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Workspace Application</title>
  <link rel="icon" href="data:image/svg+xml,${buildPrismFaviconSvg(dna.accent.accentLight, dna.accent.buttonLip)}" />
  <style>
${fontsCss}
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
      <!-- Build domain-authentic interactive UI here -->
    </main>
  </div>
  <script>
${MEHAN_PORTABLE_RUNTIME_JS}
  </script>
</body>
</html>
\`\`\`
`;
}
