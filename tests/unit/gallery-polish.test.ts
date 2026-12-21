import fs from 'node:fs';
import path from 'node:path';
import {describe, expect, it} from 'vitest';

/**
 * The Showcase polish gate: one assertion per rule of
 * apps/studio/src/gallery/POLISH.md › Rubric that can be read from the source.
 * Rules that need a rendered page (R6, R7, R9, R12, R14–R16) are checked by
 * `pnpm showcase:audit` and `pnpm showcase:walk`.
 */

const repoRoot = path.resolve(import.meta.dirname, '../..');
const galleryRoot = path.join(repoRoot, 'apps/studio/src/gallery');

function walk(dir: string): string[] {
  return fs.readdirSync(dir, {withFileTypes: true}).flatMap(entry => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

const read = (file: string) => ({
  rel: path.relative(repoRoot, file).split(path.sep).join('/'),
  text: fs.readFileSync(file, 'utf8'),
});
const gallery = walk(galleryRoot)
  .filter(file => /\.(tsx?|css|md)$/.test(file))
  .map(read);
const demos = gallery.filter(f => f.rel.includes('/gallery/demos/') && f.rel.endsWith('.tsx'));
const galleryTests = ['tests/e2e/gallery.spec.ts', 'tests/unit/gallery-art.test.ts', 'tests/unit/gallery-concepts.test.ts', 'tests/unit/gallery-registry.test.ts'].map(rel =>
  read(path.join(repoRoot, rel)),
);
const scripts = walk(path.join(repoRoot, 'scripts/showcase'))
  .filter(file => /\.(?:mjs|js|ts|py)$/.test(file))
  .map(read);

/** R3: the one title pattern. */
const TITLE = '<Heading level={2} accessibilityLevel={3} weight="bold">';
/** R3 exceptions: headings that are not a demo title. */
const TITLE_EXCEPTIONS = [
  // The boarding pass's airport codes are display-size headings of the route, not the title.
  'changeABoardingSeat.tsx: <Heading level={2} accessibilityLevel={3} type="display-3" weight="bold">',
];

/** R4 exceptions: sliders whose value the scene itself shows, so they draw no value text. */
const HIDDEN_VALUE_SLIDERS = new Map([
  ['shapeAnEasingCurve.tsx', 'the handles move on the plot and the cubic-bezier line states every value'],
  ['testATypeface.tsx', 'the specimen shows the weight and spacing'],
]);

/** R10: British spellings the Studio does not use. POLISH.md lists them on purpose. */
const BRITISH =
  /colour|favourite|neighbour|behaviour|\bcentre|\bcentred\b|\bper cent\b|\b(organ|custom|synthes|optim|recogn|normal|summar|visual|initial|minim|maxim|prioriti|emphas|categor|apolog|memor|stabil)is(e|ed|es|ing|ation)\b|\blicence\b|\bgrey\b|\bcatalogue\b|\btravell(ed|ing)\b|\blabell(ed|ing)\b|\bmodell(ed|ing)\b/i;

/** R11: real brands and companies that must not appear in fictional examples. */
const BRANDS = /\b(PLN|Pertamina|Gojek|Grab|Tokopedia|Shopee|Garuda|Telkomsel|Spotify|Netflix|Google|Apple|Microsoft|Tesla|IKEA|Starbucks|Airbnb|Uber)\b/;

describe('Showcase polish gate', () => {
  it('finds the gallery sources', () => {
    expect(demos.length).toBeGreaterThan(30);
  });

  it('R3 · titles every demo with the one title pattern', () => {
    const off = demos.flatMap(({rel, text}) =>
      [...text.matchAll(/<Heading\b[^>]*>/g)]
        .map(m => `${path.basename(rel)}: ${m[0]}`)
        .filter(tag => !tag.endsWith(TITLE) && !TITLE_EXCEPTIONS.includes(tag)),
    );
    expect(off).toEqual([]);
  });

  it('R4 · shows a slider value with the Slider’s own text display', () => {
    const hidden = demos
      .filter(({text}) => /valueDisplay="none"/.test(text))
      .map(({rel}) => path.basename(rel))
      .filter(file => !HIDDEN_VALUE_SLIDERS.has(file));
    expect(hidden).toEqual([]);
    // An exception that no longer hides a value is stale.
    const stale = [...HIDDEN_VALUE_SLIDERS.keys()].filter(file => !demos.some(d => d.rel.endsWith(`/${file}`) && /valueDisplay="none"/.test(d.text)));
    expect(stale).toEqual([]);
  });

  it('R10 · spells English the US way, as the rest of the Studio does', () => {
    const hits = [...gallery.filter(f => !f.rel.endsWith('/POLISH.md')), ...galleryTests, ...scripts].flatMap(({rel, text}) =>
      text.split('\n').flatMap((line, i) => (BRITISH.test(line) ? [`${rel}:${i + 1}: ${line.trim().slice(0, 90)}`] : [])),
    );
    expect(hits).toEqual([]);
  });

  it('R11 · uses fictional names and data, never a real brand', () => {
    const hits = gallery.flatMap(({rel, text}) =>
      text.split('\n').flatMap((line, i) => (BRANDS.test(line) ? [`${rel}:${i + 1}: ${line.trim().slice(0, 90)}`] : [])),
    );
    expect(hits).toEqual([]);
  });

  it('R2 · keeps no unused class in gallery.css', () => {
    const css = gallery.find(f => f.rel.endsWith('/gallery/gallery.css'))!.text;
    const classes = [...new Set([...css.matchAll(/\.(mh-(?:demo|gallery)-[\w-]+)/g)].map(m => m[1]))];
    const code = walk(path.join(repoRoot, 'apps/studio/src'))
      .filter(file => /\.tsx?$/.test(file))
      .map(file => fs.readFileSync(file, 'utf8'))
      .join('\n');
    // Classes built from a template (`mh-demo-cup-${kind}`) count as used by their prefix.
    const prefixes = [...code.matchAll(/(mh-(?:demo|gallery)-[\w-]*)\$\{/g)].map(m => m[1]);
    const unused = classes.filter(c => !new RegExp(`${c}(?![\\w-])`).test(code) && !prefixes.some(p => c.startsWith(p)));
    expect(unused).toEqual([]);
  });

  it('R2 · uses every illustration art.tsx exports', () => {
    const art = gallery.find(f => f.rel.endsWith('/gallery/art.tsx'))!.text;
    const unused = [...art.matchAll(/export function (\w+)/g)]
      .map(m => m[1])
      .filter(name => !demos.some(d => new RegExp(`\\b${name}\\b`).test(d.text)));
    expect(unused).toEqual([]);
  });

  it('R1 · keeps the audit, walkthrough, polish shot and BYOAI handoff tools in the repository', () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(repoRoot, 'package.json'), 'utf8')) as {scripts: Record<string, string>};
    expect(pkg.scripts['showcase:audit']).toBe('node scripts/showcase/audit.mjs');
    expect(pkg.scripts['showcase:walk']).toBe('node scripts/showcase/walk.mjs');
    expect(pkg.scripts['showcase:shot']).toBe('node scripts/showcase/shot.mjs');
    expect(pkg.scripts['showcase:kit']).toBe('node scripts/showcase/kit.mjs');
    expect(pkg.scripts['showcase:import']).toBe('node scripts/showcase/import.mjs');
    const gitignore = fs.readFileSync(path.join(repoRoot, '.gitignore'), 'utf8');
    expect(gitignore).toMatch(/^\.showcase-audit\/$/m);
    expect(gitignore).toMatch(/^\.showcase-byoai\/$/m);
  });
});
