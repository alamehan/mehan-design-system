#!/usr/bin/env node
/**
 * Mehan Design System Universal Helper CLI
 * Runs identically from a cloned monorepo (`node bin/mehan.mjs ...`) OR zero-clone via npx:
 *   npx -y -p "https://github.com/alamehan/mehan-design-system/raw/main/release/mehan-portable.tgz" mehan init . --portable
 *   npx -y -p "https://github.com/alamehan/mehan-design-system/raw/main/release/mehan-portable.tgz" mehan init . --github
 *   npx -y -p "https://github.com/alamehan/mehan-design-system/raw/main/release/mehan-portable.tgz" mehan doctor .
 *   npx -y -p "https://github.com/alamehan/mehan-design-system/raw/main/release/mehan-portable.tgz" mehan ai-kit --offline --out kit.md
 *   npx -y -p "https://github.com/alamehan/mehan-design-system/raw/main/release/mehan-portable.tgz" mehan tokens --out mehan-tokens.w3c.json
 */
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

const cliRoot = path.resolve(import.meta.dirname, '..');
const isMonorepo =
  fs.existsSync(path.join(cliRoot, 'packages/dna/package.json')) &&
  fs.existsSync(path.join(cliRoot, 'packages/portable/package.json'));
const portableDistDir = isMonorepo
  ? path.join(cliRoot, 'packages/portable/dist')
  : path.join(cliRoot, 'dist');
const bundledFontsDir = isMonorepo
  ? path.join(cliRoot, 'packages/astryx/fonts')
  : path.join(cliRoot, 'dist/fonts');

const args = process.argv.slice(2);
const cmd = args[0] ?? 'help';

function readJsonSafe(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, ''));
}

function readWorkspaceVersion() {
  try {
    const pkg = readJsonSafe(path.join(cliRoot, 'package.json'));
    return typeof pkg.version === 'string' ? pkg.version : '1.4.2';
  } catch {
    return '1.4.2';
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

function readCurrentScope() {
  try {
    const selfPkg = readJsonSafe(path.join(cliRoot, 'package.json'));
    const selfMatch = /^(@[^/]+)\//.exec(String(selfPkg?.name ?? ''));
    if (selfMatch) return selfMatch[1];
  } catch {
    // Fallback below
  }
  try {
    const dnaPkg = readJsonSafe(path.join(cliRoot, 'packages/dna/package.json'));
    const match = /^(@[^/]+)\//.exec(String(dnaPkg?.name ?? ''));
    if (match) return match[1];
  } catch {
    // Fallback below
  }
  return '@mehan';
}

function readGithubRepoUrl() {
  try {
    const rootPkg = readJsonSafe(path.join(cliRoot, 'package.json'));
    const rawUrl =
      typeof rootPkg?.repository === 'string'
        ? rootPkg.repository
        : rootPkg?.repository?.url;
    if (typeof rawUrl === 'string' && rawUrl.trim().length > 0) {
      return rawUrl
        .trim()
        .replace(/^git\+/, '')
        .replace(/\.git$/, '')
        .replace(/\/$/, '');
    }
  } catch {
    // Fallback below
  }
  return 'https://github.com/alamehan/mehan-design-system';
}

function readHomepageCdnUrl() {
  try {
    const rootPkg = readJsonSafe(path.join(cliRoot, 'package.json'));
    const rawHomepage =
      typeof rootPkg?.homepage === 'string' ? rootPkg.homepage.trim() : '';
    // Subpackage `package.json` points homepage to `https://github.com/.../tree/main/packages/portable`;
    // only use `homepage` when it is an actual deployed Pages/Web root, never a GitHub `/tree/` URL.
    if (
      rawHomepage.length > 0 &&
      !rawHomepage.includes('github.com/') &&
      !rawHomepage.includes('/tree/')
    ) {
      return `${rawHomepage.replace(/\/+$/, '')}/cdn`;
    }
  } catch {
    // Fallback below
  }
  const ghMatch = /^https?:\/\/github\.com\/([^/]+)\/([^/]+)$/i.exec(
    readGithubRepoUrl(),
  );
  if (ghMatch) {
    return `https://${ghMatch[1].toLowerCase()}.github.io/${ghMatch[2]}/cdn`;
  }
  return 'https://alamehan.github.io/mehan-design-system/cdn';
}

async function importPortableModule() {
  const entryPath = path.join(portableDistDir, 'index.js');
  if (!fs.existsSync(entryPath)) {
    console.error(
      `❌ Built @mehan/portable runtime not found at ${entryPath}. Run \`pnpm build\` first.`,
    );
    process.exit(1);
  }
  return import(pathToFileURL(entryPath).href);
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
  if (!fromPath) {
    return {seed: {}, tokenOverrides: undefined, customOverrides: undefined};
  }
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
    customOverrides: Array.isArray(raw?.customOverrides)
      ? raw.customOverrides
      : undefined,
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
  const {rawTokens, components} = splitOverridesForTheme(
    tokenOverrides,
    customOverrides,
  );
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
    sizeBase !== undefined && sizeBase <= 32
      ? 'compact'
      : sizeBase !== undefined && sizeBase >= 42
        ? 'comfortable'
        : 'standard';
  const density = readFlag('--density', fromSeed.density ?? derivedDensity);
  const motion = readFlag('--motion', fromSeed.motion ?? 'expressive');
  const lipStyle = readFlag('--lip', fromSeed.lipStyle ?? 'candy');
  const segmentedStyle = readFlag(
    '--segmented',
    fromSeed.segmentedStyle ?? 'raised',
  );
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
  const isZipPrompt = args.includes('--zip-prompt');
  const {
    generateAiPrototypeKit,
    generateChatAiZipPrompt,
    generateOfflineAiPrototypeKit,
  } = await importPortableModule();
  const kit = isZipPrompt
    ? generateChatAiZipPrompt(dnaOptions)
    : isOffline
      ? generateOfflineAiPrototypeKit(dnaOptions)
      : generateAiPrototypeKit({
          ...dnaOptions,
          tokens: tokenOverrides,
          components,
          cdnBaseUrl: readHomepageCdnUrl(),
          runtimePrefix: readCurrentScope().slice(1),
        });
  const kitKindLabel = isZipPrompt
    ? 'ZIP Companion Chat AI Prompt '
    : isOffline
      ? 'Self-Contained Portable '
      : '';
  if (out) {
    const dest = path.resolve(process.cwd(), out);
    fs.writeFileSync(dest, kit, 'utf8');
    console.log(`✅ Wrote Mehan ${kitKindLabel}AI Prototype Kit to ${dest}`);
  } else {
    process.stdout.write(kit);
  }
  process.exit(0);
}

if (cmd === 'tokens') {
  const {dnaOptions} = resolveCliSeedOptions();
  const out = readFlag('--out', 'mehan-tokens.w3c.json');
  const {exportW3cDesignTokens} = await importPortableModule();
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
  if (!isMonorepo) {
    console.error(
      '❌ `set-scope` must be executed inside a cloned mehan-design-system monorepo workspace.',
    );
    process.exit(1);
  }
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

  const textExts = new Set([
    '.json',
    '.ts',
    '.tsx',
    '.mjs',
    '.md',
    '.css',
    '.yml',
    '.yaml',
  ]);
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
          .replaceAll(`${prevBare}-astryx.tgz`, `${nextBare}-astryx.tgz`)
          .replaceAll(`${prevBare}-dna.tgz`, `${nextBare}-dna.tgz`)
          .replaceAll(`${prevBare}-portable.tgz`, `${nextBare}-portable.tgz`)
          .replaceAll(
            `${prevBare}-portable-kit.zip`,
            `${nextBare}-portable-kit.zip`,
          )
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

  walk(cliRoot);
  console.log(
    `✅ Updated package scope from ${prevScope}/* to ${nextScope}/* across ${touched} source/manifest files.`,
  );
  console.log(
    '   Next step: run `pnpm install && pnpm verify` to rebuild tarballs and STUDIO.html.',
  );
  process.exit(0);
}

function ensureAgentPointerFile(filePath, portableTgzUrl) {
  const relRuleLink = '.agents/rules/mehan-design-system.md';
  const pointerSection = [
    '## Mehan Design System Compliance',
    '',
    `Before creating or editing UI views, read and follow **[${relRuleLink}](${relRuleLink})**.`,
    `- Verify zero compliance issues via \`npx -y -p "${portableTgzUrl}" mehan doctor .\`.`,
    '',
  ].join('\n');

  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(
      filePath,
      `# AI Coding Agent Charter\n\n${pointerSection}`,
      'utf8',
    );
    return;
  }
  const existing = fs.readFileSync(filePath, 'utf8');
  if (existing.includes('mehan-design-system.md')) return;
  const sep = existing.endsWith('\n') ? '\n' : '\n\n';
  fs.writeFileSync(filePath, `${existing}${sep}${pointerSection}`, 'utf8');
}

async function writeConsumerAgentRulesIfEnabled(
  targetDir,
  track,
  dnaOptions,
  scope,
  githubRepoUrl,
) {
  if (args.includes('--no-agent-rules')) return null;
  if (isMonorepo && path.resolve(targetDir) === path.resolve(cliRoot)) {
    return null;
  }
  const portableTgzUrl = `${githubRepoUrl}/raw/main/release/${scope.slice(1)}-portable.tgz`;
  const {buildConsumerAgentRulesMarkdown} = await importPortableModule();
  const rulesDir = path.join(targetDir, '.agents', 'rules');
  fs.mkdirSync(rulesDir, {recursive: true});
  const rulesPath = path.join(rulesDir, 'mehan-design-system.md');
  fs.writeFileSync(
    rulesPath,
    buildConsumerAgentRulesMarkdown({
      ...dnaOptions,
      track,
      scope,
      portableTarballUrl: portableTgzUrl,
    }),
    'utf8',
  );
  ensureAgentPointerFile(path.join(targetDir, 'AGENTS.md'), portableTgzUrl);
  ensureAgentPointerFile(path.join(targetDir, 'CLAUDE.md'), portableTgzUrl);
  return rulesPath;
}

function collectDefinedMehanClasses(extraCssTexts = []) {
  const known = new Set([
    'mh-theme-toggle',
    'is-active',
    'is-ghost',
    'is-open',
    'is-collapsed',
    'is-end',
    'is-2col',
    'is-compact',
    'is-stacked',
    'is-inline',
    'is-on',
    'is-selected',
    'is-done',
    'is-error',
    'is-success',
  ]);
  const knownJsonPath = path.join(portableDistDir, 'known-classes.json');
  if (fs.existsSync(knownJsonPath)) {
    try {
      const list = readJsonSafe(knownJsonPath);
      if (Array.isArray(list)) {
        for (const cls of list) {
          if (typeof cls === 'string') known.add(cls);
        }
      }
    } catch {
      // Fallback to CSS scan below
    }
  }
  const sources = [...extraCssTexts];
  const candidateCssPaths = [
    path.join(portableDistDir, 'mehan-portable.css'),
    ...(isMonorepo ? [path.join(cliRoot, 'packages/astryx/src/styles.css')] : []),
  ];
  for (const p of candidateCssPaths) {
    if (fs.existsSync(p)) {
      sources.push(fs.readFileSync(p, 'utf8'));
    }
  }
  for (const css of sources) {
    const stripped = css.replace(/\/\*[\s\S]*?\*\//g, '');
    for (const m of stripped.matchAll(/\.((?:mh|mehan)-[a-zA-Z0-9_-]+)/g)) {
      known.add(m[1]);
    }
  }
  return known;
}

if (cmd === 'doctor') {
  const positional = args.slice(1).filter(a => !a.startsWith('--'));
  const targetPaths = (positional.length > 0 ? positional : ['.']).map(p =>
    path.resolve(process.cwd(), p),
  );
  for (const targetPath of targetPaths) {
    if (!fs.existsSync(targetPath)) {
      console.error(`❌ Target path not found: ${targetPath}`);
      process.exit(1);
    }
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
  const seenFiles = new Set();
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
      const resolved = path.resolve(entryPath);
      if (!seenFiles.has(resolved)) {
        seenFiles.add(resolved);
        files.push(resolved);
      }
    }
  }
  for (const targetPath of targetPaths) {
    collectFiles(targetPath);
  }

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

  function canPrecedeJsRegex(source, slashIdx) {
    let k = slashIdx - 1;
    while (k >= 0 && /\s/.test(source[k])) k -= 1;
    if (k < 0) return true;
    const prev = source[k];
    if ('=([{,;:!&|?+-*%^~<>'.includes(prev)) return true;
    const tail = source.slice(Math.max(0, k - 12), k + 1);
    return /\b(?:return|case|throw|in|of|typeof|void|delete|await|yield)$/.test(
      tail,
    );
  }

  function skipJsRegexLiteral(source, startIdx) {
    let j = startIdx + 1;
    let inClass = false;
    while (j < source.length) {
      const rc = source[j];
      if (rc === '\n' || rc === '\r') return -1;
      if (rc === '\\' && j + 1 < source.length) {
        j += 2;
        continue;
      }
      if (rc === '[') inClass = true;
      else if (rc === ']' && inClass) inClass = false;
      else if (rc === '/' && !inClass) {
        j += 1;
        while (j < source.length && /[a-z]/i.test(source[j])) j += 1;
        return j;
      }
      j += 1;
    }
    return -1;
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
        while (
          i < source.length &&
          !(source[i] === '*' && source[i + 1] === '/')
        ) {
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
      if (ch === '/' && next !== '/' && next !== '*' && canPrecedeJsRegex(source, i)) {
        const regexEnd = skipJsRegexLiteral(source, i);
        if (regexEnd > i) {
          out += source.slice(i, regexEnd);
          i = regexEnd;
          continue;
        }
      }
      out += ch;
      i += 1;
    }
    return out;
  }

  // Mask JS prose string/template literals outside JSX tags so documentation strings like
  // `summaryEn: 'Top-layer <dialog> modal'` never false-positive as raw HTML tags while
  // keeping all JSX opening tags and their attribute strings/expressions 100% intact.
  function maskJsProseStringsPreservingJsx(source) {
    let out = '';
    let i = 0;
    while (i < source.length) {
      const ch = source[i];
      const next = source[i + 1] ?? '';

      // Preserve JSX tags (`<tag ...>`, `</tag>`, `<>`) verbatim including attribute quotes & `{...}`
      if (ch === '<' && (next === '/' || next === '>' || /[A-Za-z]/.test(next))) {
        let j = i;
        let tagQuote = '';
        let braceDepth = 0;
        let angleDepth = 0;
        while (j < source.length) {
          const tc = source[j];
          out += tc;
          if (tagQuote) {
            if (tc === '\\' && j + 1 < source.length) {
              out += source[j + 1];
              j += 2;
              continue;
            }
            if (tc === tagQuote) tagQuote = '';
            j += 1;
            continue;
          }
          if (tc === '"' || tc === "'" || tc === '`') {
            tagQuote = tc;
            j += 1;
            continue;
          }
          if (tc === '{') {
            braceDepth += 1;
            j += 1;
            continue;
          }
          if (tc === '}' && braceDepth > 0) {
            braceDepth -= 1;
            j += 1;
            continue;
          }
          if (braceDepth === 0) {
            if (tc === '<' && j > i && /[A-Za-z]/.test(source[j + 1] ?? '')) {
              angleDepth += 1;
            } else if (tc === '>') {
              if (angleDepth > 0) {
                angleDepth -= 1;
              } else {
                j += 1;
                break;
              }
            }
          }
          j += 1;
        }
        i = j;
        continue;
      }

      // Skip JS regex literals (`/'/g`, `/"/g`) so odd quotes inside patterns never swallow subsequent JSX
      if (ch === '/' && next !== '/' && next !== '*' && canPrecedeJsRegex(source, i)) {
        const regexEnd = skipJsRegexLiteral(source, i);
        if (regexEnd > i) {
          out += ' '.repeat(regexEnd - i);
          i = regexEnd;
          continue;
        }
      }

      // Skip English apostrophes inside JSX text (`Don't`, `user's`)
      if (ch === "'" && i > 0 && /[A-Za-z0-9]/.test(source[i - 1])) {
        out += ch;
        i += 1;
        continue;
      }

      // Mask JS string literals (`'...'`, `"..."`, `` `...` ``) outside JSX tags
      if (ch === "'" || ch === '"' || ch === '`') {
        const quote = ch;
        out += quote;
        i += 1;
        while (i < source.length) {
          const sc = source[i];
          if (sc === '\\' && i + 1 < source.length) {
            out += source[i + 1] === '\n' ? ' \n' : '  ';
            i += 2;
            continue;
          }
          if (quote === '`' && sc === '$' && source[i + 1] === '{') {
            out += '${';
            i += 2;
            let exprDepth = 1;
            while (i < source.length && exprDepth > 0) {
              const ec = source[i];
              if (ec === '{') exprDepth += 1;
              else if (ec === '}') exprDepth -= 1;
              out += ec;
              i += 1;
            }
            continue;
          }
          if (sc === quote) {
            out += quote;
            i += 1;
            break;
          }
          out += sc === '\n' ? '\n' : ' ';
          i += 1;
        }
        continue;
      }

      out += ch;
      i += 1;
    }
    return out;
  }

  const RAW_CONTROL_GUIDANCE = {
    button: 'Use <Button> / <IconButton> / .mh-btn / .mh-icon-btn (or mark bespoke token-derived controls with data-mehan-custom / data-mh-custom).',
    input: 'Use <TextInput> / <NumberInput> / <CheckboxInput> / <PrecisionSlider> / <DateInput> / <ColorPicker> / .mh-input / .mh-check / .mh-radio / .mh-range.',
    select: 'Use <Selector placement="below"> / <SegmentedControl> / <ChoiceTiles> in React, or <select class="mh-select"> in Mehan Portable HTML.',
    textarea: 'Use <TextArea> / <CodeEditor> / <MarkdownEditor> / .mh-textarea.',
    details: 'Use <Disclosure> / <Accordion> or .mh-disclosure (or explicit data-mehan-custom / data-mh-custom).',
    dialog: 'Use <Dialog> / <Drawer> / <ConfirmDialog> or <dialog class="mh-modal|mh-drawer">.',
    progress: 'Use <ProgressBar> / <Gauge> / <ActivityRing> or .mh-progress.',
    meter: 'Use <ProgressBar> / <Gauge> / .mh-progress.',
    table: 'Use <Table> / <table class="mh-table"> / <table className="mehan-sr-only">.',
  };

  function scanOpeningTags(source, openRe) {
    const results = [];
    let m;
    while ((m = openRe.exec(source)) !== null) {
      const tagName = m[1];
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
      results.push({
        tagName,
        attrs,
        index: startIndex,
        openEnd: cursor + 1,
        selfClosing: cursor > 0 && source[cursor - 1] === '/',
      });
    }
    return results;
  }

  function extractClassText(attrs) {
    const chunks = [];
    const staticMatch = /\b(?:class|className)\s*=\s*["']([^"']+)["']/.exec(
      attrs,
    );
    if (staticMatch) chunks.push(staticMatch[1]);

    const dynIdx = attrs.search(/\bclassName\s*=\s*\{/);
    if (dynIdx !== -1) {
      const braceStart = attrs.indexOf('{', dynIdx);
      let depth = 0;
      let quote = '';
      let end = braceStart;
      for (let i = braceStart; i < attrs.length; i += 1) {
        const ch = attrs[i];
        if (quote) {
          if (ch === '\\') {
            i += 1;
            continue;
          }
          if (ch === quote) quote = '';
          continue;
        }
        if (ch === '"' || ch === "'" || ch === '`') {
          quote = ch;
          continue;
        }
        if (ch === '{') depth += 1;
        else if (ch === '}') {
          depth -= 1;
          if (depth === 0) {
            end = i;
            break;
          }
        }
      }
      chunks.push(attrs.slice(braceStart + 1, end));
    }

    const vueMatch = /(?::class|v-bind:class)\s*=\s*["']([^"']+)["']/.exec(attrs);
    if (vueMatch) chunks.push(vueMatch[1]);

    for (const sm of attrs.matchAll(/\bclass:([a-zA-Z0-9_-]+)/g)) {
      chunks.push(sm[1]);
    }

    return chunks.join(' ');
  }

  function hasRecognizedDsClassForTag(tagName, attrs) {
    const clsText = extractClassText(attrs);
    if (!clsText.trim()) return false;
    if (tagName === 'select') {
      return /\bmh-select\b/.test(clsText);
    }
    if (tagName === 'details') {
      return /\bmh-disclosure\b/.test(clsText);
    }
    if (tagName === 'dialog') {
      return /\b(?:mh-modal|mh-drawer|mh-cmd-palette|mehan-|astryx-)/.test(clsText);
    }
    if (tagName === 'progress' || tagName === 'meter') {
      return false;
    }
    if (tagName === 'table') {
      return /\b(?:mh-table|mh-sr-only|mehan-sr-only|astryx-table)\b/.test(clsText);
    }
    return /(?:^|[\s"'`])(?:mh|mehan|astryx)-[a-z0-9_-]+/i.test(clsText);
  }

  function hasExplicitCustomOptIn(attrs) {
    return /\bdata-(?:mehan|mh)-custom\s*=\s*(?:["'][^"']*\S[^"']*["']|\{\s*["'`][^"'`]*\S[^"'`]*["'`]\s*\})/.test(
      attrs,
    );
  }

  function findBalancedBlockInner(source, openTagEndIndex, tagName) {
    const tokenRe = new RegExp(`<(/?)${tagName}(?=[\\s/>])`, 'gi');
    tokenRe.lastIndex = openTagEndIndex;
    let depth = 1;
    let m;
    while ((m = tokenRe.exec(source)) !== null) {
      if (m[1] === '/') {
        depth -= 1;
        if (depth === 0) {
          return source.slice(openTagEndIndex, m.index);
        }
      } else {
        depth += 1;
      }
    }
    return null;
  }

  function countTopLevelActionControls(innerHtml) {
    // Count top-level buttons, links, or .mh-split groups without over-counting nested .mh-split buttons/items
    const tokenRe = /<(\/?)(div|button|a)(?=[\s/>])([^>]*)>/gi;
    let divDepth = 0;
    let count = 0;
    let m;
    while ((m = tokenRe.exec(innerHtml)) !== null) {
      const closing = m[1] === '/';
      const tag = m[2].toLowerCase();
      const attrs = m[3] || '';
      const selfClosing = attrs.trim().endsWith('/');
      if (tag === 'div') {
        if (closing) {
          divDepth = Math.max(0, divDepth - 1);
        } else {
          if (divDepth === 0 && /\bmh-split\b/.test(attrs)) {
            count += 1;
          }
          if (!selfClosing) divDepth += 1;
        }
      } else if (!closing && divDepth === 0) {
        count += 1;
      }
    }
    return count;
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
        for (const cm of body.matchAll(
          /(?:^|;)\s*(?:min-)?height\s*:\s*calc\(\s*100d?vh\s*-/gi,
        )) {
          violations.push(
            `${rel}:${lineOfIndex(raw, baseOffset + bodyOffset + (cm.index ?? 0))} — Fragile viewport height math (${cm[0].replace(/^;/, '').trim()}...); use .mh-studio-shell / <StudioShell> 100dvh flex chain with min-height: 0.`,
          );
        }
      }
    };
    if (ext === '.css') {
      const cssNoComments = raw.replace(/\/\*[\s\S]*?\*\//g, s =>
        s.replace(/[^\n]/g, ' '),
      );
      findShellCalcViolations(cssNoComments, 0);
    } else {
      for (const sm of raw.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
        const styleOffset = (sm.index ?? 0) + sm[0].indexOf(sm[1]);
        const cssBody = sm[1].replace(/\/\*[\s\S]*?\*\//g, s =>
          s.replace(/[^\n]/g, ' '),
        );
        findShellCalcViolations(cssBody, styleOffset);
      }
      for (const im of raw.matchAll(
        /(?:style\s*=\s*["'][^"']*(?:^|;)\s*(?:min-)?height\s*:\s*calc\(\s*100d?vh\s*-|\b(?:minHeight|height)\s*:\s*['"`]calc\(\s*100d?vh\s*-)/gi,
      )) {
        violations.push(
          `${rel}:${lineOfIndex(raw, im.index ?? 0)} — Fragile inline viewport height math; use .mh-studio-shell / <StudioShell> 100dvh flex chain with min-height: 0.`,
        );
      }
    }

    // 2. Check dashed border on .mh-empty / empty-state rules in CSS or inline styles
    if (ext === '.css') {
      for (const dm of raw.matchAll(
        /\.(?:mh-empty|mehan-empty-state)[^{]*\{[^}]*\bdashed\b/gi,
      )) {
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
    const isJsxLike =
      ext === '.tsx' ||
      ext === '.jsx' ||
      /<script\b[^>]*type=["']text\/(?:tsx|jsx|babel)["']/i.test(raw);
    if (isJsxLike) {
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
    for (const clm of scrubbed.matchAll(
      /\b(?:class|className)\s*=\s*["']([^"']+)["']/g,
    )) {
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
          scrubbed.slice(
            Math.max(0, (clm.index ?? 0) - 80),
            (clm.index ?? 0) + clm[0].length + 120,
          ),
        )
      ) {
        violations.push(
          `${rel}:${lineOfIndex(raw, clm.index ?? 0)} — .mh-empty uses inline dashed border; reserve dashed borders strictly for file upload dropzones.`,
        );
      }
    }

    // 5. Check raw native HTML controls (<button>, <input>, <select>, <textarea>, <details>, <dialog>, <progress>, <meter>, <table>)
    const tagScanSource = isJsxLike
      ? maskJsProseStringsPreservingJsx(scrubbed)
      : scrubbed;
    const rawControlRe = isJsxLike
      ? /<(button|input|select|textarea|details|dialog|progress|meter|table)(?=[\s/>])/g
      : /<(button|input|select|textarea|details|dialog|progress|meter|table)(?=[\s/>])/gi;

    for (const {tagName: rawTag, attrs, index} of scanOpeningTags(
      tagScanSource,
      rawControlRe,
    )) {
      const tagName = rawTag.toLowerCase();
      const line = lineOfIndex(raw, index);

      const hasStandaloneHidden =
        /(?:^|\s)hidden(?=\s|$|\/|=(?:["'](?:hidden|true|until-found)?["']|\{\s*true\s*\}))/i.test(
          attrs,
        );
      if (tagName !== 'dialog' && hasStandaloneHidden) continue;
      if (tagName === 'input' && /\btype\s*=\s*["']hidden["']/i.test(attrs)) {
        continue;
      }
      if (
        tagName === 'input' &&
        /\btype\s*=\s*["']file["']/i.test(attrs) &&
        (/\bdisplay\s*:\s*['"]?none['"]?/i.test(attrs) ||
          /\bstyle\s*=\s*\{/.test(attrs))
      ) {
        continue;
      }
      if (
        tagName === 'input' &&
        /\bmaxlength\s*=\s*(?:["']?1["']?|\{1\})\b/i.test(attrs)
      ) {
        continue;
      }

      if (
        ext === '.html' &&
        tagName === 'button' &&
        !/\btype\s*=\s*(?:["']|\{)/i.test(attrs)
      ) {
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

      // Ban native <select> unconditionally in React/JSX (.tsx, .jsx, and <script type="text/tsx">)
      if (isJsxLike && tagName === 'select') {
        violations.push(
          `${rel}:${line} — Raw native <select> is forbidden in React/JSX. ${RAW_CONTROL_GUIDANCE.select}`,
        );
        continue;
      }

      if (
        tagName === 'button' &&
        /\brole\s*=\s*["']radio["']/i.test(attrs) &&
        /\baria-checked\s*=/i.test(attrs) &&
        /\bmh-(?:seg|anchor-grid)\b/.test(scrubbed)
      ) {
        continue;
      }

      if (hasRecognizedDsClassForTag(tagName, attrs) || hasExplicitCustomOptIn(attrs)) {
        continue;
      }

      violations.push(
        `${rel}:${line} — Raw unstyled <${tagName}> element bypasses Mehan Design System. ${RAW_CONTROL_GUIDANCE[tagName]}`,
      );
    }

    // 5b. Check PascalCase <TextInput type="date|datetime-local|time|color|range|number"> & UX Copy checks in JSX/TSX
    const BANNED_VAGUE_BTN_RE =
      /^(?:submit|ok|okay|yes|no|proceed|process|oke|ya|tidak)$/i;
    const LAZY_PH_RE =
      /^(?:enter\s+(?:text|value|here|name|email|title)|type\s+(?:here|something|text)|input\s+(?:here|text|value)|write\s+here|masukkan\s+(?:teks|nilai|data|nama|email|di\s+sini)|ketik\s+(?:di\s+sini|sesuatu)|isi\s+di\s+sini|\.{2,}|-+)$/i;

    function maskSpecimenBlocksForUxChecks(source) {
      let out = source;
      const specRe = /<([a-zA-Z][a-zA-Z0-9]*)\b([^>]*\bdata-(?:mehan|mh)-specimen\b[^>]*)>/gi;
      let sm;
      while ((sm = specRe.exec(out)) !== null) {
        const tag = sm[1];
        const openEnd = sm.index + sm[0].length;
        const inner = findBalancedBlockInner(out, openEnd, tag);
        if (inner === null) continue;
        const maskedInner = inner.replace(/[^\n]/g, ' ');
        out = out.slice(0, openEnd) + maskedInner + out.slice(openEnd + inner.length);
        specRe.lastIndex = openEnd + maskedInner.length;
      }
      return out;
    }

    if (isJsxLike) {
      const nativeTextInputTargets = {
        date: '<DateInput>',
        'datetime-local': '<DateTimeInput>',
        time: '<TimeInput>',
        color: '<ColorPicker>',
        range: '<PrecisionSlider>',
        number: '<NumberInput>',
      };
      for (const {attrs, index} of scanOpeningTags(
        tagScanSource,
        /<(TextInput)(?=[\s/>])/g,
      )) {
        const typeMatch =
          /\btype\s*=\s*(?:["']([^"']+)["']|\{\s*["'`]([^"'`]+)["'`]\s*\})/.exec(
            attrs,
          );
        const rawType = (typeMatch?.[1] ?? typeMatch?.[2] ?? '').toLowerCase();
        const target = nativeTextInputTargets[rawType];
        if (target) {
          violations.push(
            `${rel}:${lineOfIndex(raw, index)} — <TextInput type="${rawType}"> falls back to browser-native popup/spinner chrome; use ${target} instead.`,
          );
        }
      }

      const uxJsxScanSource = maskSpecimenBlocksForUxChecks(tagScanSource);
      for (const {tagName, attrs, index} of scanOpeningTags(
        uxJsxScanSource,
        /<(TextInput|TextArea|Button)(?=[\s/>])/g,
      )) {
        const line = lineOfIndex(raw, index);
        if (tagName === 'TextInput' || tagName === 'TextArea') {
          const phMatch =
            /\bplaceholder\s*=\s*(?:["']([^"']*)["']|\{\s*["'`]([^"'`]*)["'`]\s*\})/.exec(
              attrs,
            );
          if (phMatch) {
            const ph = (phMatch[1] ?? phMatch[2] ?? '').trim();
            if (!ph || LAZY_PH_RE.test(ph)) {
              violations.push(
                `${rel}:${line} — <${tagName}> uses empty or lazy placeholder "${ph || '(empty)'}"; provide a concrete example (e.g., "e.g., Nadia Putri").`,
              );
            }
          }
        }
        if (tagName === 'Button') {
          const lblMatch =
            /\blabel\s*=\s*(?:["']([^"']+)["']|\{\s*["'`]([^"'`]+)["'`]\s*\})/.exec(
              attrs,
            );
          const lbl = (lblMatch?.[1] ?? lblMatch?.[2] ?? '').trim();
          if (lbl && BANNED_VAGUE_BTN_RE.test(lbl)) {
            violations.push(
              `${rel}:${line} — <Button label="${lbl}"> uses a vague action label; use a specific Verb + Noun label in Sentence case (e.g., "Add employee", "Save changes").`,
            );
          }
        }
      }
    }

    // 6. Static UX & Interface Writing checks on Portable HTML (.mh-empty-actions, .mh-modal-footer, alertdialog vignette, vague buttons, creation modal bare Save, blank free-text placeholders)
    if (ext === '.html' || ext === '.vue' || ext === '.svelte') {
      const htmlScanBase = isJsxLike ? tagScanSource : scrubbed;
      const uxHtmlScanSource = maskSpecimenBlocksForUxChecks(htmlScanBase);

      const containerRe = /<(div|footer)\b([^>]*\bclass\s*=\s*["'][^"']*\b(mh-empty-actions|mh-modal-footer)\b[^"']*["'][^>]*)>/gi;
      let cm;
      while ((cm = containerRe.exec(uxHtmlScanSource)) !== null) {
        const tag = cm[1];
        const clsName = cm[3];
        const line = lineOfIndex(raw, cm.index);
        const inner = findBalancedBlockInner(
          uxHtmlScanSource,
          cm.index + cm[0].length,
          tag,
        );
        if (inner === null) continue;
        const primaryCount = (inner.match(/\bmh-btn-primary\b/g) ?? []).length;
        if (primaryCount > 1) {
          violations.push(
            `${rel}:${line} — .${clsName} contains ${primaryCount} primary CTA buttons (.mh-btn-primary); keep at most 1 dominant primary CTA per decision group.`,
          );
        }
        if (clsName === 'mh-empty-actions') {
          const ctrlCount = countTopLevelActionControls(inner);
          if (ctrlCount > 2) {
            violations.push(
              `${rel}:${line} — .mh-empty-actions contains ${ctrlCount} top-level controls; keep empty-state actions to <= 2 controls (group extra presets in .mh-split).`,
            );
          }
        }
      }

      // 6b. Consequence <dialog role="alertdialog"> must include [data-mh-vignette], and creation modals must not use bare "Save"/"Simpan"
      const CREATE_DLG_RE =
        /^(?:add|create|new|invite|register|propose|tambah|buat|undang|daftarkan)\b/i;
      const BARE_SAVE_RE = /^(?:save|simpan)$/i;
      for (const {attrs, index, openEnd, selfClosing} of scanOpeningTags(
        uxHtmlScanSource,
        /<(dialog)(?=[\s/>])/gi,
      )) {
        if (selfClosing) continue;
        const inner = findBalancedBlockInner(uxHtmlScanSource, openEnd, 'dialog');
        if (inner === null) continue;
        const isAlert =
          /\brole\s*=\s*["']alertdialog["']/i.test(attrs) ||
          /\bdata-mh-alert\b/i.test(attrs);
        if (isAlert) {
          if (!/\bdata-mh-vignette\s*=/i.test(inner)) {
            violations.push(
              `${rel}:${lineOfIndex(raw, index)} — Consequence <dialog role="alertdialog"> missing [data-mh-vignette="delete|reset|replace|restore"].`,
            );
          }
          continue;
        }
        const headerTitleMatch =
          /<div\b[^>]*\bmh-modal-header\b[^>]*>[\s\S]*?<(?:strong|h[1-4])\b[^>]*>([\s\S]*?)<\/(?:strong|h[1-4])>/i.exec(
            inner,
          );
        const ariaTitleMatch = /\baria-label\s*=\s*["']([^"']+)["']/i.exec(attrs);
        const dlgTitle = (headerTitleMatch?.[1] ?? ariaTitleMatch?.[1] ?? '')
          .replace(/<[^>]+>/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();
        if (dlgTitle && CREATE_DLG_RE.test(dlgTitle)) {
          const primaryBtnMatch =
            /<button\b[^>]*\bmh-btn-primary\b[^>]*>([\s\S]*?)<\/button>/i.exec(
              inner,
            );
          const pTxt = (primaryBtnMatch?.[1] ?? '')
            .replace(/<[^>]+>/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
          if (pTxt && BARE_SAVE_RE.test(pTxt)) {
            violations.push(
              `${rel}:${lineOfIndex(raw, index)} — Creation dialog ("${dlgTitle}") uses bare "${pTxt}" CTA; use a specific Verb + Noun label matching the action (e.g., "${dlgTitle}").`,
            );
          }
        }
      }

      // 6c. Vague static <button> labels (`Submit`, `OK`, `Yes`, `No`, `Proceed`, `Oke`, `Ya`, `Tidak`)
      for (const {attrs, index, openEnd, selfClosing} of scanOpeningTags(
        uxHtmlScanSource,
        /<(button)(?=[\s/>])/gi,
      )) {
        if (
          selfClosing ||
          /\b(?:mh-icon-btn|mh-panel-toggle|mh-chip|mh-choice|mh-tab)\b/.test(attrs) ||
          /\brole\s*=\s*["'](?:radio|tab|switch)["']/i.test(attrs)
        ) {
          continue;
        }
        const inner = findBalancedBlockInner(uxHtmlScanSource, openEnd, 'button');
        if (inner === null) continue;
        const plain = inner.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
        if (plain && BANNED_VAGUE_BTN_RE.test(plain)) {
          violations.push(
            `${rel}:${lineOfIndex(raw, index)} — Vague <button> label "${plain}"; use a specific Verb + Noun label in Sentence case (e.g., "Add employee", "Save changes").`,
          );
        }
      }

      // 6d. Blank free-text <input> / <textarea> example placeholder check in Portable HTML
      const NON_TEXT_INPUT_RE =
        /^(?:hidden|submit|button|reset|image|checkbox|radio|range|color|file|date|time|datetime-local|month|week|number|password)$/i;
      for (const {tagName: rawTag, attrs, index, openEnd, selfClosing} of scanOpeningTags(
        uxHtmlScanSource,
        /<(input|textarea)(?=[\s/>])/gi,
      )) {
        const tagName = rawTag.toLowerCase();
        const isDisabledOrReadonlyOrHidden =
          /(?:^|\s)(?:readonly|disabled|hidden)(?=\s|$|\/|=(?:["'](?:true|readonly|disabled|hidden|until-found)?["']|\{\s*true\s*\}))/i.test(
            attrs,
          );
        if (
          isDisabledOrReadonlyOrHidden ||
          /\b(?:v-bind|\{\.\.\.)/i.test(attrs) ||
          hasExplicitCustomOptIn(attrs)
        ) {
          continue;
        }
        if (tagName === 'input') {
          const typeMatch = /\btype\s*=\s*["']([^"']+)["']/i.exec(attrs);
          const inputType = (typeMatch?.[1] ?? 'text').trim().toLowerCase();
          if (NON_TEXT_INPUT_RE.test(inputType)) continue;
          if (/\bmaxlength\s*=\s*["']?1["']?\b/i.test(attrs)) continue;
        }
        const phMatch = /\bplaceholder\s*=\s*["']([^"']*)["']/i.exec(attrs);
        const hasDynamicPh =
          /\b(?::placeholder|v-bind:placeholder|placeholder\s*=\s*\{)/i.test(attrs);
        const line = lineOfIndex(raw, index);
        if (phMatch) {
          const ph = phMatch[1].trim();
          if (!ph || LAZY_PH_RE.test(ph)) {
            violations.push(
              `${rel}:${line} — <${tagName}> uses empty or lazy placeholder "${ph || '(empty)'}"; provide a concrete example (e.g., "e.g., Nadia Putri").`,
            );
          }
        } else if (!hasDynamicPh) {
          const valMatch = /\bvalue\s*=\s*["']([^"']+)["']/i.exec(attrs);
          let hasInitialText = Boolean(valMatch && valMatch[1].trim());
          if (tagName === 'textarea' && !hasInitialText && !selfClosing) {
            const inner = findBalancedBlockInner(uxHtmlScanSource, openEnd, 'textarea');
            hasInitialText = Boolean(inner && inner.trim());
          }
          if (!hasInitialText) {
            violations.push(
              `${rel}:${line} — Blank free-text <${tagName}> missing a helpful example placeholder (e.g., "e.g., Nadia Putri").`,
            );
          }
        }
      }
    }
  }

  if (violations.length > 0) {
    console.error(
      `❌ Mehan Doctor found ${violations.length} compliance issue(s) across ${files.length} scanned file(s):`,
    );
    for (const v of violations) {
      console.error(`   • ${v}`);
    }
    process.exit(1);
  }

  console.log(
    `✅ Mehan Doctor passed (${files.length} UI/CSS file(s) audited, 0 compliance issues).`,
  );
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
  const preferLocal = args.includes('--local');
  const preferNpm = args.includes('--npm');
  const scope = readCurrentScope();
  const scopeBare = scope.slice(1);
  const githubRepoUrl = readGithubRepoUrl();

  fs.mkdirSync(targetDir, {recursive: true});
  const pkgPath = path.join(targetDir, 'package.json');
  const hasPkg = fs.existsSync(pkgPath);
  const pkg = hasPkg ? readJsonSafe(pkgPath) : null;
  const allDeps = pkg
    ? {
        ...(pkg.dependencies ?? {}),
        ...(pkg.devDependencies ?? {}),
        ...(pkg.peerDependencies ?? {}),
      }
    : {};
  const explicitReactFlag =
    args.includes('--github') ||
    args.includes('--local') ||
    args.includes('--npm') ||
    args.includes('--tailwind');
  const isReactProject =
    (Boolean(allDeps.react) || explicitReactFlag) && !forcePortable;
  const usesTailwind =
    args.includes('--tailwind') || Boolean(allDeps.tailwindcss);

  if (!isReactProject) {
    const outDir = path.join(targetDir, 'mehan');
    const outFontsDir = path.join(outDir, 'fonts');
    fs.mkdirSync(outFontsDir, {recursive: true});
    const embedFonts = args.includes('--embed-fonts');
    const {
      MEHAN_BUNDLED_FONT_FAMILIES,
      MEHAN_PORTABLE_RUNTIME_JS,
      MEHAN_PORTABLE_RUNTIME_MIN_JS,
      generatePortableCss,
      generatePortableFontsCss,
    } = await importPortableModule();

    const portableCssCore = generatePortableCss({
      name: `mehan-${atmosphere}`,
      ...dnaOptions,
    });

    if (embedFonts) {
      const wantedNames = new Set(
        [headingFont, bodyFont, codeFont].map(f =>
          String(f ?? '')
            .trim()
            .toLowerCase(),
        ),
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
          const woffPath = path.join(bundledFontsDir, slice.file);
          if (fs.existsSync(woffPath)) {
            const b64 = fs.readFileSync(woffPath).toString('base64');
            embeddedFontDataUris[slice.file] = `data:font/woff2;base64,${b64}`;
          }
        }
        const licPath = path.join(bundledFontsDir, fam.licenseFile);
        if (fs.existsSync(licPath)) {
          fs.copyFileSync(licPath, path.join(outFontsDir, fam.licenseFile));
        }
      }
      const embeddedFontsCss = generatePortableFontsCss({
        families: familiesToEmbed.map(f => f.family),
        embeddedFontDataUris,
      });
      const finalEmbeddedCss = `${embeddedFontsCss}\n\n${portableCssCore}`;
      fs.writeFileSync(
        path.join(outDir, 'mehan-theme.css'),
        finalEmbeddedCss,
        'utf8',
      );
      fs.writeFileSync(
        path.join(outDir, 'mehan-portable.css'),
        finalEmbeddedCss,
        'utf8',
      );
    } else {
      fs.writeFileSync(
        path.join(outDir, 'mehan-theme.css'),
        portableCssCore,
        'utf8',
      );
      fs.writeFileSync(
        path.join(outDir, 'mehan-portable.css'),
        generatePortableCss(),
        'utf8',
      );
      fs.writeFileSync(
        path.join(outDir, 'mehan-fonts.css'),
        generatePortableFontsCss({fontBaseUrl: './fonts'}),
        'utf8',
      );
      if (fs.existsSync(bundledFontsDir)) {
        for (const entry of fs.readdirSync(bundledFontsDir, {
          withFileTypes: true,
        })) {
          if (entry.isFile()) {
            fs.copyFileSync(
              path.join(bundledFontsDir, entry.name),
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
    fs.writeFileSync(
      path.join(outDir, 'mehan-portable.min.js'),
      MEHAN_PORTABLE_RUNTIME_MIN_JS,
      'utf8',
    );

    const starterIndexPath = path.join(targetDir, 'index.html');
    let createdIndex = false;
    if (!fs.existsSync(starterIndexPath) && !hasPkg) {
      const fontsLink = embedFonts
        ? ''
        : '  <link rel="stylesheet" href="./mehan/mehan-fonts.css" />\n';
      const starterHtml = `<!doctype html>
<html lang="en" data-theme="light" data-density="${density}" data-motion="${motion}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Workspace application</title>
${fontsLink}  <link rel="stylesheet" href="./mehan/mehan-theme.css" />
</head>
<body>
  <div class="mh-app-frame">
    <header class="mh-topbar">
      <div class="mh-row">
        <span class="mh-icon-tile" data-size="sm" data-motion="hover" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>
        </span>
        <strong class="mh-h2">Workspace application</strong>
      </div>
      <div class="mh-row">
        <button type="button" class="mh-icon-btn is-ghost" data-mh-theme-toggle aria-label="Toggle color mode">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
        </button>
      </div>
    </header>
    <main class="mh-container mh-stack">
      <section class="mh-card mh-stack">
        <div class="mh-empty">
          <div class="mh-empty-scene" data-mh-empty-scene="workbench"></div>
          <h1 class="mh-h2">Workspace ready</h1>
          <p class="mh-muted">Start building inside <code class="mh-code">index.html</code> with semantic <code class="mh-code">.mh-*</code> components.</p>
          <div class="mh-empty-actions">
            <button type="button" class="mh-btn mh-btn-primary" data-mh-toast="Mehan Portable runtime active.">Show sample toast</button>
          </div>
        </div>
      </section>
    </main>
  </div>
  <script src="./mehan/mehan-portable.min.js"></script>
</body>
</html>
`;
      fs.writeFileSync(starterIndexPath, starterHtml, 'utf8');
      createdIndex = true;
    }

    const portableTgzUrl = `${githubRepoUrl}/raw/main/release/${scopeBare}-portable.tgz`;
    if (pkg) {
      pkg.scripts = pkg.scripts ?? {};
      if (!pkg.scripts['mehan:doctor']) {
        pkg.scripts['mehan:doctor'] = `npx -y -p "${portableTgzUrl}" mehan doctor .`;
        fs.writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`, 'utf8');
      }
    }

    const rulesPath = await writeConsumerAgentRulesIfEnabled(
      targetDir,
      'portable',
      dnaOptions,
      scope,
      githubRepoUrl,
    );
    console.log(
      `✅ Installed Mehan Portable (${atmosphere} · ${accent}${embedFonts ? ' · embedded WOFF2' : ' + WOFF2 fonts'}) into ${path.relative(process.cwd(), outDir) || './mehan'}`,
    );
    if (createdIndex) {
      console.log('   Created starter HTML: index.html');
    } else {
      if (!embedFonts) {
        console.log(
          '   Add to HTML <head>: <link rel="stylesheet" href="./mehan/mehan-fonts.css" />',
        );
      }
      console.log(
        '   Add to HTML <head>: <link rel="stylesheet" href="./mehan/mehan-theme.css" />',
      );
      console.log(
        '   Add before </body>: <script src="./mehan/mehan-portable.min.js"></script>',
      );
    }
    if (rulesPath) {
      console.log(
        '   Scaffolded AI compliance rules: .agents/rules/mehan-design-system.md (+ AGENTS.md & CLAUDE.md pointers)',
      );
    }
    process.exit(0);
  }

  const portableTgzUrl = `${githubRepoUrl}/raw/main/release/${scopeBare}-portable.tgz`;
  if (pkg) {
    let pkgDirty = false;
    if (!pkg.browserslist) {
      pkg.browserslist = ['Chrome >= 123', 'Firefox >= 120', 'Safari >= 17.5'];
      pkgDirty = true;
    }
    pkg.scripts = pkg.scripts ?? {};
    if (!pkg.scripts['mehan:doctor']) {
      pkg.scripts['mehan:doctor'] = `npx -y -p "${portableTgzUrl}" mehan doctor .`;
      pkgDirty = true;
    }
    if (pkgDirty) {
      fs.writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`, 'utf8');
    }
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

  const evergreenAstryxName = `${scopeBare}-astryx.tgz`;
  const githubTgz = `${githubRepoUrl}/raw/main/release/${evergreenAstryxName}`;
  const localTgzCandidate = isMonorepo
    ? path.join(cliRoot, 'release', evergreenAstryxName)
    : null;
  const relLocalTgz =
    preferLocal && localTgzCandidate && fs.existsSync(localTgzCandidate)
      ? path.relative(targetDir, localTgzCandidate).replaceAll('\\', '/')
      : null;
  const pkgSpec = preferNpm
    ? `${scope}/astryx`
    : relLocalTgz
      ? `"${relLocalTgz.startsWith('.') ? relLocalTgz : `./${relLocalTgz}`}"`
      : `"${githubTgz}"`;
  const rulesPath = await writeConsumerAgentRulesIfEnabled(
    targetDir,
    'react',
    dnaOptions,
    scope,
    githubRepoUrl,
  );

  console.log(
    `✅ Created ${path.relative(targetDir, cssPath) || 'mehan.css'} and ${path.relative(targetDir, providerPath) || 'MehanProvider.tsx'}!`,
  );
  if (rulesPath) {
    console.log(
      '✅ Scaffolded AI compliance rules: .agents/rules/mehan-design-system.md (+ AGENTS.md & CLAUDE.md pointers)',
    );
  }
  console.log('\nRun in your project:');
  console.log(
    `  pnpm add @astryxdesign/core@~0.7.17 @stylexjs/stylex@^0.19.0 lucide-react ${pkgSpec}`,
  );
  console.log(
    '  pnpm add -D @astryxdesign/cli@~0.7.17 && pnpm exec astryx init --features agents',
  );
  console.log(
    '\nThen wrap your root app with <MehanProvider>{children}</MehanProvider>.',
  );
  if (allDeps.eslint) {
    console.log(
      `\nESLint detected — enable zero-tolerance component governance in eslint.config.mjs:\n  import mehanEslint from '${scope}/astryx/eslint';\n  export default [mehanEslint.configs.recommended];`,
    );
  }
  process.exit(0);
}

const portableHelpTgz = `${readGithubRepoUrl()}/raw/main/release/${readCurrentScope().slice(1)}-portable.tgz`;
console.log(`Mehan Design System CLI (v${readWorkspaceVersion()})
Zero-Clone Universal Usage (works in any folder on Windows, macOS, and Linux):
  • npx -y -p "${portableHelpTgz}" mehan init . --portable [--atmosphere porcelain] [--accent blueberry|#hex] [--embed-fonts]
  • npx -y -p "${portableHelpTgz}" mehan init . --github [--tailwind] [--from theme.json]
  • npx -y -p "${portableHelpTgz}" mehan doctor [project-folder-or-html]
  • npx -y -p "${portableHelpTgz}" mehan ai-kit [--zip-prompt | --offline] [--from theme.json] [--out kit.md]
  • npx -y -p "${portableHelpTgz}" mehan tokens [--from theme.json] [--out mehan-tokens.w3c.json]
Monorepo Maintainer Usage:
  • Double-click STUDIO.html to open Interactive Studio offline
  • node bin/mehan.mjs set-scope @yourscope
`);
