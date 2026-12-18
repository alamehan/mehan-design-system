/**
 * Pure rules for the Showcase: concept uniqueness and the opening order of
 * the band. No React here, so unit tests and scripts can import it directly.
 */

const STOP_WORDS = new Set(
  'a an and the of to on in at by for with from into onto its it is are as or one two three each per this that than then their them only small tiny little'.split(
    ' ',
  ),
);

/** Lowercase words without stop words, with a light plural trim. */
export function conceptTokens(text: string): Set<string> {
  const tokens = new Set<string>();
  for (const raw of text.toLowerCase().split(/[^a-z0-9]+/)) {
    if (raw.length < 3 || STOP_WORDS.has(raw)) continue;
    tokens.add(raw.length > 4 && raw.endsWith('s') && !raw.endsWith('ss') ? raw.slice(0, -1) : raw);
  }
  return tokens;
}

/** Jaccard similarity of two token sets, 0 (disjoint) to 1 (identical). */
export function jaccard(a: ReadonlySet<string>, b: ReadonlySet<string>): number {
  if (a.size === 0 && b.size === 0) return 0;
  let shared = 0;
  for (const token of a) if (b.has(token)) shared += 1;
  return shared / (a.size + b.size - shared);
}

export interface ConceptLike {
  id: string;
  title: string;
  verb: string;
  subject: string;
  motif: string;
  preview: string;
}

/** The interaction fingerprint: one verb on one subject must appear only once. */
export function conceptFingerprint(concept: Pick<ConceptLike, 'verb' | 'subject'>): string {
  return `${concept.verb.trim().toLowerCase()}:${concept.subject.trim().toLowerCase()}`;
}

/** Tokens describing what a concept is and shows. */
export function conceptDescription(concept: ConceptLike): Set<string> {
  return conceptTokens(`${concept.title} ${concept.subject} ${concept.motif} ${concept.preview}`);
}

export interface Neighbor {
  id: string;
  score: number;
}

/** The most similar other concepts, highest similarity first. */
export function nearestNeighbors(
  concept: ConceptLike,
  others: readonly ConceptLike[],
  count = 3,
): Neighbor[] {
  const own = conceptDescription(concept);
  return others
    .filter(other => other.id !== concept.id)
    .map(other => ({id: other.id, score: jaccard(own, conceptDescription(other))}))
    .sort((a, b) => b.score - a.score)
    .slice(0, count);
}

// ── Opening order ──────────────────────────────────────────────────────────

export interface ArrangeItem {
  id: string;
  collection: string;
  tone: 'light' | 'night';
  lead: 'art' | 'ui';
  hue: number;
  /** Unset (an idea card) counts as `plate`. */
  frame?: 'plate' | 'full';
}

const isFull = (item: ArrangeItem) => item.frame === 'full';

/** Smallest distance between two hue offsets on the color wheel. */
export function hueDistance(a: number, b: number): number {
  const d = Math.abs((((a - b) % 360) + 360) % 360);
  return Math.min(d, 360 - d);
}

/** Minimum hue distance between light neighbors in the same row. */
export const MIN_NEIGHBOR_HUE = 40;

/**
 * Cells show item `(2c + row) mod n`, so `i` and `i + 2` sit side by side in a
 * row, and `i` and `i + 1` share a column. Returns the broken rules between them.
 */
function pairPenalty(a: ArrangeItem, b: ArrangeItem, sameRow: boolean): {hard: number; soft: number} {
  let hard = 0;
  let soft = 0;
  if (a.tone === 'night' && b.tone === 'night') hard += 1;
  if (sameRow) {
    if (a.collection === b.collection) hard += 1;
    if (isFull(a) && isFull(b)) hard += 1;
    if (a.tone === 'light' && b.tone === 'light' && hueDistance(a.hue, b.hue) < MIN_NEIGHBOR_HUE) hard += 1;
    if (a.lead === b.lead) soft += 1;
  }
  return {hard, soft};
}

/** Every rule broken by an order, including across the loop seam. */
export function arrangementViolations<T extends ArrangeItem>(order: readonly T[]): string[] {
  const n = order.length;
  const issues: string[] = [];
  if (n < 3) return issues;
  for (let i = 0; i < n; i += 1) {
    for (const [step, sameRow] of [
      [1, false],
      [2, true],
    ] as const) {
      const a = order[i];
      const b = order[(i + step) % n];
      if (a === b) continue;
      if (a.tone === 'night' && b.tone === 'night') issues.push(`night beside night: ${a.id} / ${b.id}`);
      if (!sameRow) continue;
      if (a.collection === b.collection) issues.push(`same collection in a row: ${a.id} / ${b.id}`);
      if (isFull(a) && isFull(b)) issues.push(`full-tile screens side by side: ${a.id} / ${b.id}`);
      if (a.tone === 'light' && b.tone === 'light' && hueDistance(a.hue, b.hue) < MIN_NEIGHBOR_HUE) {
        issues.push(`similar backdrops in a row: ${a.id} / ${b.id}`);
      }
    }
  }
  return issues;
}

function totalPenalty(order: readonly ArrangeItem[]): number {
  const n = order.length;
  let score = 0;
  for (let i = 0; i < n; i += 1) {
    for (const [step, sameRow] of [
      [1, false],
      [2, true],
    ] as const) {
      const b = order[(i + step) % n];
      if (b === order[i]) continue;
      const p = pairPenalty(order[i], b, sameRow);
      score += p.hard * 100 + p.soft;
    }
  }
  return score;
}

/** Penalty of the pairs that touch position `i`. */
function localPenalty(order: readonly ArrangeItem[], i: number): number {
  const n = order.length;
  let score = 0;
  for (const [step, sameRow] of [
    [1, false],
    [2, true],
  ] as const) {
    for (const j of [(i + step) % n, (i - step + n) % n]) {
      if (j === i) continue;
      const p = pairPenalty(order[i], order[j], sameRow);
      score += p.hard * 100 + p.soft;
    }
  }
  return score;
}

/** Small deterministic generator, so the band opens the same way every visit. */
function seeded(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
}

/**
 * Orders items so rows alternate collections, keep night scenes and full-tile
 * screens apart, vary backdrop hues and alternate illustration-led with
 * interface-led screens.
 * Greedy placement from several deterministic starts, then pairwise swaps.
 */
export function arrangeDemos<T extends ArrangeItem>(items: readonly T[]): T[] {
  const n = items.length;
  if (n < 3) return [...items];
  const sorted = [...items].sort((a, b) => a.id.localeCompare(b.id));
  let best: T[] = sorted;
  let bestScore = totalPenalty(sorted);
  const random = seeded(0x5eed);

  // Stop once an attempt breaks no hard rule and a few starts have been compared.
  for (let attempt = 0; attempt < 12 && bestScore > 0 && !(attempt >= 4 && bestScore < 100); attempt += 1) {
    const pool = [...sorted];
    const order: T[] = [pool.splice(Math.floor(random() * pool.length), 1)[0]];
    while (pool.length > 0) {
      let pick = 0;
      let pickScore = Infinity;
      for (let k = 0; k < pool.length; k += 1) {
        const candidate = pool[k];
        let score = random() * 0.5;
        const prev = order[order.length - 1];
        const prev2 = order[order.length - 2];
        const p1 = pairPenalty(prev, candidate, false);
        score += p1.hard * 100 + p1.soft;
        if (prev2) {
          const p2 = pairPenalty(prev2, candidate, true);
          score += p2.hard * 100 + p2.soft;
        }
        if (score < pickScore) {
          pickScore = score;
          pick = k;
        }
      }
      order.push(pool.splice(pick, 1)[0]);
    }
    // Pairwise swaps repair what greedy placement left behind, including the loop seam.
    let score = totalPenalty(order);
    for (let improved = true; improved && score > 0; ) {
      improved = false;
      for (let i = 0; i < n; i += 1) {
        if (localPenalty(order, i) === 0) continue;
        for (let j = 0; j < n; j += 1) {
          if (j === i) continue;
          [order[i], order[j]] = [order[j], order[i]];
          const next = totalPenalty(order);
          if (next < score) {
            score = next;
            improved = true;
          } else {
            [order[i], order[j]] = [order[j], order[i]];
          }
        }
      }
    }
    if (score < bestScore) {
      best = order;
      bestScore = score;
    }
  }
  return best;
}
