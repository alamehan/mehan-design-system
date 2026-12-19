#!/usr/bin/env node
/**
 * Showcase polish shots (apps/studio/src/gallery/GUIDE.md › Polish pass).
 *
 * Opens one demo in the demo dialog of STUDIO.html and photographs it at 2x in
 * light and dark, then again after clicking the given controls, so a new demo
 * can be read at full detail beside the reference demos before the owner sees it.
 *
 *   pnpm studio && pnpm showcase:shot sneaker-designer Heel
 *   pnpm showcase:shot sunset-viewpoints "Old town" -- --lang id
 *
 * Clicks match an accessible name (button, radio, option) or, failing that,
 * visible text, exactly. Pictures go to .showcase-audit/shots/.
 */
import {existsSync, mkdirSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {launchChromium} from './browser.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const studio = path.join(root, 'STUDIO.html');
const out = path.join(root, '.showcase-audit', 'shots');
const args = process.argv.slice(2).filter(a => a !== '--');
const langAt = args.indexOf('--lang');
const lang = langAt >= 0 ? args.splice(langAt, 2)[1] : 'en';
const [id, ...clicks] = args;

if (!id) {
  console.error('Usage: pnpm showcase:shot <demo-id> [control name ...] [--lang id|en]');
  process.exit(1);
}
if (!existsSync(studio)) {
  console.error('STUDIO.html is missing: run `pnpm studio` first.');
  process.exit(1);
}
mkdirSync(out, {recursive: true});

const browser = await launchChromium();
try {
  for (const mode of ['light', 'dark']) {
    const context = await browser.newContext({viewport: {width: 1366, height: 900}, deviceScaleFactor: 2, reducedMotion: 'reduce'});
    await context.addInitScript(([l, m]) => localStorage.setItem('mehan-studio-state-v3', JSON.stringify({lang: l, mode: m})), [lang, mode]);
    const page = await context.newPage();
    await page.goto(pathToFileURL(studio).href);
    await page.waitForSelector('.mh-gallery-card');
    await page.evaluate(() => document.querySelector('.mh-gallery-card .mh-gallery-open').click());
    await page.waitForSelector('.mh-gallery-stage-inner');
    const stage = page.locator('.mh-gallery-stage');
    const seen = new Set();
    while ((await stage.getAttribute('data-demo-id')) !== id) {
      const current = await stage.getAttribute('data-demo-id');
      if (seen.has(current)) throw new Error(`No demo with id "${id}".`);
      seen.add(current);
      await page.locator('.mh-gallery-pager button').last().click();
      await page.waitForTimeout(120);
    }
    await page.waitForTimeout(300);
    const base = path.join(out, `${id}-${lang}-${mode}`);
    await page.locator('.mh-gallery-stage-inner').screenshot({path: `${base}.png`});
    if (clicks.length) {
      for (const name of clicks) {
        const byRole = stage
          .getByRole('button', {name, exact: true})
          .or(stage.getByRole('radio', {name, exact: true}))
          .or(stage.getByRole('option', {name, exact: true}));
        if (await byRole.count()) await byRole.first().click();
        else await stage.getByText(name, {exact: true}).first().click();
        await page.waitForTimeout(150);
      }
      await page.waitForTimeout(300);
      await page.locator('.mh-gallery-stage-inner').screenshot({path: `${base}-after.png`});
    }
    await context.close();
  }
  console.log(`Shots of ${id} (${lang}) in ${path.relative(root, out)}`);
} finally {
  await browser.close();
}
