#!/usr/bin/env node
/**
 * Zero-dependency Showcase BYOAI capsule parser, assembler and 23-rule gate validator.
 *
 * Runs both inside `mehan-design-system` (`pnpm showcase:import`) and standalone
 * inside `mehan-showcase-byoai-kit.zip` when executed in an external AI sandbox:
 *
 *   node validate-capsule.mjs <capsule-file> [--state REGISTRY-STATE.json]
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

export const KNOWN_COLLECTIONS = new Set([
  'forms',
  'work',
  'insights',
  'lifestyle',
  'creative',
  'home',
  'commerce',
  'travel',
  'play',
  'dev',
]);

export const COMMON_COMPONENTS = new Set([
  'card',
  'button',
  'badge',
  'text',
  'heading',
  'icon-button',
]);

export const SHARED_GALLERY_CLASSES = new Set([
  'mh-demo',
  'mh-demo-center',
  'mh-demo-sheet',
  'mh-demo-row',
  'mh-demo-between',
  'mh-demo-stack',
  'mh-demo-stack-tight',
  'mh-demo-art',
  'mh-demo-layer',
  'mh-demo-panel',
  'mh-demo-night',
]);

const COMPOSITOR_KEYS = new Set(['transform', 'opacity', 'offset', 'easing', 'composite']);

const TAG_ALIASES = {
  card: ['DemoCard', 'Card'],
  'empty-scene': ['EmptyScene', 'MehanEmptyState'],
};

const STOP_WORDS = new Set(
  'a an and the of to on in at by for with from into onto its it is are as or one two three each per this that than then their them only small tiny little'.split(
    ' ',
  ),
);

// Built from fragments so this file itself never triggers R10's source scan.
const UK_ROOTS = [
  'col' + 'our',
  'fav' + 'ourite',
  'neighb' + 'our',
  'behavi' + 'our',
  '\\bcent' + 're',
  '\\bcent' + 'red\\b',
  '\\bper ' + 'cent\\b',
  '\\b(organ|custom|synthes|optim|recogn|normal|summar|visual|initial|minim|maxim|prioriti|emphas|categor|apolog|memor|stabil)' +
    'is(e|ed|es|ing|ation)\\b',
  '\\blicen' + 'ce\\b',
  '\\bgr' + 'ey\\b',
  '\\bcatalog' + 'ue\\b',
  '\\btravell' + '(ed|ing)\\b',
  '\\blabell' + '(ed|ing)\\b',
  '\\bmodell' + '(ed|ing)\\b',
];
export const BRITISH_PATTERN = new RegExp(UK_ROOTS.join('|'), 'i');

export const BRANDS_PATTERN =
  /\b(PLN|Pertamina|Gojek|Grab|Tokopedia|Shopee|Garuda|Telkomsel|Spotify|Netflix|Google|Apple|Microsoft|Tesla|IKEA|Starbucks|Airbnb|Uber)\b/;

const FORBIDDEN_ART = [
  ['script element', /<script\b/i],
  ['foreignObject', /foreignObject/i],
  ['remote link', /\b(?:xlink:)?href\s*=\s*\{?\s*["'`]\s*(?:https?:)?\/\//i],
  ['remote url()', /url\(\s*["']?\s*(?:https?:)?\/\//i],
  ['CSS @import', /@import\b/i],
  ['embedded raster in SVG', /<image\b/i],
  ['inline data image', /data:image\//i],
  ['inline event attribute', /\son[a-z]+\s*=\s*["']/],
  ['network call', /\b(?:fetch\s*\(|XMLHttpRequest|WebSocket\s*\(|EventSource\s*\(|sendBeacon\s*\()/],
  ['injected HTML markup', /dangerouslySetInnerHTML|innerHTML\s*=|insertAdjacentHTML/],
];

const TITLE_TAG = '<Heading level={2} accessibilityLevel={3} weight="bold">';

const PLACEHOLDER_PATTERNS = [
  ['TODO/FIXME marker', /\b(?:TODO|FIXME)\b/],
  ['comment ellipsis or omitted stub', /\/\/\s*(?:\.\.\.|same as above|unchanged|omitted|elided)/i],
  ['block comment ellipsis or omitted stub', /\/\*\s*(?:\.\.\.|remaining|omitted|unchanged)/i],
  ['JSX comment omitted stub', /\{\s*\/\*\s*(?:remaining|omitted|unchanged)/i],
  ['truncated rest-of-code note', /\brest of (?:the )?(?:code|file|implementation)\b/i],
  ['placeholder-for-remaining stub', /\bplaceholder\s+for\s+remaining\b/i],
];

export function toCamelCase(kebab) {
  return String(kebab).replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
}

export function toPascalCase(kebab) {
  return String(kebab).replace(/(^|-)([a-z0-9])/g, (_, __, c) => c.toUpperCase());
}

export function renderTagsForSpecimen(id) {
  return TAG_ALIASES[id] ?? [toPascalCase(id)];
}

export function conceptTokens(text) {
  const tokens = new Set();
  for (const raw of String(text).toLowerCase().split(/[^a-z0-9]+/)) {
    if (raw.length < 3 || STOP_WORDS.has(raw)) continue;
    tokens.add(raw.length > 4 && raw.endsWith('s') && !raw.endsWith('ss') ? raw.slice(0, -1) : raw);
  }
  return tokens;
}

export function conceptDescription(c) {
  return conceptTokens(`${c.title ?? ''} ${c.subject ?? ''} ${c.motif ?? ''} ${c.preview ?? ''}`);
}

export function jaccard(a, b) {
  if (a.size === 0 && b.size === 0) return 0;
  let shared = 0;
  for (const token of a) if (b.has(token)) shared += 1;
  return shared / (a.size + b.size - shared);
}

export function hueDistance(a, b) {
  const d = Math.abs((((a - b) % 360) + 360) % 360);
  return Math.min(d, 360 - d);
}

export function arrangementViolations(order) {
  const n = order.length;
  const issues = [];
  if (n < 3) return issues;
  const isFull = item => item.frame === 'full';
  for (let i = 0; i < n; i += 1) {
    for (const [step, sameRow] of [
      [1, false],
      [2, true],
    ]) {
      const a = order[i];
      const b = order[(i + step) % n];
      if (a === b) continue;
      if (a.tone === 'night' && b.tone === 'night') issues.push(`night beside night: ${a.id} / ${b.id}`);
      if (!sameRow) continue;
      if (a.collection === b.collection) issues.push(`same collection in a row: ${a.id} / ${b.id}`);
      if (isFull(a) && isFull(b)) issues.push(`full-tile screens side by side: ${a.id} / ${b.id}`);
      if (a.tone === 'light' && b.tone === 'light' && hueDistance(a.hue, b.hue) < 40) {
        issues.push(`similar backdrops in a row: ${a.id} / ${b.id}`);
      }
    }
  }
  return issues;
}

function pairPenalty(a, b, sameRow) {
  let hard = 0;
  let soft = 0;
  if (a.tone === 'night' && b.tone === 'night') hard += 1;
  if (sameRow) {
    if (a.collection === b.collection) hard += 1;
    if (a.frame === 'full' && b.frame === 'full') hard += 1;
    if (a.tone === 'light' && b.tone === 'light' && hueDistance(a.hue, b.hue) < 40) hard += 1;
    if (a.lead === b.lead) soft += 1;
  }
  return {hard, soft};
}

function totalPenalty(order) {
  const n = order.length;
  let score = 0;
  for (let i = 0; i < n; i += 1) {
    for (const [step, sameRow] of [
      [1, false],
      [2, true],
    ]) {
      const b = order[(i + step) % n];
      if (b === order[i]) continue;
      const p = pairPenalty(order[i], b, sameRow);
      score += p.hard * 100 + p.soft;
    }
  }
  return score;
}

function localPenalty(order, i) {
  const n = order.length;
  let score = 0;
  for (const [step, sameRow] of [
    [1, false],
    [2, true],
  ]) {
    for (const j of [(i + step) % n, (i - step + n) % n]) {
      if (j === i) continue;
      const p = pairPenalty(order[i], order[j], sameRow);
      score += p.hard * 100 + p.soft;
    }
  }
  return score;
}

function seeded(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
}

export function arrangeDemos(items) {
  const n = items.length;
  if (n < 3) return [...items];
  const sorted = [...items].sort((a, b) => a.id.localeCompare(b.id));
  let best = sorted;
  let bestScore = totalPenalty(sorted);
  const random = seeded(0x5eed);

  for (let attempt = 0; attempt < 12 && bestScore > 0 && !(attempt >= 4 && bestScore < 100); attempt += 1) {
    const pool = [...sorted];
    const order = [pool.splice(Math.floor(random() * pool.length), 1)[0]];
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

function escapeRegexLiteral(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Converts structured bilingual steps `[{id, en}]` or raw regex strings into `steps.mjs` source. */
export function buildStepRegexSource(steps) {
  if (!Array.isArray(steps) || steps.length === 0) return '[]';
  const parts = steps.map(step => {
    if (typeof step === 'string') {
      const trimmed = step.trim();
      if (trimmed.startsWith('/') && trimmed.endsWith('/')) return trimmed;
      return `/^${escapeRegexLiteral(trimmed)}$/`;
    }
    const idText = String(step?.id ?? '').trim();
    const enText = String(step?.en ?? '').trim();
    const prefix = step?.exact === false ? '' : '^';
    const suffix = step?.exact === false ? '' : '$';
    if (idText && enText && idText !== enText) {
      return `/${prefix}(${escapeRegexLiteral(idText)}|${escapeRegexLiteral(enText)})${suffix}/`;
    }
    const one = idText || enText;
    return `/${prefix}${escapeRegexLiteral(one)}${suffix}/`;
  });
  return `[${parts.join(', ')}]`;
}

function extractCssPayload(rawBlock) {
  const trimmed = rawBlock.trim();
  // Support `const DEMO_CSS = \`...\`;` or raw CSS inside comments/fences.
  const tpl = trimmed.match(/`([\s\S]*)`\s*;?\s*$/);
  if (tpl) return tpl[1].trim();
  return trimmed
    .replace(/^\/\*+/, '')
    .replace(/\*+\/$/, '')
    .trim();
}

function parseImportDirective(tsxBody) {
  // Format: // @mehan-imports core: Badge, Button, Heading | mehan: InlineMessage | lucide: Check, Shuffle
  const m = tsxBody.match(/^\s*\/\/\s*@mehan-imports\s+([^\r\n]+)/m);
  if (!m) return null;
  const spec = {core: [], mehan: [], lucide: []};
  for (const segment of m[1].split('|')) {
    const idx = segment.indexOf(':');
    if (idx < 0) continue;
    const key = segment.slice(0, idx).trim().toLowerCase();
    const items = segment
      .slice(idx + 1)
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);
    if (key === 'core') spec.core.push(...items);
    else if (key === 'mehan') spec.mehan.push(...items);
    else if (key === 'lucide') spec.lucide.push(...items);
  }
  return spec;
}

/**
 * Assembles clean, strict TypeScript `demos/<camelCaseId>.tsx` from a capsule,
 * auto-hydrating `: GalleryDemoProps` and `: GalleryDemoDefinition` if the Web AI
 * ran in plain `.jsx` Canvas mode without TS annotations.
 */
export function assembleDemoTsx(capsule) {
  let body = String(capsule.tsx ?? '').trim();
  const directive = parseImportDirective(body) ?? capsule.imports ?? null;
  body = body.replace(/^\s*\/\/\s*@mehan-imports\s+[^\r\n]+\r?\n?/m, '').trim();

  const hasExplicitImports = /^\s*import\s+React\b/m.test(body) && /from\s+['"]@astryxdesign\/core['"]/.test(body);

  const exportVar = toCamelCase(capsule.id);
  const demoFnName = `${toPascalCase(capsule.id)}Demo`;

  // Auto-hydrate `: GalleryDemoProps` on the Demo component parameter if omitted in `.jsx` Canvas mode.
  body = body.replace(
    new RegExp(`function\\s+(${demoFnName}|\\w+Demo)\\s*\\(\\s*(\\{[^})]+\\})\\s*\\)`),
    (_, fn, param) => `function ${fn}(${param}: GalleryDemoProps)`,
  );

  // Auto-hydrate `export const <camelCaseId>: GalleryDemoDefinition =` if omitted in `.jsx` Canvas mode.
  body = body.replace(
    new RegExp(`(?:export\\s+)?const\\s+${exportVar}\\s*=\\s*\\{`),
    `export const ${exportVar}: GalleryDemoDefinition = {`,
  );

  if (hasExplicitImports) {
    return `${body}\n`;
  }

  const reactHooks = ['useId', 'useState', 'useEffect', 'useRef', 'useMemo', 'useCallback'].filter(hook =>
    new RegExp(`\\b${hook}\\s*(?:<|\\()`).test(body),
  );
  const lines = [];
  lines.push(
    reactHooks.length > 0
      ? `import React, {${reactHooks.join(', ')}} from 'react';`
      : `import React from 'react';`,
  );
  if (directive?.core?.length) {
    lines.push(`import {${[...new Set(directive.core)].join(', ')}} from '@astryxdesign/core';`);
  }
  if (/\bTheme\b/.test(body) && !directive?.core?.includes('Theme')) {
    lines.push(`import {Theme} from '@astryxdesign/core/theme';`);
  }
  if (/\bTreeListItemData\b/.test(body)) {
    lines.push(`import type {TreeListItemData} from '@astryxdesign/core/TreeList';`);
  }
  if (directive?.mehan?.length) {
    lines.push(`import {${[...new Set(directive.mehan)].join(', ')}} from '@mehan/astryx';`);
  }
  if (directive?.lucide?.length) {
    lines.push(`import {${[...new Set(directive.lucide)].join(', ')}} from 'lucide-react';`);
  }
  if (/<DemoCard[\s>]/.test(body)) {
    lines.push(`import {DemoCard} from '../DemoCard';`);
  }
  const runtimeImports = ['useDemoState', 'useGalleryEnvironment'].filter(fn =>
    new RegExp(`\\b${fn}\\b`).test(body),
  );
  if (runtimeImports.length > 0) {
    lines.push(`import {${runtimeImports.join(', ')}} from '../runtime';`);
  }
  const needsLoopType = /\bGalleryLoop\b/.test(body);
  lines.push(
    needsLoopType
      ? `import type {GalleryDemoDefinition, GalleryDemoProps, GalleryLoop} from '../types';`
      : `import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';`,
  );

  return `${lines.join('\n')}\n\n${body}\n`;
}

/**
 * Omnivore parser: extracts 1..N Showcase capsules from:
 * 1. Dual-Mode Canvas/Artifact `.tsx`/`.jsx` files or pasted Markdown containing `// @mehan-capsule {...}`
 * 2. `.capsule.json` single objects or `{ capsules: [...] }` / `[...]` arrays
 */
export function parseCapsulesFromText(text, sourceLabel = 'input') {
  const raw = String(text ?? '');
  const trimmed = raw.trim();
  const capsules = [];

  // Path A: Pure JSON object or array
  if ((trimmed.startsWith('{') || trimmed.startsWith('[')) && !trimmed.includes('@mehan-capsule')) {
    const parsed = JSON.parse(trimmed);
    const list = Array.isArray(parsed) ? parsed : Array.isArray(parsed.capsules) ? parsed.capsules : [parsed];
    for (const item of list) {
      if (item && typeof item === 'object' && item.id && item.tsx) {
        capsules.push({...item, source: sourceLabel});
      }
    }
    return capsules;
  }

  // Path B: One or many `// @mehan-capsule {...}` blocks in `.tsx`, `.jsx`, `.md`, or `.txt`
  const headerRe = /\/\/\s*@mehan-capsule\s+(\{[^\r\n]+\})/g;
  const matches = [...raw.matchAll(headerRe)];
  for (let i = 0; i < matches.length; i += 1) {
    const metaJson = matches[i][1];
    const sliceStart = matches[i].index;
    const sliceEnd = i + 1 < matches.length ? matches[i + 1].index : raw.length;
    const chunk = raw.slice(sliceStart, sliceEnd);
    let meta;
    try {
      meta = JSON.parse(metaJson);
    } catch (err) {
      throw new Error(`${sourceLabel}: malformed @mehan-capsule JSON (${err.message}): ${metaJson}`);
    }
    const cssMatch = chunk.match(
      /\/\/\s*===\s*MEHAN_DEMO_CSS_START\s*===\s*([\s\S]*?)\/\/\s*===\s*MEHAN_DEMO_CSS_END\s*===/,
    );
    const tsxMatch = chunk.match(
      /\/\/\s*===\s*MEHAN_DEMO_TSX_START\s*===\s*([\s\S]*?)\/\/\s*===\s*MEHAN_DEMO_TSX_END\s*===/,
    );
    if (!tsxMatch) {
      throw new Error(
        `${sourceLabel} (${meta.id ?? 'unknown'}): missing // === MEHAN_DEMO_TSX_START === ... // === MEHAN_DEMO_TSX_END === markers`,
      );
    }
    capsules.push({
      ...meta,
      css: cssMatch ? extractCssPayload(cssMatch[1]) : String(meta.css ?? ''),
      tsx: tsxMatch[1].trim(),
      source: sourceLabel,
    });
  }

  return capsules;
}

function extractDefinitionMeta(tsx) {
  const compMatch = tsx.match(/components\s*:\s*\[([^\]]*)\]/);
  const components = compMatch ? [...compMatch[1].matchAll(/['"]([a-z0-9-]+)['"]/g)].map(m => m[1]) : [];

  const extractBilingual = field => {
    const block = tsx.match(new RegExp(`${field}\\s*:\\s*\\{([\\s\\S]*?)\\}\\s*,`));
    if (!block) return null;
    const idM = block[1].match(/\bid\s*:\s*(['"`])([\s\S]*?)\1/);
    const enM = block[1].match(/\ben\s*:\s*(['"`])([\s\S]*?)\1/);
    return {
      id: idM ? idM[2] : '',
      en: enM ? enM[2] : '',
    };
  };

  const loopTargets = [...tsx.matchAll(/target\s*:\s*['"]([a-z0-9-]+)['"]/g)].map(m => m[1]);
  return {
    components,
    title: extractBilingual('title'),
    subtitle: extractBilingual('subtitle'),
    idea: extractBilingual('idea'),
    loopTargets,
  };
}

/**
 * Validates a single Showcase capsule against all 23 repository gates.
 * Returns `{ ok, id, errors, warnings, assembledTsx, components, signature }`.
 */
export function validateCapsule(capsule, registryState = null, batchContext = null) {
  const errors = [];
  const warnings = [];
  const id = String(capsule?.id ?? '').trim();

  // 1. Kebab-case ID & known collection
  if (!/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(id)) {
    errors.push(`Rule 1 (ID): "${id}" must be kebab-case.`);
  }
  const collection = String(capsule?.collection ?? '').trim();
  if (!KNOWN_COLLECTIONS.has(collection)) {
    errors.push(`Rule 1 (Collection): "${collection}" is not one of the 10 Showcase collections.`);
  }

  // 2. Frame
  const frame = String(capsule?.frame ?? '').trim();
  if (frame !== 'plate' && frame !== 'full') {
    errors.push(`Rule 2 (Frame): frame must be "plate" or "full" (received "${frame}").`);
  }

  // 3. Concept matching or 101+ Expansion Concept validation
  const existingConcept = registryState?.concepts?.find(c => c.id === id) ?? null;
  if (registryState) {
    if (existingConcept) {
      if (existingConcept.collection !== collection) {
        errors.push(
          `Rule 3 (Slot mismatch): "${id}" belongs to collection "${existingConcept.collection}" in concepts.ts, not "${collection}".`,
        );
      }
    } else if (!capsule.concept || typeof capsule.concept !== 'object') {
      errors.push(
        `Rule 3 (Expansion 101+): "${id}" is not in concepts.ts yet, so @mehan-capsule must include a "concept" metadata object (title, verb, subject, motif, lead, tone, hue, preview, interaction, loop).`,
      );
    } else {
      const c = capsule.concept;
      for (const key of ['title', 'verb', 'subject', 'motif', 'preview', 'interaction', 'loop']) {
        if (!String(c[key] ?? '').trim()) errors.push(`Rule 3 (Expansion concept): concept.${key} is required.`);
      }
      if (!/^[a-z]+(?:-[a-z]+)?$/.test(String(c.verb ?? ''))) {
        errors.push(`Rule 3 (Expansion concept): concept.verb "${c.verb}" must be a single lowercase verb.`);
      }
      if (c.lead !== 'art' && c.lead !== 'ui') {
        errors.push(`Rule 3 (Expansion concept): concept.lead must be "art" or "ui".`);
      }
      if (c.tone !== 'light' && c.tone !== 'night') {
        errors.push(`Rule 3 (Expansion concept): concept.tone must be "light" or "night".`);
      }
      if (typeof c.hue !== 'number' || c.hue < -180 || c.hue > 180) {
        errors.push(`Rule 3 (Expansion concept): concept.hue must be a number in [-180, 180].`);
      }
      const fp = `${String(c.verb ?? '').toLowerCase()}:${String(c.subject ?? '').toLowerCase()}`;
      const lowerTitle = String(c.title ?? '').toLowerCase();
      const lowerMotif = String(c.motif ?? '').toLowerCase();
      const allExistingConcepts = [
        ...(registryState.concepts ?? []),
        ...(batchContext?.concepts ?? []),
      ];
      for (const other of allExistingConcepts) {
        if (other.id === id) continue;
        if (other.title.toLowerCase() === lowerTitle) {
          errors.push(`Rule 3 (Duplicate title): concept.title "${c.title}" duplicates ${other.id}.`);
        }
        if (`${other.verb}:${other.subject}`.toLowerCase() === fp) {
          errors.push(`Rule 3 (Duplicate verb+subject): "${fp}" duplicates ${other.id}.`);
        }
        if (other.motif.toLowerCase() === lowerMotif) {
          errors.push(`Rule 3 (Duplicate motif): "${c.motif}" duplicates ${other.id}.`);
        }
        const sim = jaccard(conceptDescription({...c, id}), conceptDescription(other));
        if (sim >= 0.3) {
          errors.push(
            `Rule 3 (Near-duplicate concept): Jaccard similarity with "${other.id}" is ${sim.toFixed(2)} (must be < 0.30).`,
          );
        }
      }
    }
  }

  // 4. Bilingual steps for walk.mjs & audit.mjs
  if (!Array.isArray(capsule?.steps) || capsule.steps.length === 0) {
    errors.push(`Rule 4 (Steps): "steps" must be a non-empty array like [{"id":"Periksa","en":"Check"}].`);
  } else {
    for (const [idx, s] of capsule.steps.entries()) {
      if (typeof s === 'object' && (!String(s?.id ?? '').trim() || !String(s?.en ?? '').trim())) {
        errors.push(`Rule 4 (Steps): steps[${idx}] must provide both non-empty "id" and "en" accessible labels.`);
      }
    }
  }

  const tsx = assembleDemoTsx(capsule);
  const css = String(capsule?.css ?? '').trim();
  const exportVar = toCamelCase(id);

  // 5. Export & definition match
  if (!new RegExp(`export\\s+const\\s+${exportVar}\\s*:\\s*GalleryDemoDefinition\\b`).test(tsx)) {
    errors.push(`Rule 5 (Export): TSX must export "export const ${exportVar}: GalleryDemoDefinition = { ... }".`);
  }
  if (!new RegExp(`\\bid\\s*:\\s*['"]${id}['"]`).test(tsx)) {
    errors.push(`Rule 5 (Definition ID): GalleryDemoDefinition.id must equal "${id}".`);
  }
  if (!new RegExp(`\\bcollection\\s*:\\s*['"]${collection}['"]`).test(tsx)) {
    errors.push(`Rule 5 (Definition Collection): GalleryDemoDefinition.collection must equal "${collection}".`);
  }

  const meta = extractDefinitionMeta(tsx);

  // 6 & 7. Bilingual title, subtitle, prompt-safe idea
  for (const field of ['title', 'subtitle', 'idea']) {
    const val = meta[field];
    if (!val || !val.id.trim() || !val.en.trim()) {
      errors.push(`Rule 6 (Bilingual ${field}): "${field}" must have non-empty {id, en} string literals.`);
    }
  }
  if (meta.idea) {
    for (const lang of ['id', 'en']) {
      const ideaStr = meta.idea[lang];
      if (/[()`\r\n]/.test(ideaStr)) {
        errors.push(
          `Rule 7 (Prompt-safe idea.${lang}): idea must be one plain sentence with NO parentheses (), backticks, or line breaks.`,
        );
      }
    }
  }

  // 8, 9, 10. Components & unique recipe & honest rendering
  const catalogSet = registryState?.catalogSpecimens ? new Set(registryState.catalogSpecimens) : null;
  if (meta.components.length < 3) {
    errors.push(`Rule 8 (Components): list at least 3 catalog specimen IDs (found ${meta.components.length}).`);
  }
  if (new Set(meta.components).size !== meta.components.length) {
    errors.push(`Rule 8 (Components): duplicate IDs inside components array.`);
  }
  if (catalogSet) {
    for (const cid of meta.components) {
      if (!catalogSet.has(cid)) {
        errors.push(`Rule 8 (Unknown specimen): "${cid}" is not in CANONICAL_CATEGORY_SPECIMEN_IDS.`);
      }
    }
  }
  const nonCommon = meta.components.filter(cid => !COMMON_COMPONENTS.has(cid)).sort();
  if (nonCommon.length === 0) {
    errors.push(`Rule 8 (Components): must include at least 1 specimen beyond basic [card, button, badge, text, heading, icon-button].`);
  }
  const signature = nonCommon.join('+');
  if (registryState?.claimedSignatures && signature) {
    const owner = registryState.claimedSignatures[signature];
    if (owner && owner !== id) {
      errors.push(
        `Rule 9 (Duplicate recipe): component signature "${signature}" is already claimed by "${owner}". Add or swap one catalog component.`,
      );
    }
  }
  if (batchContext?.signatures && signature) {
    const prev = batchContext.signatures.get(signature);
    if (prev && prev !== id) {
      errors.push(`Rule 9 (Batch duplicate recipe): signature "${signature}" collides with "${prev}" in the same batch.`);
    }
  }

  for (const cid of meta.components) {
    const tags = renderTagsForSpecimen(cid);
    const rendered = tags.some(tag => new RegExp(`<${tag}[\\s/>]`).test(tsx));
    if (!rendered) {
      errors.push(
        `Rule 10 (Honest components): lists "${cid}" in components, but never renders <${tags.join(' or <')}> in JSX.`,
      );
    }
  }
  if (/<DemoCard[\s>]/.test(tsx) && !meta.components.includes('card')) {
    errors.push(`Rule 10 (Card listing): renders <DemoCard> so components must include "card".`);
  }
  if (!/<DemoCard[\s>]/.test(tsx) && !/<Card[\s>]/.test(tsx) && meta.components.includes('card')) {
    errors.push(`Rule 10 (Card listing): lists "card" without rendering <DemoCard> or <Card>.`);
  }

  // 11. R3 exact Heading pattern
  for (const m of tsx.matchAll(/<Heading\b[^>]*>/g)) {
    if (m[0] !== TITLE_TAG) {
      errors.push(`Rule 11 (R3 Heading): found "${m[0]}"; every Heading must be exact ${TITLE_TAG}.`);
    }
  }

  // 12. R4 Slider valueDisplay
  if (/valueDisplay\s*=\s*["']none["']/.test(tsx)) {
    errors.push(`Rule 12 (R4 Slider): valueDisplay="none" is forbidden; use valueDisplay="text" with formatValue.`);
  }

  // 13 & 14. Art gate & static SVG/HTML id="..."
  for (const [label, pattern] of FORBIDDEN_ART) {
    if (pattern.test(tsx) || pattern.test(css)) {
      errors.push(`Rule 13 (Art safety): forbidden ${label} detected.`);
    }
  }
  const staticIds = [...tsx.matchAll(/\sid="([^"]*)"/g)].map(m => m[1]);
  if (staticIds.length > 0) {
    errors.push(
      `Rule 14 (SVG ID collision): static id="${staticIds[0]}" is forbidden; derive ids from useId() (e.g. id={\`\${uid}-sky\`}).`,
    );
  }

  // 15. R8 Compositor loops on HTML elements only
  for (const target of meta.loopTargets) {
    if (!new RegExp(`data-gallery-loop\\s*=\\s*["']${target}["']`).test(tsx)) {
      errors.push(`Rule 15 (R8 Loop target): loop target "${target}" has no matching data-gallery-loop="${target}" element.`);
    }
    const onSvgTag = new RegExp(
      `<(?:svg|g|path|circle|rect|ellipse|line|polyline|polygon)\\b[^>]*data-gallery-loop\\s*=\\s*["']${target}["']`,
    );
    if (onSvgTag.test(tsx)) {
      errors.push(
        `Rule 15 (R8 HTML-only loop): data-gallery-loop="${target}" is on an SVG element; wrap it in an HTML <span> or <div> instead.`,
      );
    }
  }
  const loopsBlock = tsx.match(/loops\s*:\s*\[([\s\S]*?)\]\s*,/);
  if (loopsBlock) {
    for (const kf of loopsBlock[1].matchAll(/keyframes\s*:\s*\[([\s\S]*?)\]/g)) {
      for (const propMatch of kf[1].matchAll(/([a-zA-Z]+)\s*:/g)) {
        const key = propMatch[1];
        if (!COMPOSITOR_KEYS.has(key)) {
          errors.push(`Rule 15 (R8 Compositor key): loop keyframe property "${key}" is forbidden (use transform / opacity only).`);
        }
      }
    }
  }

  // 16. Single useDemoState hook
  if (!/\buseDemoState\b/.test(tsx)) {
    errors.push(`Rule 16 (R14 State): demo must manage interactive state with useDemoState() so Reset demo restores frame 0.`);
  }

  // 17. Zero raw HTML interactive controls
  const rawControlHits = [];
  for (const tag of ['select', 'input', 'textarea', 'details', 'dialog', 'progress', 'meter', 'table']) {
    if (new RegExp(`<${tag}[\\s>]`).test(tsx)) rawControlHits.push(`<${tag}>`);
  }
  for (const btn of tsx.matchAll(/<button\b[^>]*>/g)) {
    if (!/data-mehan-custom\s*=/.test(btn[0])) {
      rawControlHits.push('<button> (without data-mehan-custom)');
    } else if (!/type\s*=\s*["'](?:button|submit)["']/.test(btn[0])) {
      rawControlHits.push('<button> (missing type="button")');
    }
  }
  if (rawControlHits.length > 0) {
    errors.push(`Rule 17 (Doctor zero native leakage): replace raw HTML controls with kit components: ${rawControlHits.join(', ')}.`);
  }

  // 18 & 19. R10 US English spelling & R11 no real brands
  const combinedSource = `${tsx}\n${css}\n${JSON.stringify(capsule.concept ?? {})}`;
  for (const [idx, line] of combinedSource.split('\n').entries()) {
    if (BRITISH_PATTERN.test(line)) {
      errors.push(`Rule 18 (R10 US spelling, line ${idx + 1}): "${line.trim().slice(0, 80)}" — use US spelling.`);
      break;
    }
  }
  for (const [idx, line] of combinedSource.split('\n').entries()) {
    if (BRANDS_PATTERN.test(line)) {
      errors.push(`Rule 19 (R11 Fictional only, line ${idx + 1}): real brand found in "${line.trim().slice(0, 80)}".`);
      break;
    }
  }

  // 20. R12 Indonesian vs English number/currency/time format warning/check
  for (const m of tsx.matchAll(/isId\s*\?\s*(['"`])([^'"`$]*?)\1\s*:\s*(['"`])([^'"`$]*?)\3/g)) {
    const idCopy = m[2];
    const enCopy = m[4];
    if (/\$\s?\d|\b\d{1,2}:\d{2}\b|\d\.\d(?!\d)(?!\d*\s?(jt|M|rb))/.test(idCopy)) {
      errors.push(
        `Rule 20 (R12 Indonesian format): "${idCopy}" uses $, colon time, or dot decimal; Indonesian uses Rp 18.000, 08.15, and 12,4%.`,
      );
    }
    if (/\bRp\b|\d,\d(?!\d{2})/.test(enCopy)) {
      errors.push(`Rule 20 (R12 English format): "${enCopy}" uses Rp or comma decimal; English uses $5.25 and 12.4%.`);
    }
  }

  // 21. R2 CSS class parity (no unused .mh-demo-* in CSS, no undefined .mh-demo-* in TSX, no cross-demo collision)
  const cssClasses = [...new Set([...css.matchAll(/\.(mh-(?:demo|gallery)-[\w-]+)/g)].map(m => m[1]))];
  const dynamicPrefixes = [...tsx.matchAll(/(mh-(?:demo|gallery)-[\w-]*)\$\{/g)].map(m => m[1]);
  for (const cls of cssClasses) {
    if (SHARED_GALLERY_CLASSES.has(cls)) continue;
    const used =
      new RegExp(`${cls}(?![\\w-])`).test(tsx) || dynamicPrefixes.some(prefix => cls.startsWith(prefix));
    if (!used) {
      errors.push(`Rule 21 (R2 Unused CSS class): ".${cls}" is defined in DEMO_CSS but never used in TSX.`);
    }
    const existingCssOwner =
      registryState?.claimedCssClasses?.[cls] ?? batchContext?.cssClasses?.get(cls);
    if (existingCssOwner && existingCssOwner !== id) {
      errors.push(`Rule 21 (CSS collision): ".${cls}" is already used by "${existingCssOwner}"; namespace your classes.`);
    }
  }
  const tsxClasses = [...new Set([...tsx.matchAll(/\b(mh-demo-[a-z0-9-]+)\b/g)].map(m => m[1]))];
  for (const cls of tsxClasses) {
    if (SHARED_GALLERY_CLASSES.has(cls)) continue;
    if (!cssClasses.includes(cls) && !registryState?.sharedCssClasses?.includes(cls)) {
      errors.push(`Rule 21 (Undefined CSS class): TSX uses "${cls}" which is not defined in DEMO_CSS.`);
    }
  }

  // 22. Selector placement="below" check
  for (const sel of tsx.matchAll(/<Selector\b[^>]*>/g)) {
    if (!/placement\s*=\s*["']below["']/.test(sel[0])) {
      warnings.push(`Rule 22 (Selector placement): pass placement="below" on <Selector> for clean Studio anchoring.`);
    }
  }

  // 23. Anti-Placeholder / Truncation Gate (rejects lazy AI stubs while allowing JS spread & ellipsis UI labels)
  for (const [label, pattern] of PLACEHOLDER_PATTERNS) {
    if (pattern.test(tsx) || pattern.test(css)) {
      errors.push(`Rule 23 (Anti-placeholder): found ${label}; write complete production TSX and CSS with zero stubs.`);
      break;
    }
  }

  return {
    ok: errors.length === 0,
    id,
    collection,
    frame,
    errors,
    warnings,
    assembledTsx: tsx,
    css,
    cssClasses: cssClasses.filter(cls => !SHARED_GALLERY_CLASSES.has(cls)),
    components: meta.components,
    signature,
  };
}

// CLI execution when run directly (`node validate-capsule.mjs <file> [--state REGISTRY-STATE.json]`)
const isCli =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isCli) {
  const args = process.argv.slice(2);
  const stateIdx = args.indexOf('--state');
  let statePath = null;
  if (stateIdx >= 0) {
    statePath = args[stateIdx + 1];
    args.splice(stateIdx, 2);
  } else if (fs.existsSync(path.resolve('REGISTRY-STATE.json'))) {
    statePath = path.resolve('REGISTRY-STATE.json');
  }
  const registryState = statePath && fs.existsSync(statePath) ? JSON.parse(fs.readFileSync(statePath, 'utf8')) : null;

  if (args.length === 0) {
    console.error('Usage: node validate-capsule.mjs <capsule-file...> [--state REGISTRY-STATE.json]');
    process.exit(1);
  }

  const batchContext = {signatures: new Map()};
  let totalCapsules = 0;
  let failed = 0;

  for (const file of args) {
    const text = fs.readFileSync(file, 'utf8');
    const capsules = parseCapsulesFromText(text, path.basename(file));
    if (capsules.length === 0) {
      console.error(`FAIL ${file}: no @mehan-capsule block or capsule JSON found.`);
      failed += 1;
      continue;
    }
    for (const cap of capsules) {
      totalCapsules += 1;
      const res = validateCapsule(cap, registryState, batchContext);
      if (res.signature && !batchContext.signatures.has(res.signature)) {
        batchContext.signatures.set(res.signature, res.id);
      }
      if (res.ok) {
        console.log(`PASS ${res.id} (${res.collection}, ${res.frame}) — recipe: ${res.signature}`);
        for (const w of res.warnings) console.log(`  WARN: ${w}`);
      } else {
        failed += 1;
        console.error(`FAIL ${res.id || file}:`);
        for (const e of res.errors) console.error(`  - ${e}`);
      }
    }
  }
  console.log(`\nValidated ${totalCapsules} capsule(s): ${totalCapsules - failed} passed, ${failed} failed.`);
  process.exit(failed > 0 ? 1 : 0);
}
