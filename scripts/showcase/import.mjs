#!/usr/bin/env node
/**
 * Omnivore, atomic, idempotent importer for Mehan Showcase BYOAI capsules.
 *
 * Accepts `.tsx`, `.jsx`, `.md`, `.txt`, `.json`, and `.zip` (both STORE and DEFLATE)
 * from `.showcase-byoai/inbox/` (or explicit CLI file/folder arguments):
 *
 *   pnpm showcase:import                         import everything in .showcase-byoai/inbox/
 *   pnpm showcase:import -- --dry-run            validate & simulate without writing files
 *   pnpm showcase:import path/to/file.md         import from specific file or folder
 */
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import {fileURLToPath} from 'node:url';
import {generateShowcaseByoaiKit, loadBuiltDemoClaims, loadCatalogSpecimens, loadLiveConcepts} from './kit.mjs';
import {
  SHARED_GALLERY_CLASSES,
  arrangeDemos,
  arrangementViolations,
  buildStepRegexSource,
  parseCapsulesFromText,
  toCamelCase,
  validateCapsule,
} from './validate-capsule.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const galleryDir = path.join(repoRoot, 'apps/studio/src/gallery');
const byoaiDir = path.join(repoRoot, '.showcase-byoai');
const defaultInboxDir = path.join(byoaiDir, 'inbox');
const importedDir = path.join(byoaiDir, 'imported');

const COLLECTION_QUOTA = 30;

const ALWAYS_IGNORED_ZIP_DIR_RE = /(?:^|\/)(?:_OFFLOAD|references|docs|tokens|tests)\//i;
const KIT_ONLY_IGNORED_ZIP_DIR_RE = /(?:^|\/)(?:apps|packages|scripts)\//i;
const IGNORED_ZIP_FILE_RE =
  /(?:^|\/)(?:MEHAN-SHOWCASE-BYOAI-KIT\.md|PROMPT-STARTER\.txt|REGISTRY-STATE\.json|validate-capsule\.(?:py|mjs))$/i;

function getCurrentHead() {
  try {
    return execFileSync('git', ['rev-parse', '--short', 'HEAD'], {
      cwd: repoRoot,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      windowsHide: true,
    }).trim();
  } catch {
    return null;
  }
}

/** Builds a copy-ready repair prompt to send straight back to an external AI when capsules fail validation. */
export function buildRepairPrompt(allErrors) {
  const blocks = allErrors
    .map(
      item =>
        `### Capsule \`${item.id}\` (${item.source})\n` +
        item.errors.map(e => `- ${e}`).join('\n'),
    )
    .join('\n\n');
  return [
    '--- COPY-READY AUTO REPAIR PROMPT (Paste back to ChatGPT / Claude / Gemini) ---',
    'Fix ONLY the failed gate issues listed below in the affected Showcase capsule(s). Keep all passing art, copy, and structure intact.',
    '',
    blocks,
    '',
    'After editing, run `python3 validate-capsule.py <file...> --state REGISTRY-STATE.json` until it outputs `0 failed`, then return the updated capsule file(s).',
    '-------------------------------------------------------------------------------',
  ].join('\n');
}

/** Reads entries from a `.zip` buffer supporting both STORE (0) and DEFLATE (8). */
function extractZipTextEntries(zipBuf, zipLabel) {
  if (zipBuf.length < 22) throw new Error(`${zipLabel}: invalid ZIP (too short).`);
  let eocd = -1;
  const minPos = Math.max(0, zipBuf.length - 65557);
  for (let i = zipBuf.length - 22; i >= minPos; i -= 1) {
    if (zipBuf.readUInt32LE(i) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new Error(`${zipLabel}: missing ZIP EOCD signature.`);
  const count = zipBuf.readUInt16LE(eocd + 10);
  let pos = zipBuf.readUInt32LE(eocd + 16);
  const out = [];
  const rawRecords = [];
  let zipBaseCommit = null;
  let hasKitManifest = false;

  for (let idx = 0; idx < count; idx += 1) {
    if (zipBuf.readUInt32LE(pos) !== 0x02014b50) {
      throw new Error(`${zipLabel}: invalid ZIP central directory header.`);
    }
    const method = zipBuf.readUInt16LE(pos + 10);
    const compSize = zipBuf.readUInt32LE(pos + 20);
    const nameLen = zipBuf.readUInt16LE(pos + 28);
    const extraLen = zipBuf.readUInt16LE(pos + 30);
    const commentLen = zipBuf.readUInt16LE(pos + 32);
    const localOffset = zipBuf.readUInt32LE(pos + 42);
    const entryName = zipBuf
      .subarray(pos + 46, pos + 46 + nameLen)
      .toString('utf8')
      .replace(/\\/g, '/');
    pos += 46 + nameLen + extraLen + commentLen;

    if (entryName.endsWith('/')) continue;
    rawRecords.push({entryName, method, compSize, localOffset});
    if (/(?:^|\/)(?:_OFFLOAD\/MANIFEST\.json|REGISTRY-STATE\.json)$/i.test(entryName)) {
      hasKitManifest = true;
    }
  }

  for (const rec of rawRecords) {
    const {entryName, method, compSize, localOffset} = rec;
    const readEntryText = () => {
      const localNameLen = zipBuf.readUInt16LE(localOffset + 26);
      const localExtraLen = zipBuf.readUInt16LE(localOffset + 28);
      const dataStart = localOffset + 30 + localNameLen + localExtraLen;
      const rawSlice = zipBuf.subarray(dataStart, dataStart + compSize);
      let dataBuf;
      if (method === 0) dataBuf = rawSlice;
      else if (method === 8) dataBuf = zlib.inflateRawSync(rawSlice);
      else throw new Error(`${zipLabel} (${entryName}): unsupported ZIP compression method ${method}.`);
      return dataBuf.toString('utf8');
    };

    // Capture baseCommit from kit manifest if present before skipping non-capsule paths
    if (/(?:^|\/)(?:_OFFLOAD\/MANIFEST\.json|REGISTRY-STATE\.json)$/i.test(entryName)) {
      try {
        const parsed = JSON.parse(readEntryText());
        if (typeof parsed?.baseCommit === 'string' && parsed.baseCommit !== 'unknown') {
          zipBaseCommit = parsed.baseCommit;
        }
      } catch {
        // ignore malformed metadata
      }
      continue;
    }

    if (!/\.(?:tsx|jsx|md|txt|json)$/i.test(entryName)) continue;
    // Always skip kit helpers, docs, references, and test fixtures; also skip repo dirs when a kit ZIP is dropped.
    if (
      ALWAYS_IGNORED_ZIP_DIR_RE.test(entryName) ||
      IGNORED_ZIP_FILE_RE.test(entryName) ||
      (hasKitManifest && KIT_ONLY_IGNORED_ZIP_DIR_RE.test(entryName))
    ) {
      continue;
    }

    out.push({label: `${zipLabel}:${entryName}`, text: readEntryText()});
  }
  return {entries: out, baseCommit: zipBaseCommit};
}

function collectInputFiles(targets) {
  const files = [];
  const walk = target => {
    if (!fs.existsSync(target)) return;
    const stat = fs.statSync(target);
    if (stat.isDirectory()) {
      for (const entry of fs.readdirSync(target).sort()) {
        if (entry.startsWith('.')) continue;
        walk(path.join(target, entry));
      }
    } else if (/\.(?:tsx|jsx|md|txt|json|zip)$/i.test(target)) {
      files.push(target);
    }
  };
  for (const t of targets) walk(t);
  return files;
}

function quoteTsString(value) {
  const s = String(value ?? '').replace(/\r?\n/g, ' ').trim();
  if (!s.includes("'")) return `'${s}'`;
  return `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
}

function upsertConceptsFile(conceptsSrc, capsule) {
  const {id, frame, concept} = capsule;
  const blockRe = new RegExp(
    `(\\{\\s*id:\\s*['"]${id}['"][\\s\\S]*?status:\\s*['"])(?:idea|approved|built)(['"],?\\s*\\})`,
  );
  if (blockRe.test(conceptsSrc)) {
    return conceptsSrc.replace(blockRe, match => {
      let updated = match.replace(/status:\s*['"](?:idea|approved|built)['"]/, `status: 'built'`);
      if (/\bframe:\s*['"](?:plate|full)['"]/.test(updated)) {
        updated = updated.replace(/\bframe:\s*['"](?:plate|full)['"]/, `frame: '${frame}'`);
      } else {
        updated = updated.replace(/(tone:\s*['"](?:light|night)['"],)/, `$1\n    frame: '${frame}',`);
      }
      if (concept && typeof concept === 'object') {
        for (const field of ['preview', 'interaction', 'loop']) {
          if (concept[field]) {
            updated = updated.replace(
              new RegExp(`(\\b${field}:\\s*)(['"\`])[\\s\\S]*?\\2`),
              `$1${quoteTsString(concept[field])}`,
            );
          }
        }
      }
      return updated;
    });
  }

  // Brand-new 101+ concept card insertion
  const c = concept;
  const newEntry = [
    '  {',
    `    id: ${quoteTsString(id)},`,
    `    collection: ${quoteTsString(capsule.collection)},`,
    `    title: ${quoteTsString(c.title)},`,
    `    verb: ${quoteTsString(c.verb)},`,
    `    subject: ${quoteTsString(c.subject)},`,
    `    motif: ${quoteTsString(c.motif)},`,
    `    lead: ${quoteTsString(c.lead)},`,
    `    tone: ${quoteTsString(c.tone)},`,
    `    frame: ${quoteTsString(frame)},`,
    `    hue: ${Number(c.hue)},`,
    `    preview: ${quoteTsString(c.preview)},`,
    `    interaction: ${quoteTsString(c.interaction)},`,
    `    loop: ${quoteTsString(c.loop)},`,
    `    status: 'built',`,
    '  },',
  ].join('\n');

  const closeIdx = conceptsSrc.lastIndexOf('];');
  if (closeIdx < 0) throw new Error('Could not locate closing ]; in concepts.ts');
  return `${conceptsSrc.slice(0, closeIdx)}${newEntry}\n${conceptsSrc.slice(closeIdx)}`;
}

function upsertGalleryCss(cssSrc, id, demoCss) {
  const startMarker = `/* @showcase-demo:start ${id} */`;
  const endMarker = `/* @showcase-demo:end ${id} */`;
  const wrapped = `${startMarker}\n${demoCss.trim()}\n${endMarker}`;
  const startIdx = cssSrc.indexOf(startMarker);
  if (startIdx >= 0) {
    const endIdx = cssSrc.indexOf(endMarker, startIdx);
    if (endIdx < 0) throw new Error(`Malformed @showcase-demo marker in gallery.css for ${id}`);
    return `${cssSrc.slice(0, startIdx)}${wrapped}${cssSrc.slice(endIdx + endMarker.length)}`;
  }
  return `${cssSrc.trimEnd()}\n\n${wrapped}\n`;
}

function upsertRegistryFile(registrySrc, id) {
  const camel = toCamelCase(id);
  const importLine = `import {${camel}} from './demos/${camel}';`;
  let next = registrySrc;

  if (!new RegExp(`from\\s+['"]\\.\\/demos\\/${camel}['"]`).test(next)) {
    const sceneryIdx = next.indexOf("import {nightScenery, pastelScenery} from './scenery';");
    if (sceneryIdx < 0) throw new Error('Could not locate scenery import anchor in registry.ts');
    next = `${next.slice(0, sceneryIdx)}${importLine}\n${next.slice(sceneryIdx)}`;
  }

  const modMatch = next.match(/(export const GALLERY_DEMO_MODULES:\s*readonly GalleryDemoDefinition\[\]\s*=\s*\[)([\s\S]*?)(\];)/);
  if (!modMatch) throw new Error('Could not locate GALLERY_DEMO_MODULES in registry.ts');
  const existingNames = [...modMatch[2].matchAll(/\b([a-zA-Z0-9_]+)\b/g)].map(m => m[1]);
  if (!existingNames.includes(camel)) {
    const merged = [...new Set([...existingNames, camel])].sort((a, b) => a.localeCompare(b));
    const formatted = `\n${merged.map(n => `  ${n},`).join('\n')}\n`;
    next = next.replace(modMatch[0], `${modMatch[1]}${formatted}${modMatch[3]}`);
  }
  return next;
}

function upsertStepsFile(stepsSrc, id, steps) {
  const regexArray = buildStepRegexSource(steps);
  const entryLine = `  '${id}': ${regexArray},`;
  const existingRe = new RegExp(`^\\s*['"]${id}['"]\\s*:\\s*\\[[^\\r\\n]*\\],?\\s*$`, 'm');
  if (existingRe.test(stepsSrc)) {
    return stepsSrc.replace(existingRe, entryLine);
  }
  const objMatch = stepsSrc.match(/(export const MAIN_INTERACTION\s*=\s*\{)([\s\S]*?)(\n\};)/);
  if (!objMatch) throw new Error('Could not locate MAIN_INTERACTION in steps.mjs');
  const lines = objMatch[2]
    .split('\n')
    .map(l => l.trimEnd())
    .filter(l => l.trim().length > 0);
  lines.push(entryLine);
  lines.sort((a, b) => {
    const ka = a.match(/['"]([a-z0-9-]+)['"]/)?.[1] ?? '';
    const kb = b.match(/['"]([a-z0-9-]+)['"]/)?.[1] ?? '';
    return ka.localeCompare(kb);
  });
  return stepsSrc.replace(objMatch[0], `${objMatch[1]}\n${lines.join('\n')}${objMatch[3]}`);
}

export async function importShowcaseCapsules({
  targets = [],
  dryRun = false,
  keepInbox = false,
} = {}) {
  fs.mkdirSync(defaultInboxDir, {recursive: true});
  fs.mkdirSync(importedDir, {recursive: true});

  const usingDefaultInbox = targets.length === 0;
  const resolvedTargets = usingDefaultInbox ? [defaultInboxDir] : targets.map(t => path.resolve(t));
  const files = collectInputFiles(resolvedTargets);

  if (files.length === 0) {
    console.log(
      `No capsule files found in ${usingDefaultInbox ? '.showcase-byoai/inbox/' : resolvedTargets.join(', ')}.`,
    );
    console.log('Paste or drop Canvas/Artifact code (.tsx/.md/.txt/.json/.zip) into .showcase-byoai/inbox/ and re-run.');
    return {imported: [], count: 0};
  }

  // Extract all capsules across files (last occurrence of same id wins)
  const byId = new Map();
  let detectedSnapshotCommit = null;
  for (const file of files) {
    const relLabel = path.relative(repoRoot, file);
    if (file.toLowerCase().endsWith('.zip')) {
      const {entries, baseCommit} = extractZipTextEntries(fs.readFileSync(file), relLabel);
      if (baseCommit) detectedSnapshotCommit = baseCommit;
      for (const entry of entries) {
        for (const cap of parseCapsulesFromText(entry.text, entry.label)) {
          byId.set(cap.id, cap);
        }
      }
    } else {
      const text = fs.readFileSync(file, 'utf8');
      for (const cap of parseCapsulesFromText(text, relLabel)) {
        byId.set(cap.id, cap);
      }
    }
  }

  // Non-blocking Snapshot Drift check against current git HEAD
  if (!detectedSnapshotCommit) {
    const localStatePath = path.join(byoaiDir, 'REGISTRY-STATE.json');
    if (fs.existsSync(localStatePath)) {
      try {
        const localState = JSON.parse(fs.readFileSync(localStatePath, 'utf8'));
        if (typeof localState?.baseCommit === 'string' && localState.baseCommit !== 'unknown') {
          detectedSnapshotCommit = localState.baseCommit;
        }
      } catch {
        // ignore
      }
    }
  }
  const currentHead = getCurrentHead();
  if (detectedSnapshotCommit && currentHead && detectedSnapshotCommit !== currentHead) {
    console.warn(
      `⚠️  Snapshot drift notice: kit snapshot was built at ${detectedSnapshotCommit}, current HEAD is ${currentHead}. Proceeding with live collision & 23-gate checks.`,
    );
  }

  if (byId.size === 0) {
    throw new Error(
      `Scanned ${files.length} file(s) (${files.map(f => path.basename(f)).join(', ')}) but found 0 @mehan-capsule blocks or capsule JSON objects.`,
    );
  }

  // Load live repository state for validation
  const concepts = loadLiveConcepts();
  const catalog = loadCatalogSpecimens();
  const claims = loadBuiltDemoClaims();
  const registryState = {
    catalogSpecimens: catalog.allIds,
    claimedSignatures: claims.claimedSignatures,
    claimedCssClasses: claims.claimedCssClasses,
    sharedCssClasses: [...SHARED_GALLERY_CLASSES],
    concepts,
  };

  const batchContext = {signatures: new Map(), concepts: [], cssClasses: new Map()};
  const validated = [];
  const allErrors = [];

  for (const cap of byId.values()) {
    const res = validateCapsule(cap, registryState, batchContext);
    if (res.signature) batchContext.signatures.set(res.signature, res.id);
    if (cap.concept && typeof cap.concept === 'object') {
      batchContext.concepts.push({...cap.concept, id: cap.id});
    }
    for (const cls of res.cssClasses ?? []) {
      if (!batchContext.cssClasses.has(cls)) batchContext.cssClasses.set(cls, res.id);
    }
    if (!res.ok) {
      allErrors.push({id: cap.id, source: cap.source, errors: res.errors});
    } else {
      validated.push({cap, res});
    }
  }

  if (allErrors.length > 0) {
    const details = allErrors
      .map(item => `FAIL ${item.id} (${item.source}):\n${item.errors.map(e => `  - ${e}`).join('\n')}`)
      .join('\n');
    const repairPrompt = buildRepairPrompt(allErrors);
    throw new Error(
      `Capsule validation failed (${allErrors.length} invalid capsule(s)):\n${details}\n\n${repairPrompt}`,
    );
  }

  // Global portfolio balance & rhythm check BEFORE touching any repo file
  const simulatedConcepts = [...concepts];
  for (const {cap} of validated) {
    const idx = simulatedConcepts.findIndex(c => c.id === cap.id);
    if (idx >= 0) {
      simulatedConcepts[idx] = {
        ...simulatedConcepts[idx],
        frame: cap.frame,
        status: 'built',
      };
    } else {
      simulatedConcepts.push({
        id: cap.id,
        collection: cap.collection,
        ...cap.concept,
        frame: cap.frame,
        status: 'built',
      });
    }
  }

  // Quota check per collection
  const countsByCol = new Map();
  for (const c of simulatedConcepts) {
    countsByCol.set(c.collection, (countsByCol.get(c.collection) ?? 0) + 1);
  }
  for (const [col, count] of countsByCol) {
    if (count > COLLECTION_QUOTA) {
      throw new Error(`Collection "${col}" would reach ${count}, exceeding COLLECTION_QUOTA (${COLLECTION_QUOTA}).`);
    }
  }

  // Art >= 55% and Night <= 20%
  const artShare = simulatedConcepts.filter(c => c.lead === 'art').length / simulatedConcepts.length;
  const nightShare = simulatedConcepts.filter(c => c.tone === 'night').length / simulatedConcepts.length;
  if (artShare < 0.55) {
    throw new Error(`Global art-led share would drop to ${(artShare * 100).toFixed(1)}% (minimum 55.0%).`);
  }
  if (nightShare > 0.2) {
    throw new Error(`Global night-scene share would rise to ${(nightShare * 100).toFixed(1)}% (maximum 20.0%).`);
  }

  // Built full share in [20%, 35%] and 0 arrangement violations
  const simulatedBuilt = simulatedConcepts.filter(c => c.status === 'built');
  const fullShare = simulatedBuilt.filter(c => c.frame === 'full').length / simulatedBuilt.length;
  if (fullShare < 0.2 || fullShare > 0.35) {
    throw new Error(
      `Built full-frame share would be ${(fullShare * 100).toFixed(1)}% (${simulatedBuilt.filter(c => c.frame === 'full').length}/${simulatedBuilt.length}), outside [20%, 35%].`,
    );
  }
  const builtViolations = arrangementViolations(arrangeDemos(simulatedBuilt));
  if (builtViolations.length > 0) {
    throw new Error(`Band arrangement violations on built demos: ${builtViolations.join(', ')}`);
  }
  const allViolations = arrangementViolations(arrangeDemos(simulatedConcepts));
  if (allViolations.length > 0) {
    throw new Error(`Band arrangement violations on full concept set: ${allViolations.join(', ')}`);
  }

  if (dryRun) {
    console.log(`✅ Dry-run passed for ${validated.length} capsule(s): ${validated.map(v => v.cap.id).join(', ')}`);
    console.log(
      `   Portfolio simulation: ${simulatedBuilt.length}/${simulatedConcepts.length} built · full ${(fullShare * 100).toFixed(1)}% · 0 rhythm violations.`,
    );
    return {imported: validated.map(v => v.cap.id), count: validated.length, dryRun: true};
  }

  // Compute all updated registry/CSS/steps sources in memory BEFORE writing any file to disk (true atomic mount)
  let conceptsSrc = fs.readFileSync(path.join(galleryDir, 'concepts.ts'), 'utf8');
  let cssSrc = fs.readFileSync(path.join(galleryDir, 'gallery.css'), 'utf8');
  let registrySrc = fs.readFileSync(path.join(galleryDir, 'registry.ts'), 'utf8');
  let stepsSrc = fs.readFileSync(path.join(repoRoot, 'scripts/showcase/steps.mjs'), 'utf8');
  const pendingDemoWrites = [];

  for (const {cap, res} of validated) {
    const camel = toCamelCase(cap.id);
    pendingDemoWrites.push({
      filePath: path.join(galleryDir, 'demos', `${camel}.tsx`),
      content: res.assembledTsx,
    });
    if (res.css) {
      cssSrc = upsertGalleryCss(cssSrc, cap.id, res.css);
    }
    conceptsSrc = upsertConceptsFile(conceptsSrc, cap);
    registrySrc = upsertRegistryFile(registrySrc, cap.id);
    stepsSrc = upsertStepsFile(stepsSrc, cap.id, cap.steps);
  }

  for (const write of pendingDemoWrites) {
    fs.writeFileSync(write.filePath, write.content, 'utf8');
  }
  fs.writeFileSync(path.join(galleryDir, 'concepts.ts'), conceptsSrc, 'utf8');
  fs.writeFileSync(path.join(galleryDir, 'gallery.css'), cssSrc, 'utf8');
  fs.writeFileSync(path.join(galleryDir, 'registry.ts'), registrySrc, 'utf8');
  fs.writeFileSync(path.join(repoRoot, 'scripts/showcase/steps.mjs'), stepsSrc, 'utf8');

  // Archive processed inbox files without basename overwrite collisions
  if (usingDefaultInbox && !keepInbox) {
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    for (const [idx, file] of files.entries()) {
      const dest = path.join(importedDir, `${stamp}-${idx + 1}-${path.basename(file)}`);
      fs.renameSync(file, dest);
    }
  }

  // Auto-refresh BYOAI kit so remaining slots & claimed signatures stay 100% current
  await generateShowcaseByoaiKit({quiet: true});

  const ids = validated.map(v => v.cap.id);
  console.log(`✅ Imported ${ids.length} Showcase demo(s): ${ids.join(', ')}`);
  console.log(`   Built count: ${simulatedBuilt.length}/${simulatedConcepts.length} (full ${(fullShare * 100).toFixed(1)}%).`);
  console.log(`   Refreshed .showcase-byoai/MEHAN-SHOWCASE-BYOAI-KIT.md & mehan-showcase-byoai-kit.zip.`);
  console.log(`   Next: pnpm studio && pnpm showcase:walk -- --only ${ids.join(',')}`);
  return {imported: ids, count: ids.length, dryRun: false};
}

const isCli =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isCli) {
  const rawArgs = process.argv.slice(2).filter(a => a !== '--');
  const dryRun = rawArgs.includes('--dry-run');
  const keepInbox = rawArgs.includes('--keep-inbox');
  const targets = rawArgs.filter(a => !a.startsWith('--'));
  try {
    await importShowcaseCapsules({targets, dryRun, keepInbox});
  } catch (err) {
    console.error(`❌ ${err.message}`);
    process.exit(1);
  }
}
