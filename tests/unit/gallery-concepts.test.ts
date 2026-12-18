import {describe, expect, it} from 'vitest';
import {CANONICAL_CATEGORY_SPECIMEN_IDS} from '../../apps/studio/src/catalog/SpecimenCard';
import {GALLERY_CONCEPTS, type GalleryConcept} from '../../apps/studio/src/gallery/concepts';
import {
  arrangeDemos,
  arrangementViolations,
  conceptDescription,
  conceptFingerprint,
  jaccard,
  nearestNeighbors,
} from '../../apps/studio/src/gallery/conceptRules';
import {
  COLLECTION_QUOTA,
  GALLERY_COLLECTIONS,
  GALLERY_DEMO_MODULES,
  GALLERY_DEMOS,
} from '../../apps/studio/src/gallery/registry';

/**
 * The Showcase concept gate. Every idea, approved concept and built demo must
 * be unique, balanced and ready for its stage. `pnpm gallery:ideas` runs this
 * file and also prints each open concept's nearest neighbors.
 */

/** Description similarity at or above this is a near-duplicate. */
const SIMILARITY_LIMIT = 0.3;
/** Components almost every demo uses; they say little about what a demo shows. */
const COMMON_COMPONENTS = new Set(['card', 'button', 'badge', 'text', 'heading', 'icon-button']);
/**
 * Illustration must lead most previews. The approved hundred (the earlier
 * draft's items plus the planned concepts) settles just under 0.6, so the
 * floor keeps illustration in the majority without forcing new art-led ideas.
 */
const MIN_ART_SHARE = 0.55;
const MAX_NIGHT_SHARE = 0.2;
/**
 * About one built screen in three or four fills its tile; the rest float as a
 * card on a plate. Too few and the band reads as one grid; too many and it
 * loses its calm backdrops.
 */
const MIN_FULL_SHARE = 0.2;
const MAX_FULL_SHARE = 0.35;

const catalog = new Set(Object.values(CANONICAL_CATEGORY_SPECIMEN_IDS).flat());
const moduleById = new Map(GALLERY_DEMO_MODULES.map(demo => [demo.id, demo]));

/** Components of a concept: its own list, or its demo's once built. */
function componentsOf(concept: GalleryConcept): readonly string[] {
  return moduleById.get(concept.id)?.components ?? concept.components ?? [];
}

function duplicates(values: readonly string[]): string[] {
  const seen = new Set<string>();
  return values.filter(value => (seen.has(value) ? true : (seen.add(value), false)));
}

const isReport = process.env.npm_lifecycle_event === 'gallery:ideas';

describe('Showcase concept gate', () => {
  it('names every concept once, by id, title, interaction and hero motif', () => {
    for (const c of GALLERY_CONCEPTS) {
      expect(c.id, c.id).toMatch(/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/);
      expect(c.verb, c.id).toMatch(/^[a-z]+(?:-[a-z]+)?$/);
      for (const field of [c.title, c.subject, c.motif, c.preview, c.interaction, c.loop]) {
        expect(field.trim(), c.id).not.toBe('');
      }
      expect(c.hue, c.id).toBeGreaterThanOrEqual(-180);
      expect(c.hue, c.id).toBeLessThanOrEqual(180);
    }
    expect(duplicates(GALLERY_CONCEPTS.map(c => c.id)), 'duplicate ids').toEqual([]);
    expect(duplicates(GALLERY_CONCEPTS.map(c => c.title.toLowerCase())), 'duplicate titles').toEqual([]);
    expect(duplicates(GALLERY_CONCEPTS.map(conceptFingerprint)), 'duplicate verb + subject').toEqual([]);
    expect(duplicates(GALLERY_CONCEPTS.map(c => c.motif.toLowerCase())), 'duplicate hero motifs').toEqual([]);
  });

  it('rejects near-duplicate concepts by what they show', () => {
    const tooClose: string[] = [];
    for (let i = 0; i < GALLERY_CONCEPTS.length; i += 1) {
      for (let j = i + 1; j < GALLERY_CONCEPTS.length; j += 1) {
        const a = GALLERY_CONCEPTS[i];
        const b = GALLERY_CONCEPTS[j];
        const score = jaccard(conceptDescription(a), conceptDescription(b));
        if (score >= SIMILARITY_LIMIT) tooClose.push(`${a.id} ~ ${b.id} (${score.toFixed(2)})`);
      }
    }
    expect(tooClose).toEqual([]);
  });

  it('keeps every collection known, within its quota and never empty', () => {
    const known = new Set(GALLERY_COLLECTIONS.map(c => c.id));
    for (const c of GALLERY_CONCEPTS) expect(known.has(c.collection), c.id).toBe(true);
    for (const collection of GALLERY_COLLECTIONS) {
      const count = GALLERY_CONCEPTS.filter(c => c.collection === collection.id).length;
      expect(count, collection.id).toBeGreaterThan(0);
      expect(count, collection.id).toBeLessThanOrEqual(COLLECTION_QUOTA);
    }
  });

  it('leads most of the Showcase with illustration and keeps night scenes rare', () => {
    const total = GALLERY_CONCEPTS.length;
    const art = GALLERY_CONCEPTS.filter(c => c.lead === 'art').length;
    const night = GALLERY_CONCEPTS.filter(c => c.tone === 'night').length;
    expect(art / total).toBeGreaterThanOrEqual(MIN_ART_SHARE);
    expect(night / total).toBeLessThanOrEqual(MAX_NIGHT_SHARE);
  });

  it('frames every approved and built concept, with full-tile screens a minority', () => {
    const ready = GALLERY_CONCEPTS.filter(c => c.status !== 'idea');
    for (const c of ready) expect(c.frame, `${c.id}: choose plate or full`).toMatch(/^(plate|full)$/);
    const built = GALLERY_CONCEPTS.filter(c => c.status === 'built');
    const full = built.filter(c => c.frame === 'full').length / built.length;
    expect(full).toBeGreaterThanOrEqual(MIN_FULL_SHARE);
    expect(full).toBeLessThanOrEqual(MAX_FULL_SHARE);
  });

  it('never seats two full-tile screens side by side in a row', () => {
    const item = (id: string, frame: 'plate' | 'full', collection: string, hue: number) =>
      ({id, frame, collection, hue, tone: 'light', lead: 'ui'}) as const;
    // Items i and i + 2 share a row.
    const order = [item('a', 'full', 'c1', 0), item('b', 'plate', 'c2', 90), item('c', 'full', 'c3', 180)];
    expect(arrangementViolations([...order, item('d', 'plate', 'c4', 270)])).toContain('full-tile screens side by side: a / c');
  });

  it('gives approved and built concepts a distinct, real component recipe', () => {
    const ready = GALLERY_CONCEPTS.filter(c => c.status !== 'idea');
    const signatures: string[] = [];
    for (const c of ready) {
      const components = componentsOf(c);
      expect(components.length, `${c.id}: at least three components`).toBeGreaterThanOrEqual(3);
      for (const id of components) expect(catalog.has(id), `${c.id} → ${id}`).toBe(true);
      const signature = components.filter(id => !COMMON_COMPONENTS.has(id)).sort();
      expect(signature.length, `${c.id}: one component beyond the basics`).toBeGreaterThan(0);
      signatures.push(signature.join('+'));
    }
    expect(duplicates(signatures), 'identical component recipes').toEqual([]);
  });

  it('keeps concept status and demo modules in step', () => {
    for (const c of GALLERY_CONCEPTS) {
      expect(moduleById.has(c.id), `${c.id} is ${c.status}`).toBe(c.status === 'built');
    }
    for (const demo of GALLERY_DEMO_MODULES) {
      const concept = GALLERY_CONCEPTS.find(c => c.id === demo.id);
      expect(concept?.collection, demo.id).toBe(demo.collection);
    }
  });

  it('opens the band with a varied rhythm, now and once every concept is built', () => {
    expect(arrangementViolations(GALLERY_DEMOS)).toEqual([]);
    expect(arrangementViolations(arrangeDemos(GALLERY_CONCEPTS))).toEqual([]);
    expect(arrangeDemos(GALLERY_DEMOS).map(d => d.id)).toEqual(GALLERY_DEMOS.map(d => d.id));
  });

  it.runIf(isReport)('reports nearest neighbors and component coverage', () => {
    const open = GALLERY_CONCEPTS.filter(c => c.status !== 'built');
    const lines = open.map(c => {
      const near = nearestNeighbors(c, GALLERY_CONCEPTS)
        .map(n => `${n.id} ${n.score.toFixed(2)}`)
        .join(', ');
      return `  [${c.status}] ${c.id} (${c.collection}) → ${near}`;
    });
    const used = new Set(GALLERY_CONCEPTS.flatMap(componentsOf));
    const unused = [...catalog].filter(id => !used.has(id));
    const byCollection = GALLERY_COLLECTIONS.map(col => {
      const all = GALLERY_CONCEPTS.filter(c => c.collection === col.id);
      return `${col.id} ${all.filter(c => c.status === 'built').length}/${all.length}`;
    });
    console.info(
      [
        `Showcase concepts: ${GALLERY_CONCEPTS.length} (built ${GALLERY_DEMO_MODULES.length})`,
        `By collection (built/planned, quota ${COLLECTION_QUOTA}): ${byCollection.join(' · ')}`,
        `Nearest neighbors (limit ${SIMILARITY_LIMIT}):`,
        ...lines,
        `Catalog specimens not yet in any approved or built concept: ${unused.length}`,
      ].join('\n'),
    );
  });
});
