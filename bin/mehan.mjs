#!/usr/bin/env node
/**
 * Mehan Design System Universal Helper CLI (`node bin/mehan.mjs`)
 * Works identically on Windows, macOS, and Linux:
 *   node bin/mehan.mjs init [target-dir] [--from theme.json] [--atmosphere porcelain|confectionery|stone] [--accent blueberry|#hex]
 *        [--depth 1] [--radius 1] [--radius-base <px>] [--type-base 14] [--type-ratio 1.22] [--size-base 36]
 *        [--spacing-base 4] [--duration-step 1] [--density standard|compact] [--motion expressive|standard|crisp|calm]
 *        [--tailwind] [--github|--local|--npm] [--portable] [--embed-fonts] [--no-agent-rules]
 *   node bin/mehan.mjs doctor [target-dir-or-file]
 *   node bin/mehan.mjs ai-kit [--from theme.json] [--atmosphere porcelain] [--accent blueberry] [--offline] [--out prototype-kit.md]
 *   node bin/mehan.mjs tokens [--from theme.json] [--atmosphere porcelain] [--accent blueberry] [--out mehan-tokens.w3c.json]
 *   node bin/mehan.mjs set-scope <@newscope>
 */
import fs from 'node:fs';
import path from 'node:path';

const repoRoot = path.resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const cmd = args[0] ?? 'help';

function readWorkspaceVersion() {
  try {
    const pkg = JSON.parse(
      fs.readFileSync(path.join(repoRoot, 'package.json'), 'utf8').replace(/^\uFEFF/, ''),
    );
    return typeof pkg.version === 'string' ? pkg.version : '1.1.1';
  } catch {
    return '1.1.1';
  }
}

function readFlag(name, fallback = undefined) {
  const idx = args.indexOf(name);
  return idx !== -1 && args[idx + 1] !== undefined ? args[idx + 1] : fallback;
}

function readNumberFlag(name, fallback = undefined) {
  const raw = readFlag(name, undefined);
  if (raw === undefined) return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function readJsonSafe(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, ''));
}

function readCurrentScope() {
  const dnaPkg = readJsonSafe(path.join(repoRoot, 'packages/dna/package.json'));
  const match = /^(@[^/]+)\//.exec(dnaPkg.name);
  return match ? match[1] : '@mehan';
}

function readGithubRepoUrl() {
  try {
    const rootPkg = readJsonSafe(path.join(repoRoot, 'package.json'));
    const rawUrl = typeof rootPkg?.repository === 'string'
      ? rootPkg.repository
      : rootPkg?.repository?.url;
    if (typeof rawUrl === 'string' && rawUrl.trim().length > 0) {
      return rawUrl.trim().replace(/^git\+/, '').replace(/\.git$/, '').replace(/\/$/, '');
    }
  } catch {
    // Fallback below
  }
  return 'https://github.com/alamehan/mehan-design-system';
}

function readHomepageCdnUrl() {
  try {
    const rootPkg = readJsonSafe(path.join(repoRoot, 'package.json'));
    if (typeof rootPkg?.homepage === 'string' && rootPkg.homepage.trim().length > 0) {
      return `${rootPkg.homepage.trim().replace(/\/+$/, '')}/cdn`;
    }
  } catch {
    // Fallback below
  }
  return 'https://alamehan.github.io/mehan-design-system/cdn';
}

function defaultAccentForAtmosphere(atm) {
  switch (atm) {
    case 'confectionery':
      return 'strawberry';
    case 'stone':
      return 'teal';
    case 'butter':
      return 'cobalt';
    case 'matcha':
      return 'matcha';
    case 'cacao':
      return 'cacao';
    case 'periwinkle':
      return 'grape';
    case 'obsidian':
      return 'cobalt';
    case 'porcelain':
    default:
      return 'blueberry';
  }
}

/**
 * Parses a theme JSON exported from Mehan Studio (`{ seed, tokenOverrides, customOverrides }`),
 * a W3C DTCG token file (`{ $metadata }`), or a flat DNA options JSON.
 */
function loadFromJsonSeed() {
  const fromPath = readFlag('--from', null);
  if (!fromPath) return {seed: {}, tokenOverrides: undefined, customOverrides: undefined};
  const resolved = path.resolve(process.cwd(), fromPath);
  if (!fs.existsSync(resolved)) {
    console.error(`❌ Theme JSON file not found: ${resolved}`);
    process.exit(1);
  }
  const raw = readJsonSafe(resolved);
  const src =
    raw && typeof raw === 'object'
      ? raw.seed && typeof raw.seed === 'object'
        ? raw.seed
        : raw.$metadata && typeof raw.$metadata === 'object'
          ? raw.$metadata
          : raw
      : {};
  return {
    seed: src,
    tokenOverrides:
      raw && typeof raw.tokenOverrides === 'object' && raw.tokenOverrides !== null
        ? raw.tokenOverrides
        : undefined,
    customOverrides: Array.isArray(raw?.customOverrides) ? raw.customOverrides : undefined,
  };
}

const COMPONENT_VAR_TO_OVERRIDE = {
  '--button-radius': [
    {component: 'button', cssProperty: 'borderRadius'},
    {component: 'icon-button', cssProperty: 'borderRadius'},
    {component: 'toggle-button', cssProperty: 'borderRadius'},
  ],
  '--card-radius': [
    {component: 'card', cssProperty: 'borderRadius'},
    {component: 'clickable-card', cssProperty: 'borderRadius'},
    {component: 'selectable-card', cssProperty: 'borderRadius'},
  ],
  '--card-padding': [
    {component: 'card', cssProperty: 'padding'},
    {component: 'clickable-card', cssProperty: 'padding'},
  ],
  '--input-radius': [
    {component: 'text-input', cssProperty: '--_field-radius'},
    {component: 'text-area', cssProperty: '--_field-radius'},
    {component: 'number-input', cssProperty: '--_field-radius'},
    {component: 'date-input', cssProperty: '--_field-radius'},
    {component: 'date-range-input', cssProperty: '--_field-radius'},
    {component: 'date-time-input-date-segment', cssProperty: '--_field-radius'},
    {component: 'date-time-input-time-segment', cssProperty: '--_field-radius'},
    {component: 'time-input', cssProperty: '--_field-radius'},
    {component: 'typeahead', cssProperty: '--_field-radius'},
    {component: 'tokenizer', cssProperty: '--_field-radius'},
    {component: 'power-search', cssProperty: '--_field-radius'},
    {component: 'selector', cssProperty: '--_field-radius'},
    {component: 'multi-selector', cssProperty: '--_field-radius'},
    {component: 'file-input', cssProperty: 'borderRadius'},
  ],
  '--banner-radius': [{component: 'banner', cssProperty: 'borderRadius'}],
  '--segmented-control-radius': [
    {component: 'segmented-control', cssProperty: 'borderRadius'},
  ],
  '--segmented-control-padding': [
    {component: 'segmented-control', cssProperty: 'padding'},
  ],
  '--dialog-radius': [
    {component: 'dialog', cssProperty: 'borderRadius'},
    {component: 'alert-dialog', cssProperty: 'borderRadius'},
  ],
  '--dialog-padding': [
    {component: 'dialog', cssProperty: 'padding'},
    {component: 'dialog', cssProperty: '--astryx-dialog-padding'},
    {component: 'alert-dialog', cssProperty: 'padding'},
  ],
  '--dropdown-radius': [
    {component: 'dropdown-menu', cssProperty: 'borderRadius'},
    {component: 'dropdown-menu', cssProperty: '--_dropdown-menu-radius'},
    {component: 'context-menu', cssProperty: 'borderRadius'},
    {component: 'context-menu', cssProperty: '--_dropdown-menu-radius'},
    {component: 'more-menu', cssProperty: 'borderRadius'},
    {component: 'more-menu', cssProperty: '--_dropdown-menu-radius'},
    {component: 'selector-popup', cssProperty: 'borderRadius'},
    {component: 'multi-selector-popup', cssProperty: 'borderRadius'},
    {component: 'complex-selector-popup', cssProperty: 'borderRadius'},
  ],
  '--dropdown-padding': [
    {component: 'dropdown-menu', cssProperty: 'padding'},
    {component: 'dropdown-menu', cssProperty: '--_dropdown-menu-padding'},
    {component: 'context-menu', cssProperty: 'padding'},
    {component: 'context-menu', cssProperty: '--_dropdown-menu-padding'},
    {component: 'more-menu', cssProperty: 'padding'},
    {component: 'more-menu', cssProperty: '--_dropdown-menu-padding'},
  ],
  '--section-padding': [{component: 'section', cssProperty: 'padding'}],
  '--popover-radius': [{component: 'popover', cssProperty: 'borderRadius'}],
  '--hovercard-radius': [{component: 'hover-card', cssProperty: 'borderRadius'}],
  '--composer-radius': [
    {component: 'chat-composer', cssProperty: '--_chat-composer-radius'},
    {component: 'chat-composer', cssProperty: 'borderRadius'},
  ],
  '--composer-padding': [
    {component: 'chat-composer', cssProperty: '--_chat-composer-padding'},
  ],
};

function splitOverridesForTheme(tokenOverrides, customOverrides) {
  const rawTokens = {};
  const components = {};
  if (tokenOverrides && typeof tokenOverrides === 'object') {
    for (const [k, v] of Object.entries(tokenOverrides)) {
      if (!v) continue;
      const mappings = COMPONENT_VAR_TO_OVERRIDE[k];
      if (mappings) {
        for (const {component, cssProperty} of mappings) {
          components[component] ??= {base: {}};
          components[component].base[cssProperty] = String(v);
        }
      } else {
        rawTokens[k] = String(v);
      }
    }
  }
  if (Array.isArray(customOverrides)) {
    for (const item of customOverrides) {
      if (!item || !item.component || !item.property || !item.value) continue;
      components[item.component] ??= {base: {}};
      components[item.component].base[item.property] = String(item.value);
    }
  }
  return {
    rawTokens: Object.keys(rawTokens).length > 0 ? rawTokens : undefined,
    components: Object.keys(components).length > 0 ? components : undefined,
  };
}

function resolveCliSeedOptions() {
  const {seed: fromSeed, tokenOverrides, customOverrides} = loadFromJsonSeed();
  const {rawTokens, components} = splitOverridesForTheme(tokenOverrides, customOverrides);
  const themeFlag = readFlag('--theme', null);
  const atmosphere =
    themeFlag?.replace(/^mehan-/, '') ??
    readFlag('--atmosphere', fromSeed.atmosphere ?? 'porcelain');
  const accent = readFlag(
    '--accent',
    fromSeed.accent ?? defaultAccentForAtmosphere(atmosphere),
  );
  const depth = readNumberFlag('--depth', fromSeed.depth ?? 1);
  const radiusScale = readNumberFlag('--radius', fromSeed.radiusScale ?? 1);
  const radiusBase = readNumberFlag(
    '--radius-base',
    fromSeed.radiusBase !== null && fromSeed.radiusBase !== undefined
      ? Number(fromSeed.radiusBase)
      : undefined,
  );
  const typeBase = readNumberFlag('--type-base', fromSeed.typeBase);
  const typeRatio = readNumberFlag('--type-ratio', fromSeed.typeRatio);
  const sizeBase = readNumberFlag('--size-base', fromSeed.sizeBase);
  const spacingBase = readNumberFlag('--spacing-base', fromSeed.spacingBase);
  const durationStep = readNumberFlag('--duration-step', fromSeed.durationStep);

  const derivedDensity =
    sizeBase !== undefined && sizeBase <= 32 ? 'compact' : 'standard';
  const density = readFlag('--density', fromSeed.density ?? derivedDensity);
  const motion = readFlag('--motion', fromSeed.motion ?? 'expressive');
  const lipStyle = readFlag('--lip', fromSeed.lipStyle ?? 'candy');
  const segmentedStyle = readFlag('--segmented', fromSeed.segmentedStyle ?? 'raised');
  const wellStyle = readFlag('--well', fromSeed.wellStyle ?? 'recessed');
  const headingFont = readFlag(
    '--heading-font',
    fromSeed.headingFont ?? fromSeed.displayFamily ?? 'Bricolage Grotesque',
  );
  const bodyFont = readFlag(
    '--body-font',
    fromSeed.bodyFont ?? fromSeed.bodyFamily ?? 'Figtree',
  );
  const codeFont = readFlag(
    '--code-font',
    fromSeed.codeFont ?? fromSeed.monoFamily ?? 'Geist Mono',
  );

  const dnaOptions = {
    atmosphere,
    accent,
    depth,
    radiusScale,
    ...(radiusBase !== undefined ? {radiusBase} : {}),
    ...(typeBase !== undefined ? {typeBase} : {}),
    ...(typeRatio !== undefined ? {typeRatio} : {}),
    ...(sizeBase !== undefined ? {sizeBase} : {}),
    ...(spacingBase !== undefined ? {spacingBase} : {}),
    ...(durationStep !== undefined ? {durationStep} : {}),
    density,
    motion,
    lipStyle,
    segmentedStyle,
    wellStyle,
    headingFont,
    bodyFont,
    codeFont,
  };

  return {dnaOptions, tokenOverrides: rawTokens, components};
}

if (cmd === 'ai-kit') {
  const {dnaOptions, tokenOverrides, components} = resolveCliSeedOptions();
  const out = readFlag('--out', null);
  const isOffline = args.includes('--offline');
  const {generateAiPrototypeKit, generateOfflineAiPrototypeKit} = await import(
    new URL('../packages/portable/dist/index.js', import.meta.url).href
  );
  const kit = isOffline
    ? generateOfflineAiPrototypeKit(dnaOptions)
    : generateAiPrototypeKit({
        ...dnaOptions,
        tokens: tokenOverrides,
        components,
        cdnBaseUrl: readHomepageCdnUrl(),
        runtimePrefix: readCurrentScope().slice(1),
      });
  if (out) {
    const dest = path.resolve(process.cwd(), out);
    fs.writeFileSync(dest, kit, 'utf8');
    console.log(
      `✅ Wrote Mehan ${isOffline ? 'Offline CSS ' : ''}AI Prototype Kit to ${dest}`,
    );
  } else {
    process.stdout.write(kit);
  }
  process.exit(0);
}

if (cmd === 'tokens') {
  const {dnaOptions} = resolveCliSeedOptions();
  const out = readFlag('--out', 'mehan-tokens.w3c.json');
  const {exportW3cDesignTokens} = await import(
    new URL('../packages/portable/dist/index.js', import.meta.url).href
  );
  const json = `${JSON.stringify(
    exportW3cDesignTokens({
      name: `mehan-${dnaOptions.atmosphere}`,
      ...dnaOptions,
    }),
    null,
    2,
  )}\n`;
  const dest = path.resolve(process.cwd(), out);
  fs.writeFileSync(dest, json, 'utf8');
  console.log(`✅ Exported W3C DTCG design tokens to ${dest}`);
  process.exit(0);
}

if (cmd === 'set-scope') {
  const rawScope = args[1];
  if (!rawScope || !/^@[a-z0-9-]+$/i.test(rawScope)) {
    console.error('Usage: node bin/mehan.mjs set-scope @yourscope');
    process.exit(1);
  }
  const nextScope = rawScope.toLowerCase();
  const prevScope = readCurrentScope();
  if (nextScope === prevScope) {
    console.log(`ℹ️ Workspace already uses scope ${nextScope}.`);
    process.exit(0);
  }

  const prevBare = prevScope.slice(1);
  const nextBare = nextScope.slice(1);

  const textExts = new Set(['.json', '.ts', '.tsx', '.mjs', '.md', '.css', '.yml', '.yaml']);
  const skipDirs = new Set([
    'node_modules',
    'dist',
    'dist-single',
    'release',
    '.git',
    'test-results',
    'playwright-report',
  ]);
  let touched = 0;

  function walk(dir) {
    for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
      if (skipDirs.has(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (
        textExts.has(path.extname(entry.name)) &&
        entry.name !== 'STUDIO.html' &&
        entry.name !== 'pnpm-lock.yaml'
      ) {
        const content = fs.readFileSync(full, 'utf8');
        const updated = content
          .replaceAll(`${prevScope}/dna`, `${nextScope}/dna`)
          .replaceAll(`${prevScope}/astryx`, `${nextScope}/astryx`)
          .replaceAll(`${prevScope}/portable`, `${nextScope}/portable`)
          .replaceAll(`${prevScope}/studio`, `${nextScope}/studio`)
          .replaceAll(`${prevBare}-astryx-`, `${nextBare}-astryx-`)
          .replaceAll(`${prevBare}-dna-`, `${nextBare}-dna-`)
          .replaceAll(`${prevBare}-portable-`, `${nextBare}-portable-`);
        if (updated !== content) {
          fs.writeFileSync(full, updated, 'utf8');
          touched += 1;
        }
      }
    }
  }

  walk(repoRoot);
  console.log(
    `✅ Updated package scope from ${prevScope}/* to ${nextScope}/* across ${touched} source/manifest files.`,
  );
  console.log('   Next step: run `pnpm install && pnpm verify` to rebuild tarballs and STUDIO.html.');
  process.exit(0);
}

function buildConsumerAgentRulesMarkdown(track, dnaOptions, scope) {
  const isReact = track === 'react';
  return `# Mehan Design System — Consumer Compliance Contract (${dnaOptions.atmosphere} · ${dnaOptions.accent})

Follow these binding UI & UX rules whenever creating or editing views in this project:

1. **Product Identity Lock:** Give this product its own domain name and a sculpted multi-element geometric emblem (${isReact ? '`<IconTile motion="hover" size="sm">`' : '`.mh-icon-tile[data-motion="hover"]`'} — calm at rest in topbars). **Never** render Mehan Studio's 12-theme picker, a theme-preset badge, or a single-letter \`"M"\` monogram; expose only an icon-only Moon/Sun Light/Dark toggle in the header.
2. **Zero Raw Unstyled HTML Controls:** Never leave raw \`<button>\`, \`<input>\`, \`<select>\`, or \`<textarea>\` elements unstyled (${isReact ? `use \`@astryxdesign/core\` + \`${scope}/astryx\` components, and enable \`${scope}/astryx/eslint\`` : 'use `.mh-btn`, `.mh-input`, `.mh-select`, `.mh-textarea`, and always declare `type="button"` on non-submit buttons'}). Never invent ghost \`.mh-*\` or \`.mehan-*\` class names.
3. **7-Role Tactile Surface Hierarchy & Custom Widgets:** Derive all custom domain surfaces strictly from Mehan tokens (\`socket < well < paper < tray < surface < raised < float\`). Place inner groups inside \`tray\` (${isReact ? '`var(--mehan-tray)` + `var(--mehan-shadow-tray)`' : '`.mh-tray`'}) rather than nesting white card-inside-card, keep \`:focus-visible\` neutral ink (\`Focus != Selection\`), and guarantee \`>= 44px\` touch targets on coarse pointers.
4. **Spatial Shell Ergonomics (Zero \`calc(100dvh - ...)\`):** Use ${isReact ? '`<StudioShell>` (`100dvh` flex chain with `minHeight: 0` panes) for full-viewport studios/IDEs or `<WorkspaceLayout>` for multi-pane apps' : '`.mh-studio-shell` (`100dvh` flex chain with `min-height: 0` panes) or `.mh-workspace`'}, releasing outer height cleanly at \`<= 560px\` height (\`200%\` zoom) and \`<= 768px\` mobile while capping mobile sticky headers at \`<= 240px\`.
5. **Calm Visual Forms, 2-Tier 2.5D Empty States & Role-Based Dialogs:**
   - Use ${isReact ? '`<ChoiceTiles>` (`<VisualTile>` / `<MaterialGem>`)' : '`.mh-choice-tiles > .mh-choice` (`role="radiogroup"` + `role="radio" aria-checked="true|false"`)'} so unselected tiles stay calm neutral and only the active choice lights up in brand accent. Keep segmented controls single-row (\`2–4\` items); switch \`4+\` mobile items to ${isReact ? '`<Selector placement="below">`' : '`.mh-select`'}.
   - Use ${isReact ? '`<MehanEmptyState scene="workbench | canvas | document | atlas | media | vault" />`' : '`.mh-empty` + `[data-mh-empty-scene="workbench|canvas|document|atlas|media|vault"]`'} with **zero** \`1px dashed\` borders (reserve dashed borders strictly for file dropzones) and **at most 2 top-level action buttons** (pack extra sample presets into a secondary \`SplitButton\`).
   - Standard modals/drawers allow \`X\`, \`Escape\`, and backdrop click; irreversible/state-replacing confirmations use ${isReact ? '`<ConfirmDialog kind="delete | reset | replace | restore" />`' : '`<dialog class="mh-modal" role="alertdialog">` + `[data-mh-vignette="delete|reset|replace|restore"]`'} (**no** \`X\` button, backdrop-click blocked, \`Cancel\` auto-focused, verb-first action label).
6. **Automated Compliance Verification:** Run \`node <path-to-mehan-design-system>/bin/mehan.mjs doctor .\` (or \`window.MehanPortable.audit()\` in portable HTML) before completing UI changes and resolve all reported issues.
`;
}

function writeConsumerAgentRulesIfEnabled(targetDir, track, dnaOptions, scope) {
  if (args.includes('--no-agent-rules')) return null;
  const rulesDir = path.join(targetDir, '.agents', 'rules');
  fs.mkdirSync(rulesDir, {recursive: true});
  const rulesPath = path.join(rulesDir, 'mehan-design-system.md');
  fs.writeFileSync(
    rulesPath,
    buildConsumerAgentRulesMarkdown(track, dnaOptions, scope),
    'utf8',
  );
  return rulesPath;
}

function collectDefinedMehanClasses(extraCssTexts = []) {
  const known = new Set([
    'is-active',
    'is-ghost',
    'is-open',
    'is-collapsed',
    'is-end',
    'is-2col',
    'is-compact',
    'is-stacked',
    'is-inline',
  ]);
  const sources = [...extraCssTexts];
  for (const rel of [
    'packages/portable/dist/mehan-portable.css',
    'packages/astryx/src/styles.css',
  ]) {
    const p = path.join(repoRoot, rel);
    if (fs.existsSync(p)) {
      sources.push(fs.readFileSync(p, 'utf8'));
    }
  }
  for (const css of sources) {
    for (const m of css.matchAll(/\.((?:mh|mehan)-[a-zA-Z0-9_-]+)/g)) {
      known.add(m[1]);
    }
  }
  return known;
}

if (cmd === 'doctor') {
  const positional = args.slice(1).filter(a => !a.startsWith('--'));
  const targetPath = path.resolve(process.cwd(), positional[0] ?? '.');
  if (!fs.existsSync(targetPath)) {
    console.error(`❌ Target path not found: ${targetPath}`);
    process.exit(1);
  }

  const uiExts = new Set(['.html', '.tsx', '.jsx', '.vue', '.svelte', '.css']);
  const skipDirs = new Set([
    'node_modules',
    'dist',
    'dist-single',
    'release',
    '.git',
    '.next',
    'build',
    'coverage',
    'test-results',
    'playwright-report',
  ]);

  const files = [];
  function collectFiles(entryPath) {
    const stat = fs.statSync(entryPath);
    if (stat.isDirectory()) {
      for (const d of fs.readdirSync(entryPath, {withFileTypes: true})) {
        if (skipDirs.has(d.name)) continue;
        collectFiles(path.join(entryPath, d.name));
      }
    } else if (
      uiExts.has(path.extname(entryPath).toLowerCase()) &&
      path.basename(entryPath) !== 'STUDIO.html'
    ) {
      files.push(entryPath);
    }
  }
  collectFiles(targetPath);

  const localCssTexts = [];
  for (const f of files) {
    const raw = fs.readFileSync(f, 'utf8');
    if (f.endsWith('.css')) {
      localCssTexts.push(raw);
    } else {
      for (const sm of raw.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
        localCssTexts.push(sm[1]);
      }
    }
  }
  const knownMehanClasses = collectDefinedMehanClasses(localCssTexts);
  const violations = [];

  function lineOfIndex(text, index) {
    let line = 1;
    for (let i = 0; i < index && i < text.length; i += 1) {
      if (text.charCodeAt(i) === 10) line += 1;
    }
    return line;
  }

  function maskJsCommentsPreservingNewlines(source) {
    let out = '';
    let i = 0;
    let quote = '';
    while (i < source.length) {
      const ch = source[i];
      const next = source[i + 1];
      if (quote) {
        out += ch;
        if (ch === '\\' && i + 1 < source.length) {
          out += source[i + 1];
          i += 2;
          continue;
        }
        if (ch === quote) quote = '';
        i += 1;
        continue;
      }
      if (ch === '"' || ch === "'" || ch === '`') {
        quote = ch;
        out += ch;
        i += 1;
        continue;
      }
      if (ch === '/' && next === '*') {
        out += '  ';
        i += 2;
        while (i < source.length && !(source[i] === '*' && source[i + 1] === '/')) {
          out += source[i] === '\n' ? '\n' : ' ';
          i += 1;
        }
        if (i < source.length) {
          out += '  ';
          i += 2;
        }
        continue;
      }
      if (ch === '/' && next === '/') {
        const prev = i > 0 ? source[i - 1] : '';
        if (prev !== ':') {
          while (i < source.length && source[i] !== '\n') {
            out += ' ';
            i += 1;
          }
          continue;
        }
      }
      out += ch;
      i += 1;
    }
    return out;
  }

  function scanRawHtmlControlOpeningTags(source) {
    const results = [];
    const openRe = /<(button|input|select|textarea|BUTTON|INPUT|SELECT|TEXTAREA)(?=[\s/>])/g;
    let m;
    while ((m = openRe.exec(source)) !== null) {
      const tagName = m[1].toLowerCase();
      const startIndex = m.index;
      let cursor = startIndex + m[0].length;
      let quote = '';
      let braceDepth = 0;
      while (cursor < source.length) {
        const ch = source[cursor];
        if (quote) {
          if (ch === '\\' && cursor + 1 < source.length) {
            cursor += 2;
            continue;
          }
          if (ch === quote) quote = '';
          cursor += 1;
          continue;
        }
        if (ch === '"' || ch === "'" || ch === '`') {
          quote = ch;
          cursor += 1;
          continue;
        }
        if (ch === '{') {
          braceDepth += 1;
          cursor += 1;
          continue;
        }
        if (ch === '}' && braceDepth > 0) {
          braceDepth -= 1;
          cursor += 1;
          continue;
        }
        if (ch === '>' && braceDepth === 0) {
          break;
        }
        cursor += 1;
      }
      const attrs = source.slice(startIndex + m[0].length, cursor);
      results.push({tagName, attrs, index: startIndex});
    }
    return results;
  }

  for (const file of files) {
    const ext = path.extname(file).toLowerCase();
    const raw = fs.readFileSync(file, 'utf8');
    const rel = path.relative(process.cwd(), file) || path.basename(file);

    // 1. Check fragile shell viewport height math (`height: calc(100dvh - ...)` / `min-height: calc(100vh - ...)` on non-sticky/non-fixed flow boxes)
    const findShellCalcViolations = (cssText, baseOffset) => {
      for (const block of cssText.matchAll(/\{([^{}]*)\}/g)) {
        const body = block[1];
        if (/\bposition\s*:\s*(?:sticky|fixed)\b/i.test(body)) continue;
        const bodyOffset = (block.index ?? 0) + 1;
        for (const cm of body.matchAll(/(?:^|;)\s*(?:min-)?height\s*:\s*calc\(\s*100d?vh\s*-/gi)) {
          violations.push(
            `${rel}:${lineOfIndex(raw, baseOffset + bodyOffset + (cm.index ?? 0))} — Fragile viewport height math (${cm[0].replace(/^;/, '').trim()}...); use .mh-studio-shell / <StudioShell> 100dvh flex chain with min-height: 0.`,
          );
        }
      }
    };
    if (ext === '.css') {
      const cssNoComments = raw.replace(/\/\*[\s\S]*?\*\//g, s => s.replace(/[^\n]/g, ' '));
      findShellCalcViolations(cssNoComments, 0);
    } else {
      for (const sm of raw.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
        const styleOffset = (sm.index ?? 0) + sm[0].indexOf(sm[1]);
        const cssBody = sm[1].replace(/\/\*[\s\S]*?\*\//g, s => s.replace(/[^\n]/g, ' '));
        findShellCalcViolations(cssBody, styleOffset);
      }
      for (const im of raw.matchAll(/(?:style\s*=\s*["'][^"']*(?:^|;)\s*(?:min-)?height\s*:\s*calc\(\s*100d?vh\s*-|\b(?:minHeight|height)\s*:\s*['"`]calc\(\s*100d?vh\s*-)/gi)) {
        violations.push(
          `${rel}:${lineOfIndex(raw, im.index ?? 0)} — Fragile inline viewport height math; use .mh-studio-shell / <StudioShell> 100dvh flex chain with min-height: 0.`,
        );
      }
    }

    // 2. Check dashed border on .mh-empty / empty-state rules in CSS or inline styles
    if (ext === '.css') {
      for (const dm of raw.matchAll(/\.(?:mh-empty|mehan-empty-state)[^{]*\{[^}]*\bdashed\b/gi)) {
        violations.push(
          `${rel}:${lineOfIndex(raw, dm.index ?? 0)} — Non-dropzone empty state uses a dashed border; use floating 2.5D EmptyScene without dashed box outlines.`,
        );
      }
      continue;
    }

    // Strip HTML/JS comments, <style>, and non-TSX <script> blocks (preserving newlines so line numbers stay exact!)
    const maskKeepNewlines = s => s.replace(/[^\n]/g, ' ');
    let scrubbed = raw
      .replace(/<!--[\s\S]*?-->/g, maskKeepNewlines)
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, maskKeepNewlines)
      .replace(
        /<script\b(?![^>]*type=["']text\/(?:tsx|jsx|babel)["'])[^>]*>[\s\S]*?<\/script>/gi,
        maskKeepNewlines,
      );
    if (
      ext === '.tsx' ||
      ext === '.jsx' ||
      /<script\b[^>]*type=["']text\/(?:tsx|jsx|babel)["']/i.test(raw)
    ) {
      scrubbed = maskJsCommentsPreservingNewlines(scrubbed);
    }

    // 3. Check Studio 12-theme picker leak in consumer UI
    if (
      scrubbed.includes('Porcelain SaaS') &&
      scrubbed.includes('Confectionery') &&
      scrubbed.includes('Kyoto Matcha')
    ) {
      violations.push(
        `${rel}:1 — Mehan Studio multi-theme picker leaked into consumer UI; lock one product seed and expose only Light/Dark toggle.`,
      );
    }

    // 4. Check ghost .mh-* / .mehan-* classes in static class / className attributes
    for (const clm of scrubbed.matchAll(/\b(?:class|className)\s*=\s*["']([^"']+)["']/g)) {
      const tokens = clm[1].trim().split(/\s+/).filter(Boolean);
      for (const tok of tokens) {
        if (
          (tok.startsWith('mh-') || tok.startsWith('mehan-')) &&
          !knownMehanClasses.has(tok)
        ) {
          violations.push(
            `${rel}:${lineOfIndex(raw, clm.index ?? 0)} — Unknown Mehan class ".${tok}" (not defined in @mehan/portable, @mehan/astryx, or project CSS).`,
          );
        }
      }
      if (
        tokens.includes('mh-empty') &&
        /style\s*=\s*["'][^"']*dashed/i.test(
          scrubbed.slice(Math.max(0, (clm.index ?? 0) - 80), (clm.index ?? 0) + clm[0].length + 120),
        )
      ) {
        violations.push(
          `${rel}:${lineOfIndex(raw, clm.index ?? 0)} — .mh-empty uses inline dashed border; reserve dashed borders strictly for file upload dropzones.`,
        );
      }
    }

    // 5. Check raw native HTML controls (<button>, <input>, <select>, <textarea>)
    // Case-sensitive tag scan ensures PascalCase React/Vue/Svelte components (<Button>, <TextArea>) are never false-flagged,
    // and brace/quote balancing handles JSX callbacks like `onClick={() => ...}` cleanly.
    for (const {tagName, attrs, index} of scanRawHtmlControlOpeningTags(scrubbed)) {
      const line = lineOfIndex(raw, index);

      if (/\bhidden\b/i.test(attrs)) continue;
      if (tagName === 'input' && /\btype\s*=\s*["']hidden["']/i.test(attrs)) continue;
      if (
        tagName === 'input' &&
        /\btype\s*=\s*["']file["']/i.test(attrs) &&
        (/\bdisplay\s*:\s*['"]?none['"]?/i.test(attrs) || /\bstyle\s*=\s*\{/.test(attrs))
      ) {
        continue;
      }
      if (tagName === 'input' && /\bmaxlength\s*=\s*(?:["']?1["']?|\{1\})\b/i.test(attrs)) {
        continue;
      }

      if (ext === '.html' && tagName === 'button' && !/\btype\s*=\s*(?:["']|\{)/i.test(attrs)) {
        violations.push(
          `${rel}:${line} — HTML <button> missing explicit type="button" or type="submit".`,
        );
      }

      if (tagName === 'button' && /\baria-selected\s*=/i.test(attrs)) {
        const roleMatch = /\brole\s*=\s*["']([^"']+)["']/i.exec(attrs);
        const role = roleMatch ? roleMatch[1] : '';
        if (!/^(tab|option|treeitem|gridcell|row|columnheader)$/.test(role)) {
          violations.push(
            `${rel}:${line} — Illegal aria-selected on <button> without tab/option role (use role="radio" + aria-checked inside role="radiogroup").`,
          );
        }
      }

      const hasDynamicClass =
        /\bclassName\s*=\s*\{/.test(attrs) ||
        /(?::class|v-bind:class|class:[a-zA-Z0-9_-]+)\s*=/.test(attrs);
      if (hasDynamicClass) continue;
      if (
        tagName === 'button' &&
        /\brole\s*=\s*["']radio["']/i.test(attrs) &&
        /\baria-checked\s*=/i.test(attrs) &&
        /\bmh-(?:seg|anchor-grid)\b/.test(scrubbed)
      ) {
        continue;
      }

      const staticClassMatch = /\b(?:class|className)\s*=\s*["']([^"']*)["']/.exec(attrs);
      if (!staticClassMatch || staticClassMatch[1].trim().length === 0) {
        violations.push(
          `${rel}:${line} — Raw unstyled <${tagName}> element missing Mehan class (.mh-* or component wrapper).`,
        );
      }
    }
  }

  if (violations.length > 0) {
    console.error(`❌ Mehan Doctor found ${violations.length} compliance issue(s) across ${files.length} scanned file(s):`);
    for (const v of violations) {
      console.error(`   • ${v}`);
    }
    process.exit(1);
  }

  console.log(`✅ Mehan Doctor passed (${files.length} UI/CSS file(s) audited, 0 compliance issues).`);
  process.exit(0);
}

if (cmd === 'init') {
  const positional = [];
  for (let i = 1; i < args.length; i += 1) {
    const arg = args[i];
    if (arg.startsWith('--')) {
      if (
        arg !== '--tailwind' &&
        arg !== '--github' &&
        arg !== '--local' &&
        arg !== '--npm' &&
        arg !== '--portable' &&
        arg !== '--embed-fonts' &&
        arg !== '--no-agent-rules'
      ) {
        i += 1; // skip value of value-taking flag (e.g. `--from theme.json`)
      }
    } else {
      positional.push(arg);
    }
  }
  const targetDir = path.resolve(process.cwd(), positional[0] ?? '.');
  const {dnaOptions, tokenOverrides, components} = resolveCliSeedOptions();
  const {
    atmosphere,
    accent,
    depth,
    radiusScale,
    radiusBase,
    typeBase,
    typeRatio,
    sizeBase,
    spacingBase,
    durationStep,
    density,
    motion,
    lipStyle,
    segmentedStyle,
    wellStyle,
    headingFont,
    bodyFont,
    codeFont,
  } = dnaOptions;

  const forcePortable = args.includes('--portable');
  const preferGithub = args.includes('--github');
  const preferNpm = args.includes('--npm');
  const scope = readCurrentScope();
  const githubRepoUrl = readGithubRepoUrl();

  fs.mkdirSync(targetDir, {recursive: true});
  const pkgPath = path.join(targetDir, 'package.json');
  const hasPkg = fs.existsSync(pkgPath);
  const pkg = hasPkg ? readJsonSafe(pkgPath) : null;
  const allDeps = pkg
    ? {...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {})}
    : {};
  const isReactProject = Boolean(allDeps.react) && !forcePortable;
  const usesTailwind =
    args.includes('--tailwind') || Boolean(allDeps.tailwindcss);

  if (!isReactProject) {
    const outDir = path.join(targetDir, 'mehan');
    const outFontsDir = path.join(outDir, 'fonts');
    fs.mkdirSync(outFontsDir, {recursive: true});
    const embedFonts = args.includes('--embed-fonts');
    const srcFontsDir = path.join(repoRoot, 'packages/astryx/fonts');
    const {
      MEHAN_BUNDLED_FONT_FAMILIES,
      MEHAN_PORTABLE_RUNTIME_JS,
      generatePortableCss,
      generatePortableFontsCss,
    } = await import(
      new URL('../packages/portable/dist/index.js', import.meta.url).href
    );

    const portableCssCore = generatePortableCss({
      name: `mehan-${atmosphere}`,
      ...dnaOptions,
    });

    if (embedFonts) {
      const wantedNames = new Set(
        [headingFont, bodyFont, codeFont].map(f => String(f ?? '').trim().toLowerCase()),
      );
      const selectedFamilies = MEHAN_BUNDLED_FONT_FAMILIES.filter(entry =>
        wantedNames.has(entry.family.toLowerCase()),
      );
      const familiesToEmbed =
        selectedFamilies.length > 0
          ? selectedFamilies
          : MEHAN_BUNDLED_FONT_FAMILIES.filter(e =>
              ['bricolage grotesque', 'figtree', 'geist mono'].includes(
                e.family.toLowerCase(),
              ),
            );
      const embeddedFontDataUris = {};
      for (const fam of familiesToEmbed) {
        for (const slice of fam.slices) {
          const woffPath = path.join(srcFontsDir, slice.file);
          if (fs.existsSync(woffPath)) {
            const b64 = fs.readFileSync(woffPath).toString('base64');
            embeddedFontDataUris[slice.file] = `data:font/woff2;base64,${b64}`;
          }
        }
        const licPath = path.join(srcFontsDir, fam.licenseFile);
        if (fs.existsSync(licPath)) {
          fs.copyFileSync(licPath, path.join(outFontsDir, fam.licenseFile));
        }
      }
      const embeddedFontsCss = generatePortableFontsCss({
        families: familiesToEmbed.map(f => f.family),
        embeddedFontDataUris,
      });
      fs.writeFileSync(
        path.join(outDir, 'mehan-portable.css'),
        `${embeddedFontsCss}\n\n${portableCssCore}`,
        'utf8',
      );
    } else {
      fs.writeFileSync(
        path.join(outDir, 'mehan-portable.css'),
        portableCssCore,
        'utf8',
      );
      fs.writeFileSync(
        path.join(outDir, 'mehan-fonts.css'),
        generatePortableFontsCss({fontBaseUrl: './fonts'}),
        'utf8',
      );
      if (fs.existsSync(srcFontsDir)) {
        for (const entry of fs.readdirSync(srcFontsDir, {withFileTypes: true})) {
          if (entry.isFile()) {
            fs.copyFileSync(
              path.join(srcFontsDir, entry.name),
              path.join(outFontsDir, entry.name),
            );
          }
        }
      }
    }

    fs.writeFileSync(
      path.join(outDir, 'mehan-portable.js'),
      MEHAN_PORTABLE_RUNTIME_JS,
      'utf8',
    );
    const rulesPath = writeConsumerAgentRulesIfEnabled(
      targetDir,
      'portable',
      dnaOptions,
      scope,
    );
    console.log(
      `✅ Installed Mehan Portable (${atmosphere} · ${accent}${embedFonts ? ' · embedded WOFF2' : ' + WOFF2 fonts'}) into ${outDir}`,
    );
    if (!embedFonts) {
      console.log('   Add to HTML <head>: <link rel="stylesheet" href="./mehan/mehan-fonts.css" />');
    }
    console.log('   Add to HTML <head>: <link rel="stylesheet" href="./mehan/mehan-portable.css" />');
    console.log('   Add before </body>: <script src="./mehan/mehan-portable.js"></script>');
    if (rulesPath) {
      console.log(`   Scaffolded AI compliance rules: ${rulesPath}`);
    }
    process.exit(0);
  }

  if (!pkg.browserslist) {
    pkg.browserslist = ['Chrome >= 123', 'Firefox >= 120', 'Safari >= 17.5'];
    fs.writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`, 'utf8');
  }

  const srcDir = fs.existsSync(path.join(targetDir, 'src'))
    ? path.join(targetDir, 'src')
    : targetDir;
  const slug = `mehan-${atmosphere}`;
  const camel = `${slug.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase())}Theme`;
  const hasExtraScaleOverrides =
    radiusBase !== undefined ||
    (typeBase !== undefined && typeBase !== 14) ||
    (typeRatio !== undefined && typeRatio !== 1.22) ||
    (sizeBase !== undefined && sizeBase !== 36) ||
    (spacingBase !== undefined && spacingBase !== 4) ||
    (durationStep !== undefined && durationStep !== 1) ||
    (tokenOverrides && Object.keys(tokenOverrides).length > 0) ||
    (components && Object.keys(components).length > 0);

  const isDefaultPreset =
    (atmosphere === 'confectionery' ||
      atmosphere === 'porcelain' ||
      atmosphere === 'stone') &&
    fs.existsSync(path.join(repoRoot, 'packages/astryx/themes', slug)) &&
    !hasExtraScaleOverrides &&
    accent === defaultAccentForAtmosphere(atmosphere) &&
    depth === 1 &&
    radiusScale === 1 &&
    density === 'standard' &&
    motion === 'expressive' &&
    lipStyle === 'candy' &&
    segmentedStyle === 'raised' &&
    wellStyle === 'recessed' &&
    headingFont === 'Bricolage Grotesque' &&
    bodyFont === 'Figtree' &&
    codeFont === 'Geist Mono';

  const cssPath = path.join(srcDir, 'mehan.css');
  const cssLines = usesTailwind
    ? [
        '/* Tailwind CSS v4 + Meta Astryx + Mehan Layer Cascade */',
        '@layer reset, theme, base, astryx-base, astryx-theme, components, utilities;',
        '@import "@astryxdesign/core/reset.css";',
        '@import "tailwindcss";',
        '@import "@astryxdesign/core/astryx.css";',
        '@import "@astryxdesign/core/tailwind-theme.css";',
        `@import "${scope}/astryx/fonts.css";`,
        ...(isDefaultPreset
          ? [`@import "${scope}/astryx/themes/${slug}.css";`]
          : []),
        `@import "${scope}/astryx/styles.css";`,
      ]
    : [
        '/* Meta Astryx + Mehan CSS Cascade */',
        '@import "@astryxdesign/core/reset.css";',
        '@import "@astryxdesign/core/astryx.css";',
        `@import "${scope}/astryx/fonts.css";`,
        ...(isDefaultPreset
          ? [`@import "${scope}/astryx/themes/${slug}.css";`]
          : []),
        `@import "${scope}/astryx/styles.css";`,
      ];
  fs.writeFileSync(cssPath, `${cssLines.join('\n')}\n`, 'utf8');

  const extraOptionLines = [
    radiusBase !== undefined ? `  radiusBase: ${radiusBase},` : null,
    typeBase !== undefined ? `  typeBase: ${typeBase},` : null,
    typeRatio !== undefined ? `  typeRatio: ${typeRatio},` : null,
    sizeBase !== undefined ? `  sizeBase: ${sizeBase},` : null,
    spacingBase !== undefined ? `  spacingBase: ${spacingBase},` : null,
    durationStep !== undefined ? `  durationStep: ${durationStep},` : null,
    tokenOverrides && Object.keys(tokenOverrides).length > 0
      ? `  tokens: ${JSON.stringify(tokenOverrides, null, 2).replaceAll('\n', '\n  ')},`
      : null,
    components && Object.keys(components).length > 0
      ? `  components: ${JSON.stringify(components, null, 2).replaceAll('\n', '\n  ')},`
      : null,
  ].filter(Boolean);

  const providerPath = path.join(srcDir, 'MehanProvider.tsx');
  const providerSource = isDefaultPreset
    ? `'use client';

import React from 'react';
import './mehan.css';
import {LayerProvider} from '@astryxdesign/core';
import {Theme} from '@astryxdesign/core/theme';
import {${camel}} from '${scope}/astryx/themes/${slug}';

/** Optional SSR / Next.js <head> inline script to prevent dark-mode flash on load. */
export const MEHAN_THEME_INIT_SCRIPT = \`(function(){try{var m=localStorage.getItem('mehan-mode');var d=m==='dark'||((!m||m==='system')&&matchMedia('(prefers-color-scheme:dark)').matches);document.documentElement.setAttribute('data-theme',d?'dark':'light');document.documentElement.style.colorScheme=d?'dark':'light';}catch(e){}})();\`;

export function MehanProvider({
  children,
  mode = 'system',
}: {
  children: React.ReactNode;
  mode?: 'light' | 'dark' | 'system';
}) {
  return (
    <Theme theme={${camel}} mode={mode}>
      <LayerProvider>{children}</LayerProvider>
    </Theme>
  );
}
`
    : `'use client';

import React from 'react';
import './mehan.css';
import {LayerProvider} from '@astryxdesign/core';
import {Theme} from '@astryxdesign/core/theme';
import {createMehanTheme} from '${scope}/astryx/dna';

export const mehanAppTheme = createMehanTheme({
  name: 'app-${atmosphere}',
  atmosphere: '${atmosphere}',
  accent: '${accent}',
  depth: ${depth},
  radiusScale: ${radiusScale},
${extraOptionLines.length > 0 ? `${extraOptionLines.join('\n')}\n` : ''}  density: '${density}',
  motion: '${motion}',
  lipStyle: '${lipStyle}',
  segmentedStyle: '${segmentedStyle}',
  wellStyle: '${wellStyle}',
  headingFont: '${headingFont}',
  bodyFont: '${bodyFont}',
  codeFont: '${codeFont}',
});

/** Optional SSR / Next.js <head> inline script to prevent dark-mode flash on load. */
export const MEHAN_THEME_INIT_SCRIPT = \`(function(){try{var m=localStorage.getItem('mehan-mode');var d=m==='dark'||((!m||m==='system')&&matchMedia('(prefers-color-scheme:dark)').matches);document.documentElement.setAttribute('data-theme',d?'dark':'light');document.documentElement.style.colorScheme=d?'dark':'light';}catch(e){}})();\`;

export function MehanProvider({
  children,
  mode = 'system',
}: {
  children: React.ReactNode;
  mode?: 'light' | 'dark' | 'system';
}) {
  return (
    <Theme theme={mehanAppTheme} mode={mode}>
      <LayerProvider>{children}</LayerProvider>
    </Theme>
  );
}
`;
  fs.writeFileSync(providerPath, providerSource, 'utf8');

  const releaseFiles = fs.existsSync(path.join(repoRoot, 'release'))
    ? fs
        .readdirSync(path.join(repoRoot, 'release'))
        .filter(f => f.endsWith('.tgz'))
    : [];
  const astryxTgz =
    releaseFiles.find(f => f.includes('-astryx-')) ?? releaseFiles[0];
  const localTgz = astryxTgz
    ? path
        .join(repoRoot, 'release', astryxTgz)
        .replaceAll('\\', '/')
    : null;
  const wsVersion = readWorkspaceVersion();
  const githubTgz = `${githubRepoUrl}/raw/main/release/${astryxTgz ?? `mehan-astryx-${wsVersion}.tgz`}`;
  const pkgSpec = preferNpm
    ? `${scope}/astryx`
    : preferGithub || !localTgz
      ? `"${githubTgz}"`
      : `"${localTgz}"`;
  const rulesPath = writeConsumerAgentRulesIfEnabled(
    targetDir,
    'react',
    dnaOptions,
    scope,
  );

  console.log(`✅ Created ${cssPath} and ${providerPath}!`);
  if (rulesPath) {
    console.log(`✅ Scaffolded AI compliance rules at ${rulesPath}`);
  }
  console.log('\nRun in your project:');
  console.log(
    `  pnpm add @astryxdesign/core@~0.7.17 @stylexjs/stylex@^0.19.0 lucide-react ${pkgSpec}`,
  );
  console.log(
    '  pnpm add -D @astryxdesign/cli@~0.7.17 && pnpm exec astryx init --features agents',
  );
  console.log('\nThen wrap your root app with <MehanProvider>{children}</MehanProvider>.');
  process.exit(0);
}

console.log(`Mehan Design System CLI (v${readWorkspaceVersion()})
Usage:
  • Double-click STUDIO.html (Windows / macOS / Linux) to open Interactive Studio offline!
  • node bin/mehan.mjs init <project-folder> [--from theme.json] [--atmosphere porcelain|confectionery|stone] [--accent blueberry|#hex] [--lip candy|subtle|flat] [--segmented raised|espresso] [--well recessed|bordered] [--density standard|compact] [--motion expressive|standard|crisp|calm] [--type-base 14] [--type-ratio 1.22] [--size-base 36] [--spacing-base 4] [--radius-base 8] [--duration-step 1] [--tailwind] [--github|--local|--npm] [--portable] [--embed-fonts] [--no-agent-rules]
  • node bin/mehan.mjs doctor [project-folder-or-html]
  • node bin/mehan.mjs ai-kit [--from theme.json] [--atmosphere porcelain|confectionery|stone] [--accent blueberry|#hex] [--offline] [--out kit.md]
  • node bin/mehan.mjs tokens [--from theme.json] [--atmosphere porcelain] [--accent blueberry] [--out mehan-tokens.w3c.json]
  • node bin/mehan.mjs set-scope @yourscope
`);
