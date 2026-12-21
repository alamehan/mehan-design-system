#!/usr/bin/env node
/**
 * Showcase fresh-user walkthrough (apps/studio/src/gallery/POLISH.md › Functions).
 *
 * Walks every function from a fresh load with real clicks, counts the clicks and
 * fails when one is not reached or needs more than its limit (R15). Then walks
 * every demo: its main interaction must change what it shows, Reset demo must bring
 * the first state back (R14), and no sound may keep playing after a reset or once
 * the dialog is closed (R16). Each function is recorded as a video.
 *
 *   pnpm studio && pnpm showcase:walk
 *   pnpm showcase:walk -- --demos                only the demo walk (R14, R16)
 *   pnpm showcase:walk -- --only id1,id2         walk only the listed demo ids (implies --demos)
 */
import {createHash} from 'node:crypto';
import {existsSync, mkdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {launchChromium} from './browser.mjs';
import {MAIN_INTERACTION} from './steps.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const studio = path.join(root, 'STUDIO.html');
const out = path.join(root, '.showcase-audit', 'walk');
if (!existsSync(studio)) {
  console.error('STUDIO.html is missing: run `pnpm studio` first.');
  process.exit(1);
}
rmSync(out, {recursive: true, force: true});
mkdirSync(out, {recursive: true});

// Every demo in the registry needs a main interaction to walk.
const registry = readFileSync(path.join(root, 'apps/studio/src/gallery/registry.ts'), 'utf8');
const demoFiles = [...registry.matchAll(/from '\.\/demos\/(\w+)'/g)].map(m => m[1]);
const demoIds = demoFiles.map(file => {
  const src = readFileSync(path.join(root, 'apps/studio/src/gallery/demos', `${file}.tsx`), 'utf8');
  return src.match(/GalleryDemoDefinition = \{\s*id: '([a-z0-9-]+)'/)[1];
});
const missing = demoIds.filter(id => !(id in MAIN_INTERACTION));
const failures = missing.map(id => `steps.mjs has no main interaction for ${id}`);

const browser = await launchChromium();
const L = {
  pause: 'Jeda galeri', play: 'Putar galeri', next: 'Contoh berikutnya', collection: 'Koleksi', settings: 'Pengaturan gerak',
  fast: 'Cepat', restore: 'Kembalikan bawaan', mood: 'Suasana', kit: 'Unduh kit', reset: 'Ulang demo',
  components: /^Komponen/, ai: 'Coba buat dengan AI', copy: 'Salin prompt', copied: 'Prompt tersalin',
};

/** Opens a fresh Studio (Indonesian, light), records it, and counts every click made through `click`. */
async function fresh(name) {
  const context = await browser.newContext({
    viewport: {width: 1366, height: 900},
    acceptDownloads: true,
    permissions: ['clipboard-read', 'clipboard-write'],
    recordVideo: {dir: path.join(out, name), size: {width: 1366, height: 900}},
  });
  await context.addInitScript(() => {
    // Keep every AudioContext a demo makes, so the walk can see whether sound stops.
    const Native = window.AudioContext;
    if (!Native) return;
    window.__audio = [];
    window.AudioContext = class extends Native {
      constructor(...args) {
        super(...args);
        window.__audio.push(this);
      }
    };
  });
  context.setDefaultTimeout(8000);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => m.type() === 'error' && errors.push(m.text().slice(0, 200)));
  await page.goto(pathToFileURL(studio).href);
  await page.locator('.mh-gallery-card').first().waitFor();
  let clicks = 0;
  const click = async locator => {
    clicks += 1;
    await locator.click();
    await page.waitForTimeout(250);
  };
  /** A card moves with the band, so click it as a person does: at its center, wherever it is now. */
  const clickCard = async () => {
    clicks += 1;
    await openCard(page);
  };
  return {context, page, errors, click, clickCard, count: () => clicks};
}

const dock = page => page.locator('.mh-gallery-dock');
const dialog = page => page.locator('dialog[open]');
const card = page => page.locator('.mh-gallery-open[tabindex="0"]').first();
async function openCard(page) {
  const box = await card(page).boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await dialog(page).waitFor();
  await page.waitForTimeout(300);
}

const FUNCTIONS = [
  ['U1', 'Watch example screens', 0, async ({page}) => (await page.locator('.mh-gallery-card').count()) > 0],
  ['U2', 'Pause or play the band', 1, async ({page, click}) => {
    await click(dock(page).getByRole('button', {name: L.pause}));
    return dock(page).getByRole('button', {name: L.play}).isVisible();
  }],
  ['U3', 'Step the band back or forward', 1, async ({page, click}) => {
    const row = () => page.evaluate(() => getComputedStyle(document.querySelector('.mh-gallery-row')).transform);
    const before = await row();
    await click(dock(page).getByRole('button', {name: L.next}));
    await page.waitForTimeout(700);
    return (await row()) !== before;
  }],
  ['U4', 'Show one collection', 2, async ({page, click}) => {
    const selector = dock(page).getByRole('combobox', {name: L.collection}).or(dock(page).getByRole('button', {name: new RegExp(L.collection)})).first();
    await click(selector);
    const option = page.getByRole('option').nth(1);
    const label = ((await option.textContent()) ?? '').split('·')[0].trim();
    await click(option);
    await page.waitForTimeout(500);
    return ((await selector.textContent()) ?? '').includes(label);
  }],
  ['U5', 'Change how the band moves', 2, async ({page, click}) => {
    await click(dock(page).getByRole('button', {name: L.settings}));
    await click(page.getByRole('radio', {name: L.fast}));
    return (await page.getByRole('radio', {name: L.fast}).getAttribute('aria-checked')) === 'true';
  }],
  ['U6', 'Reset motion settings', 3, async ({page, click}) => {
    // Restore defaults is off until a setting differs from its default.
    await click(dock(page).getByRole('button', {name: L.settings}));
    await click(page.getByRole('radio', {name: L.fast}));
    await click(page.getByRole('button', {name: L.restore}));
    return (await page.getByRole('radio', {name: L.fast}).getAttribute('aria-checked')) === 'false';
  }],
  ['U7', 'Apply a mood to the whole Studio', 2, async ({page, click}) => {
    const accent = () => page.evaluate(() => getComputedStyle(document.body).getPropertyValue('--color-accent'));
    const before = await accent();
    await click(dock(page).getByRole('combobox', {name: L.mood}).or(dock(page).getByRole('button', {name: new RegExp(L.mood)})).first());
    await click(page.getByRole('option').nth(1));
    await page.waitForTimeout(400);
    return (await accent()) !== before;
  }],
  ['U8', 'Download the kit', 1, async ({page, click}) => {
    const download = page.waitForEvent('download', {timeout: 8000});
    await click(dock(page).getByRole('button', {name: L.kit}));
    return Boolean(await download);
  }],
  ['U9', 'Try a demo live', 1, async ({page, click, clickCard}) => {
    await clickCard();
    return dialog(page).locator('.mh-gallery-stage').isVisible();
  }],
  ['U10', 'Start a demo over', 2, async ({page, click, clickCard}) => {
    await clickCard();
    await click(dialog(page).getByRole('button', {name: L.reset}));
    return dialog(page).isVisible();
  }],
  ['U11', 'Go to the previous or next demo', 2, async ({page, click, clickCard}) => {
    await clickCard();
    const id = await dialog(page).locator('.mh-gallery-stage').getAttribute('data-demo-id');
    await click(dialog(page).getByRole('button', {name: L.next}));
    return (await dialog(page).locator('.mh-gallery-stage').getAttribute('data-demo-id')) !== id;
  }],
  ['U12', 'See a demo’s components and open one in the catalog', 3, async ({page, click, clickCard}) => {
    await clickCard();
    await click(dialog(page).getByRole('button', {name: L.components}));
    await click(page.locator('.mh-gallery-tokens').getByRole('listitem').getByRole('button').first());
    await page.waitForTimeout(600);
    return (await page.locator('dialog[open]').count()) === 0;
  }],
  ['U13', 'Build a demo with AI', 3, async ({page, click, clickCard}) => {
    await clickCard();
    await click(dialog(page).getByRole('button', {name: L.ai}));
    // The Overview's quickstart has its own Copy prompt buttons; this one is in the open popover.
    await click(page.locator('[role="dialog"]:not(dialog), [data-popover], .astryx-popover').getByRole('button', {name: L.copy}).last().or(page.getByRole('button', {name: L.copy}).last()).first());
    return page.getByRole('button', {name: L.copied}).isVisible();
  }],
  ['U14', 'Close the demo', 2, async ({page, click, clickCard}) => {
    await clickCard();
    await click(dialog(page).getByRole('button', {name: /^(Tutup|Close)/}).first());
    return (await page.locator('dialog[open]').count()) === 0;
  }],
  ['U15', 'Move through the band by keyboard', 0, async ({page}) => {
    await card(page).focus();
    const before = await page.evaluate(() => document.activeElement?.closest('.mh-gallery-card')?.dataset.demoId);
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(300);
    const after = await page.evaluate(() => document.activeElement?.closest('.mh-gallery-card')?.dataset.demoId);
    return Boolean(before && after && before !== after);
  }],
];

const onlyArgIndex = process.argv.indexOf('--only');
const onlyDemos =
  onlyArgIndex >= 0 && process.argv[onlyArgIndex + 1]
    ? new Set(
        process.argv[onlyArgIndex + 1]
          .split(/[,\s]+/)
          .map(s => s.trim())
          .filter(Boolean),
      )
    : null;
const report = {functions: [], demos: [], failures};
const demosOnly = process.argv.includes('--demos') || onlyDemos !== null;
for (const [id, name, limit, walk] of demosOnly ? [] : FUNCTIONS) {
  const run = await fresh(id);
  let reached = false;
  let note = '';
  try {
    reached = Boolean(await walk(run));
  } catch (e) {
    note = e.message.split('\n')[0];
  }
  const clicks = run.count();
  await run.page.screenshot({path: path.join(out, `${id}.png`)});
  await run.context.close();
  report.functions.push({id, name, clicks, limit, reached, note, errors: run.errors});
  if (!reached) failures.push(`${id} ${name}: not reached${note ? ` (${note})` : ''}`);
  if (clicks > limit) failures.push(`${id} ${name}: ${clicks} clicks, limit ${limit}`);
  if (run.errors.length) failures.push(`${id} ${name}: console errors: ${run.errors.join(' · ')}`);
  console.log(`${reached ? 'ok ' : 'NO '} ${id} ${name} — ${clicks}/${limit} clicks${note ? ` — ${note}` : ''}`);
}

// R14 + R16 over every demo.
const run = await fresh('demos');
const {page} = run;
// Each demo is judged on its state, not its motion: with the quiet loops stopped, a running
// loop can never make the same state draw differently from one picture to the next.
await page.emulateMedia({reducedMotion: 'reduce'});
/** The stage once it has stopped changing: two screenshots in a row agree, or after two seconds. */
async function settled() {
  let prev = null;
  for (let i = 0; i < 8; i += 1) {
    const shot = await dialog(page).locator('.mh-gallery-stage').screenshot({animations: 'disabled'});
    if (prev && createHash('sha1').update(shot).digest('hex') === createHash('sha1').update(prev).digest('hex')) return shot;
    prev = shot;
    await page.waitForTimeout(250);
  }
  return prev;
}
/** Pixels that differ clearly (any channel by more than 40), counted in the page; anti-aliasing stays under the limit. */
async function differs(a, b, limit = 24) {
  const count = await page.evaluate(
    async ([x, y]) => {
      const load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = `data:image/png;base64,${src}`; });
      const [ia, ib] = await Promise.all([load(x), load(y)]);
      if (ia.width !== ib.width || ia.height !== ib.height) return Infinity;
      const read = img => { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0); return g.getImageData(0, 0, c.width, c.height).data; };
      const [da, db] = [read(ia), read(ib)];
      let n = 0;
      for (let i = 0; i < da.length; i += 4) if (Math.max(Math.abs(da[i] - db[i]), Math.abs(da[i + 1] - db[i + 1]), Math.abs(da[i + 2] - db[i + 2])) > 40) n += 1;
      return n;
    },
    [a.toString('base64'), b.toString('base64')],
  );
  return count > limit;
}
const audioRunning = () => page.evaluate(() => (window.__audio ?? []).filter(c => c.state === 'running').length);
await openCard(page);
const seen = new Set();
for (;;) {
  const stage = dialog(page).locator('.mh-gallery-stage');
  const id = await stage.getAttribute('data-demo-id');
  if (seen.has(id)) break;
  seen.add(id);
  if (onlyDemos && !onlyDemos.has(id)) {
    await dialog(page).getByRole('button', {name: L.next}).click();
    continue;
  }
  const start = await settled();
  const issues = [];
  for (const name of MAIN_INTERACTION[id] ?? []) {
    const target = stage.getByRole('button', {name}).or(stage.getByRole('radio', {name})).or(stage.getByRole('checkbox', {name})).or(stage.getByRole('switch', {name}));
    try {
      await ((await target.count()) ? target.first() : stage.getByText(name).first()).click({timeout: 3000});
      await page.waitForTimeout(300);
    } catch {
      issues.push(`main interaction could not click ${name}`);
      break;
    }
  }
  const changed = await differs(start, await settled());
  if ((MAIN_INTERACTION[id] ?? []).length && !changed) issues.push('main interaction changes nothing visible (R14)');
  await dialog(page).getByRole('button', {name: L.reset}).click();
  const reset = await settled();
  if (await differs(start, reset)) {
    issues.push('Reset demo does not bring the first state back (R14)');
    writeFileSync(path.join(out, `demo-${id}-start.png`), start);
    writeFileSync(path.join(out, `demo-${id}-after-reset.png`), reset);
  }
  if (await audioRunning()) issues.push('sound still playing after Reset demo (R16)');
  await dialog(page).locator('.mh-gallery-stage').screenshot({path: path.join(out, `demo-${id}.png`)});
  report.demos.push({id, changed, issues});
  for (const issue of issues) failures.push(`${id}: ${issue}`);
  console.log(`${issues.length ? 'NO ' : 'ok '} ${id}${issues.length ? ` — ${issues.join('; ')}` : ''}`);
  await dialog(page).getByRole('button', {name: L.next}).click();
}
await page.keyboard.press('Escape');
await page.waitForTimeout(400);
if (onlyDemos) {
  for (const wanted of onlyDemos) {
    if (!seen.has(wanted)) failures.push(`${wanted}: demo not mounted in STUDIO.html (run pnpm studio first)`);
  }
}
if (await audioRunning()) failures.push('sound still playing after the dialog closed (R16)');
if (run.errors.length) failures.push(`demo walk console errors: ${run.errors.join(' · ')}`);
await run.context.close();
await browser.close();

writeFileSync(path.join(out, 'walk.json'), JSON.stringify(report, null, 2));
console.log(`\n${failures.length ? `${failures.length} failure(s):\n- ${failures.join('\n- ')}` : 'Every function and demo walked cleanly.'}`);
console.log(`Videos and screenshots: ${path.relative(root, out)}`);
process.exitCode = failures.length ? 1 : 0;
