import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {describe, expect, it} from 'vitest';
import {
  EMPTY_SCENE_PRESET_IDS,
  MEHAN_ACCENT_PRESETS,
  MEHAN_ATMOSPHERES,
  MODAL_VIGNETTE_KINDS,
  auditMehanThemeContrast,
  compileEmptyScene,
  contrastRatio,
  createBurstGate,
  createHistoryStore,
  exportW3cDesignTokens,
  formatBytes,
  formatCompactNumber,
  formatCurrency,
  formatNumber,
  formatPercent,
  formatRelativeTime,
  generateOklchScale,
  inferModalVignetteKind,
  matchesAcceptedType,
  mixOklab,
  parseLocalIsoDate,
  relativeLuminance,
  renderEmptyScenePreset,
  renderModalVignetteSvg,
  resolveMehanDna,
  suggestOklchHarmonies,
  validateEmptyScene,
  validateFile,
  validateIdentityIcon,
  type MehanAtmosphereId,
  type MehanPresetAccentId,
} from '@mehan/dna';
import {
  MEHAN_THEME_INIT_SCRIPT,
  canConsumeVerticalWheel,
  formatGradientCss,
  formatShortcutKeys,
} from '@mehan/astryx';
import {mehanEslintPlugin} from '@mehan/astryx/eslint';
import {
  MEHAN_BUNDLED_FONT_FAMILIES,
  generateAiPrototypeKit,
  generateOfflineAiPrototypeKit,
  generatePortableCss,
  generatePortableFontsCss,
  generateStarterCdnHtml,
  readZipArchive,
} from '@mehan/portable';
import {
  DEFAULT_SEED_CONFIG,
  exportCreateMehanThemeTs,
  parseImportedThemeText,
  type FullThemeEditorState,
} from '../../apps/studio/src/theme-editor/themeEditorModel';
import {getBuiltInPresets} from '../../apps/studio/src/studioState';

const repoRoot = path.resolve(import.meta.dirname, '../..');

describe('Mehan Design System v1.3 — Mathematical DNA, 2.5D Scenes, Portable PKZIP Kit, Standalone npx CLI & Zero-Bias Repo Lock', () => {
  const atmospheres = Object.keys(MEHAN_ATMOSPHERES) as MehanAtmosphereId[];
  const presetAccents = Object.keys(MEHAN_ACCENT_PRESETS) as MehanPresetAccentId[];
  const customHexSeeds = ['#ffd84d', '#67e8f9', '#111827', '#7c3aed'];

  it('passes WCAG 2.2 AA + 3-stop primary gradient-band contrast across all [Atmospheres x Accents] combinations and all built-in Studio presets', () => {
    expect(atmospheres.length).toBeGreaterThanOrEqual(8);
    expect(presetAccents.length).toBeGreaterThanOrEqual(10);
    for (const atmosphere of atmospheres) {
      for (const accent of [...presetAccents, ...customHexSeeds]) {
        const report = auditMehanThemeContrast({
          name: `matrix-${atmosphere}-${String(accent).replace('#', '')}`,
          atmosphere,
          accent,
        });
        expect(report.darkDepthMonotonic).toBe(true);
        expect(report.failures).toEqual([]);
        expect(report.passesAll).toBe(true);
      }
    }

    const builtIns = getBuiltInPresets();
    expect(builtIns.length).toBeGreaterThanOrEqual(12);
    for (const preset of builtIns) {
      const report = auditMehanThemeContrast({
        name: preset.id,
        ...preset.state.seed,
        radiusBase: preset.state.seed.radiusBase ?? undefined,
      });
      expect(report.passesAll, `Preset ${preset.id} failed contrast`).toBe(true);
    }
  });

  it('produces monotonic perceptual OKLCH shade ramps, clean Oklab midpoints, and symmetric 25-key W3C light/dark tokens', () => {
    const scale = generateOklchScale('#e0366b');
    const stops = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;
    for (let i = 0; i < stops.length - 1; i += 1) {
      expect(relativeLuminance(scale[stops[i]])).toBeGreaterThan(
        relativeLuminance(scale[stops[i + 1]]),
      );
    }

    const mid = mixOklab('#ff0055', '#00d4ff', 0.5);
    expect(mid).toMatch(/^#[0-9a-f]{6}$/);

    const greyHarmonies = suggestOklchHarmonies('#808080');
    expect(greyHarmonies.analogous).toHaveLength(2);
    expect(greyHarmonies.linearGradientCss).toContain('linear-gradient');

    // W3C light/dark key parity lock (25/25 keys)
    const w3c = exportW3cDesignTokens({
      name: 'symmetry-check',
      atmosphere: 'confectionery',
      accent: 'strawberry',
    });
    const lightKeys = Object.keys(w3c.color.light).sort();
    const darkKeys = Object.keys(w3c.color.dark).sort();
    expect(darkKeys).toEqual(lightKeys);
    expect(lightKeys).toHaveLength(25);
  });

  it('coalesces high-frequency drag updates into 1 undo step and supports full undo/redo/transient semantics', () => {
    const store = createHistoryStore(
      {depth: 1, accent: 'strawberry'},
      {limit: 10, coalesceMs: 1000},
    );

    for (const d of [1.1, 1.2, 1.3, 1.4, 1.5]) {
      store.set(prev => ({...prev, depth: d}), {
        coalesce: 'seed:depth',
        label: 'Adjust shadow depth',
      });
    }
    expect(store.getSnapshot().present.depth).toBe(1.5);
    expect(store.getSnapshot().pastCount).toBe(1);

    store.set(prev => ({...prev, accent: 'blueberry'}), {
      label: 'Select Blueberry',
    });
    expect(store.getSnapshot().pastCount).toBe(2);

    store.set(prev => ({...prev, depth: 0.5}), {transient: true});
    expect(store.getSnapshot().pastCount).toBe(2);

    expect(store.undo()).toBe(true);
    expect(store.getState()).toEqual({depth: 1.5, accent: 'strawberry'});
    expect(store.undo()).toBe(true);
    expect(store.getState()).toEqual({depth: 1, accent: 'strawberry'});
    expect(store.getSnapshot().canUndo).toBe(false);
    expect(store.redo()).toBe(true);
    expect(store.getState()).toEqual({depth: 1.5, accent: 'strawberry'});
  });

  it('validates file metadata purely and formats numbers, currencies, bytes, dates, shortcuts, and Portable CSS/AI Kit', () => {
    expect(formatNumber(12480.5, 'en-US')).toBe('12,480.5');
    expect(formatNumber(12480.5, 'id-ID')).toBe('12.480,5');
    expect(formatCompactNumber(1500, 'en-US')).toBe('1.5K');
    expect(formatCurrency(-1500, 'USD', 'en-US', {compact: true})).toBe('-$1.5K');
    expect(formatPercent(0.994, 'en-US', 1)).toBe('99.4%');
    expect(formatBytes(1536, 'en-US')).toBe('1.5 KB');
    expect(formatRelativeTime(Date.now() - 120_000, 'en-US')).toContain('2');

    const localDate = parseLocalIsoDate('2026-01-05');
    expect(localDate.getFullYear()).toBe(2026);
    expect(localDate.getMonth()).toBe(0);
    expect(localDate.getDate()).toBe(5);

    // Pure file validator checks
    expect(
      validateFile({name: 'empty.json', size: 0, type: 'application/json'}),
    ).toMatchObject({ok: false, code: 'empty-file'});
    expect(
      validateFile(
        {name: 'huge.json', size: 5_000_000, type: 'application/json'},
        {maxBytes: 1_000_000},
      ),
    ).toMatchObject({ok: false, code: 'too-large'});
    expect(
      validateFile(
        {name: 'malware.exe', size: 1024, type: 'application/octet-stream'},
        {accept: ['.json', 'image/*']},
      ),
    ).toMatchObject({ok: false, code: 'unsupported-type'});
    expect(
      matchesAcceptedType({name: 'hero.png', type: 'image/png'}, ['image/*']),
    ).toBe(true);
    expect(
      validateFile(
        {name: 'theme.json', size: 2048, type: 'application/json'},
        {maxBytes: 1_000_000, accept: ['.json']},
      ),
    ).toEqual({ok: true});

    expect(formatShortcutKeys('mod+shift+z', true)).toEqual(['⌘', '⇧', 'Z']);
    expect(formatShortcutKeys('mod+shift+z', false)).toEqual(['Ctrl', 'Shift', 'Z']);

    expect(
      formatGradientCss(
        [
          {id: 'a', color: '#ff7597', position: 0},
          {id: 'b', color: '#d42a5f', position: 100},
        ],
        'linear',
        135,
      ),
    ).toBe('linear-gradient(135deg, #ff7597 0%, #d42a5f 100%)');

    const portableCss = generatePortableCss({
      name: 'proof',
      atmosphere: 'confectionery',
      accent: 'strawberry',
    });
    for (const cls of [
      '.mh-workspace',
      '.mh-canvas-stage',
      '.mh-property-row',
      '.mh-chart',
      '.mh-column-view',
      '.mh-split',
      '.mh-copy-btn',
      '.mh-mid-trunc',
      '.mh-anchor-grid',
      '.mh-otp',
      '.mh-error-summary',
      '.mh-inline-msg',
      '.mh-timeline',
      '.mh-zoom-bar',
      '.mh-nav-item:focus-visible',
      '.mh-anchor-grid button:focus-visible',
      '.mh-otp input:focus-visible',
      '@media (prefers-contrast:more)',
      '@media (forced-colors:active)',
      '@media (pointer:coarse)',
      '@media (prefers-reduced-motion:reduce)',
      '@media print',
    ]) {
      expect(portableCss).toContain(cls);
    }

    // Real-Engine AI Prototype Kit + Starter HTML + Offline CSS AI Kit locks
    const aiKit = generateAiPrototypeKit({
      atmosphere: 'porcelain',
      accent: 'blueberry',
      tokens: {'--color-accent': '#2563eb'},
      components: {badge: {base: {letterSpacing: '0.02em'}}},
    });
    expect(aiKit).not.toContain('build a warm,');
    expect(aiKit).toContain('build a tactile, clear, accessible');
    expect(aiKit).toContain('mehan-runtime.css');
    expect(aiKit).toContain('mehan-runtime.js');
    expect(aiKit).toContain('<script type="text/tsx">');
    expect(aiKit).toContain('createMehanTheme(');
    expect(aiKit).toContain('WorkspaceLayout');
    expect(aiKit).toContain('DataChart');
    expect(aiKit).toContain('Drawer');
    expect(aiKit).toContain('letterSpacing');
    // Auto-sync lock: every component folder in packages/astryx/src/components/* must be exported in src/index.ts AND present in generateAiPrototypeKit()
    const astryxIndexSrc = fs.readFileSync(
      path.join(repoRoot, 'packages/astryx/src/index.ts'),
      'utf8',
    );
    const componentDirs = fs
      .readdirSync(path.join(repoRoot, 'packages/astryx/src/components'), {
        withFileTypes: true,
      })
      .filter(d => d.isDirectory())
      .map(d => d.name);
    expect(componentDirs.length).toBeGreaterThanOrEqual(35);
    for (const compName of componentDirs) {
      expect(
        fs.existsSync(
          path.join(
            repoRoot,
            'packages/astryx/src/components',
            compName,
            `${compName}.doc.mjs`,
          ),
        ),
        `Missing .doc.mjs for component ${compName}`,
      ).toBe(true);
      expect(
        astryxIndexSrc,
        `Component ${compName} missing from packages/astryx/src/index.ts`,
      ).toContain(compName);
      expect(
        aiKit,
        `Component ${compName} missing from auto-synced AI Prototype Kit`,
      ).toContain(`\`${compName}\``);
    }
    for (const tag of [...aiKit.matchAll(/<button\b[^>]*>/g)].map(m => m[0])) {
      expect(tag, `Button tag missing type="button" in aiKit: ${tag}`).toContain(
        'type="button"',
      );
    }

    const starterCdn = generateStarterCdnHtml({
      atmosphere: 'confectionery',
      accent: '#d42a5f',
    });
    expect(starterCdn).toContain('mehan-runtime.css');
    expect(starterCdn).toContain('mehan-runtime.js');
    expect(starterCdn).toContain('<script type="text/tsx">');
    expect(starterCdn).toContain('"atmosphere": "confectionery"');
    expect(starterCdn).toContain('"accent": "#d42a5f"');

    // Every <button in Offline CSS AI Prototype Kit examples must declare explicit type="button"
    const offlineAiKit = generateOfflineAiPrototypeKit({
      atmosphere: 'porcelain',
      accent: 'blueberry',
    });
    expect(offlineAiKit).toContain('build a tactile, clear, accessible');
    expect(offlineAiKit).toContain('.mh-drawer');
    expect(offlineAiKit).toContain('mhToast');
    const rawButtonTags = [...offlineAiKit.matchAll(/<button\b[^>]*>/g)].map(m => m[0]);
    expect(rawButtonTags.length).toBeGreaterThan(5);
    for (const tag of rawButtonTags) {
      expect(tag, `Button tag missing type="button": ${tag}`).toContain('type="button"');
    }

    // Favicon & package brand marks default to Porcelain SaaS Royal Blue (not Confectionery Berry)
    const studioIndexHtml = fs.readFileSync(
      path.join(repoRoot, 'apps/studio/index.html'),
      'utf8',
    );
    expect(studioIndexHtml).toContain('%232563eb');
    expect(studioIndexHtml).not.toContain('%23d42a5f');
    // Open Graph / WhatsApp social cover lock
    expect(studioIndexHtml).toContain(
      'https://alamehan.github.io/mehan-design-system/og-cover.png',
    );
    expect(studioIndexHtml).toContain('property="og:image"');
    expect(studioIndexHtml).toContain('name="twitter:image"');
    const ogPublicPath = path.join(repoRoot, 'apps/studio/public/og-cover.png');
    expect(fs.existsSync(ogPublicPath)).toBe(true);
    expect(fs.statSync(ogPublicPath).size).toBeLessThan(600 * 1024);
    const ogDistPath = path.join(repoRoot, 'apps/studio/dist/og-cover.png');
    if (fs.existsSync(path.join(repoRoot, 'apps/studio/dist/index.html'))) {
      expect(fs.existsSync(ogDistPath)).toBe(true);
    }
    const logoLight = fs.readFileSync(
      path.join(repoRoot, 'packages/astryx/assets/logo-light.svg'),
      'utf8',
    );
    const logoDark = fs.readFileSync(
      path.join(repoRoot, 'packages/astryx/assets/logo-dark.svg'),
      'utf8',
    );
    expect(logoLight).toContain('#2563EB');
    expect(logoDark).toContain('#3B82F6');
  });

  it('roundtrips Theme Editor component-token slots (.ts) and sanitizes malformed JSON imports', () => {
    const fallback: FullThemeEditorState = {
      seed: {...DEFAULT_SEED_CONFIG},
      tokenOverrides: {},
      customOverrides: [],
    };
    const original: FullThemeEditorState = {
      seed: {
        ...DEFAULT_SEED_CONFIG,
        atmosphere: 'porcelain',
        accent: 'blueberry',
        radiusBase: 10,
      },
      tokenOverrides: {
        '--button-radius': '9999px',
        '--color-accent': '#2563eb',
      },
      customOverrides: [
        {id: 'c1', component: 'badge', property: 'letterSpacing', value: '0.02em'},
      ],
    };

    const exportedTs = exportCreateMehanThemeTs(original, 'roundtripDemo');
    const reimported = parseImportedThemeText(exportedTs, fallback);
    expect(reimported.seed.atmosphere).toBe('porcelain');
    expect(reimported.seed.radiusBase).toBe(10);
    expect(reimported.tokenOverrides['--button-radius']).toBe('9999px');
    expect(reimported.tokenOverrides['--color-accent']).toBe('#2563eb');
    expect(reimported.customOverrides).toEqual([
      {id: 'imp-1', component: 'badge', property: 'letterSpacing', value: '0.02em'},
    ]);

    const malformedJson = JSON.stringify({
      seed: {atmosphere: 'invalid-atm', depth: 'not-a-number', motion: 'bogus'},
    });
    const sanitized = parseImportedThemeText(malformedJson, fallback);
    expect(sanitized.seed.atmosphere).toBe(fallback.seed.atmosphere);
    expect(sanitized.seed.depth).toBe(fallback.seed.depth);
    expect(sanitized.seed.motion).toBe(fallback.seed.motion);
  });

  it('executes CLI commands (init Portable, init React + --from + Tailwind, tokens, ai-kit) cleanly in temp directories', () => {
    const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), 'mehan-cli-e2e-'));
    const cliPath = path.join(repoRoot, 'bin/mehan.mjs');
    try {
      const themeJsonPath = path.join(tmpBase, 'studio-export.json');
      fs.writeFileSync(
        themeJsonPath,
        JSON.stringify({
          seed: {
            atmosphere: 'stone',
            accent: '#0d9488',
            typeBase: 15,
            radiusBase: 6,
            motion: 'calm',
          },
          tokenOverrides: {
            '--color-accent': '#0d9488',
            '--button-radius': '9999px',
          },
          customOverrides: [
            {id: 'c1', component: 'badge', property: 'letterSpacing', value: '0.02em'},
          ],
        }),
        'utf8',
      );

      // 1. React + Tailwind + --from Studio JSON
      const reactAppDir = path.join(tmpBase, 'react-app');
      fs.mkdirSync(path.join(reactAppDir, 'src'), {recursive: true});
      fs.writeFileSync(
        path.join(reactAppDir, 'package.json'),
        JSON.stringify({name: 'demo-react', dependencies: {react: '^19.0.0'}}),
        'utf8',
      );
      const initStdout = execFileSync(
        process.execPath,
        [cliPath, 'init', reactAppDir, '--from', themeJsonPath, '--tailwind', '--github'],
        {stdio: 'pipe', encoding: 'utf8'},
      );
      expect(initStdout).toContain(
        'https://github.com/alamehan/mehan-design-system/raw/main/release/',
      );
      const cssOut = fs.readFileSync(path.join(reactAppDir, 'src/mehan.css'), 'utf8');
      const providerOut = fs.readFileSync(
        path.join(reactAppDir, 'src/MehanProvider.tsx'),
        'utf8',
      );
      expect(cssOut).toContain('@import "tailwindcss";');
      expect(providerOut).toContain("atmosphere: 'stone'");
      expect(providerOut).toContain('typeBase: 15');
      expect(providerOut).toContain('radiusBase: 6');
      expect(providerOut).not.toContain("'--button-radius'");
      expect(providerOut).not.toContain('"--button-radius"');
      expect(providerOut).toContain('components:');
      expect(providerOut).toContain('"borderRadius": "9999px"');
      expect(providerOut).toContain('"letterSpacing": "0.02em"');

      // 2. Portable HTML/CSS init
      const htmlDir = path.join(tmpBase, 'vanilla-site');
      execFileSync(
        process.execPath,
        [cliPath, 'init', htmlDir, '--portable', '--from', themeJsonPath],
        {stdio: 'pipe'},
      );
      expect(fs.existsSync(path.join(htmlDir, 'mehan/mehan-portable.css'))).toBe(true);
      expect(fs.existsSync(path.join(htmlDir, 'mehan/mehan-portable.js'))).toBe(true);

      // 3. tokens, ai-kit --from, and ai-kit --offline
      const tokensOutPath = path.join(tmpBase, 'out.w3c.json');
      const kitOutPath = path.join(tmpBase, 'out-kit.md');
      const offlineKitOutPath = path.join(tmpBase, 'out-kit-offline.md');
      execFileSync(
        process.execPath,
        [cliPath, 'tokens', '--from', themeJsonPath, '--out', tokensOutPath],
        {stdio: 'pipe'},
      );
      execFileSync(
        process.execPath,
        [cliPath, 'ai-kit', '--from', themeJsonPath, '--out', kitOutPath],
        {stdio: 'pipe'},
      );
      execFileSync(
        process.execPath,
        [
          cliPath,
          'ai-kit',
          '--from',
          themeJsonPath,
          '--offline',
          '--out',
          offlineKitOutPath,
        ],
        {stdio: 'pipe'},
      );
      const w3cParsed = JSON.parse(fs.readFileSync(tokensOutPath, 'utf8'));
      expect(w3cParsed.$metadata.atmosphere).toBe('stone');
      const realKitOut = fs.readFileSync(kitOutPath, 'utf8');
      expect(realKitOut).toContain('Stone');
      expect(realKitOut).toContain('mehan-runtime.js');
      expect(realKitOut).toContain('"borderRadius": "9999px"');
      const offlineKitOut = fs.readFileSync(offlineKitOutPath, 'utf8');
      expect(offlineKitOut).toContain('Stone');
      expect(offlineKitOut).toContain('.mh-drawer');
    } finally {
      fs.rmSync(tmpBase, {recursive: true, force: true});
    }
  });

  it('locks package exports, all 3 release/*.tgz tarballs, explicit :focus-visible rules, and pure domain neutrality', () => {
    const rootPkg = JSON.parse(
      fs.readFileSync(path.join(repoRoot, 'package.json'), 'utf8'),
    );
    for (const pkgDir of ['dna', 'astryx', 'portable']) {
      const pkgPath = path.join(repoRoot, 'packages', pkgDir, 'package.json');
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
      expect(pkg.version).toBe(rootPkg.version);

      for (const [, expVal] of Object.entries(pkg.exports ?? {})) {
        const targets =
          typeof expVal === 'string'
            ? [expVal]
            : Object.values(expVal as Record<string, string>);
        for (const rel of targets) {
          const fullTarget = path.resolve(path.dirname(pkgPath), rel);
          expect(
            fs.existsSync(fullTarget),
            `Missing export file ${fullTarget}`,
          ).toBe(true);
        }
      }
    }

    // All 3 evergreen tarballs + 1-click mehan-portable-kit.zip + minified runtime + studio CDN runtime present
    const releaseFiles = fs.readdirSync(path.join(repoRoot, 'release'));
    expect(releaseFiles).toContain('mehan-dna.tgz');
    expect(releaseFiles).toContain('mehan-astryx.tgz');
    expect(releaseFiles).toContain('mehan-portable.tgz');
    expect(releaseFiles).toContain('mehan-portable-kit.zip');
    expect(releaseFiles).toContain('mehan-portable.min.js');
    expect(releaseFiles).toContain('MEHAN-AI-PROTOTYPE-KIT.md');
    expect(releaseFiles).toContain('MEHAN-PORTABLE-AI-KIT.md');
    expect(releaseFiles).toContain('mehan-astryx-cdn.html');
    // Zero duplicate version-suffixed `.tgz` bloat in `release/`
    expect(releaseFiles.some(f => /-\d+\.\d+\.\d+\.tgz$/.test(f))).toBe(false);
    expect(
      fs.existsSync(path.join(repoRoot, 'apps/studio/dist/cdn/mehan-runtime.js')),
    ).toBe(true);
    expect(
      fs.existsSync(path.join(repoRoot, 'apps/studio/dist/cdn/mehan-runtime.css')),
    ).toBe(true);
    expect(
      fs.existsSync(
        path.join(repoRoot, 'apps/studio/dist/cdn/mehan-portable-kit.zip'),
      ),
    ).toBe(true);
    expect(
      fs.existsSync(
        path.join(repoRoot, 'apps/studio/dist/cdn/mehan-portable.min.js'),
      ),
    ).toBe(true);

    // Verify CLI MEHAN_THEME_INIT_SCRIPT parity, LF shebang invariant, and 1:1 standalone portable bin sync
    const cliSource = fs.readFileSync(path.join(repoRoot, 'bin/mehan.mjs'), 'utf8');
    const portableCliSource = fs.readFileSync(
      path.join(repoRoot, 'packages/portable/bin/mehan.mjs'),
      'utf8',
    );
    expect(cliSource).toContain(MEHAN_THEME_INIT_SCRIPT);
    expect(cliSource.includes('\r\n')).toBe(false);
    expect(portableCliSource.includes('\r\n')).toBe(false);
    expect(portableCliSource).toBe(cliSource);
    const tsupSec = fs.readFileSync(
      path.join(repoRoot, 'packages/astryx/tsup.secondary.config.mjs'),
      'utf8',
    );
    expect(tsupSec).not.toContain('@mehan\\/astryx');

    // Verify explicit :focus-visible rules in styles.css & studio.css
    const astryxCss = fs.readFileSync(
      path.join(repoRoot, 'packages/astryx/src/styles.css'),
      'utf8',
    );
    for (const sel of [
      '.mehan-ad-input:focus-visible',
      '.mehan-czb-preset:focus-visible',
      '.mehan-ce-textarea:focus-visible',
      '.mehan-cp-eyedropper:focus-visible',
      '.mehan-ps-value-btn:focus-visible',
      '.mehan-tour-next:focus-visible',
      '.mehan-dc-plot-wrap:focus-visible',
      '.mehan-cv-item:focus-visible',
      '.mehan-pr-reset-btn:focus-visible',
    ]) {
      expect(astryxCss).toContain(sel);
    }
    expect(astryxCss).toContain("input:not([type='checkbox']):not([type='radio'])");

    const studioCss = fs.readFileSync(
      path.join(repoRoot, 'apps/studio/src/studio.css'),
      'utf8',
    );
    expect(studioCss).toContain('@media (max-height: 559px)');
    expect(studioCss).toContain('.cat-nav-btn:focus-visible');

    // Verify zero stale incremental filenames in catalog/ and pure domain-neutral nomenclature
    const catalogFiles = fs.readdirSync(
      path.join(repoRoot, 'apps/studio/src/catalog'),
    );
    expect(catalogFiles.some(f => f.startsWith('CatalogGroup'))).toBe(false);
    expect(catalogFiles.some(f => f.startsWith('CatalogMehanTier'))).toBe(false);

    // Verify every url('./fonts/...') in packages/astryx/fonts.css exists on disk
    const fontsCss = fs.readFileSync(
      path.join(repoRoot, 'packages/astryx/fonts.css'),
      'utf8',
    );
    const fontMatches = [...fontsCss.matchAll(/url\(['"]\.\/fonts\/([^'"]+)['"]\)/g)];
    expect(fontMatches.length).toBeGreaterThanOrEqual(20);
    for (const m of fontMatches) {
      const fontFile = path.join(repoRoot, 'packages/astryx/fonts', m[1]);
      expect(fs.existsSync(fontFile), `Missing bundled font ${fontFile}`).toBe(true);
    }

    // Verify zero hardcoded local machine drive paths or private decision codes across source, tests & docs
    const skipScan = new Set([
      'node_modules',
      '.git',
      'dist',
      'dist-single',
      'release',
      'test-results',
      'playwright-report',
    ]);
    const scanExts = new Set([
      '.md',
      '.ts',
      '.tsx',
      '.mjs',
      '.json',
      '.css',
      '.html',
      '.cmd',
      '.command',
    ]);
    const repoFolderName = path.basename(repoRoot);
    const localDriveRe = new RegExp(
      `\\b[A-Za-z]:[\\\\/](?:Users|workspace|repos|${repoFolderName})\\b`,
      'i',
    );
    const decisionCodeRe = new RegExp('\\b' + 'D-' + '\\d{2}\\b');
    const internalTagRe = new RegExp('\\b' + 'tf(?:icon|story|scene)' + '\\b', 'i');
    function assertNoLocalDriveOrPrivateRepoLeaks(dir: string) {
      for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
        if (skipScan.has(entry.name)) continue;
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          assertNoLocalDriveOrPrivateRepoLeaks(full);
        } else if (
          scanExts.has(path.extname(entry.name)) &&
          entry.name !== 'STUDIO.html'
        ) {
          const text = fs.readFileSync(full, 'utf8');
          expect(text, `Hardcoded local drive path in ${full}`).not.toMatch(
            localDriveRe,
          );
          expect(text, `Internal decision code leaked in ${full}`).not.toMatch(
            decisionCodeRe,
          );
          expect(text, `Internal protocol tag leaked in ${full}`).not.toMatch(
            internalTagRe,
          );
        }
      }
    }
    assertNoLocalDriveOrPrivateRepoLeaks(repoRoot);

    // Lock 5: Clean root hygiene, governance convergence (README.md, README.id.md, AGENTS.md, CLAUDE.md, docs/DESIGN-SYSTEM-REPLICATION-PLAYBOOK.md),
    // valid relative links, valid XML SVG headers, and explicit Selector placement="below" across Studio
    const rootEntries = fs.readdirSync(repoRoot);
    expect(rootEntries.some(f => f.endsWith('.cmd') || f.endsWith('.command'))).toBe(false);
    expect(fs.existsSync(path.join(repoRoot, 'tsconfig.base.json'))).toBe(false);
    expect(fs.existsSync(path.join(repoRoot, 'scripts/pack-release.mjs'))).toBe(true);

    for (const docRel of [
      'README.md',
      'README.id.md',
      'AGENTS.md',
      'CLAUDE.md',
      'docs/DESIGN-SYSTEM-REPLICATION-PLAYBOOK.md',
    ]) {
      const docPath = path.join(repoRoot, docRel);
      expect(fs.existsSync(docPath), `Missing governance doc ${docRel}`).toBe(true);
      const docDir = path.dirname(docPath);
      const docContent = fs.readFileSync(docPath, 'utf8');
      const mdLinks = [...docContent.matchAll(/\]\((\.\.?\/[^)#\s]+)\)/g)].map(m => m[1]);
      const htmlLinks = [...docContent.matchAll(/(?:href|src|srcset)="(\.\.?\/[^"#]+)"/g)].map(
        m => m[1],
      );
      const allRelLinks = [...mdLinks, ...htmlLinks];
      expect(allRelLinks.length).toBeGreaterThan(0);
      for (const rel of allRelLinks) {
        const resolved = path.resolve(docDir, rel);
        expect(
          fs.existsSync(resolved),
          `Broken relative link ${rel} in ${docRel}`,
        ).toBe(true);
      }
    }

    for (const readmeRel of ['README.md', 'README.id.md']) {
      const rm = fs.readFileSync(path.join(repoRoot, readmeRel), 'utf8');
      expect(rm).toContain('— crafted by @alamehan');
      const topicLine = rm.split(/\r?\n/).find(l => l.startsWith('> `'));
      expect(topicLine, `Missing GitHub Topics blockquote line in ${readmeRel}`).toBeDefined();
      const slugs = [...(topicLine ?? '').matchAll(/`([^`]+)`/g)].map(m => m[1]);
      expect(slugs.length).toBeGreaterThanOrEqual(6);
      for (const s of slugs) {
        expect(s).toMatch(/^[a-z0-9][a-z0-9-]{0,49}$/);
      }
    }

    for (const svgRel of [
      'assets/readme-header-dark.svg',
      'assets/readme-header-light.svg',
    ]) {
      const svgText = fs.readFileSync(path.join(repoRoot, svgRel), 'utf8');
      expect(svgText).toContain('<svg');
      expect(svgText).toContain('</svg>');
      expect(svgText, `Unescaped ampersand in ${svgRel}`).not.toMatch(/&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-fA-F]+;)/);
    }

    function assertSelectorPlacementBelow(dir: string) {
      for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          assertSelectorPlacementBelow(full);
        } else if (entry.name.endsWith('.tsx')) {
          const src = fs.readFileSync(full, 'utf8');
          const tags = [...src.matchAll(/<Selector\b[\s\S]*?\/>/g)].map(m => m[0]);
          for (const tag of tags) {
            expect(
              tag,
              `<Selector> missing placement="below" in ${full}:\n${tag}`,
            ).toContain('placement="below"');
          }
        }
      }
    }
    assertSelectorPlacementBelow(path.join(repoRoot, 'apps/studio/src'));
  });

  it('verifies v1.2 2.5D scene & icon validators (SG1-SG7, G1-G6), burst gate, wheel helper, orthogonal Portable CSS (<95 KB & 80-pair AA), ESLint rules, and CLI doctor/--embed-fonts/npx', () => {
    // 1. 2.5D EmptyScene presets & SG1-SG7 validator
    expect(EMPTY_SCENE_PRESET_IDS).toEqual([
      'workbench',
      'canvas',
      'document',
      'atlas',
      'media',
      'vault',
    ]);
    for (const sceneId of EMPTY_SCENE_PRESET_IDS) {
      const svg = renderEmptyScenePreset(sceneId, `t-${sceneId}`);
      expect(validateEmptyScene(svg)).toMatchObject({ok: true, issues: []});
      expect(compileEmptyScene(svg, 'scoped')).toContain('mhs-scoped-');
    }
    expect(
      validateEmptyScene(
        '<svg viewBox="0 0 480 240"><rect width="460" height="220" fill="#2563eb"/><filter id="f"/><text>Hi</text></svg>',
      ).ok,
    ).toBe(false);

    // 2. ModalVignette presets & EN/ID verb inference + G1-G6 Identity Icon validator
    expect(MODAL_VIGNETTE_KINDS).toEqual(['reset', 'replace', 'restore', 'delete']);
    for (const kind of MODAL_VIGNETTE_KINDS) {
      const vSvg = renderModalVignetteSvg(kind, `v-${kind}`);
      expect(vSvg).toContain('viewBox="0 0 480 168"');
      expect(vSvg).not.toContain('<filter');
    }
    expect(inferModalVignetteKind('Delete API key?')).toBe('delete');
    expect(inferModalVignetteKind('Hapus proyek permanen?')).toBe('delete');
    expect(inferModalVignetteKind('Overwrite current canvas?')).toBe('replace');
    expect(inferModalVignetteKind('Pulihkan snapshot lama?')).toBe('restore');
    expect(inferModalVignetteKind('Reset studio preferences?')).toBe('reset');

    expect(
      validateIdentityIcon(
        '<svg viewBox="0 0 96 96"><rect x="14" y="14" width="68" height="68" rx="18" fill="var(--mh-accent)"/><path d="M30 50h36" stroke="#fff"/><circle cx="48" cy="36" r="6" fill="#fff"/></svg>',
      ).ok,
    ).toBe(true);
    expect(
      validateIdentityIcon(
        '<svg viewBox="0 0 96 96"><rect width="96" height="96"/><text>M</text></svg>',
      ).ok,
    ).toBe(false);

    // 3. BurstGate & Nested Wheel Helper
    let clock = 1000;
    const gate = createBurstGate({windowMs: 320, now: () => clock});
    const k1 = gate.key('zoom');
    clock += 100;
    expect(gate.key('zoom')).toBe(k1);
    clock += 350;
    expect(gate.key('zoom')).not.toBe(k1);

    expect(
      canConsumeVerticalWheel(
        {deltaX: 0, deltaY: 24},
        {scrollTop: 0, scrollHeight: 400, clientHeight: 200},
      ),
    ).toBe(true);
    expect(
      canConsumeVerticalWheel(
        {deltaX: 0, deltaY: -24},
        {scrollTop: 0, scrollHeight: 400, clientHeight: 200},
      ),
    ).toBe(false);

    // 4. Orthogonal Portable CSS (<95 KB vs 354 KB in v1.0) + 8x10 cross-atmosphere contrast lock + Portable fonts
    const fullPortableCss = generatePortableCss();
    const portableBytes = Buffer.byteLength(fullPortableCss, 'utf8');
    expect(portableBytes).toBeLessThanOrEqual(95_000);
    expect(fullPortableCss).toContain(':root[data-accent="mint"]');
    expect(fullPortableCss).toContain(':root[data-atmosphere="cacao"]');
    expect(fullPortableCss).toContain('.mh-studio-shell');
    expect(fullPortableCss).toContain('.mh-choice-tiles');
    expect(fullPortableCss).toContain('.mh-icon-tile');

    for (const accId of presetAccents) {
      const lightMatch = new RegExp(
        `:root\\[data-accent="${accId}"\\]\\{[^}]*--mh-accent-text:(#[0-9a-f]{6})`,
        'i',
      ).exec(fullPortableCss);
      const darkMatch = new RegExp(
        `:root\\[data-theme="dark"\\]\\[data-accent="${accId}"\\]\\{[^}]*--mh-accent-text:(#[0-9a-f]{6})`,
        'i',
      ).exec(fullPortableCss);
      expect(lightMatch, `Missing light standalone accent ${accId}`).not.toBeNull();
      expect(darkMatch, `Missing dark standalone accent ${accId}`).not.toBeNull();
      const lightText = lightMatch![1];
      const darkText = darkMatch![1];
      const accDna = resolveMehanDna({
        name: `chk-${accId}`,
        atmosphere: 'porcelain',
        accent: accId,
      });
      expect(contrastRatio(lightText, accDna.accent.softSolidLight)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(darkText, accDna.accent.softSolidDark)).toBeGreaterThanOrEqual(4.5);
      for (const atmId of atmospheres) {
        const atm = MEHAN_ATMOSPHERES[atmId];
        expect(
          contrastRatio(lightText, atm.light.surface),
          `Light ${accId} on ${atmId}.surface`,
        ).toBeGreaterThanOrEqual(4.5);
        expect(
          contrastRatio(lightText, atm.light.well),
          `Light ${accId} on ${atmId}.well`,
        ).toBeGreaterThanOrEqual(4.5);
        expect(
          contrastRatio(darkText, atm.dark.surface),
          `Dark ${accId} on ${atmId}.surface`,
        ).toBeGreaterThanOrEqual(4.5);
        expect(
          contrastRatio(darkText, atm.dark.float),
          `Dark ${accId} on ${atmId}.float`,
        ).toBeGreaterThanOrEqual(4.5);
      }
    }

    expect(MEHAN_BUNDLED_FONT_FAMILIES).toHaveLength(10);
    const portableFontsCss = generatePortableFontsCss({fontBaseUrl: './fonts'});
    expect(portableFontsCss).toContain('SIL Open Font License 1.1');
    expect(fs.existsSync(path.join(repoRoot, 'release/mehan-fonts.css'))).toBe(true);
    expect(fs.existsSync(path.join(repoRoot, 'release/MEHAN-PORTABLE-AI-KIT.md'))).toBe(true);
    for (const fm of portableFontsCss.matchAll(/url\(['"]\.\/fonts\/([^'"]+)['"]\)/g)) {
      expect(
        fs.existsSync(path.join(repoRoot, 'release/fonts', fm[1])),
        `Missing release/fonts/${fm[1]}`,
      ).toBe(true);
    }

    // 5. @mehan/astryx/eslint AST visitor unit proof (v1.3 zero-tolerance component governance)
    const reported: Array<{messageId: string; tag?: string; inputType?: string}> = [];
    const mockCtx = {
      report: (d: {messageId: string; data?: Record<string, string>}) => {
        reported.push({
          messageId: d.messageId,
          ...(d.data?.tag ? {tag: d.data.tag} : {}),
          ...(d.data?.inputType ? {inputType: d.data.inputType} : {}),
        });
      },
    };
    const rawVisitor = mehanEslintPlugin.rules['no-raw-controls'].create(mockCtx as never);
    // Raw unstyled <button> -> fail
    rawVisitor.JSXOpeningElement?.({
      type: 'JSXOpeningElement',
      name: {type: 'JSXIdentifier', name: 'button'},
      attributes: [],
    });
    // Styled .mh-btn <button> -> pass
    rawVisitor.JSXOpeningElement?.({
      type: 'JSXOpeningElement',
      name: {type: 'JSXIdentifier', name: 'button'},
      attributes: [
        {
          type: 'JSXAttribute',
          name: {type: 'JSXIdentifier', name: 'className'},
          value: {type: 'Literal', value: 'mh-btn mh-btn-primary'},
        },
      ],
    });
    // Dynamic expression bypass <button className={dyn}> -> fail
    rawVisitor.JSXOpeningElement?.({
      type: 'JSXOpeningElement',
      name: {type: 'JSXIdentifier', name: 'button'},
      attributes: [
        {
          type: 'JSXAttribute',
          name: {type: 'JSXIdentifier', name: 'className'},
          value: {type: 'JSXExpressionContainer', expression: {type: 'Identifier', name: 'dyn'}},
        },
      ],
    });
    // TemplateLiteral containing official .mehan-* class -> pass
    rawVisitor.JSXOpeningElement?.({
      type: 'JSXOpeningElement',
      name: {type: 'JSXIdentifier', name: 'button'},
      attributes: [
        {
          type: 'JSXAttribute',
          name: {type: 'JSXIdentifier', name: 'className'},
          value: {
            type: 'JSXExpressionContainer',
            expression: {
              type: 'TemplateLiteral',
              quasis: [{type: 'TemplateElement', value: {cooked: 'mehan-ws-nav-item '}}],
              expressions: [],
            },
          },
        },
      ],
    });
    // Explicit foundation-sealed custom widget opt-in (data-mehan-custom) -> pass
    rawVisitor.JSXOpeningElement?.({
      type: 'JSXOpeningElement',
      name: {type: 'JSXIdentifier', name: 'button'},
      attributes: [
        {
          type: 'JSXAttribute',
          name: {type: 'JSXIdentifier', name: 'className'},
          value: {type: 'Literal', value: 'te-color-swatch-btn'},
        },
        {
          type: 'JSXAttribute',
          name: {type: 'JSXIdentifier', name: 'data-mehan-custom'},
          value: {type: 'Literal', value: 'studio-token-swatch'},
        },
      ],
    });
    // Native <select> unconditionally rejected in React/JSX (even with .mh-select or data-mehan-custom) -> fail
    rawVisitor.JSXOpeningElement?.({
      type: 'JSXOpeningElement',
      name: {type: 'JSXIdentifier', name: 'select'},
      attributes: [
        {
          type: 'JSXAttribute',
          name: {type: 'JSXIdentifier', name: 'className'},
          value: {type: 'Literal', value: 'mh-select'},
        },
      ],
    });
    // Raw <details>, <dialog>, <progress>, <meter>, bare <table> -> fail; <table className="mehan-sr-only"> -> pass
    for (const badTag of ['details', 'dialog', 'progress', 'meter', 'table']) {
      rawVisitor.JSXOpeningElement?.({
        type: 'JSXOpeningElement',
        name: {type: 'JSXIdentifier', name: badTag},
        attributes: [],
      });
    }
    rawVisitor.JSXOpeningElement?.({
      type: 'JSXOpeningElement',
      name: {type: 'JSXIdentifier', name: 'table'},
      attributes: [
        {
          type: 'JSXAttribute',
          name: {type: 'JSXIdentifier', name: 'className'},
          value: {type: 'Literal', value: 'mehan-sr-only'},
        },
      ],
    });
    // Verify W3C DTCG $metadata.generator stays in lockstep with workspace version
    const rootPkgJson = JSON.parse(
      fs.readFileSync(path.join(repoRoot, 'package.json'), 'utf8'),
    ) as {version: string};
    const w3cDoc = exportW3cDesignTokens({name: 'mehan-porcelain'});
    expect(w3cDoc.$metadata.generator).toBe(`@mehan/dna@${rootPkgJson.version}`);

    // Hidden file input with style={{display: 'none'}} (no ref) -> pass
    rawVisitor.JSXOpeningElement?.({
      type: 'JSXOpeningElement',
      name: {type: 'JSXIdentifier', name: 'input'},
      attributes: [
        {
          type: 'JSXAttribute',
          name: {type: 'JSXIdentifier', name: 'type'},
          value: {type: 'Literal', value: 'file'},
        },
        {
          type: 'JSXAttribute',
          name: {type: 'JSXIdentifier', name: 'style'},
          value: {
            type: 'JSXExpressionContainer',
            expression: {
              type: 'ObjectExpression',
              properties: [
                {
                  type: 'Property',
                  key: {type: 'Identifier', name: 'display'},
                  value: {type: 'Literal', value: 'none'},
                },
              ],
            },
          },
        },
      ],
    });
    // PascalCase <TextInput type="date"> -> fail; <TextInput type="email"> -> pass
    rawVisitor.JSXOpeningElement?.({
      type: 'JSXOpeningElement',
      name: {type: 'JSXIdentifier', name: 'TextInput'},
      attributes: [
        {
          type: 'JSXAttribute',
          name: {type: 'JSXIdentifier', name: 'type'},
          value: {type: 'Literal', value: 'date'},
        },
      ],
    });
    rawVisitor.JSXOpeningElement?.({
      type: 'JSXOpeningElement',
      name: {type: 'JSXIdentifier', name: 'TextInput'},
      attributes: [
        {
          type: 'JSXAttribute',
          name: {type: 'JSXIdentifier', name: 'type'},
          value: {type: 'Literal', value: 'email'},
        },
      ],
    });
    const calcVisitor =
      mehanEslintPlugin.rules['no-calc-viewport-offset'].create(mockCtx as never);
    calcVisitor.Literal?.({type: 'Literal', value: 'calc(100dvh - 56px)'});
    const dashedVisitor =
      mehanEslintPlugin.rules['no-dashed-empty-state'].create(mockCtx as never);
    dashedVisitor.Literal?.({type: 'Literal', value: '1px dashed #cbd5e1'});

    // v1.3.2 `ux-copy-governance` AST visitor proof (vague buttons, missing labels, lazy/echo placeholders, blank inputs)
    const uxReported: string[] = [];
    const uxVisitor = mehanEslintPlugin.rules['ux-copy-governance'].create({
      report: (d: {messageId: string}) => uxReported.push(d.messageId),
    } as never);
    uxVisitor.JSXOpeningElement?.({
      type: 'JSXOpeningElement',
      name: {type: 'JSXIdentifier', name: 'Button'},
      attributes: [
        {type: 'JSXAttribute', name: {type: 'JSXIdentifier', name: 'label'}, value: {type: 'Literal', value: 'Submit'}},
      ],
    });
    uxVisitor.JSXOpeningElement?.({
      type: 'JSXOpeningElement',
      name: {type: 'JSXIdentifier', name: 'Button'},
      attributes: [
        {type: 'JSXAttribute', name: {type: 'JSXIdentifier', name: 'label'}, value: {type: 'Literal', value: 'Add employee'}},
      ],
    });
    uxVisitor.JSXOpeningElement?.({
      type: 'JSXOpeningElement',
      name: {type: 'JSXIdentifier', name: 'TextInput'},
      attributes: [
        {type: 'JSXAttribute', name: {type: 'JSXIdentifier', name: 'value'}, value: {type: 'Literal', value: ''}},
      ],
    });
    uxVisitor.JSXOpeningElement?.({
      type: 'JSXOpeningElement',
      name: {type: 'JSXIdentifier', name: 'TextInput'},
      attributes: [
        {type: 'JSXAttribute', name: {type: 'JSXIdentifier', name: 'label'}, value: {type: 'Literal', value: 'Full name'}},
        {type: 'JSXAttribute', name: {type: 'JSXIdentifier', name: 'placeholder'}, value: {type: 'Literal', value: 'Enter full name'}},
      ],
    });
    // Password & JSX spread exemptions must pass with 0 reports
    uxVisitor.JSXOpeningElement?.({
      type: 'JSXOpeningElement',
      name: {type: 'JSXIdentifier', name: 'TextInput'},
      attributes: [
        {type: 'JSXAttribute', name: {type: 'JSXIdentifier', name: 'label'}, value: {type: 'Literal', value: 'Password'}},
        {type: 'JSXAttribute', name: {type: 'JSXIdentifier', name: 'type'}, value: {type: 'Literal', value: 'password'}},
        {type: 'JSXAttribute', name: {type: 'JSXIdentifier', name: 'value'}, value: {type: 'Literal', value: ''}},
      ],
    });
    uxVisitor.JSXOpeningElement?.({
      type: 'JSXOpeningElement',
      name: {type: 'JSXIdentifier', name: 'TextInput'},
      attributes: [{type: 'JSXSpreadAttribute', argument: {type: 'Identifier', name: 'field'}}],
    });
    expect(uxReported).toEqual([
      'vagueButtonLabel',
      'missingFieldLabel',
      'missingExamplePlaceholder',
      'lazyPlaceholder',
    ]);
    expect(reported).toEqual([
      {messageId: 'rawControl', tag: 'button'},
      {messageId: 'rawControl', tag: 'button'},
      {messageId: 'rawControl', tag: 'select'},
      {messageId: 'rawControl', tag: 'details'},
      {messageId: 'rawControl', tag: 'dialog'},
      {messageId: 'rawControl', tag: 'progress'},
      {messageId: 'rawControl', tag: 'meter'},
      {messageId: 'rawControl', tag: 'table'},
      {messageId: 'nativeTextInputType', inputType: 'date'},
      {messageId: 'calcViewport'},
      {messageId: 'dashedEmpty'},
    ]);

    // 6. CLI `init --portable --embed-fonts` + `.agents/rules` + `mehan doctor` exit 0 / exit 1 proof
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mehan-doctor-e2e-'));
    const cliPath = path.join(repoRoot, 'bin/mehan.mjs');
    try {
      const embedSiteDir = path.join(tmpDir, 'embedded-site');
      execFileSync(
        process.execPath,
        [cliPath, 'init', embedSiteDir, '--portable', '--embed-fonts'],
        {stdio: 'pipe'},
      );
      const embeddedCss = fs.readFileSync(
        path.join(embedSiteDir, 'mehan/mehan-portable.css'),
        'utf8',
      );
      const embeddedThemeCss = fs.readFileSync(
        path.join(embedSiteDir, 'mehan/mehan-theme.css'),
        'utf8',
      );
      expect(embeddedCss).toContain('SIL Open Font License 1.1');
      expect(embeddedCss).toContain('data:font/woff2;base64,');
      expect(embeddedThemeCss).toBe(embeddedCss);
      expect(
        fs.existsSync(
          path.join(embedSiteDir, 'mehan/fonts/LICENSE-Bricolage-Grotesque.txt'),
        ),
      ).toBe(true);
      expect(
        fs.existsSync(
          path.join(embedSiteDir, '.agents/rules/mehan-design-system.md'),
        ),
      ).toBe(true);
      const zipPromptCliOut = execFileSync(
        process.execPath,
        [cliPath, 'ai-kit', '--zip-prompt', '--atmosphere', 'stone', '--accent', 'emerald'],
        {stdio: 'pipe', encoding: 'utf8'},
      );
      expect(zipPromptCliOut).toContain('Stone · Mint');
      expect(zipPromptCliOut).toContain('### Build This Application');
      expect(zipPromptCliOut).toContain('- **App idea**');

      // Write a compliant HTML page and verify `doctor` exits 0
      const cleanHtmlPath = path.join(embedSiteDir, 'index.html');
      fs.writeFileSync(
        cleanHtmlPath,
        `<!doctype html><html lang="en"><head><link rel="stylesheet" href="./mehan/mehan-portable.css" /></head><body><button type="button" class="mh-btn mh-btn-primary">Save</button><div class="mh-empty"><div data-mh-empty-scene="workbench"></div></div><script src="./mehan/mehan-portable.js"></script></body></html>`,
        'utf8',
      );
      const docOk = execFileSync(
        process.execPath,
        [cliPath, 'doctor', embedSiteDir],
        {stdio: 'pipe', encoding: 'utf8'},
      );
      expect(docOk).toContain('Mehan Doctor passed');

      // Verify `doctor` also passes cleanly on React .tsx (with PascalCase <Button>/<TextArea> & arrow callbacks)
      // and on the Real-Engine `<script type="text/tsx">` starter (`release/mehan-astryx-cdn.html`)!
      const reactViewDir = path.join(tmpDir, 'react-view');
      fs.mkdirSync(reactViewDir, {recursive: true});
      fs.writeFileSync(
        path.join(reactViewDir, 'Panel.tsx'),
        `import React, {useRef} from 'react';
import {Button, TextArea} from '@astryxdesign/core';
export function Panel({count}: {count: number}) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  // Comment mentioning <button> must be ignored
  return (
    <div>
      <Button label="Run" onClick={() => { if (count > 0) fileRef.current?.click(); }} />
      <TextArea label="Notes" value="" onChange={v => v} />
      <input ref={fileRef} type="file" style={{display: 'none'}} />
      <button type="button" onClick={() => count > 0} className="mh-btn mh-btn-secondary">Custom</button>
    </div>
  );
}`,
        'utf8',
      );
      const reactDocOk = execFileSync(
        process.execPath,
        [cliPath, 'doctor', reactViewDir],
        {stdio: 'pipe', encoding: 'utf8'},
      );
      expect(reactDocOk).toContain('Mehan Doctor passed');

      const cdnDocOk = execFileSync(
        process.execPath,
        [cliPath, 'doctor', path.join(repoRoot, 'release/mehan-astryx-cdn.html')],
        {stdio: 'pipe', encoding: 'utf8'},
      );
      expect(cdnDocOk).toContain('Mehan Doctor passed');

      // Multi-path `doctor apps/studio packages/astryx` scans BOTH directories and passes 0 issues
      const multiDocOk = execFileSync(
        process.execPath,
        [
          cliPath,
          'doctor',
          path.join(repoRoot, 'apps/studio'),
          path.join(repoRoot, 'packages/astryx'),
        ],
        {stdio: 'pipe', encoding: 'utf8'},
      );
      expect(multiDocOk).toContain('Mehan Doctor passed');

      // Verify v1.3 bypass-closing in `mehan doctor`: arbitrary class="foo", dynamic className={dyn},
      // native <select> in TSX, raw <details>/<progress>/<table>, <TextInput type="date">,
      // >2 controls in .mh-empty-actions, and >1 .mh-btn-primary in .mh-modal-footer MUST all fail!
      const badCasesDir = path.join(tmpDir, 'bad-governance-cases');
      fs.mkdirSync(badCasesDir, {recursive: true});
      const badSnippets: Array<{file: string; content: string; expectSubstr: string}> = [
        {
          file: 'bad-select-foo.html',
          content: '<!doctype html><html><body><select class="foo"><option>A</option></select></body></html>',
          expectSubstr: 'Raw unstyled <select>',
        },
        {
          file: 'bad-raw-tags.html',
          content: '<!doctype html><html><body><details><summary>More</summary></details><progress value="50" max="100"></progress><table><tr><td>1</td></tr></table></body></html>',
          expectSubstr: 'Raw unstyled <details>',
        },
        {
          file: 'bad-ux-cta.html',
          content: '<!doctype html><html><body><div class="mh-modal-footer"><button type="button" class="mh-btn mh-btn-primary">A</button><button type="button" class="mh-btn mh-btn-primary">B</button></div><div class="mh-empty-actions"><button type="button" class="mh-btn mh-btn-primary">1</button><button type="button" class="mh-btn mh-btn-secondary">2</button><button type="button" class="mh-btn mh-btn-ghost">3</button></div></body></html>',
          expectSubstr: 'primary CTA buttons',
        },
        {
          file: 'BadDyn.tsx',
          content: 'export function Bad({dyn}: {dyn: string}) { return <button type="button" className={dyn}>Click</button>; }',
          expectSubstr: 'Raw unstyled <button>',
        },
        {
          file: 'BadSelect.tsx',
          content: 'export function Bad() { return <select className="mh-select"><option>A</option></select>; }',
          expectSubstr: 'forbidden in React/JSX',
        },
        {
          file: 'BadTextInput.tsx',
          content: 'export function Bad() { return <TextInput label="Due" type="date" value="" onChange={() => {}} />; }',
          expectSubstr: '<TextInput type="date">',
        },
        {
          file: 'BadTextInputTime.tsx',
          content: 'export function Bad() { return <TextInput label="At" type="time" value="" onChange={() => {}} />; }',
          expectSubstr: '<TextInput type="time">',
        },
        {
          file: 'bad-aria-hidden-bypass.html',
          content: '<!doctype html><html><body><button type="button" aria-hidden="false">Bypass</button></body></html>',
          expectSubstr: 'Raw unstyled <button>',
        },
        {
          file: 'bad-wrong-class-select.html',
          content: '<!doctype html><html><body><select class="mh-card"><option>A</option></select></body></html>',
          expectSubstr: 'Raw unstyled <select>',
        },
        {
          file: 'bad-progress-class.html',
          content: '<!doctype html><html><body><progress class="mh-progress" value="40" max="100"></progress></body></html>',
          expectSubstr: 'Raw unstyled <progress>',
        },
        {
          file: 'bad-tsx-html-select.html',
          content: '<!doctype html><html><body><script type="text/tsx">export function App(){ return <select className="mh-select"><option>A</option></select>; }</script></body></html>',
          expectSubstr: 'forbidden in React/JSX',
        },
        {
          file: 'bad-blank-placeholder.html',
          content: '<!doctype html><html><body><label class="mh-field"><span class="mh-label">Nama lengkap</span><input class="mh-input" /></label></body></html>',
          expectSubstr: 'missing a helpful example placeholder',
        },
        {
          file: 'bad-lazy-placeholder.html',
          content: '<!doctype html><html><body><label class="mh-field"><span class="mh-label">Email</span><input class="mh-input" placeholder="Masukkan teks" /></label></body></html>',
          expectSubstr: 'empty or lazy placeholder',
        },
        {
          file: 'bad-vague-button.html',
          content: '<!doctype html><html><body><button type="button" class="mh-btn mh-btn-primary">Submit</button></body></html>',
          expectSubstr: 'Vague <button> label',
        },
        {
          file: 'BadVagueButton.tsx',
          content: 'export function Bad() { return <Button variant="primary" label="OK" onClick={() => {}} />; }',
          expectSubstr: 'vague action label',
        },
        {
          file: 'bad-alertdialog-vignette.html',
          content: '<!doctype html><html><body><dialog class="mh-modal" role="alertdialog"><div class="mh-modal-body">Delete?</div></dialog></body></html>',
          expectSubstr: 'missing [data-mh-vignette',
        },
        {
          file: 'bad-create-modal-bare-save.html',
          content: '<!doctype html><html><body><dialog class="mh-modal"><div class="mh-modal-header"><strong class="mh-h3">Tambah karyawan</strong></div><div class="mh-modal-footer"><button type="button" class="mh-btn mh-btn-primary">Simpan</button></div></dialog></body></html>',
          expectSubstr: 'Creation dialog ("Tambah karyawan") uses bare "Simpan" CTA',
        },
        {
          file: 'bad-aria-hidden-input-bypass.html',
          content: '<!doctype html><html><body><label class="mh-field"><span class="mh-label">Nama</span><input class="mh-input" aria-hidden="false" /></label></body></html>',
          expectSubstr: 'missing a helpful example placeholder',
        },
      ];
      for (const tc of badSnippets) {
        const tcFile = path.join(badCasesDir, tc.file);
        fs.writeFileSync(tcFile, tc.content, 'utf8');
        let stderr = '';
        let exitedBad = false;
        try {
          execFileSync(process.execPath, [cliPath, 'doctor', tcFile], {
            stdio: 'pipe',
            encoding: 'utf8',
          });
        } catch (err) {
          exitedBad = true;
          stderr = String((err as {stderr?: Buffer | string}).stderr ?? '');
        }
        expect(exitedBad, `Expected doctor to fail on ${tc.file}`).toBe(true);
        expect(stderr, `Expected diagnostic "${tc.expectSubstr}" for ${tc.file}`).toContain(
          tc.expectSubstr,
        );
      }

      // Verify explicit data-mehan-custom / data-mh-custom opt-in AND non-destructive `mehan:doctor` script in `mehan init`
      const customOkDir = path.join(tmpDir, 'custom-optin-ok');
      fs.mkdirSync(customOkDir, {recursive: true});
      fs.writeFileSync(
        path.join(customOkDir, 'package.json'),
        JSON.stringify({name: 'consumer-test', dependencies: {react: '^19.0.0'}, devDependencies: {eslint: '^9.0.0'}}, null, 2),
        'utf8',
      );
      const initReactOut = execFileSync(
        process.execPath,
        [cliPath, 'init', customOkDir, '--github'],
        {stdio: 'pipe', encoding: 'utf8'},
      );
      expect(initReactOut).toContain('@mehan/astryx/eslint');
      const updatedConsumerPkg = JSON.parse(
        fs.readFileSync(path.join(customOkDir, 'package.json'), 'utf8'),
      );
      expect(updatedConsumerPkg.scripts?.['mehan:doctor']).toContain('mehan doctor .');

      fs.writeFileSync(
        path.join(customOkDir, 'CustomWidget.tsx'),
        `export function CustomWidget({txt}: {txt: string}) { const clean = txt.replace(/'/g, ''); return <button type="button" className="my-canvas-node" data-mehan-custom="canvas-timeline-pin">{clean}</button>; }`,
        'utf8',
      );
      fs.writeFileSync(
        path.join(customOkDir, 'custom.html'),
        `<!doctype html><html><body><meter class="my-meter" data-mh-custom="signal-meter" value="0.6"></meter></body></html>`,
        'utf8',
      );
      const customDocOk = execFileSync(
        process.execPath,
        [cliPath, 'doctor', customOkDir],
        {stdio: 'pipe', encoding: 'utf8'},
      );
      expect(customDocOk).toContain('Mehan Doctor passed');

      // Write a non-compliant HTML page (raw <button> without type/class + ghost .mh-bogus-widget) and verify `doctor` exits non-zero
      fs.writeFileSync(
        path.join(embedSiteDir, 'bad.html'),
        `<!doctype html><html><body><button>Raw</button><div class="mh-bogus-widget"></div></body></html>`,
        'utf8',
      );
      let doctorFailed = false;
      try {
        execFileSync(process.execPath, [cliPath, 'doctor', embedSiteDir], {
          stdio: 'pipe',
        });
      } catch {
        doctorFailed = true;
      }
      expect(doctorFailed).toBe(true);

      // 7. Extract `release/mehan-portable-kit.zip` and verify `doctor` passes 0 issues on the full kit (including `examples/reference-single-file.html`)
      const kitExtractDir = path.join(tmpDir, 'kit-extracted');
      const rawKitZip = new Uint8Array(
        fs.readFileSync(path.join(repoRoot, 'release/mehan-portable-kit.zip')),
      );
      const kitEntries = readZipArchive(rawKitZip);
      for (const entry of kitEntries) {
        const destFile = path.join(kitExtractDir, entry.path);
        fs.mkdirSync(path.dirname(destFile), {recursive: true});
        fs.writeFileSync(destFile, entry.data);
      }
      const kitDocOk = execFileSync(
        process.execPath,
        [cliPath, 'doctor', kitExtractDir],
        {stdio: 'pipe', encoding: 'utf8'},
      );
      expect(kitDocOk).toContain('Mehan Doctor passed');

      // 8. Real zero-clone standalone `npx -y -p <release/mehan-portable.tgz> mehan init` & `mehan doctor` outside monorepo
      const npxDir = path.join(tmpDir, 'npx-standalone');
      fs.mkdirSync(npxDir, {recursive: true});
      const npxCmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';
      const portableTgzPath = path
        .join(repoRoot, 'release/mehan-portable.tgz')
        .replaceAll('\\', '/');
      execFileSync(
        npxCmd,
        [
          '-y',
          '-p',
          portableTgzPath,
          'mehan',
          'init',
          '.',
          '--portable',
          '--atmosphere',
          'stone',
          '--accent',
          'emerald',
        ],
        {
          cwd: npxDir,
          stdio: 'pipe',
          shell: process.platform === 'win32',
        },
      );
      expect(fs.existsSync(path.join(npxDir, 'index.html'))).toBe(true);
      expect(fs.existsSync(path.join(npxDir, 'AGENTS.md'))).toBe(true);
      expect(fs.existsSync(path.join(npxDir, 'CLAUDE.md'))).toBe(true);
      expect(
        fs.existsSync(
          path.join(npxDir, '.agents/rules/mehan-design-system.md'),
        ),
      ).toBe(true);
      expect(
        fs.existsSync(path.join(npxDir, 'mehan/mehan-theme.css')),
      ).toBe(true);
      expect(
        fs.readFileSync(path.join(npxDir, 'mehan/mehan-portable.css'), 'utf8'),
      ).toContain(':root[data-atmosphere="cacao"]');
      // Parity lock: CLI `.agents/rules/mehan-design-system.md` matches ZIP single-source generator
      const cliRulesText = fs.readFileSync(
        path.join(npxDir, '.agents/rules/mehan-design-system.md'),
        'utf8',
      );
      expect(cliRulesText).toContain('Stone · Mint');
      expect(cliRulesText).toContain('Practical UX & Interface Writing Contract');
      const kitRulesText = fs.readFileSync(
        path.join(kitExtractDir, '.agents/rules/mehan-design-system.md'),
        'utf8',
      );
      expect(kitRulesText).toContain('Practical UX & Interface Writing Contract');
      expect(
        fs.existsSync(path.join(npxDir, 'mehan/mehan-portable.min.js')),
      ).toBe(true);

      const npxDoctorOut = execFileSync(
        npxCmd,
        ['-y', '-p', portableTgzPath, 'mehan', 'doctor', '.'],
        {
          cwd: npxDir,
          stdio: 'pipe',
          encoding: 'utf8',
          shell: process.platform === 'win32',
        },
      );
      expect(npxDoctorOut).toContain('Mehan Doctor passed');

      // 9. Verify `mehan init . --github` in a fresh directory WITHOUT package.json scaffolds React (`MehanProvider.tsx` + `mehan.css`), and `mehan init . --portable` updates `mehan/mehan-theme.css`
      const freshReactDir = path.join(tmpDir, 'fresh-react-no-pkg');
      fs.mkdirSync(freshReactDir, {recursive: true});
      execFileSync(process.execPath, [cliPath, 'init', freshReactDir, '--github'], {
        stdio: 'pipe',
      });
      expect(fs.existsSync(path.join(freshReactDir, 'MehanProvider.tsx'))).toBe(true);
      expect(fs.existsSync(path.join(freshReactDir, 'mehan.css'))).toBe(true);

      execFileSync(
        process.execPath,
        [cliPath, 'init', kitExtractDir, '--portable', '--atmosphere', 'cacao', '--accent', 'terracotta'],
        {stdio: 'pipe'},
      );
      const updatedThemeCss = fs.readFileSync(
        path.join(kitExtractDir, 'mehan/mehan-theme.css'),
        'utf8',
      );
      expect(updatedThemeCss).toContain('Cacao');

      // 10. Verify custom sizeBase (28px) overrides :root[data-density="compact"], invalid theme import accents throw cleanly, and packed release/*.tgz tarballs contain zero "workspace:*"
      const customCompactCss = generatePortableCss({
        name: 'mh-compact-28',
        atmosphere: 'porcelain',
        accent: 'blueberry',
        sizeBase: 28,
      });
      expect(
        customCompactCss.lastIndexOf('--mh-ctrl-md:28px'),
      ).toBeGreaterThan(customCompactCss.indexOf(':root[data-density="compact"]{--mh-ctrl-sm:28px;--mh-ctrl-md:32px'));

      const fallbackState: FullThemeEditorState = {
        seed: {...DEFAULT_SEED_CONFIG},
        tokenOverrides: {},
        customOverrides: [],
      };
      expect(() =>
        parseImportedThemeText('{"seed":{"accent":"invalid-word"}}', fallbackState),
      ).toThrow(/Unsupported accent/);
      expect(
        parseImportedThemeText('{"seed":{"accent":"Royal"}}', fallbackState).seed.accent,
      ).toBe('blueberry');

      for (const tgzName of ['mehan-dna.tgz', 'mehan-astryx.tgz', 'mehan-portable.tgz']) {
        const unpackCheckDir = path.join(tmpDir, `unpack-${tgzName}`);
        fs.mkdirSync(unpackCheckDir, {recursive: true});
        execFileSync('tar', ['-xzf', path.join(repoRoot, 'release', tgzName), '-C', unpackCheckDir], {
          stdio: 'pipe',
        });
        const packedManifest = fs.readFileSync(
          path.join(unpackCheckDir, 'package/package.json'),
          'utf8',
        );
        expect(packedManifest).not.toContain('workspace:*');
      }
    } finally {
      fs.rmSync(tmpDir, {recursive: true, force: true});
    }
  }, 30_000);
});
