#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {build} from 'esbuild';

const studioDir = path.resolve(import.meta.dirname, '..');
const repoRoot = path.resolve(studioDir, '../..');
const astryxDir = path.join(repoRoot, 'packages/astryx');
const rootPkg = JSON.parse(
  fs.readFileSync(path.join(repoRoot, 'package.json'), 'utf8'),
);
const astryxPkg = JSON.parse(
  fs.readFileSync(path.join(astryxDir, 'package.json'), 'utf8'),
);
const scopeMatch = /^@([a-z0-9-]+)\//i.exec(astryxPkg.name ?? '');
const runtimePrefix = scopeMatch ? scopeMatch[1].toLowerCase() : 'mehan';
const rawRepoUrl =
  typeof rootPkg.repository === 'string'
    ? rootPkg.repository
    : rootPkg.repository?.url ?? '';
const githubRepoUrl =
  rawRepoUrl.trim().length > 0
    ? rawRepoUrl.trim().replace(/^git\+/, '').replace(/\.git$/, '').replace(/\/$/, '')
    : 'https://github.com/alamehan/mehan-design-system';

const cdnOutDir = path.join(studioDir, 'dist', 'cdn');
const cdnFontsDir = path.join(cdnOutDir, 'fonts');

fs.mkdirSync(cdnFontsDir, {recursive: true});

// 1. Copy bundled self-hosted SIL OFL WOFF2 fonts + license attribution files so prototypes render 100% authentic typography with zero Google Fonts calls
const srcFontsDir = path.join(astryxDir, 'fonts');
for (const entry of fs.readdirSync(srcFontsDir, {withFileTypes: true})) {
  if (
    entry.isFile() &&
    (entry.name.endsWith('.woff2') || entry.name.endsWith('.txt'))
  ) {
    fs.copyFileSync(
      path.join(srcFontsDir, entry.name),
      path.join(cdnFontsDir, entry.name),
    );
  }
}

// 1b. Publish Portable CSS, WOFF2 @font-face CSS, raw & minified runtime JS, AI Prototype Kits, and `mehan-portable-kit.zip` alongside the Real-Engine CDN runtime
const portableDistDir = path.join(repoRoot, 'packages/portable/dist');
for (const filename of [
  'mehan-portable.css',
  'mehan-fonts.css',
  'mehan-portable.js',
  'mehan-portable.min.js',
  'MEHAN-AI-PROTOTYPE-KIT.md',
  'MEHAN-PORTABLE-AI-KIT.md',
]) {
  const srcFile = path.join(portableDistDir, filename);
  if (fs.existsSync(srcFile)) {
    const outName = filename.startsWith('mehan-')
      ? filename.replace(/^mehan-/, `${runtimePrefix}-`)
      : filename.replace(/^MEHAN-/, `${runtimePrefix.toUpperCase()}-`);
    fs.copyFileSync(srcFile, path.join(cdnOutDir, outName));
  }
}

const portableIndexPath = path.join(portableDistDir, 'index.js');
if (fs.existsSync(portableIndexPath)) {
  const {MEHAN_BUNDLED_FONT_FAMILIES, generatePortableKitZip} = await import(
    pathToFileURL(portableIndexPath).href
  );
  const coreFontSet = new Set([
    'bricolage grotesque',
    'figtree',
    'fraunces',
    'geist mono',
  ]);
  const kitFontFiles = {};
  for (const meta of MEHAN_BUNDLED_FONT_FAMILIES) {
    if (!coreFontSet.has(meta.family.toLowerCase())) continue;
    for (const slice of meta.slices) {
      const woffPath = path.join(srcFontsDir, slice.file);
      if (fs.existsSync(woffPath)) {
        kitFontFiles[slice.file] = new Uint8Array(fs.readFileSync(woffPath));
      }
    }
    const licPath = path.join(srcFontsDir, meta.licenseFile);
    if (fs.existsSync(licPath)) {
      kitFontFiles[meta.licenseFile] = fs.readFileSync(licPath, 'utf8');
    }
  }
  const kitZipBytes = generatePortableKitZip({
    atmosphere: 'porcelain',
    accent: 'blueberry',
    runtimePrefix,
    portableTarballUrl: `${githubRepoUrl}/raw/main/release/${runtimePrefix}-portable.tgz`,
    fontFiles: kitFontFiles,
  });
  fs.writeFileSync(
    path.join(cdnOutDir, `${runtimePrefix}-portable-kit.zip`),
    kitZipBytes,
  );
}

// 2. Bundle unified CSS (`reset.css` + `astryx.css` + `fonts.css` + default `mehan-porcelain.css` + `styles.css`)
const cssOutPath = path.join(cdnOutDir, `${runtimePrefix}-runtime.css`);
await build({
  entryPoints: [path.join(studioDir, 'scripts/cdn-runtime-styles.css')],
  outfile: cssOutPath,
  bundle: true,
  minify: true,
  external: ['./fonts/*'],
  logLevel: 'silent',
});

// 3. Bundle unified JS runtime (React 19 + @astryxdesign/core + @mehan/astryx + Lucide icons + Sucrase TSX/JSX compiler)
const jsOutPath = path.join(cdnOutDir, `${runtimePrefix}-runtime.js`);
await build({
  entryPoints: [path.join(studioDir, 'scripts/cdn-runtime-entry.tsx')],
  outfile: jsOutPath,
  bundle: true,
  format: 'iife',
  platform: 'browser',
  target: ['es2022'],
  conditions: ['browser', 'import', 'default'],
  jsx: 'automatic',
  minify: true,
  define: {
    'process.env.NODE_ENV': '"production"',
  },
  logLevel: 'silent',
});

const jsKb = (fs.statSync(jsOutPath).size / 1024).toFixed(1);
const cssKb = (fs.statSync(cssOutPath).size / 1024).toFixed(1);
console.log(
  `✅ Built single-HTML CDN runtime in dist/cdn/: ${runtimePrefix}-runtime.js (${jsKb} KB) + ${runtimePrefix}-runtime.css (${cssKb} KB) + ${runtimePrefix}-portable-kit.zip + WOFF2 fonts.`,
);
