import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {describe, expect, it} from 'vitest';
import {readZipArchive} from '@mehan/portable';
import {generateShowcaseByoaiKit} from '../../scripts/showcase/kit.mjs';
import {buildRepairPrompt, importShowcaseCapsules} from '../../scripts/showcase/import.mjs';
import {parseCapsulesFromText, validateCapsule} from '../../scripts/showcase/validate-capsule.mjs';

const repoRoot = path.resolve(import.meta.dirname, '../..');
const byoaiDir = path.join(repoRoot, '.showcase-byoai');

const SAMPLE_PLANNED_CANVAS_ARTIFACT = `
// @mehan-capsule {"id":"fold-a-field-guide","collection":"forms","frame":"plate","steps":[{"id":"Akordeon","en":"Accordion"}]}
import React, {useState, useId} from 'react';

// === MEHAN_DEMO_CSS_START ===
const DEMO_CSS = \`
.mh-demo-sheet.mh-demo-fold {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  width: 388px;
  height: 232px;
  padding: 14px 16px 22px;
}
.mh-demo-fold-corner {
  width: 8px;
  height: 8px;
}
\`;
// === MEHAN_DEMO_CSS_END ===

// === MEHAN_DEMO_TSX_START ===
// @mehan-imports core: Badge, Button, Divider, Heading, SegmentedControl, SegmentedControlItem, Text | lucide: BookOpen

function FoldAFieldGuideDemo({lang}) {
  const isId = lang === 'id';
  const uid = useId().replace(/:/g, '');
  const [state, setState] = useDemoState(() => ({fold: 'booklet'}));
  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-fold" padding={0}>
        <div className="mh-demo-row mh-demo-between">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {isId ? 'Panduan lapangan' : 'Field guide'}
          </Heading>
          <Badge variant="neutral" label={state.fold === 'booklet' ? '8 hal' : '8 pp'} />
        </div>
        <svg viewBox="0 0 180 80" aria-hidden="true">
          <defs>
            <linearGradient id={\`\${uid}-paper\`} x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#fef3c7" />
              <stop offset="1" stopColor="#fde68a" />
            </linearGradient>
          </defs>
          <rect width="180" height="80" rx="8" fill={\`url(#\${uid}-paper)\`} />
        </svg>
        <span className="mh-demo-fold-corner" data-gallery-loop="corner" aria-hidden="true" />
        <Divider />
        <div className="mh-demo-row mh-demo-between">
          <SegmentedControl
            label={isId ? 'Lipatan' : 'Fold style'}
            size="sm"
            value={state.fold}
            onChange={fold => setState({fold})}
          >
            <SegmentedControlItem value="booklet" label={isId ? 'Buklet' : 'Booklet'} />
            <SegmentedControlItem value="accordion" label={isId ? 'Akordeon' : 'Accordion'} />
          </SegmentedControl>
          <Button
            variant="secondary"
            size="sm"
            label={isId ? 'Balik' : 'Flip'}
            onClick={() => setState(s => ({fold: s.fold === 'booklet' ? 'accordion' : 'booklet'}))}
          />
        </div>
      </DemoCard>
    </div>
  );
}

export const foldAFieldGuide = {
  id: 'fold-a-field-guide',
  collection: 'forms',
  title: {id: 'Lipat panduan', en: 'Fold a field guide'},
  subtitle: {id: 'Susun urutan halaman cetak', en: 'Arrange pages for a pocket guide'},
  idea: {
    id: 'Alat tata cetak buklet saku yang memperlihatkan urutan lipatan delapan halaman secara langsung',
    en: 'A pocket booklet imposition tool that shows how eight printed pages meet when folded',
  },
  components: ['segmented-control', 'divider', 'badge', 'button', 'card'],
  loops: [
    {
      target: 'corner',
      duration: 3200,
      easing: 'ease-in-out',
      keyframes: [{transform: 'rotate(0deg)'}, {transform: 'rotate(-6deg)'}, {transform: 'rotate(0deg)'}],
    },
  ],
  Demo: FoldAFieldGuideDemo,
};
// === MEHAN_DEMO_TSX_END ===
`;

const SAMPLE_EXPANSION_101_CAPSULE = `
// @mehan-capsule {"id":"brew-a-herbal-tea","collection":"lifestyle","frame":"plate","steps":[{"id":"Saring","en":"Steep"}],"concept":{"title":"Brew a herbal tea","verb":"brew","subject":"herbal tea","motif":"glass teapot","lead":"art","tone":"light","hue":34,"preview":"A clear glass teapot steeps chamomile blossoms beside a warmth timer.","interaction":"Pick an herb blend and steep duration to watch the infusion deepen.","loop":"A wisp of steam curls above the spout."}}
// === MEHAN_DEMO_CSS_START ===
const DEMO_CSS = \`
.mh-demo-sheet.mh-demo-teapot {
  width: 388px;
  height: 228px;
  padding: 14px 16px 22px;
}
.mh-demo-teapot-steam {
  width: 6px;
  height: 6px;
}
\`;
// === MEHAN_DEMO_CSS_END ===
// === MEHAN_DEMO_TSX_START ===
// @mehan-imports core: Badge, Button, Heading, Text | mehan: PropertyRow, SplitButton

function BrewAHerbalTeaDemo({lang}) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState(() => ({blend: 'chamomile'}));
  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-teapot" padding={0}>
        <div className="mh-demo-row mh-demo-between">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {isId ? 'Seduh teh' : 'Steep tea'}
          </Heading>
          <Badge variant="neutral" label={state.blend} />
        </div>
        <PropertyRow label={isId ? 'Racikan' : 'Blend'}>
          <SplitButton
            size="sm"
            variant="secondary"
            label={isId ? 'Saring' : 'Steep'}
            onAction={() => setState({blend: 'ginger'})}
            items={[{id: 'mint', label: 'Mint'}]}
          />
        </PropertyRow>
        <span className="mh-demo-teapot-steam" data-gallery-loop="steam" aria-hidden="true" />
        <Button variant="ghost" size="sm" label={isId ? 'Ulang' : 'Reset'} onClick={() => setState({blend: 'chamomile'})} />
      </DemoCard>
    </div>
  );
}

export const brewAHerbalTea = {
  id: 'brew-a-herbal-tea',
  collection: 'lifestyle',
  title: {id: 'Seduh teh', en: 'Brew herbal tea'},
  subtitle: {id: 'Atur racikan dan waktu seduh', en: 'Pick a blend and steep time'},
  idea: {
    id: 'Pengatur seduhan teh herbal dengan teko kaca dan perubahan warna seduhan sesuai durasi',
    en: 'A herbal tea steeping timer with a glass teapot whose infusion deepens over time',
  },
  components: ['property-row', 'split-button', 'badge', 'button', 'card'],
  loops: [
    {
      target: 'steam',
      duration: 3000,
      easing: 'ease-in-out',
      keyframes: [{opacity: 0.4}, {opacity: 0.9}, {opacity: 0.4}],
    },
  ],
  Demo: BrewAHerbalTeaDemo,
};
// === MEHAN_DEMO_TSX_END ===
`;

describe('Showcase BYOAI handoff kit & omnivore capsule importer', () => {
  it('generates collision-free Packs A..H + 101+ Expansion recipes + v2 Slice & Full-Repo PKZIP bundles', async () => {
    const state = await generateShowcaseByoaiKit({quiet: true, fullRepo: true});
    expect(state.kitVersion).toBe(2);
    expect(state.baseCommit.length).toBeGreaterThan(0);
    expect(state.builtCount).toBeGreaterThanOrEqual(61);
    expect(fs.existsSync(path.join(byoaiDir, 'MEHAN-SHOWCASE-BYOAI-KIT.md'))).toBe(true);
    expect(fs.existsSync(path.join(byoaiDir, 'PROMPT-STARTER.txt'))).toBe(true);
    expect(fs.existsSync(path.join(byoaiDir, 'mehan-showcase-byoai-kit.zip'))).toBe(true);
    expect(state.fullRepoZipPath && fs.existsSync(state.fullRepoZipPath)).toBe(true);
    expect(state.fullRepoReceipt?.secretScanHits).toBe(0);

    // Starter prompt must enforce Step 0 Sandbox Preflight
    const starter = fs.readFileSync(path.join(byoaiDir, 'PROMPT-STARTER.txt'), 'utf8');
    expect(starter).toContain('SANDBOX PREFLIGHT');
    expect(starter).toContain('SANDBOX: OK');

    // Main kit markdown must include real DemoCard CSS before [data-frame='full'] & full-frame R19 sensor
    const kitMd = fs.readFileSync(path.join(byoaiDir, 'MEHAN-SHOWCASE-BYOAI-KIT.md'), 'utf8');
    expect(kitMd).toContain("[data-frame='full'] .mh-demo-sheet");
    expect(kitMd).toContain("if (frame === 'full' && sheet)");
    expect(kitMd).toContain('23 Hard Gate Rules');

    // Every pre-assigned slot recipe and 101+ expansion recipe must be globally unique
    const seen = new Set(Object.keys(state.claimedSignatures));
    for (const pack of state.packs) {
      for (const slot of pack.slots) {
        expect(seen.has(slot.suggestedSignature), `${slot.id} → ${slot.suggestedSignature}`).toBe(false);
        seen.add(slot.suggestedSignature);
      }
    }
    for (const exp of state.expansionPacks) {
      for (const item of exp.items) {
        expect(seen.has(item.suggestedSignature), `${item.slotTag} → ${item.suggestedSignature}`).toBe(false);
        seen.add(item.suggestedSignature);
      }
    }

    const zipEntries = readZipArchive(new Uint8Array(fs.readFileSync(path.join(byoaiDir, 'mehan-showcase-byoai-kit.zip'))));
    const paths = zipEntries.map(e => e.path);
    expect(paths).toContain('MEHAN-SHOWCASE-BYOAI-KIT.md');
    expect(paths).toContain('REGISTRY-STATE.json');
    expect(paths).toContain('validate-capsule.py');
    expect(paths).toContain('validate-capsule.mjs');
    expect(paths).toContain('_OFFLOAD/ENTRY.md');
    expect(paths).toContain('_OFFLOAD/MANIFEST.json');
    expect(paths).toContain('_OFFLOAD/PREVIEW-SHIMS.jsx');
    expect(paths).toContain('docs/GUIDE.md');
    expect(paths).toContain('docs/POLISH.md');
    expect(paths).toContain('references/sneakerDesigner.tsx');
    expect(paths).not.toContain('docs/REMASTER.md');

    // Verify Clean Full-Repo ZIP captures live workspace demos & excludes noise/restricted files
    const fullEntries = readZipArchive(new Uint8Array(fs.readFileSync(state.fullRepoZipPath!)));
    const fullPaths = fullEntries.map(e => e.path);
    expect(fullPaths).toContain('_OFFLOAD/MANIFEST.json');
    expect(fullPaths).toContain('_OFFLOAD/PREVIEW-SHIMS.jsx');
    expect(fullPaths).toContain('apps/studio/src/gallery/demos/stageARelease.tsx');
    expect(fullPaths).not.toContain('STUDIO.html');
    expect(fullPaths).not.toContain('pnpm-lock.yaml');
    expect(fullPaths).not.toContain('apps/studio/src/gallery/REMASTER.md');
    expect(fullPaths.some(p => p.startsWith('release/'))).toBe(false);
  });

  it('auto-hydrates plain .jsx Canvas artifacts, validates 101+ expansions, and dry-runs multi-capsule pastes', async () => {
    const state = JSON.parse(fs.readFileSync(path.join(byoaiDir, 'REGISTRY-STATE.json'), 'utf8'));
    const combinedPaste = `# Pasted from Gemini & Claude Web\n\n\`\`\`jsx\n${SAMPLE_PLANNED_CANVAS_ARTIFACT}\n\`\`\`\n\n\`\`\`tsx\n${SAMPLE_EXPANSION_101_CAPSULE}\n\`\`\`\n`;

    const capsules = parseCapsulesFromText(combinedPaste, 'paste.md');
    expect(capsules).toHaveLength(2);

    const first = validateCapsule(capsules[0], state);
    expect(first.errors).toEqual([]);
    expect(first.ok).toBe(true);
    expect(first.assembledTsx).toContain('function FoldAFieldGuideDemo({lang}: GalleryDemoProps)');
    expect(first.assembledTsx).toContain('export const foldAFieldGuide: GalleryDemoDefinition = {');

    const second = validateCapsule(capsules[1], state);
    expect(second.errors).toEqual([]);
    expect(second.ok).toBe(true);

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mehan-byoai-test-'));
    try {
      const pasteFile = path.join(tmpDir, 'multi-paste.md');
      fs.writeFileSync(pasteFile, combinedPaste, 'utf8');
      const dry = await importShowcaseCapsules({targets: [pasteFile], dryRun: true});
      expect(dry.imported).toEqual(['fold-a-field-guide', 'brew-a-herbal-tea']);
    } finally {
      fs.rmSync(tmpDir, {recursive: true, force: true});
    }
  });

  it('rejects broken capsules (Rule 7/11/14/17/23), ignores kit/test paths inside ZIP, and builds Auto Repair Prompts', async () => {
    const broken = parseCapsulesFromText(
      SAMPLE_PLANNED_CANVAS_ARTIFACT
        .replace('<Heading level={2} accessibilityLevel={3} weight="bold">', '<Heading weight="bold" level={2}>')
        .replace('id={`${uid}-paper`}', 'id="static-paper"')
        .replace('when folded', 'when folded (A4)')
        .replace('<Divider />', '<Divider />{/* TODO: fill remaining controls */}<select><option>a</option></select>'),
      'broken.tsx',
    )[0];
    const res = validateCapsule(broken);
    expect(res.ok).toBe(false);
    expect(res.errors.some(e => e.includes('Rule 7'))).toBe(true);
    expect(res.errors.some(e => e.includes('Rule 11'))).toBe(true);
    expect(res.errors.some(e => e.includes('Rule 14'))).toBe(true);
    expect(res.errors.some(e => e.includes('Rule 17'))).toBe(true);
    expect(res.errors.some(e => e.includes('Rule 23'))).toBe(true);

    const repair = buildRepairPrompt([{id: broken.id as string, source: 'broken.tsx', errors: res.errors}]);
    expect(repair).toContain('AUTO REPAIR PROMPT');
    expect(repair).toContain('fold-a-field-guide');
    expect(repair).toContain('validate-capsule.py');

    // Dropping the Full-Repo kit ZIP into import must NOT leak tests/unit/gallery-byoai.test.ts fixtures
    const fullZipPath = path.join(byoaiDir, 'mehan-showcase-full-repo-kit.zip');
    await expect(importShowcaseCapsules({targets: [fullZipPath], dryRun: true})).rejects.toThrow(
      /found 0 @mehan-capsule blocks/,
    );
  });
});
