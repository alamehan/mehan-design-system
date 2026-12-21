#!/usr/bin/env node
/**
 * Showcase surface audit (apps/studio/src/gallery/POLISH.md › How the audit is run).
 *
 * For every language × theme × size it opens STUDIO.html fresh, photographs the
 * band, the dock, the motion settings, the demo dialog and its two popovers, and
 * every demo before and after its main interaction, then runs the probes on each
 * demo state. It writes one contact sheet: .showcase-audit/index.html.
 *
 *   pnpm studio && pnpm showcase:audit            all eight combinations
 *   pnpm showcase:audit -- --only id-light-1366   one combination
 *   pnpm showcase:audit -- --demos id1,id2        only the listed demo ids
 */
import {mkdirSync, rmSync, writeFileSync, existsSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {launchChromium} from './browser.mjs';
import {MAIN_INTERACTION} from './steps.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const studio = path.join(root, 'STUDIO.html');
const out = path.join(root, '.showcase-audit');
if (!existsSync(studio)) {
  console.error('STUDIO.html is missing: run `pnpm studio` first.');
  process.exit(1);
}

const only = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1] : null;
const demosFilter = process.argv.includes('--demos')
  ? new Set(
      (process.argv[process.argv.indexOf('--demos') + 1] ?? '')
        .split(/[,\s]+/)
        .map(s => s.trim())
        .filter(Boolean),
    )
  : null;
const COMBOS = [];
for (const lang of ['id', 'en'])
  for (const mode of ['light', 'dark'])
    for (const width of [1366, 375]) COMBOS.push({lang, mode, width, key: `${lang}-${mode}-${width}`});

/** Labels the shell uses, per language (apps/studio/src/i18n.ts › gallery). */
const SHELL = {
  id: {pause: 'Jeda galeri', settings: 'Pengaturan gerak', next: 'Contoh berikutnya', components: /^Komponen/, ai: 'Coba buat dengan AI', reset: 'Ulang demo'},
  en: {pause: 'Pause gallery', settings: 'Motion settings', next: 'Next example', components: /^Components/, ai: 'Build it with AI', reset: 'Reset demo'},
};

/**
 * Probes run inside the page on one demo root. Each returns what it found;
 * the contact sheet lists it under the rule it serves.
 */
function probe(rootEl, lang) {
  const visible = el => {
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'none' || cs.clipPath === 'inset(50%)') return false;
    if (el.closest('[class*="sr-only"]')) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  // R7: anything drawn outside the demo, after clipping by ancestors inside it.
  const overflow = [];
  const box = rootEl.getBoundingClientRect();
  for (const el of rootEl.querySelectorAll('*')) {
    if (el.closest('.mh-demo-layer') || !visible(el)) continue;
    const r = el.getBoundingClientRect();
    let [l, t, ri, b] = [r.left, r.top, r.right, r.bottom];
    for (let a = el.parentElement; a && a !== rootEl; a = a.parentElement) {
      const cs = getComputedStyle(a);
      if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible' || cs.clipPath !== 'none') {
        const c = a.getBoundingClientRect();
        [l, t, ri, b] = [Math.max(l, c.left), Math.max(t, c.top), Math.min(ri, c.right), Math.min(b, c.bottom)];
      }
    }
    if (ri - l <= 0 || b - t <= 0) continue;
    if (ri > box.right + 1 || b > box.bottom + 1 || l < box.left - 1 || t < box.top - 1) {
      overflow.push((el.getAttribute('class') || el.tagName).toString().slice(0, 60));
      if (overflow.length > 3) break;
    }
  }
  // Text the visitor sees, for R9 (cross-language), R12 (formats) and R13 (lengths).
  const texts = [];
  const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const s = n.textContent.replace(/\s+/g, ' ').trim();
    // Exceptions the owner approved (POLISH.md › Findings F7, F8): code (a CSS value, a hex color)
    // is the same in every language; a countdown is a duration, minutes:seconds in both languages.
    if (s && n.parentElement && visible(n.parentElement) && !n.parentElement.closest('code, pre, .mh-demo-timer-clock')) texts.push(s);
  }
  const formats = texts.filter(s =>
    lang === 'id'
      ? /\$\s?\d|\b\d{1,2}:\d{2}\b|\d\.\d(?!\d)(?!\d*\s?(jt|M|rb))/.test(s)
      : /\bRp|(?<![$\d])\b\d{1,2}\.\d{2}\b(?!\s?%)|\d,\d(?!\d{2})/.test(s),
  );
  // R6: every badge with its variant.
  const badges = [...rootEl.querySelectorAll('.astryx-badge')].filter(visible).map(b => `${b.dataset.variant ?? '?'}: ${b.textContent.trim()}`);
  // R13: buttons and their names.
  const buttons = [...rootEl.querySelectorAll('button,[role="button"]')]
    .filter(visible)
    .map(b => (b.getAttribute('aria-label') || b.textContent || '').replace(/\s+/g, ' ').trim())
    .filter(Boolean);
  return {overflow, texts: [...new Set(texts)], formats, badges: [...new Set(badges)], buttons: [...new Set(buttons)]};
}

const results = [];
rmSync(out, {recursive: true, force: true});
mkdirSync(out, {recursive: true});
const browser = await launchChromium();

for (const combo of COMBOS) {
  if (only && combo.key !== only) continue;
  const {lang, mode, width, key} = combo;
  const copy = SHELL[lang];
  const dir = path.join(out, key);
  mkdirSync(dir, {recursive: true});
  const context = await browser.newContext({viewport: {width, height: width < 768 ? 812 : 900}, reducedMotion: 'reduce'});
  await context.addInitScript(([l, m]) => {
    if (!sessionStorage.getItem('showcase-audit')) {
      localStorage.setItem('mehan-studio-state-v3', JSON.stringify({lang: l, mode: m}));
      sessionStorage.setItem('showcase-audit', '1');
    }
  }, [lang, mode]);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => m.type() === 'error' && errors.push(m.text().slice(0, 200)));
  await page.goto(pathToFileURL(studio).href);
  await page.locator('.mh-gallery-card').first().waitFor();
  await page.waitForTimeout(600);
  const shots = [];
  const shoot = async (name, locator) => {
    const file = `${key}/${name}.png`;
    await (locator ?? page).screenshot({path: path.join(out, file)});
    shots.push(file);
    return file;
  };

  // S1 + S2: the band and its dock.
  await page.locator('.mh-gallery-dock').scrollIntoViewIfNeeded();
  await shoot('s1-band', page.locator('[data-gallery-viewport]').locator('..'));
  // S3: motion settings.
  await page.locator('.mh-gallery-dock').getByRole('button', {name: copy.settings}).click();
  await page.waitForTimeout(300);
  await shoot('s3-settings');
  await page.keyboard.press('Escape');

  // S4–S6 and every demo.
  await page.locator('.mh-gallery-open[tabindex="0"]').first().click({force: true});
  const dialog = page.locator('dialog[open]');
  await dialog.waitFor();
  await page.waitForTimeout(400);
  const seen = new Set();
  for (;;) {
    const stage = dialog.locator('.mh-gallery-stage');
    const id = await stage.getAttribute('data-demo-id');
    if (seen.has(id)) break;
    seen.add(id);
    if (seen.size === 1) {
      await shoot('s4-dialog');
      await dialog.getByRole('button', {name: copy.components}).click();
      await page.waitForTimeout(250);
      await shoot('s5-components');
      await page.keyboard.press('Escape');
      await dialog.getByRole('button', {name: copy.ai}).click();
      await page.waitForTimeout(250);
      await shoot('s6-ai');
      await page.keyboard.press('Escape');
      await page.waitForTimeout(150);
    }
    if (demosFilter && !demosFilter.has(id)) {
      await dialog.getByRole('button', {name: copy.next}).click();
      await page.waitForTimeout(80);
      continue;
    }
    const title = (await dialog.locator('h2, [role="heading"]').first().textContent())?.trim() ?? '';
    const demoRoot = stage.locator('.mh-demo').first();
    const before = await shoot(`${id}-1-start`, stage);
    const probeStart = await demoRoot.evaluate(probe, lang);
    const steps = MAIN_INTERACTION[id] ?? [];
    let stepError = null;
    for (const name of steps) {
      const target = stage
        .getByRole('button', {name})
        .or(stage.getByRole('radio', {name}))
        .or(stage.getByRole('checkbox', {name}))
        .or(stage.getByRole('switch', {name}))
        .or(stage.getByRole('tab', {name}));
      try {
        await ((await target.count()) ? target.first() : stage.getByText(name).first()).click({timeout: 3000});
        await page.waitForTimeout(250);
      } catch (e) {
        stepError = `could not click ${name}`;
        break;
      }
    }
    const after = steps.length ? await shoot(`${id}-2-after`, stage) : null;
    const probeAfter = steps.length ? await demoRoot.evaluate(probe, lang) : null;
    results.push({combo: key, id, title, before, after, start: probeStart, end: probeAfter, stepError});
    // Leave the demo as found, so the next combination starts from the same state.
    await dialog.getByRole('button', {name: copy.reset}).click();
    await dialog.getByRole('button', {name: copy.next}).click();
    await page.waitForTimeout(250);
  }
  results.push({combo: key, shell: shots.filter(s => /\/s\d/.test(s)), errors});
  await context.close();
  console.log(`${key}: ${seen.size} demos, ${errors.length} console errors`);
}
await browser.close();

// R9: text that reads the same in both languages, from the light 1366 passes.
const textsOf = (lang, id) =>
  new Set(results.filter(r => r.combo === `${lang}-light-1366` && r.id === id).flatMap(r => [...(r.start?.texts ?? []), ...(r.end?.texts ?? [])]));
/**
 * Text that may read the same in both languages (POLISH.md › Findings F7): proper names of
 * fictional people, places, brands and files, and terms Indonesian uses as they are.
 */
const SAME_OK = new RegExp(
  [
    String.raw`^[\d\s.,:%°+\-–·/×$#()]*$`,
    String.raw`^[A-Z0-9]{1,4}$`,
    String.raw`kW|km|bpm|°C|GMT[+-]\d`,
    String.raw`^(Crewline|Skylane|Pine House|Andi( Saputra)?|Jakarta|Denpasar|Forma|Mehan.*)$`,
    String.raw`^(Editor|Email|Auto|Linear|Zoom|Audio|Volume|Tempo|Serif|Sans|Mono|Kick|Snare|Hat|Gate)$`,
    String.raw`^(Flat white|Latte|Mocha|Pop|Grove|Plum|Haze|Tide|Glow)$`,
    String.raw`^Proposal\.pdf$|\.jpg$`,
  ].join('|'),
);
const sameText = {};
for (const id of new Set(results.filter(r => r.id).map(r => r.id))) {
  const idTexts = textsOf('id', id);
  const enTexts = textsOf('en', id);
  const same = [...idTexts].filter(s => enTexts.has(s) && /[a-zA-Z]{3}/.test(s) && !SAME_OK.test(s));
  if (same.length) sameText[id] = same;
}
writeFileSync(path.join(out, 'findings.json'), JSON.stringify({results, sameText}, null, 2));

// Contact sheet.
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]);
const list = (label, items) => (items?.length ? `<p><b>${label}</b> ${items.map(esc).join(' · ')}</p>` : '');
let html = `<!doctype html><meta charset="utf-8"><title>Showcase audit</title><style>
body{font:13px system-ui;margin:24px;background:#f4f5f7}h2{margin-top:40px}section{display:grid;grid-template-columns:repeat(auto-fill,minmax(460px,1fr));gap:16px}
article{background:#fff;border-radius:10px;padding:12px}article img{width:100%;border-radius:6px;border:1px solid #ddd}.pair{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.bad{color:#b00020}p{margin:6px 0}</style><h1>Showcase audit</h1><p>Generated by <code>pnpm showcase:audit</code>. Rules: apps/studio/src/gallery/POLISH.md.</p>`;
html += `<h2>R9 · Same text in both languages</h2>${Object.entries(sameText).map(([id, s]) => `<p><b>${id}</b> ${s.map(esc).join(' · ')}</p>`).join('') || '<p>none</p>'}`;
for (const combo of COMBOS) {
  const rows = results.filter(r => r.combo === combo.key);
  if (!rows.length) continue;
  const shell = rows.find(r => r.shell);
  html += `<h2>${combo.key}</h2>${shell.errors.length ? `<p class="bad">Console errors: ${shell.errors.map(esc).join(' · ')}</p>` : ''}<section>`;
  html += shell.shell.map(s => `<article><p><b>${s.split('/')[1]}</b></p><img src="${s}"></article>`).join('');
  for (const r of rows.filter(x => x.id)) {
    const p = [r.start, r.end].filter(Boolean);
    html += `<article><p><b>${esc(r.id)}</b> — ${esc(r.title)}</p><div class="pair"><img src="${r.before}">${r.after ? `<img src="${r.after}">` : ''}</div>
${r.stepError ? `<p class="bad">${esc(r.stepError)}</p>` : ''}
${p.some(x => x.overflow.length) ? `<p class="bad"><b>R7 overflow</b> ${p.flatMap(x => x.overflow).map(esc).join(' · ')}</p>` : ''}
${p.some(x => x.formats.length) ? `<p class="bad"><b>R12 format?</b> ${[...new Set(p.flatMap(x => x.formats))].map(esc).join(' · ')}</p>` : ''}
${list('R6 badges', [...new Set(p.flatMap(x => x.badges))])}${list('R13 buttons', [...new Set(p.flatMap(x => x.buttons))])}</article>`;
  }
  html += '</section>';
}
writeFileSync(path.join(out, 'index.html'), html);
console.log(`Contact sheet: ${path.relative(root, path.join(out, 'index.html'))}`);
