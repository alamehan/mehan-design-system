/**
 * Browser-pure SIL Open Font License 1.1 (`OFL-1.1`) WOFF2 `@font-face` generator
 * for `@mehan/portable`. Zero Node.js built-ins so Vite/Rollup/browser bundles
 * import `@mehan/portable` cleanly without `node:fs` or `node:path` stubs.
 */

export interface BundledFontFaceSlice {
  readonly file: string;
  readonly weight: string;
  readonly unicodeRange: string;
}

export interface BundledFontFamilyMeta {
  readonly family: string;
  readonly copyright: string;
  readonly licenseFile: string;
  readonly slices: readonly BundledFontFaceSlice[];
}

const RANGE_LATIN_FULL =
  'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
const RANGE_LATIN_EXT_FULL =
  'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF';
const RANGE_LATIN_STD =
  'U+0000-00FF,U+0131,U+0152-0153,U+2000-206F,U+20AC,U+2122,U+FEFF,U+FFFD';
const RANGE_LATIN_EXT_STD =
  'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1E00-1EFF';

function buildStaticWeights(
  slug: string,
  weights: readonly string[],
  extRange = RANGE_LATIN_EXT_STD,
  latRange = RANGE_LATIN_STD,
): BundledFontFaceSlice[] {
  const out: BundledFontFaceSlice[] = [];
  for (const w of weights) {
    out.push(
      {
        file: `${slug}-latin-ext-${w}-normal.woff2`,
        weight: w,
        unicodeRange: extRange,
      },
      {
        file: `${slug}-latin-${w}-normal.woff2`,
        weight: w,
        unicodeRange: latRange,
      },
    );
  }
  return out;
}

export const MEHAN_BUNDLED_FONT_FAMILIES: readonly BundledFontFamilyMeta[] = [
  {
    family: 'Bricolage Grotesque',
    copyright: 'Copyright (c) Mathieu Triay',
    licenseFile: 'LICENSE-Bricolage-Grotesque.txt',
    slices: [
      {
        file: 'bricolage-grotesque-latin-ext-opsz-normal.woff2',
        weight: '200 800',
        unicodeRange: RANGE_LATIN_EXT_FULL,
      },
      {
        file: 'bricolage-grotesque-latin-opsz-normal.woff2',
        weight: '200 800',
        unicodeRange: RANGE_LATIN_FULL,
      },
    ],
  },
  {
    family: 'Figtree',
    copyright: 'Copyright (c) Erik Kennedy',
    licenseFile: 'LICENSE-Figtree.txt',
    slices: [
      {
        file: 'figtree-latin-ext-wght-normal.woff2',
        weight: '300 900',
        unicodeRange: RANGE_LATIN_EXT_FULL,
      },
      {
        file: 'figtree-latin-wght-normal.woff2',
        weight: '300 900',
        unicodeRange: RANGE_LATIN_FULL,
      },
    ],
  },
  {
    family: 'Albert Sans',
    copyright: 'Copyright (c) Andreas Rasmussen',
    licenseFile: 'albert-sans.LICENSE.txt',
    slices: buildStaticWeights('albert-sans', ['400', '500', '600', '700']),
  },
  {
    family: 'Outfit',
    copyright: 'Copyright (c) Outfit.io / Rodrigo Fuenzalida',
    licenseFile: 'outfit.LICENSE.txt',
    slices: buildStaticWeights('outfit', ['400', '500', '600', '700']),
  },
  {
    family: 'Poppins',
    copyright: 'Copyright (c) Indian Type Foundry',
    licenseFile: 'poppins.LICENSE.txt',
    slices: buildStaticWeights('poppins', ['400', '500', '600', '700']),
  },
  {
    family: 'Montserrat',
    copyright: 'Copyright (c) Julieta Ulanovsky',
    licenseFile: 'montserrat.LICENSE.txt',
    slices: buildStaticWeights('montserrat', ['400', '500', '600', '700']),
  },
  {
    family: 'Fraunces',
    copyright: 'Copyright (c) Undercase Type',
    licenseFile: 'fraunces.LICENSE.txt',
    slices: [
      {
        file: 'fraunces-latin-ext-opsz-normal.woff2',
        weight: '200 800',
        unicodeRange: RANGE_LATIN_EXT_STD,
      },
      {
        file: 'fraunces-latin-opsz-normal.woff2',
        weight: '200 800',
        unicodeRange: RANGE_LATIN_STD,
      },
    ],
  },
  {
    family: 'Crimson Text',
    copyright: 'Copyright (c) Sebastian Kosch',
    licenseFile: 'crimson-text.LICENSE.txt',
    slices: buildStaticWeights('crimson-text', ['400', '600', '700']),
  },
  {
    family: 'Geist Mono',
    copyright: 'Copyright (c) Vercel, Inc.',
    licenseFile: 'LICENSE-Geist-Mono.txt',
    slices: buildStaticWeights(
      'geist-mono',
      ['400', '500', '600', '700'],
      RANGE_LATIN_EXT_FULL,
      RANGE_LATIN_FULL,
    ),
  },
  {
    family: 'JetBrains Mono',
    copyright: 'Copyright (c) JetBrains s.r.o.',
    licenseFile: 'jetbrains-mono.LICENSE.txt',
    slices: buildStaticWeights('jetbrains-mono', ['400', '500', '600', '700']),
  },
];

export interface GeneratePortableFontsCssOptions {
  /** Base path or URL containing the `.woff2` files (without trailing slash). @default './fonts' */
  fontBaseUrl?: string;
  /** Optional subset of font family names to emit (defaults to all 10 bundled families). */
  families?: ReadonlyArray<string>;
  /**
   * Optional pre-loaded `filename -> data:font/woff2;base64,...` map populated by
   * a Node CLI caller (`bin/mehan.mjs init --portable --embed-fonts`) so `@mehan/portable`
   * itself remains 100% browser-pure.
   */
  embeddedFontDataUris?: Readonly<Record<string, string>>;
}

export function generatePortableFontsCss(
  options: GeneratePortableFontsCssOptions = {},
): string {
  const baseUrl = (options.fontBaseUrl ?? './fonts').replace(/\/+$/, '');
  const wanted =
    options.families && options.families.length > 0
      ? new Set(options.families.map(f => f.trim().toLowerCase()))
      : null;

  const selected = MEHAN_BUNDLED_FONT_FAMILIES.filter(meta =>
    wanted ? wanted.has(meta.family.toLowerCase()) : true,
  );
  const activeList = selected.length > 0 ? selected : MEHAN_BUNDLED_FONT_FAMILIES;

  const attributionLines = activeList.map(
    m => ` * - ${m.family}: ${m.copyright} — SIL Open Font License 1.1 (OFL-1.1, see ${m.licenseFile})`,
  );

  const blocks: string[] = [
    [
      '/*!',
      ' * Mehan Design System — Self-Hosted Typefaces (SIL Open Font License 1.1 / OFL-1.1)',
      ' * Note: Bundled font binaries/data URIs are licensed under SIL OFL-1.1 (distinct from the MIT code license):',
      ...attributionLines,
      ' */',
    ].join('\n'),
  ];

  for (const meta of activeList) {
    for (const slice of meta.slices) {
      const srcUri =
        options.embeddedFontDataUris?.[slice.file] ?? `${baseUrl}/${slice.file}`;
      blocks.push(
        `@font-face{font-family:'${meta.family}';font-style:normal;font-display:swap;font-weight:${slice.weight};src:url('${srcUri}') format('woff2');unicode-range:${slice.unicodeRange}}`,
      );
    }
  }

  return blocks.join('\n');
}
