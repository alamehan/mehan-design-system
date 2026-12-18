import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {
  MEHAN_ACCENT_ALIASES,
  MEHAN_ACCENT_PRESETS,
  MEHAN_ATMOSPHERES,
  contrastRatio,
  exportW3cDesignTokens,
  hexToOklch,
  relativeLuminance,
  resolveMehanDna,
  resolvePresetAccentId,
  type MehanAtmosphereId,
  type MehanPresetAccentId,
} from '@mehan/dna';
import {createMehanTheme} from '@mehan/astryx/dna';
import {MEHAN_THEME_INIT_SCRIPT, Rating, SplitButton} from '@mehan/astryx';
import {
  KNOWN_PORTABLE_CLASSES,
  MEHAN_ASTRYX_CATALOG,
  MEHAN_PORTABLE_RUNTIME_MIN_JS,
  buildConsumerAgentRulesMarkdown,
  buildGoogleFontsCss2Url,
  generateAiPrototypeKit,
  generateChatAiZipPrompt,
  generateOfflineAiPrototypeKit,
  generatePortableCss,
  generatePortableKitZip,
  generatePortableReferenceHtml,
  listZipEntryPaths,
  readZipArchive,
  sanitizeAppIdea,
} from '@mehan/portable';
import {
  DEFAULT_SEED_CONFIG,
  exportCreateMehanThemeTs,
  exportPureAstryxDefineThemeTs,
  parseImportedThemeText,
  type FullThemeEditorState,
} from '../../apps/studio/src/theme-editor/themeEditorModel';

describe('@mehan/dna optical depth, silky button physics & WCAG AA contrast laws', () => {
  const atmospheres = Object.keys(MEHAN_ATMOSPHERES) as MehanAtmosphereId[];
  const accents = Object.keys(MEHAN_ACCENT_PRESETS) as MehanPresetAccentId[];

  for (const atmId of atmospheres) {
    it(`enforces strictly monotonic Dark Mode luminance order in "${atmId}"`, () => {
      const D = MEHAN_ATMOSPHERES[atmId].dark;
      const lum = (hex: string) => relativeLuminance(hex);

      expect(lum(D.socket)).toBeLessThan(lum(D.well));
      expect(lum(D.well)).toBeLessThan(lum(D.paper));
      expect(lum(D.paper)).toBeLessThan(lum(D.tray));
      expect(lum(D.tray)).toBeLessThan(lum(D.surface));
      expect(lum(D.surface)).toBeLessThan(lum(D.raisedBottom));
      expect(lum(D.raisedBottom)).toBeLessThan(lum(D.raisedTop));
    });

    it(`clears WCAG AA (>= 4.5:1) for ink, ink2, and ink3 across Light & Dark in "${atmId}"`, () => {
      const {light, dark} = MEHAN_ATMOSPHERES[atmId];
      expect(contrastRatio(light.ink, light.surface)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(light.ink2, light.surface)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(light.ink3, light.well)).toBeGreaterThanOrEqual(4.5);

      expect(contrastRatio(dark.ink, dark.surface)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(dark.ink2, dark.surface)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(dark.ink3, dark.surface)).toBeGreaterThanOrEqual(4.5);
    });

    it(`enforces WCAG 1.4.11 >= 3:1 non-text contrast on all 10 categorical borders in "${atmId}"`, () => {
      const dna = resolveMehanDna({name: `cat-${atmId}`, atmosphere: atmId});
      for (const ramp of Object.values(dna.categorical)) {
        expect(
          contrastRatio(ramp.borderLight, dna.atmosphere.light.surface),
        ).toBeGreaterThanOrEqual(3);
        expect(
          contrastRatio(ramp.borderDark, dna.atmosphere.dark.surface),
        ).toBeGreaterThanOrEqual(3);
      }
      for (const st of Object.values(dna.statuses)) {
        expect(contrastRatio(st.onSolid[0], st.solid[0])).toBeGreaterThanOrEqual(4.5);
        expect(contrastRatio(st.onSolid[1], st.solid[1])).toBeGreaterThanOrEqual(4.5);
      }
    });
  }

  for (const accId of accents) {
    it(`solves WCAG AA (>= 4.5:1) contrast and smooth perceptual button lip for "${accId}"`, () => {
      const dna = resolveMehanDna({
        name: `test-${accId}`,
        atmosphere: 'confectionery',
        accent: accId,
      });
      expect(
        contrastRatio(dna.accent.onAccentLight, dna.accent.accentLight),
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrastRatio(dna.accent.onAccentDark, dna.accent.accentDark),
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrastRatio(dna.accent.textLight, dna.atmosphere.light.well),
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrastRatio(dna.accent.textDark, dna.atmosphere.dark.surface),
      ).toBeGreaterThanOrEqual(4.5);

      // Button lip MUST stay perceptually close to the face (no harsh dark cliff)
      const faceL = hexToOklch(dna.accent.accentLight).l;
      const lipL = hexToOklch(dna.accent.buttonLip).l;
      expect(faceL - lipL).toBeGreaterThan(0.03);
      expect(faceL - lipL).toBeLessThan(0.14);
    });
  }

  it('auto-corrects arbitrary pale or ultra-dark custom hex seeds to WCAG AA', () => {
    for (const customHex of ['#ffd84d', '#67e8f9', '#111827', '#ec4899']) {
      const dna = resolveMehanDna({
        name: 'custom-brand',
        atmosphere: 'porcelain',
        accent: customHex,
      });
      expect(
        contrastRatio(dna.accent.onAccentLight, dna.accent.accentLight),
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrastRatio(dna.accent.textLight, dna.atmosphere.light.surface),
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrastRatio(dna.accent.textDark, dna.atmosphere.dark.surface),
      ).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('supports compact density, calm motion, W3C DTCG export, and Portable UX kits', () => {
    const theme = createMehanTheme({
      name: 'mehan-compact-calm',
      atmosphere: 'stone',
      accent: '#7c3aed',
      density: 'compact',
      motion: 'calm',
    });
    expect(theme.name).toBe('mehan-compact-calm');
    expect(theme.tokens['--size-element-md']).toBe('32px');
    expect(theme.tokens['--color-background-inverted']).toMatch(/light-dark\(#/);

    const w3c = exportW3cDesignTokens({
      name: 'mehan-figma',
      atmosphere: 'confectionery',
      accent: 'strawberry',
    });
    expect(w3c.$metadata.density).toBe('standard');
    expect(w3c.color.light.accentSolid.$type).toBe('color');

    const css = generatePortableCss();
    expect(css).toContain('data-atmosphere="confectionery"');
    expect(css).toContain('.mh-btn-danger');

    const kit = generateAiPrototypeKit({
      atmosphere: 'confectionery',
      accent: 'blueberry',
      density: 'compact',
      motion: 'calm',
    });
    expect(kit).toContain('Mehan Spatial, UX & Copywriting Standards');
    expect(kit).toContain('"density": "compact"');
    expect(kit).toContain('"motion": "calm"');

    const offlineKit = generateOfflineAiPrototypeKit({
      atmosphere: 'confectionery',
      accent: 'blueberry',
      density: 'compact',
      motion: 'calm',
    });
    expect(offlineKit).toContain('Visual Surfaces, Closed Vocabulary, UX Writing & Responsive Laws');
    expect(offlineKit).toContain('Closed Vocabulary — Never Invent Utility Classes');
    expect(offlineKit).toContain('https://fonts.googleapis.com/css2?');
    expect(offlineKit).toContain('data-density="compact"');
    expect(MEHAN_PORTABLE_RUNTIME_MIN_JS).not.toMatch(/<\/script/i);
    expect(KNOWN_PORTABLE_CLASSES).toContain('mh-studio-shell');
    expect(KNOWN_PORTABLE_CLASSES).toContain('mh-theme-toggle');
  });

  it('supports Shotcandy 1:1 Espresso segmented pills, lip/well modes, data viz tokens, and unrestricted Astryx overrides', () => {
    const shotcandyTheme = createMehanTheme({
      name: 'shotcandy-open',
      atmosphere: 'confectionery',
      accent: 'strawberry',
      typeBase: 13.5,
      sizeBase: 32,
      lipStyle: 'subtle',
      segmentedStyle: 'espresso',
      wellStyle: 'bordered',
      motion: 'crisp',
      durationStep: 1.25,
      tokens: {
        '--radius-page': '28px',
      },
      components: {
        card: {
          base: {
            borderRadius: '24px',
          },
        },
      },
    });

    expect(shotcandyTheme.tokens['--size-element-md']).toBe('32px');
    expect(shotcandyTheme.tokens['--radius-page']).toBe('28px');
    expect(shotcandyTheme.tokens['--color-data-categorical-blue']).toMatch(
      /light-dark\(#/,
    );
    expect(shotcandyTheme.tokens['--color-data-neutral']).toMatch(/light-dark\(#/);

    const portableEspresso = generatePortableCss({
      name: 'shotcandy-portable',
      atmosphere: 'confectionery',
      segmentedStyle: 'espresso',
      typeBase: 13.5,
      lipStyle: 'flat',
      headingFont: 'Fraunces',
      bodyFont: 'Albert Sans',
      codeFont: 'JetBrains Mono',
    });
    expect(portableEspresso).toContain('--mh-font-base:13.5px');
    expect(portableEspresso).toContain('--mh-lip-pad:0px');
    expect(portableEspresso).toContain('--mh-seg-active-bg:#261b16');
    expect(portableEspresso).toContain('--mh-font-display:"Fraunces"');
    expect(portableEspresso).toContain('--mh-font-body:"Albert Sans"');
    expect(portableEspresso).toContain('--mh-font-mono:"JetBrains Mono"');
    expect(portableEspresso).toContain('padding-bottom:var(--mh-lip-pad,3px)');
    expect(portableEspresso).not.toContain('text-transform:uppercase');

    const stoneDefault = resolveMehanDna({
      name: 'stone-default',
      atmosphere: 'stone',
    });
    expect(stoneDefault.accent.name).toBe('Teal');

    const w3cCustom = exportW3cDesignTokens({
      name: 'shotcandy-figma',
      atmosphere: 'confectionery',
      headingFont: 'Georgia',
      bodyFont: 'Inter',
      codeFont: 'JetBrains Mono',
      typeBase: 13.5,
      segmentedStyle: 'espresso',
      lipStyle: 'subtle',
    });
    expect(w3cCustom.fontFamily.display.$value).toBe('Georgia');
    expect(w3cCustom.fontFamily.body.$value).toBe('Inter');
    expect(w3cCustom.fontFamily.mono.$value).toBe('JetBrains Mono');
    expect(w3cCustom.dimension.typeBase.$value).toBe('13.5px');
    expect(w3cCustom.$metadata.segmentedStyle).toBe('espresso');

    const aiKitEspresso = generateAiPrototypeKit({
      atmosphere: 'confectionery',
      segmentedStyle: 'espresso',
      typeBase: 13.5,
      lipStyle: 'flat',
    });
    expect(aiKitEspresso).toContain('"typeBase": 13.5');
    expect(aiKitEspresso).toContain('"lipStyle": "flat"');
    expect(aiKitEspresso).toContain('"segmentedStyle": "espresso"');

    const offlineAiKitEspresso = generateOfflineAiPrototypeKit({
      atmosphere: 'confectionery',
      segmentedStyle: 'espresso',
      typeBase: 13.5,
      lipStyle: 'flat',
    });
    expect(offlineAiKitEspresso).toContain('--mh-font-base:13.5px');
    expect(offlineAiKitEspresso).toContain('--mh-lip-pad:0px');
    expect(offlineAiKitEspresso).toContain('--mh-seg-active-bg:#261b16');
    expect(MEHAN_THEME_INIT_SCRIPT).toContain('data-theme');
  });

  it('round-trips Studio JSON, createMehanTheme (.ts), and Astryx defineTheme (.ts) cleanly', () => {
    const fallback: FullThemeEditorState = {
      seed: {...DEFAULT_SEED_CONFIG},
      tokenOverrides: {},
      customOverrides: [],
    };

    // 1. Pure seed customization (0 raw token overrides!) exported as createMehanTheme (.ts)
    const pureSeedState: FullThemeEditorState = {
      seed: {
        ...DEFAULT_SEED_CONFIG,
        atmosphere: 'stone',
        accent: '#7c3aed',
        lipStyle: 'subtle',
        segmentedStyle: 'espresso',
        wellStyle: 'bordered',
        headingFont: 'Fraunces',
        bodyFont: 'Outfit',
        codeFont: 'JetBrains Mono',
        typeBase: 15,
        typeRatio: 1.25,
        spacingBase: 5,
        radiusBase: 6,
        sizeBase: 40,
        motion: 'calm',
        durationStep: 1.25,
        depth: 0.85,
      },
      tokenOverrides: {},
      customOverrides: [
        {
          id: 'ov-1',
          component: 'button',
          property: 'borderRadius',
          value: '999px',
        },
      ],
    };

    const mehanTs = exportCreateMehanThemeTs(pureSeedState, 'editorialStone');
    const reimportedMehan = parseImportedThemeText(mehanTs, fallback);
    expect(reimportedMehan.seed.atmosphere).toBe('stone');
    expect(reimportedMehan.seed.accent).toBe('#7c3aed');
    expect(reimportedMehan.seed.lipStyle).toBe('subtle');
    expect(reimportedMehan.seed.segmentedStyle).toBe('espresso');
    expect(reimportedMehan.seed.wellStyle).toBe('bordered');
    expect(reimportedMehan.seed.headingFont).toBe('Fraunces');
    expect(reimportedMehan.seed.bodyFont).toBe('Outfit');
    expect(reimportedMehan.seed.codeFont).toBe('JetBrains Mono');
    expect(reimportedMehan.seed.typeBase).toBe(15);
    expect(reimportedMehan.seed.radiusBase).toBe(6);
    expect(reimportedMehan.customOverrides).toContainEqual(
      expect.objectContaining({
        component: 'button',
        property: 'borderRadius',
        value: '999px',
      }),
    );

    // 2. Pure Astryx defineTheme (.ts) export includes `components` and imports cleanly
    const astryxTs = exportPureAstryxDefineThemeTs(pureSeedState, 'astryxStone');
    expect(astryxTs).toContain('components:');
    const reimportedAstryx = parseImportedThemeText(astryxTs, fallback);
    expect(reimportedAstryx.seed.typeBase).toBe(15);
    expect(reimportedAstryx.seed.typeRatio).toBe(1.25);

    // 3. Studio JSON roundtrip + human/LLM accent alias normalization
    const reimportedJson = parseImportedThemeText(
      JSON.stringify(pureSeedState),
      fallback,
    );
    expect(reimportedJson.seed).toEqual(pureSeedState.seed);

    const aliasedImport = parseImportedThemeText(
      JSON.stringify({seed: {atmosphere: 'porcelain', accent: 'Royal'}}),
      fallback,
    );
    expect(aliasedImport.seed.accent).toBe('blueberry');
  });

  it('resolves human/LLM accent aliases, static vs variable Google Fonts specs, and deterministic PKZIP archives', () => {
    expect(Object.keys(MEHAN_ACCENT_ALIASES).length).toBeGreaterThanOrEqual(20);
    expect(resolvePresetAccentId('royal')).toBe('blueberry');
    expect(resolvePresetAccentId('  Royal  ')).toBe('blueberry');
    expect(resolvePresetAccentId('Blueberry')).toBe('blueberry');
    expect(resolvePresetAccentId('cherry')).toBe('strawberry');
    expect(resolvePresetAccentId('EMERALD')).toBe('mint');
    expect(resolvePresetAccentId('iris')).toBe('grape');
    expect(resolvePresetAccentId('terracotta')).toBe('tangerine');
    expect(resolvePresetAccentId('#2563eb')).toBeNull();

    const royalDna = resolveMehanDna({
      name: 'alias-test',
      atmosphere: 'porcelain',
      accent: 'Royal',
    });
    const blueberryDna = resolveMehanDna({
      name: 'canonical-test',
      atmosphere: 'porcelain',
      accent: 'blueberry',
    });
    expect(royalDna.accent.seed).toBe(blueberryDna.accent.seed);
    expect(royalDna.accent.id).toBe('blueberry');

    const fullCss = generatePortableCss();
    expect(fullCss).toContain(':root[data-accent="royal"]');
    expect(fullCss).toContain(':root[data-theme="dark"][data-accent="emerald"]');

    const standardSeedCss = generatePortableCss({
      name: 's1',
      atmosphere: 'porcelain',
    });
    const explicitOnlyCss = generatePortableCss({
      name: 's1',
      atmosphere: 'porcelain',
      explicitThemeAttrOnly: true,
    });
    expect(explicitOnlyCss.length).toBeLessThan(standardSeedCss.length - 3000);

    // Static vs variable Google Fonts CSS2 query specs
    const gUrl = buildGoogleFontsCss2Url([
      'Poppins',
      'Poppins',
      'Crimson Text',
      'Bricolage Grotesque',
      'Unknown Custom Font',
    ]);
    expect(gUrl).toContain('family=Poppins:wght@400;500;600;700');
    expect(gUrl).toContain('family=Crimson+Text:wght@400;600;700');
    expect(gUrl).toContain('family=Bricolage+Grotesque:opsz,wght@12..96,200..800');
    expect(gUrl).not.toContain('Unknown');
    expect(buildGoogleFontsCss2Url(['System UI'])).toBeNull();

    // Deterministic PKZIP archive + automatic SIL OFL-1.1 license synthesis
    const fakeWoff = new Uint8Array([0x77, 0x4f, 0x46, 0x32, 0x00, 0x01]);
    const zipA = generatePortableKitZip({
      atmosphere: 'stone',
      accent: 'emerald',
      defaultMode: 'dark',
      fontFiles: {
        'figtree-latin-wght-normal.woff2': fakeWoff,
      },
    });
    const zipB = generatePortableKitZip({
      atmosphere: 'stone',
      accent: 'emerald',
      defaultMode: 'dark',
      fontFiles: {
        'figtree-latin-wght-normal.woff2': fakeWoff,
      },
    });
    expect(zipA[0]).toBe(0x50); // 'P'
    expect(zipA[1]).toBe(0x4b); // 'K'
    expect(Buffer.from(zipA).equals(Buffer.from(zipB))).toBe(true);

    const entryPaths = listZipEntryPaths(zipA);
    for (const expectedPath of [
      'PROMPT-CHAT-AI.md',
      'README-QUICKSTART.md',
      'AGENTS.md',
      'CLAUDE.md',
      '.agents/rules/mehan-design-system.md',
      'index.html',
      'examples/reference-single-file.html',
      'mehan/mehan-theme.css',
      'mehan/mehan-portable.css',
      'mehan/mehan-portable.min.js',
      'mehan/mehan-fonts.css',
      'mehan/fonts/figtree-latin-wght-normal.woff2',
      'mehan/fonts/LICENSE-Figtree.txt',
    ]) {
      expect(entryPaths).toContain(expectedPath);
    }

    const decoded = readZipArchive(zipA);
    const fontsCssEntry = decoded.find(e => e.path === 'mehan/mehan-fonts.css');
    const fontsCssText = new TextDecoder().decode(fontsCssEntry!.data);
    expect(fontsCssText).toContain('figtree-latin-wght-normal.woff2');
    expect(fontsCssText).not.toContain('figtree-latin-ext-wght-normal.woff2');

    // Clean companion Chat AI prompt body must match PROMPT-CHAT-AI.md inside ZIP verbatim (without human meta-header)
    const promptBody = generateChatAiZipPrompt({
      atmosphere: 'stone',
      accent: 'emerald',
      defaultMode: 'dark',
    });
    expect(promptBody.startsWith('Read the attached')).toBe(true);
    expect(promptBody).toContain('Stone · Mint');
    expect(promptBody).toContain('data-theme="dark"');
    expect(promptBody).not.toContain('# Prompt Chat AI');
    expect(promptBody).not.toContain('Cara Pakai');
    const zipPromptEntry = decoded.find(e => e.path === 'PROMPT-CHAT-AI.md');
    const zipPromptText = new TextDecoder().decode(zipPromptEntry!.data);
    expect(zipPromptText).toContain(promptBody);
  });

  it('renders SplitButton icon prop conditionally and syncs it in MEHAN_ASTRYX_CATALOG', () => {
    const htmlWithIcon = renderToStaticMarkup(
      React.createElement(SplitButton, {
        label: 'Salin Prompt',
        menuLabel: 'Opsi tanpa ZIP',
        icon: React.createElement('span', {'data-test-icon': 'yes'}, 'i'),
        onAction: () => {},
        items: [{id: 'alt', label: 'Alternatif'}],
      }),
    );
    expect(htmlWithIcon).toContain('mehan-split-icon');
    expect(htmlWithIcon).toContain('Salin Prompt — Opsi tanpa ZIP');

    const htmlNoIcon = renderToStaticMarkup(
      React.createElement(SplitButton, {
        label: 'Export',
        onAction: () => {},
        items: [{id: 'alt', label: 'Alt'}],
      }),
    );
    expect(htmlNoIcon).not.toContain('mehan-split-icon');

    const splitMeta = MEHAN_ASTRYX_CATALOG.find(c => c.name === 'SplitButton');
    expect(splitMeta?.props.some(p => p.name === 'icon')).toBe(true);
  });

  it('formats the Rating readout with formatValue and keeps the default readout without it', () => {
    const readout = (props: Partial<React.ComponentProps<typeof Rating>>) =>
      renderToStaticMarkup(React.createElement(Rating, {value: 4.9, allowHalf: true, isReadOnly: true, hasValueReadout: true, ...props})).match(
        /mehan-rating-readout[^>]*>([^<]*)</,
      )?.[1];
    expect(readout({})).toBe('4.9');
    expect(readout({allowHalf: false, value: 4})).toBe('4');
    expect(readout({formatValue: v => new Intl.NumberFormat('id-ID', {minimumFractionDigits: 1}).format(v)})).toBe('4,9');
    expect(readout({isReadOnly: false, onChange: () => {}, formatValue: v => `${v} / 5`})).toBe('4.9 / 5');

    // What a screen reader hears follows the same value and, with formatValueText, the page language.
    const spoken = (props: Partial<React.ComponentProps<typeof Rating>>) =>
      renderToStaticMarkup(React.createElement(Rating, {value: 4.9, allowHalf: true, isReadOnly: true, label: 'Ulasan', ...props})).match(
        /aria-label="([^"]*)"/,
      )?.[1];
    expect(spoken({})).toBe('Ulasan: 4.9 out of 5');
    expect(spoken({formatValue: v => v.toFixed(1).replace('.', ',')})).toBe('Ulasan: 4,9 out of 5');
    expect(spoken({formatValue: v => v.toFixed(1).replace('.', ','), formatValueText: (v, max) => `${String(v).replace('.', ',')} dari ${max}`})).toBe(
      'Ulasan: 4,9 dari 5',
    );
    const interactive = renderToStaticMarkup(
      React.createElement(Rating, {value: 3, onChange: () => {}, formatValueText: (v, max) => `${v} dari ${max}`}),
    );
    expect(interactive).toContain('aria-valuetext="3 dari 5"');

    const ratingMeta = MEHAN_ASTRYX_CATALOG.find(c => c.name === 'Rating');
    expect(ratingMeta?.props.some(p => p.name === 'formatValue')).toBe(true);
    expect(ratingMeta?.props.some(p => p.name === 'formatValueText')).toBe(true);
  });

  it('pre-fills the App idea line from a sanitized appIdea and stays byte-identical without one', () => {
    const base = {atmosphere: 'porcelain', accent: 'blueberry'} as const;
    const plain = generateChatAiZipPrompt(base);
    expect(generateChatAiZipPrompt({...base, appIdea: undefined})).toBe(plain);
    expect(generateChatAiZipPrompt({...base, appIdea: '   '})).toBe(plain);

    const filled = generateChatAiZipPrompt({...base, appIdea: 'Cabin booking app for weekend stays'});
    expect(filled).toContain(
      '- **App idea** *(e.g., Team HRIS for 200 employees, or Cafe POS)*: Cabin booking app for weekend stays\n',
    );
    expect(filled.replace(': Cabin booking app for weekend stays\n', ': \n')).toBe(plain);

    expect(sanitizeAppIdea('Plant care\n(watering)  `tracker`')).toBe('Plant care watering tracker');
    expect(sanitizeAppIdea('x'.repeat(400))).toHaveLength(240);
    expect(sanitizeAppIdea(undefined)).toBe('');
  });

  it('locks standalone Chat AI prompt slots, UX & Interface Writing contract, broad mobile rules, and golden reference HTML', () => {
    const zipPrompt = generateChatAiZipPrompt({atmosphere: 'porcelain', accent: 'blueberry'});
    const offlineKit = generateOfflineAiPrototypeKit({atmosphere: 'porcelain', accent: 'blueberry'});
    const reactKit = generateAiPrototypeKit({atmosphere: 'porcelain', accent: 'blueberry'});

    // All 3 Chat AI prompts end with the plain-language Build This Application brief and enforce UX Writing + broad mobile rules
    for (const [label, text] of [
      ['zipPrompt', zipPrompt],
      ['offlineKit', offlineKit],
      ['reactKit', reactKit],
    ]) {
      expect(text, `${label} missing app prompt slot`).toContain('### Build This Application');
      expect(text, `${label} missing App idea prompt line`).toContain('- **App idea**');
      expect(text, `${label} missing AI hint guard rule`).toContain('NEVER apply anything inside `(...)`');
      expect(text, `${label} missing User Override Precedence`).toContain('User Override Precedence');
      expect(text, `${label} missing coarse-pointer desktop height guard`).toContain('coarse-pointer');
      expect(text, `${label} missing UX Writing contract`).toContain('Practical UX & Interface Writing');
      expect(text, `${label} missing placeholder guidance`).toContain('placeholder');
      expect(text, `${label} missing Verb + Noun CTA guidance`).toContain('Verb + Noun');
      expect(text, `${label} missing Reward early, punish late`).toMatch(/reward early, punish late/i);
      expect(text, `${label} missing broad mobile contract`).toContain('<= 240px');
    }

    // Both standalone fallback kits clearly instruct standalone (replaces Steps 1 & 2, no ZIP)
    expect(offlineKit).toContain('100% Standalone Prompt');
    expect(offlineKit).toContain('Replaces Steps 1 & 2');
    expect(reactKit).toContain('100% Standalone Prompt');

    // Unified single-source consumer rules cover both Portable and React tracks
    const portableRules = buildConsumerAgentRulesMarkdown({track: 'portable', atmosphere: 'stone', accent: 'emerald'});
    const reactRules = buildConsumerAgentRulesMarkdown({track: 'react', atmosphere: 'stone', accent: 'emerald'});
    expect(portableRules).toContain('Practical UX & Interface Writing Contract');
    expect(portableRules).toContain('.mh-select');
    expect(reactRules).toContain('Practical UX & Interface Writing Contract');
    expect(reactRules).toContain('@mehan/astryx/eslint');

    // Golden reference HTML uses `data-mh-vignette="reset"` + `.mh-field-error` humane validation specimen
    const refHtml = generatePortableReferenceHtml({atmosphere: 'porcelain', accent: 'blueberry'});
    expect(refHtml).toContain('data-mh-vignette="reset"');
    expect(refHtml).not.toContain('data-mh-vignette="delete"');
    expect(refHtml).toContain('class="mh-field-error"');
    expect(refHtml).toContain('Add readiness gate');
    expect(KNOWN_PORTABLE_CLASSES).toContain('mh-field-error');
    expect(KNOWN_PORTABLE_CLASSES).toContain('mh-field-help');
  });

  it('preserves white --mh-on-primary ink in Dark mode and supports compact/standard/comfortable density cleanly', () => {
    // 1. Dark-mode Portable primary gradient surfaces stay white (#ffffff), never dark --mh-on-accent (#14110f)
    const defaultStudioCss = generatePortableCss({
      name: 'mehan-porcelain',
      atmosphere: 'porcelain',
      accent: 'blueberry',
      density: 'standard',
      sizeBase: 36,
    });
    expect(defaultStudioCss).toContain('--mh-on-primary:#ffffff');
    expect(defaultStudioCss).toContain('.mh-btn-primary{color:var(--mh-on-primary,#fff)');
    expect(defaultStudioCss).toContain('.mh-check:checked::after{content:"";width:5px;height:9px;border:solid var(--mh-on-primary,#fff)');
    expect(defaultStudioCss).toContain('.mh-radio:checked::after{content:"";width:7px;height:7px;border-radius:999px;background:var(--mh-on-primary,#fff)');
    expect(defaultStudioCss).toContain('color:var(--mh-on-primary,#fff);box-shadow:var(--mh-shadow-primary)');

    // 2. Default sizeBase: 36 Studio exports do NOT lock [data-density="compact"] back to 36px,
    // and [data-density="comfortable"] matches resolveMehanDna({ density: 'comfortable' }) 1:1 (38/42/50px)
    expect(defaultStudioCss).not.toContain(':root[data-density="compact"]{--mh-ctrl-sm:32px;--mh-ctrl-md:36px');
    const comfortableDna = resolveMehanDna({name: 'comfort', density: 'comfortable'});
    expect(comfortableDna.sizing.controlSm).toBe('38px');
    expect(comfortableDna.sizing.controlMd).toBe('42px');
    expect(comfortableDna.sizing.controlLg).toBe('50px');
    expect(defaultStudioCss).toContain(
      ':root[data-density="comfortable"]{--mh-ctrl-sm:38px;--mh-ctrl-md:42px;--mh-ctrl-lg:50px}',
    );

    // 3. Explicit non-default compact sizeBase (e.g., 30px) preserves its custom compact height without breaking comfortable
    const customCompactCss = generatePortableCss({
      name: 'custom-compact',
      density: 'compact',
      sizeBase: 30,
    });
    expect(customCompactCss).toContain(
      ':root[data-density="compact"]{--mh-ctrl-sm:26px;--mh-ctrl-md:30px;--mh-ctrl-lg:38px}',
    );
  });
});
