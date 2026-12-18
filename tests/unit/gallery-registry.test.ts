import {describe, expect, it} from 'vitest';
import {sanitizeAppIdea} from '@mehan/portable';
import {CANONICAL_CATEGORY_SPECIMEN_IDS} from '../../apps/studio/src/catalog/SpecimenCard';
import {GALLERY_COLLECTIONS, GALLERY_DEMOS} from '../../apps/studio/src/gallery/registry';

const COMPOSITOR_KEYS = new Set(['transform', 'opacity', 'offset', 'easing', 'composite']);

describe('Showcase gallery registry', () => {
  it('gives every demo a unique kebab-case id', () => {
    const ids = GALLERY_DEMOS.map(d => d.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/);
  });

  it('files every demo under a known collection and leaves no collection empty', () => {
    const collectionIds = new Set(GALLERY_COLLECTIONS.map(c => c.id));
    for (const demo of GALLERY_DEMOS) expect(collectionIds.has(demo.collection)).toBe(true);
    for (const collection of GALLERY_COLLECTIONS) {
      expect(GALLERY_DEMOS.some(d => d.collection === collection.id)).toBe(true);
    }
  });

  it('writes every label in both Studio languages', () => {
    for (const demo of GALLERY_DEMOS) {
      for (const field of [demo.title, demo.subtitle, demo.idea]) {
        expect(field.id.trim()).not.toBe('');
        expect(field.en.trim()).not.toBe('');
      }
    }
    for (const collection of GALLERY_COLLECTIONS) {
      expect(collection.label.id.trim()).not.toBe('');
      expect(collection.label.en.trim()).not.toBe('');
    }
  });

  it('keeps each app idea prompt-safe, so it reaches the AI prompt unchanged', () => {
    for (const demo of GALLERY_DEMOS) {
      expect(sanitizeAppIdea(demo.idea.id)).toBe(demo.idea.id);
      expect(sanitizeAppIdea(demo.idea.en)).toBe(demo.idea.en);
    }
  });

  it('links only components that exist in the component catalog', () => {
    const catalog = new Set(Object.values(CANONICAL_CATEGORY_SPECIMEN_IDS).flat());
    for (const demo of GALLERY_DEMOS) {
      expect(demo.components.length).toBeGreaterThan(0);
      expect(new Set(demo.components).size).toBe(demo.components.length);
      for (const id of demo.components) {
        expect(catalog.has(id), `${demo.id} → ${id}`).toBe(true);
      }
    }
  });

  it('animates previews only on the compositor, in seamless loops', () => {
    for (const demo of GALLERY_DEMOS) {
      expect(demo.scenery.light.trim()).not.toBe('');
      expect(demo.scenery.dark.trim()).not.toBe('');
      for (const loop of demo.loops) {
        expect(loop.duration).toBeGreaterThan(0);
        expect(loop.target).toMatch(/^[a-z][a-z0-9-]*$/);
        expect(loop.keyframes.length).toBeGreaterThanOrEqual(2);
        for (const frame of loop.keyframes) {
          for (const key of Object.keys(frame)) {
            expect(COMPOSITOR_KEYS.has(key), `${demo.id}/${loop.target}: ${key}`).toBe(true);
          }
        }
        const {offset: _first, ...first} = loop.keyframes[0];
        const {offset: _last, ...last} = loop.keyframes[loop.keyframes.length - 1];
        const isLinearTravel = loop.easing === 'linear' && Object.keys(first).join() === 'transform';
        // A linear transform travel (e.g. one rain tile) wraps by its own period; others return home.
        if (!isLinearTravel) expect(last, `${demo.id}/${loop.target}`).toEqual(first);
      }
    }
  });
});
