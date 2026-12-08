/**
 * Browser-pure SIL Open Font License 1.1 (`OFL-1.1`) WOFF2 `@font-face` generator,
 * license text builder, and Google Fonts CSS2 progressive link builder for `@mehan/portable`.
 * Zero Node.js built-ins so Vite/Rollup/browser bundles import `@mehan/portable` cleanly.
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
  /** Valid Google Fonts CSS2 `family=...` query parameter (accounting for variable vs static axes). */
  readonly googleFontsCss2Spec: string;
  readonly slices: readonly BundledFontFaceSlice[];
}

const SIL_OFL_1_1_BODY = `This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
https://openfontlicense.org


-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded,
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.
`;

export function buildBundledFontLicenseText(
  meta: Pick<BundledFontFamilyMeta, 'family' | 'copyright'>,
): string {
  return `${meta.copyright} (${meta.family})\n\n${SIL_OFL_1_1_BODY}`;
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
    googleFontsCss2Spec: 'family=Bricolage+Grotesque:opsz,wght@12..96,200..800',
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
    googleFontsCss2Spec: 'family=Figtree:wght@300..900',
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
    googleFontsCss2Spec: 'family=Albert+Sans:wght@400..700',
    slices: buildStaticWeights('albert-sans', ['400', '500', '600', '700']),
  },
  {
    family: 'Outfit',
    copyright: 'Copyright (c) Outfit.io / Rodrigo Fuenzalida',
    licenseFile: 'outfit.LICENSE.txt',
    googleFontsCss2Spec: 'family=Outfit:wght@400..700',
    slices: buildStaticWeights('outfit', ['400', '500', '600', '700']),
  },
  {
    family: 'Poppins',
    copyright: 'Copyright (c) Indian Type Foundry',
    licenseFile: 'poppins.LICENSE.txt',
    googleFontsCss2Spec: 'family=Poppins:wght@400;500;600;700',
    slices: buildStaticWeights('poppins', ['400', '500', '600', '700']),
  },
  {
    family: 'Montserrat',
    copyright: 'Copyright (c) Julieta Ulanovsky',
    licenseFile: 'montserrat.LICENSE.txt',
    googleFontsCss2Spec: 'family=Montserrat:wght@400..700',
    slices: buildStaticWeights('montserrat', ['400', '500', '600', '700']),
  },
  {
    family: 'Fraunces',
    copyright: 'Copyright (c) Undercase Type',
    licenseFile: 'fraunces.LICENSE.txt',
    googleFontsCss2Spec: 'family=Fraunces:opsz,wght@9..144,200..800',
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
    googleFontsCss2Spec: 'family=Crimson+Text:wght@400;600;700',
    slices: buildStaticWeights('crimson-text', ['400', '600', '700']),
  },
  {
    family: 'Geist Mono',
    copyright: 'Copyright (c) Vercel, Inc.',
    licenseFile: 'LICENSE-Geist-Mono.txt',
    googleFontsCss2Spec: 'family=Geist+Mono:wght@400..700',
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
    googleFontsCss2Spec: 'family=JetBrains+Mono:wght@400..700',
    slices: buildStaticWeights('jetbrains-mono', ['400', '500', '600', '700']),
  },
];

/**
 * Builds a deduplicated, valid Google Fonts CSS2 stylesheet URL for the known
 * bundled Mehan typefaces (accounting for static vs variable axis specifications).
 * Unknown custom font names are skipped safely; returns `null` if none match.
 */
export function buildGoogleFontsCss2Url(
  families: ReadonlyArray<string>,
): string | null {
  const seen = new Set<string>();
  const specs: string[] = [];
  for (const rawName of families) {
    const key = String(rawName || '')
      .trim()
      .toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    const meta = MEHAN_BUNDLED_FONT_FAMILIES.find(
      m => m.family.toLowerCase() === key,
    );
    if (meta) {
      specs.push(meta.googleFontsCss2Spec);
    }
  }
  if (specs.length === 0) return null;
  return `https://fonts.googleapis.com/css2?${specs.join('&')}&display=swap`;
}

export interface GeneratePortableFontsCssOptions {
  /** Base path or URL containing the `.woff2` files (without trailing slash). @default './fonts' */
  fontBaseUrl?: string;
  /** Optional subset of font family names to emit (defaults to all 10 bundled families). */
  families?: ReadonlyArray<string>;
  /**
   * Optional allowlist of available `.woff2` filenames (used when browser-generated `.zip`
   * exports extract only the subset of WOFF2 binaries currently loaded on `file://`,
   * guaranteeing zero broken `@font-face` URLs).
   */
  availableFiles?: ReadonlyArray<string>;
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
  const availableSet =
    options.availableFiles && options.availableFiles.length > 0
      ? new Set(options.availableFiles)
      : null;

  const selected = MEHAN_BUNDLED_FONT_FAMILIES.filter(meta =>
    wanted ? wanted.has(meta.family.toLowerCase()) : true,
  );
  const candidateList =
    selected.length > 0 ? selected : MEHAN_BUNDLED_FONT_FAMILIES;
  const activeList = availableSet
    ? candidateList.filter(meta =>
        meta.slices.some(slice => availableSet.has(slice.file)),
      )
    : candidateList;

  const attributionLines = activeList.map(
    m =>
      ` * - ${m.family}: ${m.copyright} — SIL Open Font License 1.1 (OFL-1.1, see ${m.licenseFile})`,
  );

  const blocks: string[] = [
    [
      '/*!',
      ' * Mehan Design System — Self-Hosted Typefaces (SIL Open Font License 1.1 / OFL-1.1)',
      ' * Note: Bundled font binaries/data URIs are licensed under SIL OFL-1.1 (distinct from the MIT code license):',
      ...(attributionLines.length > 0
        ? attributionLines
        : [' * - System font fallback active (no local WOFF2 slices bundled in this export).']),
      ' */',
    ].join('\n'),
  ];

  for (const meta of activeList) {
    for (const slice of meta.slices) {
      if (availableSet && !availableSet.has(slice.file)) continue;
      const srcUri =
        options.embeddedFontDataUris?.[slice.file] ?? `${baseUrl}/${slice.file}`;
      blocks.push(
        `@font-face{font-family:'${meta.family}';font-style:normal;font-display:swap;font-weight:${slice.weight};src:url('${srcUri}') format('woff2');unicode-range:${slice.unicodeRange}}`,
      );
    }
  }

  return blocks.join('\n');
}
