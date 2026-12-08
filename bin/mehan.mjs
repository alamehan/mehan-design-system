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
    return typeof pkg.version === 'string' ? pkg.version : '1.2.0';
  } catch {
    return '1.2.0';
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
    sizeBase !== undefined && sizeBase <= 32 ? 'compact' : 'standard';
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
  const {generateAiPrototypeKit, generateOfflineAiPrototypeKit} =
    await importPortableModule();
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
      `✅ Wrote Mehan ${isOffline ? 'Self-Contained Portable ' : ''}AI Prototype Kit to ${dest}`,
    );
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

function buildConsumerAgentRulesMarkdown(
  track,
  dnaOptions,
  scope,
  portableTgzUrl,
) {
  const isReact = track === 'react';
  return `# Mehan Design System — Consumer Compliance Contract (${dnaOptions.atmosphere} · ${dnaOptions.accent})

Follow these binding UI & UX rules whenever creating or editing views in this project:

1. **Product Identity Lock:** Give this product its own domain name and a sculpted multi-element geometric emblem (${isReact ? '`<IconTile motion="hover" size="sm">`' : '`.mh-icon-tile[data-motion="hover"]`'} — calm at rest in topbars). **Never** render Mehan Studio's 12-theme picker, a theme-preset badge, or a single-letter \`"M"\` monogram; expose only an icon-only Moon/Sun Light/Dark toggle in the header.
2. **Closed Vocabulary & Zero Raw Unstyled HTML Controls:** Never leave raw \`<button>\`, \`<input>\`, \`<select>\`, or \`<textarea>\` elements unstyled (${isReact ? `use \`@astryxdesign/core\` + \`${scope}/astryx\` components, and enable \`${scope}/astryx/eslint\`` : 'use `.mh-btn`, `.mh-input`, `.mh-select`, `.mh-textarea`, and always declare `type="button"` on non-submit buttons'}). Never invent Tailwind-like utility classes (\`.mh-flex\`, \`.mh-p-4\`, \`.mh-btn-outline\`).
3. **7-Role Tactile Surface Hierarchy & Custom Widgets:** Derive all custom domain surfaces strictly from Mehan tokens (\`socket < well < paper < tray < surface < raised < float\`). Place inner groups inside \`tray\` (${isReact ? '`var(--mehan-tray)` + `var(--mehan-shadow-tray)`' : '`.mh-tray`'}) rather than nesting white card-inside-card, keep \`:focus-visible\` neutral ink (\`Focus != Selection\`), and guarantee \`>= 44px\` touch targets on coarse pointers.
4. **Spatial Shell Ergonomics (Zero \`calc(100dvh - ...)\`):** Use ${isReact ? '`<StudioShell>` (`100dvh` flex chain with `minHeight: 0` panes) for full-viewport studios/IDEs or `<WorkspaceLayout>` for multi-pane apps' : '`.mh-studio-shell` (`100dvh` flex chain with `min-height: 0` panes) or `.mh-workspace`'}, releasing outer height cleanly at \`<= 560px\` height (\`200%\` zoom) and \`<= 768px\` mobile while capping mobile sticky headers at \`<= 240px\`.
5. **Calm Visual Forms, 2-Tier 2.5D Empty States & Role-Based Dialogs:**
   - Use ${isReact ? '`<ChoiceTiles>` (`<VisualTile>` / `<MaterialGem>`)' : '`.mh-choice-tiles > .mh-choice` (`role="radiogroup"` + `role="radio" aria-checked="true|false"`)'} so unselected tiles stay calm neutral and only the active choice lights up in brand accent. Keep segmented controls single-row (\`2–4\` items); switch \`4+\` mobile items to ${isReact ? '`<Selector placement="below">`' : '`.mh-select`'}.
   - Use ${isReact ? '`<MehanEmptyState scene="workbench | canvas | document | atlas | media | vault" />`' : '`.mh-empty` + `[data-mh-empty-scene="workbench|canvas|document|atlas|media|vault"]`'} with **zero** \`1px dashed\` borders (reserve dashed borders strictly for file dropzones) and **at most 2 top-level action buttons** (pack extra sample presets into a secondary \`SplitButton\`).
   - Standard modals/drawers allow \`X\`, \`Escape\`, and backdrop click; irreversible/state-replacing confirmations use ${isReact ? '`<ConfirmDialog kind="delete | reset | replace | restore" />`' : '`<dialog class="mh-modal" role="alertdialog">` + `[data-mh-vignette="delete|reset|replace|restore"]`'} (**no** header \`X\` button, backdrop-click blocked, \`Cancel\` auto-focused, verb-first action label).
6. **Automated Compliance Verification:** Run \`npx -y -p "${portableTgzUrl}" mehan doctor .\` (or \`window.MehanPortable.audit()\` in portable HTML) before completing UI changes and resolve all reported issues.
`;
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

function writeConsumerAgentRulesIfEnabled(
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
  const rulesDir = path.join(targetDir, '.agents', 'rules');
  fs.mkdirSync(rulesDir, {recursive: true});
  const rulesPath = path.join(rulesDir, 'mehan-design-system.md');
  fs.writeFileSync(
    rulesPath,
    buildConsumerAgentRulesMarkdown(track, dnaOptions, scope, portableTgzUrl),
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
      out += ch;
      i += 1;
    }
    return out;
  }

  function scanRawHtmlControlOpeningTags(source) {
    const results = [];
    const openRe =
      /<(button|input|select|textarea|BUTTON|INPUT|SELECT|TEXTAREA)(?=[\s/>])/g;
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

    // 5. Check raw native HTML controls (<button>, <input>, <select>, <textarea>)
    for (const {tagName, attrs, index} of scanRawHtmlControlOpeningTags(
      scrubbed,
    )) {
      const line = lineOfIndex(raw, index);

      if (/\bhidden\b/i.test(attrs)) continue;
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

      const staticClassMatch = /\b(?:class|className)\s*=\s*["']([^"']*)["']/.exec(
        attrs,
      );
      if (!staticClassMatch || staticClassMatch[1].trim().length === 0) {
        violations.push(
          `${rel}:${line} — Raw unstyled <${tagName}> element missing Mehan class (.mh-* or component wrapper).`,
        );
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
        path.join(outDir, 'mehan-portable.css'),
        finalEmbeddedCss,
        'utf8',
      );
      if (fs.existsSync(path.join(outDir, 'mehan-theme.css'))) {
        fs.writeFileSync(
          path.join(outDir, 'mehan-theme.css'),
          finalEmbeddedCss,
          'utf8',
        );
      }
    } else {
      fs.writeFileSync(
        path.join(outDir, 'mehan-portable.css'),
        portableCssCore,
        'utf8',
      );
      fs.writeFileSync(
        path.join(outDir, 'mehan-theme.css'),
        portableCssCore,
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
  <title>Workspace Application</title>
${fontsLink}  <link rel="stylesheet" href="./mehan/mehan-portable.css" />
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
      <section class="mh-card mh-stack">
        <div class="mh-empty">
          <div class="mh-empty-scene" data-mh-empty-scene="workbench"></div>
          <h1 class="mh-h2">Mehan Portable Ready</h1>
          <p class="mh-muted">Start building inside <code class="mh-code">index.html</code> with semantic <code class="mh-code">.mh-*</code> components.</p>
          <div class="mh-empty-actions">
            <button type="button" class="mh-btn mh-btn-primary" data-mh-toast="Mehan Portable active!">Test action</button>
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

    const rulesPath = writeConsumerAgentRulesIfEnabled(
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
        '   Add to HTML <head>: <link rel="stylesheet" href="./mehan/mehan-portable.css" />',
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

  if (pkg && !pkg.browserslist) {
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
  const rulesPath = writeConsumerAgentRulesIfEnabled(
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
  process.exit(0);
}

const portableHelpTgz = `${readGithubRepoUrl()}/raw/main/release/${readCurrentScope().slice(1)}-portable.tgz`;
console.log(`Mehan Design System CLI (v${readWorkspaceVersion()})
Zero-Clone Universal Usage (works in any folder on Windows, macOS, and Linux):
  • npx -y -p "${portableHelpTgz}" mehan init . --portable [--atmosphere porcelain] [--accent blueberry|#hex] [--embed-fonts]
  • npx -y -p "${portableHelpTgz}" mehan init . --github [--tailwind] [--from theme.json]
  • npx -y -p "${portableHelpTgz}" mehan doctor [project-folder-or-html]
  • npx -y -p "${portableHelpTgz}" mehan ai-kit [--offline] [--from theme.json] [--out kit.md]
  • npx -y -p "${portableHelpTgz}" mehan tokens [--from theme.json] [--out mehan-tokens.w3c.json]
Monorepo Maintainer Usage:
  • Double-click STUDIO.html to open Interactive Studio offline
  • node bin/mehan.mjs set-scope @yourscope
`);
