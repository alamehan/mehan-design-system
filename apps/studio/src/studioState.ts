import rootPkg from '../../../package.json';
import astryxPkg from '../../../packages/astryx/package.json';
import {copyTextSafe} from '@mehan/astryx';
import {
  isMehanAtmosphereId,
  isPresetAccent,
  resolvePresetAccentId,
  type MehanDensity,
} from '@mehan/astryx/dna';
import {
  MEHAN_ASTRYX_CATALOG,
  MEHAN_BUNDLED_FONT_FAMILIES,
  generatePortableKitZip,
} from '@mehan/portable';
import {
  DEFAULT_SEED_CONFIG,
  SHOTCANDY_AUTHENTIC_SEED,
  type FullThemeEditorState,
  type StudioSeedConfig,
} from './theme-editor/themeEditorModel';

export type StudioLang = 'id' | 'en';
export type InstallSourceMode = 'github' | 'local' | 'npm';
export type InstallCssMode = 'plain' | 'tailwind';

const rawRepoField =
  typeof rootPkg.repository === 'string'
    ? rootPkg.repository
    : rootPkg.repository?.url ?? '';

export const GITHUB_REPO_URL =
  rawRepoField.trim().length > 0
    ? rawRepoField.trim().replace(/^git\+/, '').replace(/\.git$/, '').replace(/\/$/, '')
    : 'https://github.com/alamehan/mehan-design-system';
export const STUDIO_VERSION = rootPkg.version ?? '1.4.2';
export const STUDIO_MINOR_VERSION = STUDIO_VERSION.split('.').slice(0, 2).join('.');
export const STUDIO_RUNTIME_PREFIX =
  /^@([a-z0-9-]+)\//i.exec(astryxPkg.name ?? '')?.[1]?.toLowerCase() ?? 'mehan';
export const ASTRYX_TGZ_FILENAME = `${STUDIO_RUNTIME_PREFIX}-astryx.tgz`;
export const PORTABLE_TGZ_FILENAME = `${STUDIO_RUNTIME_PREFIX}-portable.tgz`;
export const PORTABLE_KIT_ZIP_FILENAME = `${STUDIO_RUNTIME_PREFIX}-portable-kit.zip`;
export const LOCAL_ASTRYX_TGZ_REL = `release/${ASTRYX_TGZ_FILENAME}`;
export const LOCAL_PORTABLE_TGZ_REL = `release/${PORTABLE_TGZ_FILENAME}`;
export const GITHUB_ASTRYX_TGZ = `${GITHUB_REPO_URL}/raw/main/${LOCAL_ASTRYX_TGZ_REL}`;
export const GITHUB_PORTABLE_TGZ = `${GITHUB_REPO_URL}/raw/main/${LOCAL_PORTABLE_TGZ_REL}`;
export const STUDIO_CDN_BASE_URL =
  typeof rootPkg.homepage === 'string' && rootPkg.homepage.trim().length > 0
    ? `${rootPkg.homepage.trim().replace(/\/+$/, '')}/cdn`
    : 'https://alamehan.github.io/mehan-design-system/cdn';

export interface NamedStudioPreset {
  id: string;
  name: string;
  badge?: string;
  taglineEn?: string;
  taglineId?: string;
  state: FullThemeEditorState;
}

export const DEFAULT_EDITOR_STATE: FullThemeEditorState = {
  seed: {...DEFAULT_SEED_CONFIG},
  tokenOverrides: {},
  customOverrides: [],
};

const STORAGE_KEY = 'mehan-studio-state-v3';

interface PersistedStudioState {
  lang?: StudioLang;
  mode?: 'light' | 'dark';
  editorOpen?: boolean;
  themeState?: Partial<FullThemeEditorState>;
  presets?: NamedStudioPreset[];
}

export function getBuiltInPresets(): NamedStudioPreset[] {
  return [
    {
      id: 'preset-porcelain',
      name: 'Porcelain SaaS',
      badge: 'Signature Default',
      taglineEn: 'Crisp porcelain white, classic blue 3D buttons, and Bricolage Grotesque + Figtree type.',
      taglineId: 'Putih porselen jernih, tombol 3D biru tegas, dan huruf Bricolage Grotesque + Figtree.',
      state: {
        seed: {...DEFAULT_SEED_CONFIG},
        tokenOverrides: {},
        customOverrides: [],
      },
    },
    {
      id: 'preset-confectionery',
      name: 'Confectionery',
      badge: 'Warm Creative',
      taglineEn: 'Warm cream paper with friendly berry-pink 3D buttons and soft recessed inputs.',
      taglineId: 'Krem hangat dengan tombol 3D merah beri yang empuk dan kolom input lembut.',
      state: {
        seed: {
          ...DEFAULT_SEED_CONFIG,
          atmosphere: 'confectionery',
          accent: 'strawberry',
        },
        tokenOverrides: {},
        customOverrides: [],
      },
    },
    {
      id: 'preset-shotcandy',
      name: 'Espresso Berry',
      badge: 'Tactile Compact',
      taglineEn: 'Compact 32px sizing, bold espresso active tabs, and lively button spring.',
      taglineId: 'Ukuran ringkas 32px dengan tab gelap tegas dan pantulan tombol yang responsif.',
      state: {
        seed: {...SHOTCANDY_AUTHENTIC_SEED},
        tokenOverrides: {},
        customOverrides: [],
      },
    },
    {
      id: 'preset-butter',
      name: 'Sunlit Butter',
      badge: 'Warm & Bright',
      taglineEn: 'Sunny buttercream surfaces paired with crisp cobalt buttons and clean Outfit type.',
      taglineId: 'Permukaan krim cerah berpadu tombol biru kobalt segar dan huruf Outfit yang rapi.',
      state: {
        seed: {
          ...DEFAULT_SEED_CONFIG,
          atmosphere: 'butter',
          accent: 'cobalt',
          radiusScale: 1.15,
          headingFont: 'Outfit',
          bodyFont: 'Outfit',
        },
        tokenOverrides: {},
        customOverrides: [],
      },
    },
    {
      id: 'preset-matcha',
      name: 'Kyoto Matcha',
      badge: 'Calm & Organic',
      taglineEn: 'Soft sage-tea paper and deep moss dark mode built for calm focus.',
      taglineId: 'Hijau teh yang teduh dan mode gelap lumut hutan untuk ruang kerja yang tenang.',
      state: {
        seed: {
          ...DEFAULT_SEED_CONFIG,
          atmosphere: 'matcha',
          accent: 'matcha',
          lipStyle: 'subtle',
          motion: 'calm',
        },
        tokenOverrides: {},
        customOverrides: [],
      },
    },
    {
      id: 'preset-cacao',
      name: 'Artisanal Cacao',
      badge: 'Editorial Serif',
      taglineEn: 'Warm oat-latte canvas, roasted cacao accents, and expressive Fraunces headings.',
      taglineId: 'Nuansa kopi susu hangat, aksen cokelat panggang, dan judul serif Fraunces.',
      state: {
        seed: {
          ...DEFAULT_SEED_CONFIG,
          atmosphere: 'cacao',
          accent: 'cacao',
          headingFont: 'Fraunces',
          bodyFont: 'Albert Sans',
          segmentedStyle: 'espresso',
          lipStyle: 'subtle',
        },
        tokenOverrides: {},
        customOverrides: [],
      },
    },
    {
      id: 'preset-periwinkle',
      name: 'Cloud Y2K Pop',
      badge: 'Playful & Soft',
      taglineEn: 'Airy lavender-ice surfaces, playful grape accents, and rounded Poppins type.',
      taglineId: 'Permukaan ungu muda segar, aksen anggur ceria, dan huruf bulat Poppins.',
      state: {
        seed: {
          ...DEFAULT_SEED_CONFIG,
          atmosphere: 'periwinkle',
          accent: 'grape',
          radiusScale: 1.35,
          headingFont: 'Poppins',
          bodyFont: 'Poppins',
          motion: 'expressive',
        },
        tokenOverrides: {},
        customOverrides: [],
      },
    },
    {
      id: 'preset-obsidian',
      name: 'Obsidian Linear',
      badge: 'Sleek Engineering',
      taglineEn: 'Titanium mist and carbon black with crisp corners and JetBrains Mono.',
      taglineId: 'Abu titanium & hitam karbon bersudut tegas untuk aplikasi teknis modern.',
      state: {
        seed: {
          ...DEFAULT_SEED_CONFIG,
          atmosphere: 'obsidian',
          accent: '#4f46e5',
          radiusScale: 0.8,
          sizeBase: 36,
          headingFont: 'Albert Sans',
          bodyFont: 'Albert Sans',
          codeFont: 'JetBrains Mono',
          lipStyle: 'subtle',
          wellStyle: 'bordered',
          motion: 'crisp',
        },
        tokenOverrides: {},
        customOverrides: [],
      },
    },
    {
      id: 'preset-stone',
      name: 'Stone Editorial',
      badge: 'Quiet Workspace',
      taglineEn: 'Warm sandstone surfaces and calm teal built for reading, notes, and AI tools.',
      taglineId: 'Batu pasir hangat dan hijau toska tenang untuk ruang baca, catatan, & aplikasi AI.',
      state: {
        seed: {
          ...DEFAULT_SEED_CONFIG,
          atmosphere: 'stone',
          accent: 'teal',
          depth: 0.9,
          headingFont: 'Fraunces',
          bodyFont: 'Figtree',
          lipStyle: 'subtle',
          motion: 'calm',
        },
        tokenOverrides: {},
        customOverrides: [],
      },
    },
    {
      id: 'preset-solar',
      name: 'Solar Citrus',
      badge: 'Creative Studio',
      taglineEn: 'Golden warmth paired with vibrant tangerine accents for lively consumer apps.',
      taglineId: 'Kuning hangat berpadu oranye segar yang penuh energi untuk aplikasi kreatif.',
      state: {
        seed: {
          ...DEFAULT_SEED_CONFIG,
          atmosphere: 'butter',
          accent: 'tangerine',
          radiusScale: 1.1,
          headingFont: 'Bricolage Grotesque',
          bodyFont: 'Outfit',
          segmentedStyle: 'espresso',
        },
        tokenOverrides: {},
        customOverrides: [],
      },
    },
    {
      id: 'preset-nordic',
      name: 'Nordic Fjord',
      badge: 'Crisp Analytics',
      taglineEn: 'High-clarity porcelain, cool fjord teal, and confident Montserrat headings.',
      taglineId: 'Tampilan jernih beraksen biru-hijau tegas untuk produk finansial & analitik.',
      state: {
        seed: {
          ...DEFAULT_SEED_CONFIG,
          atmosphere: 'porcelain',
          accent: 'teal',
          radiusScale: 0.9,
          headingFont: 'Montserrat',
          bodyFont: 'Figtree',
          lipStyle: 'subtle',
          motion: 'standard',
        },
        tokenOverrides: {},
        customOverrides: [],
      },
    },
    {
      id: 'preset-crimson',
      name: 'Velvet Crimson',
      badge: 'Bold Culture',
      taglineEn: 'Soft alabaster stone paired with rich ruby buttons and literary serif titles.',
      taglineId: 'Kontras batu alabaster lembut dan tombol merah rubi yang berani namun elegan.',
      state: {
        seed: {
          ...DEFAULT_SEED_CONFIG,
          atmosphere: 'stone',
          accent: 'crimson',
          typeBase: 14.5,
          headingFont: 'Fraunces',
          bodyFont: 'Figtree',
          segmentedStyle: 'espresso',
        },
        tokenOverrides: {},
        customOverrides: [],
      },
    },
  ];
}

const HEX_3_OR_6_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

export function resolveSeedDensity(
  seed: Pick<StudioSeedConfig, 'sizeBase'>,
): MehanDensity {
  if (seed.sizeBase <= 32) return 'compact';
  if (seed.sizeBase >= 42) return 'comfortable';
  return 'standard';
}

function sanitizeAccentSeed(raw: unknown): string {
  if (typeof raw !== 'string' || raw.trim().length === 0) return 'blueberry';
  const trimmed = raw.trim();
  const preset = resolvePresetAccentId(trimmed);
  if (preset) return preset;
  if (HEX_3_OR_6_RE.test(trimmed)) return trimmed.toLowerCase();
  return 'blueberry';
}

function isWoff2Bytes(bytes: Uint8Array): boolean {
  return (
    bytes.byteLength >= 4 &&
    bytes[0] === 0x77 &&
    bytes[1] === 0x4f &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x32
  );
}

function sanitizeSeed(raw?: Partial<StudioSeedConfig>): StudioSeedConfig {
  if (!raw) return {...DEFAULT_SEED_CONFIG};
  return {
    atmosphere: isMehanAtmosphereId(raw.atmosphere)
      ? raw.atmosphere
      : 'porcelain',
    accent: sanitizeAccentSeed(raw.accent),
    depth: typeof raw.depth === 'number' ? raw.depth : DEFAULT_SEED_CONFIG.depth,
    radiusScale:
      typeof raw.radiusScale === 'number'
        ? raw.radiusScale
        : DEFAULT_SEED_CONFIG.radiusScale,
    radiusBase:
      typeof raw.radiusBase === 'number' && Number.isFinite(raw.radiusBase)
        ? raw.radiusBase
        : null,
    spacingBase:
      typeof raw.spacingBase === 'number'
        ? raw.spacingBase
        : DEFAULT_SEED_CONFIG.spacingBase,
    sizeBase:
      typeof raw.sizeBase === 'number' ? raw.sizeBase : DEFAULT_SEED_CONFIG.sizeBase,
    typeBase:
      typeof raw.typeBase === 'number' ? raw.typeBase : DEFAULT_SEED_CONFIG.typeBase,
    typeRatio:
      typeof raw.typeRatio === 'number'
        ? raw.typeRatio
        : DEFAULT_SEED_CONFIG.typeRatio,
    headingFont:
      typeof raw.headingFont === 'string' && raw.headingFont
        ? raw.headingFont
        : DEFAULT_SEED_CONFIG.headingFont,
    bodyFont:
      typeof raw.bodyFont === 'string' && raw.bodyFont
        ? raw.bodyFont
        : DEFAULT_SEED_CONFIG.bodyFont,
    codeFont:
      typeof raw.codeFont === 'string' && raw.codeFont
        ? raw.codeFont
        : DEFAULT_SEED_CONFIG.codeFont,
    motion:
      raw.motion === 'calm' || raw.motion === 'standard' || raw.motion === 'crisp'
        ? raw.motion
        : 'expressive',
    durationStep:
      typeof raw.durationStep === 'number'
        ? raw.durationStep
        : DEFAULT_SEED_CONFIG.durationStep,
    lipStyle:
      raw.lipStyle === 'subtle' || raw.lipStyle === 'flat' ? raw.lipStyle : 'candy',
    segmentedStyle: raw.segmentedStyle === 'espresso' ? 'espresso' : 'raised',
    wellStyle: raw.wellStyle === 'bordered' ? 'bordered' : 'recessed',
  };
}

export function loadPersistedStudioState(): {
  lang: StudioLang;
  mode: 'light' | 'dark';
  editorOpen: boolean;
  themeState: FullThemeEditorState;
  presets: NamedStudioPreset[];
} {
  const defaultPresets = getBuiltInPresets();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        lang: 'id',
        mode: 'light',
        editorOpen: false,
        themeState: DEFAULT_EDITOR_STATE,
        presets: defaultPresets,
      };
    }
    const parsed = JSON.parse(raw) as PersistedStudioState;
    const ts = parsed.themeState ?? {};
    const isCompactViewport =
      typeof window !== 'undefined' && window.innerWidth <= 1120;
    return {
      lang: parsed.lang === 'en' ? 'en' : 'id',
      mode: parsed.mode === 'dark' ? 'dark' : 'light',
      editorOpen: isCompactViewport ? false : Boolean(parsed.editorOpen),
      themeState: {
        seed: sanitizeSeed(ts.seed),
        tokenOverrides:
          ts.tokenOverrides && typeof ts.tokenOverrides === 'object'
            ? (ts.tokenOverrides as Record<string, string>)
            : {},
        customOverrides: Array.isArray(ts.customOverrides)
          ? ts.customOverrides
          : [],
      },
      presets: [
        ...defaultPresets,
        ...(Array.isArray(parsed.presets)
          ? parsed.presets.filter(
              p => p && !defaultPresets.some(b => b.id === p.id),
            )
          : []),
      ],
    };
  } catch {
    return {
      lang: 'id',
      mode: 'light',
      editorOpen: false,
      themeState: DEFAULT_EDITOR_STATE,
      presets: defaultPresets,
    };
  }
}

export function savePersistedStudioState(state: {
  lang: StudioLang;
  mode: 'light' | 'dark';
  editorOpen: boolean;
  themeState: FullThemeEditorState;
  presets: NamedStudioPreset[];
}): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or sandboxed file:// restrictions
  }
}

export async function copyText(text: string): Promise<boolean> {
  return copyTextSafe(text);
}

/**
 * Resets window scroll cleanly to the top of a split-pane layout (`stickyTopOffset = 72px`,
 * matching `.cat-sidebar` / `.ux-sidebar` sticky offset beneath `.studio-topbar`) whenever
 * the user switches sections after scrolling down — keeping the sticky left rail stationary
 * under the pointer while bringing the new right-pane content straight to the top.
 */
export function scrollPaneToTopIfBelow(
  el: HTMLElement | null,
  stickyTopOffset = 72,
): void {
  if (!el || typeof window === 'undefined') return;
  const docTop = el.getBoundingClientRect().top + window.scrollY;
  const targetY = Math.max(0, Math.round(docTop - stickyTopOffset));
  if (window.scrollY > targetY) {
    window.scrollTo({top: targetY, left: 0, behavior: 'instant'});
  }
}

export function downloadTextFile(
  filename: string,
  content: string,
  mime = 'text/plain',
): void {
  const blob = new Blob([content], {type: `${mime};charset=utf-8`});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadBinaryFile(
  filename: string,
  bytes: Uint8Array,
  mime = 'application/zip',
): void {
  const safeCopy = new Uint8Array(bytes.byteLength);
  safeCopy.set(bytes);
  const blob = new Blob([safeCopy], {type: mime});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function decodeBase64ToBytes(base64: string): Uint8Array {
  const bin = atob(base64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
}

/**
 * Extracts bundled WOFF2 font binaries in the browser without triggering forbidden
 * `fetch()` errors on offline `file://` (`STUDIO.html`):
 * - On `file://` (and single-file builds), decodes `data:font/woff2;base64,...` `@font-face`
 *   rules directly from `document.styleSheets` matched against `MEHAN_BUNDLED_FONT_FAMILIES`.
 * - On `http(s)://` (deployed GitHub Pages or dev server), supplements any non-inlined
 *   core/active WOFF2 slices from `./cdn/fonts/*`.
 */
export async function extractBundledFontsForBrowserZip(
  wantedFamilies: ReadonlyArray<string> = [],
): Promise<Record<string, Uint8Array>> {
  const files: Record<string, Uint8Array> = {};
  if (typeof document === 'undefined') return files;

  const wantedSet = new Set(
    [
      'bricolage grotesque',
      'figtree',
      'fraunces',
      'geist mono',
      ...wantedFamilies.map(f => f.trim().toLowerCase()),
    ].filter(Boolean),
  );
  const selectedMetas = MEHAN_BUNDLED_FONT_FAMILIES.filter(m =>
    wantedSet.has(m.family.toLowerCase()),
  );

  // 1. Offline-safe extraction from in-memory `document.styleSheets` (`data:font/woff2;base64,...`)
  try {
    for (const sheet of Array.from(document.styleSheets)) {
      let rules: CSSRuleList;
      try {
        rules = sheet.cssRules;
      } catch {
        continue;
      }
      for (const rule of Array.from(rules)) {
        const text = rule.cssText;
        if (!text.startsWith('@font-face') || !text.includes('data:font/woff2;base64,')) {
          continue;
        }
        const famMatch = /font-family:\s*['"]?([^'";]+)['"]?/i.exec(text);
        const weightMatch = /font-weight:\s*([^;}]+)/i.exec(text);
        const rangeMatch = /unicode-range:\s*([^;}]+)/i.exec(text);
        const b64Match = /data:font\/woff2;base64,([A-Za-z0-9+/=]+)/.exec(text);
        if (!famMatch || !b64Match) continue;

        const famLower = famMatch[1].trim().toLowerCase();
        const meta = selectedMetas.find(m => m.family.toLowerCase() === famLower);
        if (!meta) continue;

        const weightNorm = (weightMatch?.[1] ?? '').trim().replace(/\s+/g, ' ');
        // W3C CSSOM serializes `U+0100-02BA` without leading zeros (`U+100-2BA`), so match `U+0*100`
        const isExt = /U\+0*100\b/i.test(rangeMatch?.[1] ?? '');
        const matchedSlice =
          meta.slices.find(s => {
            const sliceIsExt = /U\+0*100\b/i.test(s.unicodeRange);
            return s.weight === weightNorm && sliceIsExt === isExt;
          }) ??
          (rangeMatch
            ? undefined
            : meta.slices.find(s => s.weight === weightNorm && !files[s.file]));
        if (matchedSlice && !files[matchedSlice.file]) {
          const decoded = decodeBase64ToBytes(b64Match[1]);
          if (isWoff2Bytes(decoded)) {
            files[matchedSlice.file] = decoded;
          }
        }
      }
    }
  } catch {
    // Ignore cross-origin stylesheet inspection limits
  }

  // 2. When served over HTTP/HTTPS (never on `file:`), fetch any remaining slices from `./cdn/fonts/`
  if (
    typeof window !== 'undefined' &&
    (window.location.protocol === 'http:' || window.location.protocol === 'https:')
  ) {
    const missingSlices = selectedMetas.flatMap(m =>
      m.slices.filter(s => !files[s.file]),
    );
    await Promise.all(
      missingSlices.map(async slice => {
        try {
          const res = await fetch(`./cdn/fonts/${slice.file}`);
          if (res.ok) {
            const buf = await res.arrayBuffer();
            const bytes = new Uint8Array(buf);
            if (isWoff2Bytes(bytes)) {
              files[slice.file] = bytes;
            }
          }
        } catch {
          // Graceful degradation if running vite dev without built `./cdn/fonts`
        }
      }),
    );
  }

  return files;
}

export async function downloadLivePortableKitZip(
  themeState: FullThemeEditorState,
  mode: 'light' | 'dark',
): Promise<void> {
  const {seed} = themeState;
  const density = resolveSeedDensity(seed);
  const fontFiles = await extractBundledFontsForBrowserZip([
    seed.headingFont,
    seed.bodyFont,
    seed.codeFont,
  ]);
  const zipBytes = generatePortableKitZip({
    ...seed,
    radiusBase: seed.radiusBase ?? undefined,
    density,
    defaultMode: mode,
    runtimePrefix: STUDIO_RUNTIME_PREFIX,
    cdnBaseUrl: STUDIO_CDN_BASE_URL,
    portableTarballUrl: GITHUB_PORTABLE_TGZ,
    fontFiles,
  });
  downloadBinaryFile(PORTABLE_KIT_ZIP_FILENAME, zipBytes, 'application/zip');
}

export function buildCliSeedFlagString(seed: StudioSeedConfig): string {
  const density = resolveSeedDensity(seed);
  const parts = [
    `--atmosphere ${seed.atmosphere}`,
    `--accent "${seed.accent}"`,
  ];
  if (density !== 'standard') parts.push(`--density ${density}`);
  if (seed.motion !== 'expressive') parts.push(`--motion ${seed.motion}`);
  if (seed.lipStyle !== 'candy') parts.push(`--lip ${seed.lipStyle}`);
  if (seed.segmentedStyle !== 'raised') {
    parts.push(`--segmented ${seed.segmentedStyle}`);
  }
  if (seed.wellStyle !== 'recessed') parts.push(`--well ${seed.wellStyle}`);
  if (seed.depth !== 1) parts.push(`--depth ${seed.depth}`);
  if (seed.radiusBase !== null) {
    parts.push(`--radius-base ${seed.radiusBase}`);
  } else if (seed.radiusScale !== 1) {
    parts.push(`--radius ${seed.radiusScale}`);
  }
  if (seed.typeBase !== 14) parts.push(`--type-base ${seed.typeBase}`);
  if (seed.typeRatio !== 1.22) parts.push(`--type-ratio ${seed.typeRatio}`);
  if (seed.sizeBase !== 36) parts.push(`--size-base ${seed.sizeBase}`);
  if (seed.spacingBase !== 4) parts.push(`--spacing-base ${seed.spacingBase}`);
  if (seed.durationStep !== 1) {
    parts.push(`--duration-step ${seed.durationStep}`);
  }
  if (seed.headingFont !== 'Bricolage Grotesque') {
    parts.push(`--heading-font "${seed.headingFont}"`);
  }
  if (seed.bodyFont !== 'Figtree') {
    parts.push(`--body-font "${seed.bodyFont}"`);
  }
  if (seed.codeFont !== 'Geist Mono') {
    parts.push(`--code-font "${seed.codeFont}"`);
  }
  return parts.join(' ');
}

export function buildPortableNpxCommand(seed: StudioSeedConfig): string {
  return `npx -y -p "${GITHUB_PORTABLE_TGZ}" mehan init . --portable ${buildCliSeedFlagString(seed)}`;
}

export function isDefaultPresetState(state: FullThemeEditorState): boolean {
  const {seed, tokenOverrides, customOverrides} = state;
  if (Object.keys(tokenOverrides).length > 0 || customOverrides.length > 0) {
    return false;
  }
  if (
    seed.atmosphere !== 'confectionery' &&
    seed.atmosphere !== 'porcelain' &&
    seed.atmosphere !== 'stone'
  ) {
    return false;
  }
  const expectedAccent =
    seed.atmosphere === 'porcelain'
      ? 'blueberry'
      : seed.atmosphere === 'stone'
        ? 'teal'
        : 'strawberry';
  return (
    seed.accent === expectedAccent &&
    seed.depth === 1 &&
    seed.radiusScale === 1 &&
    seed.radiusBase === null &&
    seed.spacingBase === 4 &&
    seed.sizeBase === 36 &&
    seed.typeBase === 14 &&
    seed.typeRatio === 1.22 &&
    seed.headingFont === 'Bricolage Grotesque' &&
    seed.bodyFont === 'Figtree' &&
    seed.codeFont === 'Geist Mono' &&
    seed.motion === 'expressive' &&
    seed.durationStep === 1 &&
    seed.lipStyle === 'candy' &&
    seed.segmentedStyle === 'raised' &&
    seed.wellStyle === 'recessed'
  );
}

export function buildReactInstallSnippet(
  state: FullThemeEditorState,
  sourceMode: InstallSourceMode,
  cssMode: InstallCssMode,
  lang: StudioLang = 'en',
): {installCmd: string; cssCode: string} {
  const {seed} = state;
  const isId = lang === 'id';
  const pkgTarget =
    sourceMode === 'local'
      ? `"../mehan-design-system/${LOCAL_ASTRYX_TGZ_REL}"`
      : sourceMode === 'npm'
        ? '@mehan/astryx'
        : `"${GITHUB_ASTRYX_TGZ}"`;
  const twFlag = cssMode === 'tailwind' ? ' --tailwind' : '';
  const srcFlag =
    sourceMode === 'local'
      ? ' --local'
      : sourceMode === 'npm'
        ? ' --npm'
        : ' --github';
  const seedFlags = buildCliSeedFlagString(seed);
  const overrideCount =
    Object.keys(state.tokenOverrides).length + state.customOverrides.length;
  const installCmd = [
    `npx -y -p "${GITHUB_PORTABLE_TGZ}" mehan init . ${seedFlags}${twFlag}${srcFlag}`,
    `pnpm add @astryxdesign/core@~0.7.17 @stylexjs/stylex@^0.19.0 lucide-react ${pkgTarget}`,
    `pnpm add -D @astryxdesign/cli@~0.7.17`,
    `pnpm exec astryx init --features agents`,
  ].join('\n');

  const isPreset = isDefaultPresetState(state);
  const slug = `mehan-${seed.atmosphere}`;
  const overrideNotice =
    overrideCount > 0
      ? [
          isId
            ? `/* + ${overrideCount} kustomisasi Theme Editor otomatis ikut tersalin di "Salin Prompt AI IDE" */`
            : `/* + ${overrideCount} active Theme Editor override(s) included automatically in "Copy AI IDE Prompt" */`,
        ]
      : [];

  const cssCode =
    cssMode === 'tailwind'
      ? [
          isId
            ? `/* src/mehan.css — Jembatan Layer Tailwind CSS v4 + Meta Astryx + Mehan */`
            : `/* src/mehan.css — Tailwind CSS v4 + Meta Astryx + Mehan Layer Bridge */`,
          `@layer reset, theme, base, astryx-base, astryx-theme, components, utilities;`,
          `@import "@astryxdesign/core/reset.css";`,
          `@import "tailwindcss";`,
          `@import "@astryxdesign/core/astryx.css";`,
          `@import "@astryxdesign/core/tailwind-theme.css";`,
          `@import "@mehan/astryx/fonts.css";`,
          ...(isPreset ? [`@import "@mehan/astryx/themes/${slug}.css";`] : []),
          `@import "@mehan/astryx/styles.css";`,
          ...overrideNotice,
        ].join('\n')
      : [
          isId
            ? `/* src/mehan.css — Urutan CSS Standar */`
            : `/* src/mehan.css — Standard CSS Cascade */`,
          `@import "@astryxdesign/core/reset.css";`,
          `@import "@astryxdesign/core/astryx.css";`,
          `@import "@mehan/astryx/fonts.css";`,
          ...(isPreset ? [`@import "@mehan/astryx/themes/${slug}.css";`] : []),
          `@import "@mehan/astryx/styles.css";`,
          ...overrideNotice,
        ].join('\n');

  return {installCmd, cssCode};
}

export function buildAgentSetupPrompt(
  state: FullThemeEditorState,
  sourceMode: InstallSourceMode,
  cssMode: InstallCssMode,
  exportedThemeTs?: string,
): string {
  const {seed} = state;
  const density = resolveSeedDensity(seed);
  const pkgTarget =
    sourceMode === 'local'
      ? `"../mehan-design-system/${LOCAL_ASTRYX_TGZ_REL}"`
      : sourceMode === 'npm'
        ? `@mehan/astryx`
        : `"${GITHUB_ASTRYX_TGZ}"`;
  const srcFlag =
    sourceMode === 'local'
      ? ' --local'
      : sourceMode === 'npm'
        ? ' --npm'
        : ' --github';
  const twFlag = cssMode === 'tailwind' ? ' --tailwind' : '';
  const seedFlags = buildCliSeedFlagString(seed);
  const accentNote = isPresetAccent(seed.accent)
    ? seed.accent
    : `${seed.accent} (custom OKLCH hex)`;
  const overrideCount =
    Object.keys(state.tokenOverrides).length + state.customOverrides.length;
  const themeOverrideBlock =
    overrideCount > 0 && exportedThemeTs
      ? `\n\nExact customized \`src/theme.ts\` (including all ${overrideCount} active token/component overrides — pass this theme object into \`<MehanProvider>\` / \`<Theme>\`):\n\`\`\`ts\n${exportedThemeTs}\n\`\`\``
      : '';

  return `Set up Mehan Design System (powered by Meta Astryx ~0.7.17) in this repository with these exact settings:
- Repository source: ${GITHUB_REPO_URL}
- Atmosphere: ${seed.atmosphere} (${density} density)
- Accent: ${accentNote}
- Tactile surface: lip=${seed.lipStyle}, segmented=${seed.segmentedStyle}, input=${seed.wellStyle}, depth=${seed.depth}
- Typography & Scale: heading="${seed.headingFont}", body="${seed.bodyFont}", base=${seed.typeBase}px, ratio=${seed.typeRatio}, sizeBase=${seed.sizeBase}px, spacingBase=${seed.spacingBase}px
- Motion: ${seed.motion} (${seed.durationStep}x)
- Custom token/component overrides: ${overrideCount}
- CSS stack: ${cssMode === 'tailwind' ? 'Tailwind CSS v4 (@layer bridge + @astryxdesign/core/tailwind-theme.css)' : 'Plain CSS'}

Steps to execute (zero local clone required):
1. Auto-scaffold \`MehanProvider.tsx\`, \`mehan.css\`, and AI compliance rules (\`.agents/rules/mehan-design-system.md\`, \`AGENTS.md\`, \`CLAUDE.md\`):
   \`npx -y -p "${GITHUB_PORTABLE_TGZ}" mehan init . ${seedFlags}${twFlag}${srcFlag}\`
2. Install packages directly from the evergreen GitHub release tarball (requires Node.js >= 22.13 & React >= 19):
   \`pnpm add @astryxdesign/core@~0.7.17 @stylexjs/stylex@^0.19.0 lucide-react ${pkgTarget}\`
   \`pnpm add -D @astryxdesign/cli@~0.7.17\`
   \`pnpm exec astryx init --features agents\`
3. Wrap the root application in \`<MehanProvider>\` and include \`MEHAN_THEME_INIT_SCRIPT\` (exported from \`@mehan/astryx\`) in \`<head>\` if using Next.js / SSR to prevent dark-mode FOUC.
4. Read all 7 Mehan UX, Copywriting, Spatial Hierarchy & Runtime Hook guides before building screens: \`pnpm exec astryx docs mehan-design-rules\`, \`mehan-ux-complexity\`, \`mehan-copy-and-states\`, \`mehan-ergonomics-and-motion\`, \`mehan-forms-and-i18n\`, \`mehan-page-archetypes\`, and \`mehan-runtime-hooks\`.
5. Use \`@astryxdesign/core\`'s WAI-ARIA primitives alongside \`@${STUDIO_RUNTIME_PREFIX}/astryx\`'s ${MEHAN_ASTRYX_CATALOG.length} universal extension components (${MEHAN_ASTRYX_CATALOG.map(c => `\`${c.name}\``).join(', ')}). Enforce zero-tolerance component governance, Practical UX & Interface Writing (visible labels + concrete example \`placeholder\`s on free-text fields, specific \`Verb + Noun\` Sentence-case CTAs with zero \`Submit\`/\`OK\`/bare \`Save\` on create modals, *Reward early, punish late* validation, and proportional 3-tier confirmation), flow-safe \`Preserve-or-Compress\` UX, broad mobile-to-desktop responsiveness (\`< 768px\` stacking, \`<= 240px\` sticky ceiling, \`>= 44px\` touch + \`16px\` coarse-pointer inputs, \`0px\` overflow), explicit \`data-mehan-custom="<reason>"\` on bespoke token-derived widgets, and \`@${STUDIO_RUNTIME_PREFIX}/astryx/eslint\` when ESLint is installed. Verify \`npx -y -p "${GITHUB_PORTABLE_TGZ}" mehan doctor .\` passes with 0 compliance issues.${themeOverrideBlock}`;
}

export function buildThemeCommitPrompt(exportedThemeTs: string): string {
  return `Inside the mehan-design-system repository, update the default studio/preset theme configuration to match my customized Theme Editor setup:

\`\`\`ts
${exportedThemeTs}
\`\`\`

Then run \`pnpm verify\` so all packages, \`apps/studio/dist/cdn/\`, \`release/\` tarballs & AI Kit, and \`STUDIO.html\` are rebuilt and verified across all 6 quality gates (0 errors, 0 warnings, 0 axe contrast violations).`;
}

export function buildAstryxUpgradePrompt(): string {
  return `Inside the mehan-design-system repository, check if a newer version of @astryxdesign/core and @astryxdesign/cli is available on npm:
1. Inspect the changelog and new \`astryx theme targets\` in a clean branch.
2. Bump \`@astryxdesign/core\`, \`@astryxdesign/cli\`, \`@astryxdesign/build\`, and \`@astryxdesign/theme-neutral\` in root \`package.json\`, \`packages/astryx/package.json\`, and \`apps/studio/package.json\`.
3. Run \`pnpm install && pnpm verify\` (including \`astryx integration check --strict --next\`, \`astryx integration verify\`, Vitest optical depth, and Playwright + axe contrast gates).
4. Only keep the upgrade if all 6 gates pass with 0 errors and 0 visual regressions; then rebuild \`release/\`, \`apps/studio/dist/cdn/\`, and \`STUDIO.html\`.`;
}

export function buildScopeSwitchPrompt(targetScope: string): string {
  const clean = targetScope.startsWith('@') ? targetScope : `@${targetScope}`;
  return `Inside the mehan-design-system repository, switch the npm package scope to \`${clean}\`:
1. Run \`node bin/mehan.mjs set-scope ${clean}\`.
2. Run \`pnpm install && pnpm verify\` so all manifests, imports, \`apps/studio/dist/cdn/\` runtime, \`release/\` tarballs, and \`STUDIO.html\` are rebuilt and verified cleanly.`;
}
