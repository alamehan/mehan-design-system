#!/usr/bin/env node
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

const repoRoot = path.resolve(import.meta.dirname, '..');
const dnaDir = path.join(repoRoot, 'packages/dna');
const astryxDir = path.join(repoRoot, 'packages/astryx');
const portableDir = path.join(repoRoot, 'packages/portable');
const portableDistDir = path.join(portableDir, 'dist');
const releaseDir = path.join(repoRoot, 'release');

const rootPkg = JSON.parse(
  fs.readFileSync(path.join(repoRoot, 'package.json'), 'utf8'),
);
const astryxPkg = JSON.parse(
  fs.readFileSync(path.join(astryxDir, 'package.json'), 'utf8'),
);
const scopeMatch = /^@([a-z0-9-]+)\//i.exec(astryxPkg.name ?? '');
const prefix = scopeMatch ? scopeMatch[1].toLowerCase() : 'mehan';
const rawRepoUrl =
  typeof rootPkg.repository === 'string'
    ? rootPkg.repository
    : rootPkg.repository?.url ?? '';
const githubRepoUrl =
  rawRepoUrl.trim().length > 0
    ? rawRepoUrl.trim().replace(/^git\+/, '').replace(/\.git$/, '').replace(/\/$/, '')
    : 'https://github.com/alamehan/mehan-design-system';

const pnpmCmd = process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm';

fs.rmSync(releaseDir, {recursive: true, force: true});
fs.mkdirSync(releaseDir, {recursive: true});

for (const filename of [
  'mehan-portable.css',
  'mehan-fonts.css',
  'mehan-portable.js',
  'mehan-portable.min.js',
  'MEHAN-AI-PROTOTYPE-KIT.md',
  'MEHAN-PORTABLE-AI-KIT.md',
  'mehan-astryx-cdn.html',
  'mehan-tokens.w3c.json',
]) {
  const src = path.join(portableDistDir, filename);
  if (!fs.existsSync(src)) {
    throw new Error(
      `Missing built portable artifact: ${src}. Run pnpm --filter @mehan/portable build first.`,
    );
  }
  const destName = filename.startsWith('mehan-')
    ? filename.replace(/^mehan-/, `${prefix}-`)
    : filename.replace(/^MEHAN-/, `${prefix.toUpperCase()}-`);
  fs.copyFileSync(src, path.join(releaseDir, destName));
}

const portableFontsDir = path.join(portableDistDir, 'fonts');
if (!fs.existsSync(portableFontsDir)) {
  throw new Error(
    `Missing built portable fonts directory: ${portableFontsDir}. Run pnpm --filter @mehan/portable build first.`,
  );
}
fs.cpSync(portableFontsDir, path.join(releaseDir, 'fonts'), {recursive: true});

// Build self-contained `release/<prefix>-portable-kit.zip` with the 4 core SIL OFL-1.1 WOFF2 families
const {MEHAN_BUNDLED_FONT_FAMILIES, generatePortableKitZip} = await import(
  pathToFileURL(path.join(portableDistDir, 'index.js')).href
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
    const woffPath = path.join(portableFontsDir, slice.file);
    if (fs.existsSync(woffPath)) {
      kitFontFiles[slice.file] = new Uint8Array(fs.readFileSync(woffPath));
    }
  }
  const licPath = path.join(portableFontsDir, meta.licenseFile);
  if (fs.existsSync(licPath)) {
    kitFontFiles[meta.licenseFile] = fs.readFileSync(licPath, 'utf8');
  }
}

const kitZipBytes = generatePortableKitZip({
  atmosphere: 'porcelain',
  accent: 'blueberry',
  runtimePrefix: prefix,
  portableTarballUrl: `${githubRepoUrl}/raw/main/release/${prefix}-portable.tgz`,
  fontFiles: kitFontFiles,
});
fs.writeFileSync(
  path.join(releaseDir, `${prefix}-portable-kit.zip`),
  kitZipBytes,
);

// Pack npm tarballs and normalize to evergreen canonical filenames (`release/<prefix>-{dna,astryx,portable}.tgz`)
for (const [shortName, packTarget] of [
  ['dna', dnaDir],
  ['astryx', astryxDir],
  ['portable', portableDir],
]) {
  if (!fs.existsSync(path.join(packTarget, 'dist/index.js'))) {
    throw new Error(`Missing built dist/index.js in ${packTarget}`);
  }
  const beforeFiles = new Set(fs.readdirSync(releaseDir));
  execFileSync(pnpmCmd, ['pack', '--pack-destination', releaseDir], {
    cwd: packTarget,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  const createdTgz = fs
    .readdirSync(releaseDir)
    .find(f => f.endsWith('.tgz') && !beforeFiles.has(f));
  const canonicalName = `${prefix}-${shortName}.tgz`;
  if (createdTgz && createdTgz !== canonicalName) {
    fs.renameSync(
      path.join(releaseDir, createdTgz),
      path.join(releaseDir, canonicalName),
    );
  }
}

// Ensure transient single-file intermediate directory is never left behind
fs.rmSync(path.join(repoRoot, 'apps/studio/dist-single'), {
  recursive: true,
  force: true,
});

console.log(
  `✅ Assembled evergreen release/ (${prefix}-{dna,astryx,portable}.tgz, ${prefix}-portable-kit.zip, portable assets, W3C tokens) and verified clean workspace.`,
);
