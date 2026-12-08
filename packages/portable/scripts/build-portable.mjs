#!/usr/bin/env node
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {generatePortableRuntime} from './generate-runtime.mjs';
import {syncAstryxCatalog} from './sync-astryx-catalog.mjs';

const pkgRoot = path.resolve(import.meta.dirname, '..');
const repoRoot = path.resolve(pkgRoot, '../..');
const astryxDir = path.resolve(pkgRoot, '../astryx');
const distDir = path.join(pkgRoot, 'dist');
const portableBinDir = path.join(pkgRoot, 'bin');

await syncAstryxCatalog();
await generatePortableRuntime();

// Sync standalone LF-normalized CLI binary into `packages/portable/bin/mehan.mjs` (`0o755`)
// so `npx -y -p ".../mehan-portable.tgz" mehan ...` works cross-OS on macOS, Linux, and Windows.
fs.mkdirSync(portableBinDir, {recursive: true});
const rootCliSource = fs
  .readFileSync(path.join(repoRoot, 'bin/mehan.mjs'), 'utf8')
  .replace(/\r\n/g, '\n');
const portableCliPath = path.join(portableBinDir, 'mehan.mjs');
fs.writeFileSync(portableCliPath, rootCliSource, {encoding: 'utf8', mode: 0o755});
try {
  fs.chmodSync(portableCliPath, 0o755);
} catch {
  // Windows ignores POSIX execute bits; tar/npm pack preserves mode where supported.
}

fs.rmSync(distDir, {recursive: true, force: true});
fs.mkdirSync(distDir, {recursive: true});

const pnpmCmd = process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm';

execFileSync(
  pnpmCmd,
  ['exec', 'tsup', '--config', 'tsup.config.mjs'],
  {cwd: pkgRoot, stdio: 'inherit', shell: process.platform === 'win32'},
);

const rootPkg = JSON.parse(
  fs.readFileSync(path.join(repoRoot, 'package.json'), 'utf8'),
);
const astryxPkg = JSON.parse(
  fs.readFileSync(path.join(astryxDir, 'package.json'), 'utf8'),
);
const scopeMatch = /^@([a-z0-9-]+)\//i.exec(astryxPkg.name ?? '');
const runtimePrefix = scopeMatch ? scopeMatch[1].toLowerCase() : 'mehan';
const homepage =
  typeof rootPkg.homepage === 'string' && rootPkg.homepage.trim().length > 0
    ? rootPkg.homepage.trim().replace(/\/+$/, '')
    : 'https://alamehan.github.io/mehan-design-system';
const cdnBaseUrl = `${homepage}/cdn`;

const {
  KNOWN_PORTABLE_CLASSES,
  MEHAN_PORTABLE_RUNTIME_JS,
  MEHAN_PORTABLE_RUNTIME_MIN_JS,
  exportW3cDesignTokens,
  generateAiPrototypeKit,
  generateOfflineAiPrototypeKit,
  generatePortableCss,
  generatePortableFontsCss,
  generateStarterCdnHtml,
} = await import(new URL('../dist/index.js', import.meta.url).href);

const fullCss = generatePortableCss();
const fontsCss = generatePortableFontsCss({
  fontBaseUrl: './fonts',
});
const aiKitMd = generateAiPrototypeKit({
  atmosphere: 'porcelain',
  accent: 'blueberry',
  cdnBaseUrl,
  runtimePrefix,
});
const portableAiKitMd = generateOfflineAiPrototypeKit({
  atmosphere: 'porcelain',
  accent: 'blueberry',
  cdnBaseUrl,
  runtimePrefix,
});
const cdnHtml = generateStarterCdnHtml({
  atmosphere: 'porcelain',
  accent: 'blueberry',
  cdnBaseUrl,
  runtimePrefix,
});
const w3cJson = `${JSON.stringify(
  exportW3cDesignTokens({
    name: 'mehan-porcelain',
    atmosphere: 'porcelain',
    accent: 'blueberry',
  }),
  null,
  2,
)}\n`;

// Build union dictionary of official `.mh-*` and `.mehan-*` classes for standalone `mehan doctor`
const unionClassSet = new Set(KNOWN_PORTABLE_CLASSES);
const astryxStylesPath = path.join(astryxDir, 'src/styles.css');
const cssSources = [
  fullCss,
  fs.existsSync(astryxStylesPath)
    ? fs.readFileSync(astryxStylesPath, 'utf8')
    : '',
];
for (const cssText of cssSources) {
  const stripped = cssText.replace(/\/\*[\s\S]*?\*\//g, '');
  const re = /\.((?:mh|mehan)-[a-z0-9-]+)/g;
  let m;
  while ((m = re.exec(stripped)) !== null) {
    unionClassSet.add(m[1]);
  }
}
const knownClassesJson = `${JSON.stringify([...unionClassSet].sort(), null, 2)}\n`;

fs.writeFileSync(path.join(distDir, 'mehan-portable.css'), fullCss, 'utf8');
fs.writeFileSync(path.join(distDir, 'mehan-fonts.css'), fontsCss, 'utf8');
fs.writeFileSync(
  path.join(distDir, 'mehan-portable.js'),
  MEHAN_PORTABLE_RUNTIME_JS,
  'utf8',
);
fs.writeFileSync(
  path.join(distDir, 'mehan-portable.min.js'),
  MEHAN_PORTABLE_RUNTIME_MIN_JS,
  'utf8',
);
fs.writeFileSync(
  path.join(distDir, 'known-classes.json'),
  knownClassesJson,
  'utf8',
);
fs.writeFileSync(
  path.join(distDir, 'MEHAN-AI-PROTOTYPE-KIT.md'),
  aiKitMd,
  'utf8',
);
fs.writeFileSync(
  path.join(distDir, 'MEHAN-PORTABLE-AI-KIT.md'),
  portableAiKitMd,
  'utf8',
);
fs.writeFileSync(path.join(distDir, 'mehan-astryx-cdn.html'), cdnHtml, 'utf8');
fs.writeFileSync(path.join(distDir, 'mehan-tokens.w3c.json'), w3cJson, 'utf8');

const srcFontsDir = path.join(astryxDir, 'fonts');
const distFontsDir = path.join(distDir, 'fonts');
fs.mkdirSync(distFontsDir, {recursive: true});
for (const entry of fs.readdirSync(srcFontsDir, {withFileTypes: true})) {
  if (entry.isFile()) {
    fs.copyFileSync(
      path.join(srcFontsDir, entry.name),
      path.join(distFontsDir, entry.name),
    );
  }
}

console.log(
  `✅ @mehan/portable built CSS (${(Buffer.byteLength(fullCss, 'utf8') / 1024).toFixed(1)} KB), WOFF2 fonts, raw & minified runtime JS, known-classes.json, AI Kits, W3C tokens, and standalone CLI bin.`,
);
