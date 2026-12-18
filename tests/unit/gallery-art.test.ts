import fs from 'node:fs';
import path from 'node:path';
import {describe, expect, it} from 'vitest';

/**
 * The Showcase art gate. Illustrations may come from outside the repository
 * (an earlier draft, or SVG drawn by another tool), so every gallery source is
 * checked for anything that could run code, reach the network or clash with
 * another card once it lands in the single offline page.
 */

const repoRoot = path.resolve(import.meta.dirname, '../..');
const galleryRoot = path.join(repoRoot, 'apps/studio/src/gallery');
const assetRoot = path.join(galleryRoot, 'assets');

/** Raster pictures stay rare: each one is checked against these budgets. */
const MAX_ASSET_BYTES = 320 * 1024;
const MAX_ASSET_TOTAL_BYTES = 768 * 1024;


const FORBIDDEN: ReadonlyArray<readonly [string, RegExp]> = [
  ['script element', /<script\b/i],
  ['foreignObject', /foreignObject/i],
  ['remote link', /\b(?:xlink:)?href\s*=\s*\{?\s*["'`]\s*(?:https?:)?\/\//i],
  ['remote url()', /url\(\s*["']?\s*(?:https?:)?\/\//i],
  ['CSS @import', /@import\b/i],
  ['embedded raster in SVG', /<image\b/i],
  ['inline data image', /data:image\//i],
  ['inline event attribute', /\son[a-z]+\s*=\s*["']/],
  ['network call', /\b(?:fetch\s*\(|XMLHttpRequest|WebSocket\s*\(|EventSource\s*\(|sendBeacon\s*\()/],
];

function walk(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, {withFileTypes: true}).flatMap(entry => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

const sources = walk(galleryRoot)
  .filter(file => /\.(tsx?|css)$/.test(file))
  .map(file => ({
    file,
    rel: path.relative(galleryRoot, file).split(path.sep).join('/'),
    text: fs.readFileSync(file, 'utf8'),
  }));

describe('Showcase art gate', () => {
  it('finds the gallery sources', () => {
    expect(sources.length).toBeGreaterThan(5);
  });

  it('keeps every gallery source free of active or remote content', () => {
    const hits: string[] = [];
    for (const {rel, text} of sources) {
      for (const [name, pattern] of FORBIDDEN) {
        if (pattern.test(text)) hits.push(`${rel}: ${name}`);
      }
    }
    expect(hits).toEqual([]);
  });

  it('gives SVG ids from useId, never a fixed string that two cards could share', () => {
    const hits = sources
      .filter(s => s.rel.endsWith('.tsx'))
      .flatMap(({rel, text}) => [...text.matchAll(/\sid="([^"]*)"/g)].map(m => `${rel}: id="${m[1]}"`));
    expect(hits).toEqual([]);
  });

  it('never injects markup: illustrations are React elements', () => {
    const hits = sources
      .filter(s => /dangerouslySetInnerHTML|innerHTML\s*=|insertAdjacentHTML/.test(s.text))
      .map(s => s.rel);
    expect(hits).toEqual([]);
  });

  it('ships raster pictures only as small WebP files', () => {
    const assets = walk(assetRoot);
    let total = 0;
    for (const file of assets) {
      const rel = path.relative(galleryRoot, file);
      expect(path.extname(file), rel).toBe('.webp');
      const size = fs.statSync(file).size;
      expect(size, `${rel} is ${size} bytes`).toBeLessThanOrEqual(MAX_ASSET_BYTES);
      total += size;
    }
    expect(total).toBeLessThanOrEqual(MAX_ASSET_TOTAL_BYTES);
  });
});
