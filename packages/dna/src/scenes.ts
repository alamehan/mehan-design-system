/**
 * Pure Zero-DOM 2.5D Floating Empty-State Scenes, Consequence Modal Vignettes,
 * Deterministic SVG Scoper, and Static Craft Validators (`SG1–SG7` & `G1–G6`).
 *
 * Every built-in SVG binds exclusively to live Mehan scene tokens
 * (`--mehan-scene-*` in `@mehan/astryx`, falling back to `--mh-scene-*` in
 * `@mehan/portable`) with zero raw hex/rgb literals, zero stage baseplates,
 * zero heavy SVG blur filters, and built-in `prefers-reduced-motion: reduce`.
 */

export const EMPTY_SCENE_PRESET_IDS = [
  'workbench',
  'canvas',
  'document',
  'atlas',
  'media',
  'vault',
] as const;

export type EmptyScenePresetId = (typeof EMPTY_SCENE_PRESET_IDS)[number];

export const MODAL_VIGNETTE_KINDS = [
  'reset',
  'replace',
  'restore',
  'delete',
] as const;

export type ModalVignetteKind = (typeof MODAL_VIGNETTE_KINDS)[number];

export interface CraftValidationIssue {
  gate: string;
  message: string;
}

export interface CraftValidationResult {
  ok: boolean;
  shapeCount: number;
  issues: CraftValidationIssue[];
}

export function isEmptyScenePresetId(value: unknown): value is EmptyScenePresetId {
  return (
    typeof value === 'string' &&
    (EMPTY_SCENE_PRESET_IDS as readonly string[]).includes(value)
  );
}

export function isModalVignetteKind(value: unknown): value is ModalVignetteKind {
  return (
    typeof value === 'string' &&
    (MODAL_VIGNETTE_KINDS as readonly string[]).includes(value)
  );
}

function sanitizeUid(uid: string): string {
  const cleaned = uid.replace(/[^a-zA-Z0-9_-]/g, '');
  return cleaned.length > 0 ? cleaned : 's0';
}

const T = {
  shadow: 'var(--mehan-scene-shadow, var(--mh-scene-shadow))',
  cardBg: 'var(--mehan-scene-card-bg, var(--mh-scene-card-bg))',
  cardSub: 'var(--mehan-scene-card-sub, var(--mh-scene-card-sub))',
  cardEdge: 'var(--mehan-scene-card-edge, var(--mh-scene-card-edge))',
  glassFill: 'var(--mehan-scene-glass-fill, var(--mh-scene-glass-fill))',
  glassEdge: 'var(--mehan-scene-glass-edge, var(--mh-scene-glass-edge))',
  accent: 'var(--mehan-scene-accent, var(--mh-scene-accent))',
  accentSoft: 'var(--mehan-scene-accent-soft, var(--mh-scene-accent-soft))',
  accentLip: 'var(--mehan-scene-accent-lip, var(--mh-scene-accent-lip))',
  ink: 'var(--mehan-scene-ink, var(--mh-scene-ink))',
  warn: 'var(--color-warning, var(--mh-warning))',
  warnSoft: 'var(--color-warning-muted, var(--mh-warning-soft))',
  danger: 'var(--color-error, var(--mh-danger))',
  dangerSoft: 'var(--color-error-muted, var(--mh-danger-soft))',
} as const;

/**
 * Deterministically namespaces internal `<defs>` IDs (`id="..."`, `url(#...)`,
 * `href="#..."`) and CSS `@keyframes` / class names inside a 2.5D SVG string
 * so multiple instances mounted simultaneously never collide in the DOM.
 */
export function scopeSceneSvg(rawSvg: string, uid: string): string {
  const prefix = `mhs-${sanitizeUid(uid)}-`;
  let out = rawSvg;

  const ids = new Set<string>();
  for (const m of out.matchAll(/\bid="([^"]+)"/g)) {
    ids.add(m[1]);
  }
  for (const id of ids) {
    if (id.startsWith(prefix)) continue;
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    out = out
      .replace(new RegExp(`\\bid="${escaped}"`, 'g'), `id="${prefix}${id}"`)
      .replace(new RegExp(`url\\(#${escaped}\\)`, 'g'), `url(#${prefix}${id})`)
      .replace(
        new RegExp(`(xlink:href|href)="#${escaped}"`, 'g'),
        `$1="#${prefix}${id}"`,
      );
  }

  const keyframes = new Set<string>();
  for (const m of out.matchAll(/@keyframes\s+([a-zA-Z0-9_-]+)/g)) {
    keyframes.add(m[1]);
  }
  for (const kf of keyframes) {
    if (kf.startsWith(prefix)) continue;
    const escaped = kf.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    out = out.replace(new RegExp(`\\b${escaped}\\b`, 'g'), `${prefix}${kf}`);
  }

  const classes = new Set<string>();
  for (const m of out.matchAll(/class="([^"]+)"/g)) {
    for (const token of m[1].trim().split(/\s+/)) {
      if (token.startsWith('s-')) classes.add(token);
    }
  }
  for (const m of out.matchAll(/\.(s-[a-zA-Z0-9_-]+)\b/g)) {
    classes.add(m[1]);
  }
  for (const cls of classes) {
    const scoped = `${prefix}${cls}`;
    const escaped = cls.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    out = out
      .replace(new RegExp(`\\.${escaped}\\b`, 'g'), `.${scoped}`)
      .replace(
        new RegExp(`(\\bclass="[^"]*?)\\b${escaped}\\b`, 'g'),
        `$1${scoped}`,
      );
  }

  return out;
}

function sceneStyleBlock(extraRules = ''): string {
  return `<style>
    .s-float-a { transform-box: fill-box; transform-origin: center; animation: kf-float-a 4.8s ease-in-out infinite; }
    .s-float-b { transform-box: fill-box; transform-origin: center; animation: kf-float-b 4.8s ease-in-out infinite; }
    .s-pulse { transform-box: fill-box; transform-origin: center; animation: kf-pulse 4.8s ease-in-out infinite; }
    ${extraRules}
    @keyframes kf-float-a { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, -5px, 0); } }
    @keyframes kf-float-b { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, 4px, 0); } }
    @keyframes kf-pulse { 0%, 100% { transform: scale(1); opacity: 0.72; } 50% { transform: scale(1.06); opacity: 1; } }
    @media (prefers-reduced-motion: reduce) {
      .s-float-a, .s-float-b, .s-pulse { animation: none !important; }
    }
  </style>`;
}

/**
 * Renders one of the 6 domain-neutral, token-pure floating 2.5D empty-state
 * vignettes (`viewBox="0 0 480 240"`). Zero stage baseplates, zero raw hex.
 */
export function renderEmptyScenePreset(
  preset: EmptyScenePresetId,
  uid: string = preset,
): string {
  let body = '';

  switch (preset) {
    case 'workbench':
      body = `
        <ellipse cx="240" cy="204" rx="108" ry="13" fill="${T.shadow}" />
        <g class="s-float-b">
          <rect x="132" y="64" width="156" height="106" rx="16" fill="${T.cardSub}" stroke="${T.cardEdge}" stroke-width="1.5" />
          <rect x="150" y="84" width="64" height="9" rx="4.5" fill="${T.cardEdge}" />
          <rect x="150" y="102" width="112" height="8" rx="4" fill="${T.cardEdge}" opacity="0.65" />
        </g>
        <g class="s-float-a">
          <rect x="168" y="82" width="176" height="110" rx="18" fill="${T.cardBg}" stroke="${T.cardEdge}" stroke-width="1.5" />
          <rect x="186" y="101" width="42" height="28" rx="8" fill="${T.accentSoft}" stroke="${T.accent}" stroke-width="1.25" />
          <rect x="238" y="104" width="84" height="9" rx="4.5" fill="${T.ink}" opacity="0.78" />
          <rect x="238" y="120" width="58" height="7" rx="3.5" fill="${T.cardEdge}" />
          <rect x="186" y="144" width="138" height="30" rx="9" fill="${T.cardSub}" />
        </g>
        <g class="s-pulse">
          <rect x="296" y="54" width="60" height="34" rx="12" fill="${T.accent}" />
          <path d="M319 71h14M326 64v14" stroke="${T.cardBg}" stroke-width="2.4" stroke-linecap="round" />
        </g>`;
      break;

    case 'canvas':
      body = `
        <ellipse cx="240" cy="204" rx="104" ry="12" fill="${T.shadow}" />
        <g class="s-float-a">
          <rect x="148" y="58" width="184" height="122" rx="18" fill="${T.cardBg}" stroke="${T.cardEdge}" stroke-width="1.5" />
          <rect x="164" y="74" width="152" height="90" rx="11" fill="${T.cardSub}" />
          <path d="M182 142 C 206 94, 258 94, 296 122" fill="none" stroke="${T.accent}" stroke-width="2.5" stroke-linecap="round" />
          <line x1="206" y1="94" x2="182" y2="142" stroke="${T.ink}" stroke-width="1.2" opacity="0.45" />
          <circle cx="182" cy="142" r="5" fill="${T.cardBg}" stroke="${T.accent}" stroke-width="2.2" />
          <circle cx="206" cy="94" r="4.5" fill="${T.accent}" />
          <circle cx="296" cy="122" r="5" fill="${T.cardBg}" stroke="${T.accent}" stroke-width="2.2" />
        </g>
        <g class="s-float-b">
          <rect x="288" y="140" width="64" height="44" rx="13" fill="${T.glassFill}" stroke="${T.glassEdge}" stroke-width="1.5" />
          <circle cx="310" cy="162" r="9" fill="${T.accent}" />
          <circle cx="332" cy="162" r="9" fill="${T.accentSoft}" stroke="${T.accent}" stroke-width="1.4" />
        </g>`;
      break;

    case 'document':
      body = `
        <ellipse cx="240" cy="205" rx="94" ry="12" fill="${T.shadow}" />
        <g class="s-float-b">
          <rect x="152" y="56" width="136" height="128" rx="16" fill="${T.cardSub}" stroke="${T.cardEdge}" stroke-width="1.5" />
        </g>
        <g class="s-float-a">
          <rect x="174" y="48" width="144" height="140" rx="18" fill="${T.cardBg}" stroke="${T.cardEdge}" stroke-width="1.5" />
          <rect x="196" y="72" width="52" height="10" rx="5" fill="${T.accentSoft}" />
          <rect x="196" y="94" width="98" height="8" rx="4" fill="${T.ink}" opacity="0.72" />
          <rect x="196" y="111" width="84" height="8" rx="4" fill="${T.cardEdge}" />
          <rect x="196" y="128" width="92" height="8" rx="4" fill="${T.cardEdge}" opacity="0.8" />
          <rect x="196" y="152" width="64" height="16" rx="8" fill="${T.cardSub}" />
        </g>
        <g class="s-pulse">
          <circle cx="318" cy="84" r="21" fill="${T.accent}" />
          <path d="M311 84l5 5 10-10" fill="none" stroke="${T.cardBg}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
        </g>`;
      break;

    case 'atlas':
      body = `
        <ellipse cx="240" cy="204" rx="102" ry="12" fill="${T.shadow}" />
        <g class="s-float-b">
          <rect x="138" y="84" width="128" height="84" rx="16" fill="${T.cardSub}" stroke="${T.cardEdge}" stroke-width="1.5" />
          <rect x="156" y="104" width="76" height="8" rx="4" fill="${T.cardEdge}" />
          <rect x="156" y="120" width="54" height="8" rx="4" fill="${T.cardEdge}" opacity="0.7" />
        </g>
        <g class="s-float-a">
          <rect x="192" y="64" width="148" height="106" rx="18" fill="${T.cardBg}" stroke="${T.cardEdge}" stroke-width="1.5" />
          <circle cx="256" cy="112" r="28" fill="${T.accentSoft}" stroke="${T.accent}" stroke-width="2.4" />
          <circle cx="256" cy="112" r="11" fill="${T.cardBg}" stroke="${T.accent}" stroke-width="1.8" />
          <line x1="276" y1="132" x2="294" y2="150" stroke="${T.accentLip}" stroke-width="4.5" stroke-linecap="round" />
        </g>
        <g class="s-pulse">
          <circle cx="176" cy="68" r="10" fill="${T.accent}" />
          <circle cx="348" cy="142" r="7" fill="${T.accentSoft}" stroke="${T.accent}" stroke-width="1.6" />
        </g>`;
      break;

    case 'media':
      body = `
        <ellipse cx="240" cy="204" rx="104" ry="12" fill="${T.shadow}" />
        <g class="s-float-a">
          <rect x="148" y="62" width="184" height="116" rx="20" fill="${T.cardBg}" stroke="${T.cardEdge}" stroke-width="1.5" />
          <rect x="164" y="78" width="152" height="84" rx="13" fill="${T.cardSub}" />
          <circle cx="240" cy="120" r="24" fill="${T.accent}" />
          <polygon points="235,110 235,130 251,120" fill="${T.cardBg}" />
        </g>
        <g class="s-float-b">
          <rect x="284" y="48" width="66" height="34" rx="11" fill="${T.glassFill}" stroke="${T.glassEdge}" stroke-width="1.5" />
          <rect x="298" y="60" width="8" height="11" rx="4" fill="${T.accent}" />
          <rect x="312" y="56" width="8" height="15" rx="4" fill="${T.accent}" opacity="0.78" />
          <rect x="326" y="62" width="8" height="9" rx="4" fill="${T.accent}" opacity="0.55" />
        </g>`;
      break;

    case 'vault':
    default:
      body = `
        <ellipse cx="240" cy="204" rx="96" ry="12" fill="${T.shadow}" />
        <g class="s-float-a">
          <rect x="166" y="66" width="148" height="116" rx="20" fill="${T.cardBg}" stroke="${T.cardEdge}" stroke-width="1.5" />
          <path d="M218 96 V84 a22 22 0 0 1 44 0 v12" fill="none" stroke="${T.accent}" stroke-width="3.2" stroke-linecap="round" />
          <rect x="204" y="96" width="72" height="58" rx="14" fill="${T.accentSoft}" stroke="${T.accent}" stroke-width="1.8" />
          <circle cx="240" cy="121" r="6" fill="${T.accent}" />
          <line x1="240" y1="127" x2="240" y2="139" stroke="${T.accentLip}" stroke-width="3" stroke-linecap="round" />
        </g>
        <g class="s-pulse">
          <rect x="286" y="54" width="46" height="26" rx="13" fill="${T.accent}" />
          <circle cx="309" cy="67" r="5" fill="${T.cardBg}" />
        </g>`;
      break;
  }

  const raw = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 240" role="img" aria-hidden="true">${sceneStyleBlock()}${body}</svg>`;
  return scopeSceneSvg(raw, uid);
}

/**
 * Infers the appropriate consequence vignette (`reset | replace | restore | delete`)
 * from English or Indonesian dialog titles/action verbs.
 */
export function inferModalVignetteKind(
  titleOrVerb: string,
  isDestructive = false,
): ModalVignetteKind {
  const s = (titleOrVerb ?? '').toLowerCase();
  if (
    /\b(delete|remove|destroy|revoke|purge|wipe|drop|hapus|cabut|musnahkan|buang permanen)\b/.test(
      s,
    )
  ) {
    return 'delete';
  }
  if (
    /\b(restore|recover|revert|rollback|undelete|pulihkan|kembalikan)\b/.test(s)
  ) {
    return 'restore';
  }
  if (/\b(replace|overwrite|import|swap|timpa|ganti)\b/.test(s)) {
    return 'replace';
  }
  if (/\b(reset|clear|discard|atur ulang|bersihkan|ulangi)\b/.test(s)) {
    return 'reset';
  }
  return isDestructive ? 'delete' : 'reset';
}

/**
 * Renders one of the 4 floating 2.5D consequence vignettes (`viewBox="0 0 480 168"`)
 * displayed at the top of confirmation dialogs (`ConfirmDialog` / `.mh-modal`).
 */
export function renderModalVignetteSvg(
  kind: ModalVignetteKind,
  uid: string = `vig-${kind}`,
): string {
  const tone =
    kind === 'delete'
      ? {main: T.danger, soft: T.dangerSoft}
      : kind === 'restore'
        ? {main: T.accent, soft: T.accentSoft}
        : {main: T.warn, soft: T.warnSoft};

  let body = '';
  switch (kind) {
    case 'reset':
      body = `
        <ellipse cx="240" cy="144" rx="84" ry="10" fill="${T.shadow}" />
        <g class="s-float-a">
          <rect x="172" y="34" width="136" height="94" rx="18" fill="${T.cardBg}" stroke="${T.cardEdge}" stroke-width="1.5" />
          <circle cx="240" cy="81" r="25" fill="${tone.soft}" />
          <path d="M224 77 a17 17 0 1 1 5 15" fill="none" stroke="${tone.main}" stroke-width="2.6" stroke-linecap="round" />
          <polygon points="219,70 219,82 230,78" fill="${tone.main}" />
        </g>`;
      break;

    case 'replace':
      body = `
        <ellipse cx="240" cy="144" rx="90" ry="10" fill="${T.shadow}" />
        <g class="s-float-b">
          <rect x="156" y="42" width="114" height="78" rx="15" fill="${T.cardSub}" stroke="${T.cardEdge}" stroke-width="1.5" opacity="0.72" />
        </g>
        <g class="s-float-a">
          <rect x="202" y="32" width="122" height="86" rx="16" fill="${T.cardBg}" stroke="${tone.main}" stroke-width="1.75" />
          <rect x="220" y="52" width="54" height="9" rx="4.5" fill="${tone.soft}" />
          <rect x="220" y="69" width="84" height="8" rx="4" fill="${T.ink}" opacity="0.7" />
          <path d="M180 82h34m-8-7l8 7-8 7" fill="none" stroke="${tone.main}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
        </g>`;
      break;

    case 'restore':
      body = `
        <ellipse cx="240" cy="144" rx="88" ry="10" fill="${T.shadow}" />
        <g class="s-float-b">
          <rect x="164" y="88" width="152" height="38" rx="12" fill="${T.cardSub}" stroke="${T.cardEdge}" stroke-width="1.5" />
        </g>
        <g class="s-float-a">
          <rect x="182" y="28" width="116" height="76" rx="16" fill="${T.cardBg}" stroke="${tone.main}" stroke-width="1.75" />
          <circle cx="240" cy="66" r="19" fill="${tone.soft}" />
          <path d="M240 76V56m-8 8l8-8 8 8" fill="none" stroke="${tone.main}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
        </g>`;
      break;

    case 'delete':
    default:
      body = `
        <ellipse cx="240" cy="144" rx="86" ry="10" fill="${T.shadow}" />
        <g class="s-float-a">
          <rect x="174" y="32" width="132" height="96" rx="18" fill="${T.cardBg}" stroke="${T.cardEdge}" stroke-width="1.5" />
          <rect x="208" y="54" width="64" height="56" rx="12" fill="${tone.soft}" stroke="${tone.main}" stroke-width="1.75" />
          <line x1="201" y1="54" x2="279" y2="54" stroke="${tone.main}" stroke-width="2.4" stroke-linecap="round" />
          <path d="M229 54v-6a5 5 0 0 1 5-5h12a5 5 0 0 1 5 5v6" fill="none" stroke="${tone.main}" stroke-width="2" />
          <line x1="232" y1="69" x2="232" y2="95" stroke="${tone.main}" stroke-width="2.2" stroke-linecap="round" />
          <line x1="248" y1="69" x2="248" y2="95" stroke="${tone.main}" stroke-width="2.2" stroke-linecap="round" />
        </g>`;
      break;
  }

  const raw = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 168" role="img" aria-hidden="true">${sceneStyleBlock()}${body}</svg>`;
  return scopeSceneSvg(raw, uid);
}

function stripDefsAndStyles(svg: string): string {
  return svg
    .replace(/<defs\b[\s\S]*?<\/defs>/gi, '')
    .replace(/<style\b[\s\S]*?<\/style>/gi, '');
}

function stripBalancedVars(input: string): string {
  let prev = input;
  for (let pass = 0; pass < 4; pass += 1) {
    const next = prev.replace(/var\([^()]*\)/g, '');
    if (next === prev) break;
    prev = next;
  }
  return prev;
}

/**
 * Static craft validator (`SG1–SG7`) for Pure Floating 2.5D Empty-State SVG scenes.
 */
export function validateEmptyScene(svgInput: string): CraftValidationResult {
  const svg = (svgInput ?? '').trim();
  const issues: CraftValidationIssue[] = [];

  // SG1: Envelope & viewBox="0 0 480 240"
  if (!/^<svg\b[\s\S]*<\/svg>$/i.test(svg)) {
    issues.push({
      gate: 'SG1',
      message: 'EmptyScene artwork must be a single <svg>...</svg> element.',
    });
  }
  const vbMatch = /\bviewBox="\s*([^"]+?)\s*"/i.exec(svg);
  const vbParts = vbMatch ? vbMatch[1].trim().split(/[\s,]+/).map(Number) : [];
  if (
    vbParts.length !== 4 ||
    vbParts[0] !== 0 ||
    vbParts[1] !== 0 ||
    vbParts[2] !== 480 ||
    vbParts[3] !== 240
  ) {
    issues.push({
      gate: 'SG1',
      message: 'EmptyScene <svg> must declare viewBox="0 0 480 240".',
    });
  }

  // SG2: Vector shape budget (3..20 shapes outside <defs>)
  const bodyOnly = stripDefsAndStyles(svg);
  const shapeMatches = [
    ...bodyOnly.matchAll(
      /<(rect|circle|ellipse|path|line|polyline|polygon)\b[^>]*>/gi,
    ),
  ];
  const shapeCount = shapeMatches.length;
  if (shapeCount < 3 || shapeCount > 20) {
    issues.push({
      gate: 'SG2',
      message: `EmptyScene must contain between 3 and 20 vector shapes outside <defs> (found ${shapeCount}).`,
    });
  }

  // SG3: Pure floating vignette — zero <pattern> and zero wide stage baseplate <rect>
  if (/<pattern\b/i.test(svg)) {
    issues.push({
      gate: 'SG3',
      message: 'EmptyScene forbids <pattern> grids or wallpaper backdrops.',
    });
  }
  for (const m of bodyOnly.matchAll(/<rect\b([^>]*)>/gi)) {
    const attrs = m[1];
    const wMatch = /\bwidth="\s*([0-9.]+)(%?)\s*"/i.exec(attrs);
    const hMatch = /\bheight="\s*([0-9.]+)(%?)\s*"/i.exec(attrs);
    const wVal = wMatch ? Number(wMatch[1]) : 0;
    const wPct = wMatch?.[2] === '%';
    const hVal = hMatch ? Number(hMatch[1]) : 0;
    if ((wPct && wVal >= 60) || wVal > 280 || (wVal > 240 && hVal > 150)) {
      issues.push({
        gate: 'SG3',
        message:
          'EmptyScene forbids wide stage baseplate <rect> backdrops; float the vignette directly on the host surface.',
      });
      break;
    }
  }

  // SG4: Forbidden heavy/unsafe SVG tags, inline handlers & external URLs
  if (
    /<(filter|fe[a-zA-Z]+|text|tspan|foreignObject|script|image)\b/i.test(svg) ||
    /\bon[a-z]+\s*=/i.test(svg)
  ) {
    issues.push({
      gate: 'SG4',
      message:
        'EmptyScene forbids <filter>, <text>, <foreignObject>, <script>, <image>, and inline event handlers.',
    });
  }
  const withoutXmlns = svg.replace(
    /\bxmlns(?::[a-z0-9]+)?="https?:\/\/www\.w3\.org\/[^"]*"/gi,
    '',
  );
  if (/https?:\/\//i.test(withoutXmlns)) {
    issues.push({
      gate: 'SG4',
      message: 'EmptyScene forbids external http(s):// asset references.',
    });
  }

  // SG5: Token purity — zero raw hex/rgb/hsl/oklch color literals
  const strippedTokens = stripBalancedVars(withoutXmlns).replace(
    /url\(#[^)]+\)/gi,
    '',
  );
  if (
    /#[0-9a-fA-F]{3,8}\b/.test(strippedTokens) ||
    /\b(?:rgba?|hsla?|oklch|oklab)\s*\(/i.test(strippedTokens)
  ) {
    issues.push({
      gate: 'SG5',
      message:
        'EmptyScene must bind colors strictly via CSS variables (var(--mehan-scene-*)) with zero raw hex/rgb/hsl literals.',
    });
  }

  // SG6: GPU-only @keyframes + loop closure + prefers-reduced-motion
  if (/@keyframes\b/i.test(svg)) {
    if (!/@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/i.test(svg)) {
      issues.push({
        gate: 'SG6',
        message:
          'Animated EmptyScene <style> must include an @media (prefers-reduced-motion: reduce) pause rule.',
      });
    }
    for (const kf of svg.matchAll(
      /@keyframes\s+[a-zA-Z0-9_-]+\s*\{([\s\S]*?\})\s*\}/g,
    )) {
      const kfBody = kf[1];
      if (!/0%/.test(kfBody) || !/100%/.test(kfBody)) {
        issues.push({
          gate: 'SG6',
          message: 'Every @keyframes block must define 0% and 100% loop closure.',
        });
      }
      for (const propMatch of kfBody.matchAll(
        /(?:^|[;{])\s*([a-zA-Z-]+)\s*:/g,
      )) {
        const prop = propMatch[1].toLowerCase();
        if (prop !== 'transform' && prop !== 'opacity') {
          issues.push({
            gate: 'SG6',
            message: `EmptyScene @keyframes may only animate GPU transform/opacity (found "${prop}").`,
          });
        }
      }
    }
  }

  return {
    ok: issues.length === 0,
    shapeCount,
    issues,
  };
}

/**
 * Validates and deterministically scopes (`SG1–SG7`) a custom EmptyScene SVG.
 * Throws a descriptive Error if any `SG1–SG6` gate fails.
 */
export function compileEmptyScene(svgInput: string, uid = 'custom'): string {
  const report = validateEmptyScene(svgInput);
  if (!report.ok) {
    const detail = report.issues.map(i => `[${i.gate}] ${i.message}`).join(' ');
    throw new Error(`Invalid EmptyScene SVG: ${detail}`);
  }
  return scopeSceneSvg(svgInput.trim(), uid);
}

/**
 * Static craft validator (`G1–G6`) for 2.5D forged product & brand identity icons,
 * preventing single-letter monogram `<text>` boxes and heavy SVG blur filters.
 */
export function validateIdentityIcon(svgInput: string): CraftValidationResult {
  const svg = (svgInput ?? '').trim();
  const issues: CraftValidationIssue[] = [];

  // G1: Valid <svg> with square viewBox
  if (!/^<svg\b[\s\S]*<\/svg>$/i.test(svg)) {
    issues.push({
      gate: 'G1',
      message: 'Identity icon must be a single <svg>...</svg> element.',
    });
  }
  const vbMatch = /\bviewBox="\s*([^"]+?)\s*"/i.exec(svg);
  const vbParts = vbMatch ? vbMatch[1].trim().split(/[\s,]+/).map(Number) : [];
  if (
    vbParts.length !== 4 ||
    vbParts[2] <= 0 ||
    vbParts[2] !== vbParts[3]
  ) {
    issues.push({
      gate: 'G1',
      message: 'Identity icon <svg> must declare a square viewBox (width === height > 0).',
    });
  }

  // G2: Vector primitive budget (3..28 shapes outside <defs>)
  const bodyOnly = stripDefsAndStyles(svg);
  const shapeCount = [
    ...bodyOnly.matchAll(
      /<(rect|circle|ellipse|path|line|polyline|polygon)\b[^>]*>/gi,
    ),
  ].length;
  if (shapeCount < 3 || shapeCount > 28) {
    issues.push({
      gate: 'G2',
      message: `Identity icon must contain between 3 and 28 vector primitives outside <defs> (found ${shapeCount}).`,
    });
  }

  // G3: Ban lazy single-letter monograms (<text> / <tspan>)
  if (/<(text|tspan)\b/i.test(svg)) {
    issues.push({
      gate: 'G3',
      message:
        'Identity icon forbids <text>/<tspan> letter monograms; forge recognizable multi-layer 2.5D geometry instead.',
    });
  }

  // G4: Ban heavy <filter> blurs, scripts, foreignObject, external URLs
  if (
    /<(filter|fe[a-zA-Z]+|foreignObject|script|image)\b/i.test(svg) ||
    /\bon[a-z]+\s*=/i.test(svg)
  ) {
    issues.push({
      gate: 'G4',
      message:
        'Identity icon forbids <filter>, <foreignObject>, <script>, <image>, and inline event handlers.',
    });
  }
  const withoutXmlns = svg.replace(
    /\bxmlns(?::[a-z0-9]+)?="https?:\/\/www\.w3\.org\/[^"]*"/gi,
    '',
  );
  if (/https?:\/\//i.test(withoutXmlns)) {
    issues.push({
      gate: 'G4',
      message: 'Identity icon forbids external http(s):// references.',
    });
  }

  // G5: Tactile 2.5D layering cue (gradient, opacity layer, or >= 3 shapes)
  const hasDepthCue =
    /<(linearGradient|radialGradient)\b/i.test(svg) ||
    /\bopacity="/i.test(bodyOnly) ||
    /var\(--/i.test(svg);
  if (!hasDepthCue) {
    issues.push({
      gate: 'G5',
      message:
        'Identity icon must include 2.5D depth layering (gradients, translucent specular highlight, or theme tokens).',
    });
  }

  // G6: Motion hygiene (reject SMIL <animate*>, require prefers-reduced-motion if CSS @keyframes used)
  if (/<animate[a-zA-Z]*\b/i.test(svg)) {
    issues.push({
      gate: 'G6',
      message: 'Identity icon forbids SMIL <animate*>; use GPU CSS @keyframes with prefers-reduced-motion.',
    });
  }
  if (
    /@keyframes\b/i.test(svg) &&
    !/@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/i.test(svg)
  ) {
    issues.push({
      gate: 'G6',
      message:
        'Animated identity icon must include @media (prefers-reduced-motion: reduce).',
    });
  }

  return {
    ok: issues.length === 0,
    shapeCount,
    issues,
  };
}
