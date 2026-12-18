import os from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import AxeBuilder from '@axe-core/playwright';
import {expect, test, type Page} from '@playwright/test';

const repoRoot = path.resolve(import.meta.dirname, '../..');
const studioFileUrl = pathToFileURL(path.join(repoRoot, 'STUDIO.html')).href;
const shotDir = process.env.MEHAN_SHOT_DIR ?? path.join(os.tmpdir(), 'mehan-playwright-shots');
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'];

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', err => errors.push(err.message));
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  return errors;
}

async function openStudio(page: Page, lang: 'id' | 'en' = 'en') {
  await page.goto(studioFileUrl, {waitUntil: 'load'});
  await expect(page.locator('.mh-gallery-card').first()).toBeVisible();
  if (lang === 'en') {
    await page.locator('.studio-topbar').getByRole('radio', {name: 'EN'}).click();
    await expect(page.getByRole('region', {name: 'Example screens', exact: true})).toBeVisible();
  }
}

/** Running animations (not brief hover or focus transitions) whose target sits inside the gallery viewport. */
async function runningGalleryAnimations(page: Page) {
  return page.evaluate(
    () =>
      document
        .getAnimations()
        .filter(a => {
          const target = (a.effect as KeyframeEffect | null)?.target;
          return (
            a.playState === 'running' &&
            !(a instanceof CSSTransition) &&
            target instanceof Element &&
            target.closest('[data-gallery-viewport]')
          );
        }).length,
  );
}

async function rowOffset(page: Page) {
  return page.evaluate(() => getComputedStyle(document.querySelector('.mh-gallery-row')!).transform);
}

/**
 * Lists preview cards whose interface pokes out of the fixed 440 x 300 canvas
 * on any side. It measures what is drawn: the part of each element left after
 * every clipping ancestor inside the demo. Decorative layers may bleed, and visually hidden
 * content (screen-reader tables, sr-only text) is not drawn at all.
 */
function previewOverflow(page: Page) {
  return page.evaluate(() => {
    const isHidden = (el: Element) => {
      const cs = getComputedStyle(el);
      return cs.clipPath === 'inset(50%)' || cs.clip === 'rect(0px, 0px, 0px, 0px)' || el.closest('[class*="sr-only"]') !== null;
    };
    const bad: string[] = [];
    for (const canvas of document.querySelectorAll<HTMLElement>('.mh-gallery-canvas')) {
      const box = canvas.getBoundingClientRect();
      for (const el of canvas.querySelectorAll<HTMLElement>('*')) {
        if (el.closest('.mh-demo-layer') || isHidden(el)) continue;
        const r = el.getBoundingClientRect();
        let [left, top, right, bottom] = [r.left, r.top, r.right, r.bottom];
        // Clipping inside the interface counts (a slider track hides its own fill); the demo's own
        // edge does not, because content cut off there is exactly what this check looks for.
        for (let a = el.parentElement; a && a !== canvas && !a.classList.contains('mh-demo'); a = a.parentElement) {
          const cs = getComputedStyle(a);
          if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible' || cs.clipPath !== 'none') {
            const c = a.getBoundingClientRect();
            [left, top, right, bottom] = [Math.max(left, c.left), Math.max(top, c.top), Math.min(right, c.right), Math.min(bottom, c.bottom)];
          }
        }
        if (right - left <= 0 || bottom - top <= 0) continue;
        if (right > box.right + 1 || bottom > box.bottom + 1 || left < box.left - 1 || top < box.top - 1) {
          bad.push(`${canvas.closest<HTMLElement>('.mh-gallery-card')!.dataset.demoId}: ${el.className}`);
          break;
        }
      }
    }
    return [...new Set(bad)];
  });
}

/** The least space, in canvas units (440 x 300), between a plate card and its tile edge. */
const PLATE_MARGIN = 24;

/**
 * Checks each visible preview against its frame. A `plate` card keeps at least
 * PLATE_MARGIN canvas units to every tile edge, and its hover label stays below
 * the card's content; a `full` screen reaches every edge, and an unpadded one
 * starts at the top with no empty strip. In both, no text or control sits
 * closer than PLATE_MARGIN units to a tile edge; only pictures reach it.
 */
function frameReport(page: Page, margin: number) {
  return page.evaluate(minimum => {
    const results: {id: string; problem: string | null}[] = [];
    for (const card of document.querySelectorAll<HTMLElement>('.mh-gallery-card:not([data-copy])')) {
      const canvas = card.querySelector<HTMLElement>('.mh-gallery-canvas')!.getBoundingClientRect();
      if (canvas.right < 0 || canvas.left > innerWidth) continue;
      const k = canvas.width / 440;
      const id = card.dataset.demoId!;
      const frame = card.dataset.frame;
      const sheet = card.querySelector<HTMLElement>('.mh-demo-sheet');
      let problem: string | null = null;
      const isHidden = (el: Element) => {
        for (let a: Element | null = el; a && a !== card; a = a.parentElement) {
          const cs = getComputedStyle(a);
          if (cs.opacity === '0' || cs.visibility === 'hidden' || cs.clipPath === 'inset(50%)' || cs.clip === 'rect(0px, 0px, 0px, 0px)' || a.matches('[class*="sr-only"]')) return true;
        }
        return false;
      };
      for (const el of card.querySelectorAll('.mh-gallery-canvas *')) {
        const ownText = [...el.childNodes].some(n => n.nodeType === Node.TEXT_NODE && n.textContent!.trim() !== '');
        if (!ownText && !el.matches('button, input, [role="slider"], [role="switch"], [role="radio"], [role="checkbox"]')) continue;
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0 || isHidden(el)) continue;
        const inset = Math.min(r.top - canvas.top, canvas.right - r.right, canvas.bottom - r.bottom, r.left - canvas.left) / k;
        if (inset < minimum - 0.5) {
          problem = `"${(el.textContent || el.getAttribute('aria-label') || el.tagName).trim().slice(0, 24)}" ${Math.round(inset)} units from the edge`;
          break;
        }
      }
      if (problem) {
        // Reported below.
      } else if (frame === 'plate') {
        if (!sheet) {
          problem = 'plate without a card';
        } else {
          const s = sheet.getBoundingClientRect();
          const gaps = [s.top - canvas.top, canvas.right - s.right, canvas.bottom - s.bottom, s.left - canvas.left].map(g => g / k);
          const caption = card.querySelector<HTMLElement>('.mh-gallery-caption')!.getBoundingClientRect();
          const restingShift = new DOMMatrix(getComputedStyle(card.querySelector('.mh-gallery-caption')!).transform).f;
          // The lowest drawn content: text, controls and pictures, not the card's own padding.
          let contentBottom = s.top;
          for (const el of sheet.querySelectorAll<HTMLElement>('*')) {
            const isLeaf = el.children.length === 0 || el instanceof SVGSVGElement || el.matches('button, input, img');
            if (!isLeaf || el.closest('svg') !== null && !(el instanceof SVGSVGElement) || el.closest('[class*="sr-only"]')) continue;
            const r = el.getBoundingClientRect();
            if (r.width > 0 && r.height > 0) contentBottom = Math.max(contentBottom, Math.min(r.bottom, s.bottom));
          }
          if (Math.min(...gaps) < minimum - 0.5) problem = `margin ${gaps.map(g => Math.round(g)).join('/')} < ${minimum}`;
          else if (caption.top - restingShift < contentBottom - 0.5) problem = 'hover label covers the card';
        }
      } else if (frame === 'full') {
        if (sheet) {
          const s = sheet.getBoundingClientRect();
          const gaps = [s.top - canvas.top, canvas.right - s.right, canvas.bottom - s.bottom, s.left - canvas.left].map(g => g / k);
          const first = sheet.firstElementChild?.getBoundingClientRect();
          if (Math.max(...gaps.map(Math.abs)) > 0.5) problem = `full screen short of the edge ${gaps.map(g => Math.round(g)).join('/')}`;
          else if (parseFloat(getComputedStyle(sheet).paddingTop) === 0 && first && (first.top - s.top) / k > 0.5) {
            problem = `empty strip of ${Math.round((first.top - s.top) / k)} units above an unpadded full screen`;
          }
        }
      } else {
        problem = `unknown frame "${frame}"`;
      }
      results.push({id, problem});
    }
    return results;
  }, margin);
}

test.describe('Showcase gallery on the Overview page', () => {
  test('moves calmly, pauses on demand, opens live demos and hands off to the catalog', async ({page}) => {
    test.setTimeout(150_000);
    const errors = collectErrors(page);
    await page.setViewportSize({width: 1366, height: 900});
    await openStudio(page);

    // First viewport: the band, its dock and the kit download are all visible without scrolling.
    const dock = page.locator('.mh-gallery-dock');
    const download = dock.getByRole('button', {name: 'Download kit'});
    await expect(download).toBeInViewport({ratio: 1});
    await expect(page.locator('.mh-overview-column')).toBeAttached();

    // Bounded slot window, one tab stop, loops only on HTML elements and only inside the viewport.
    const shape = await page.evaluate(() => {
      const viewport = document.querySelector<HTMLElement>('[data-gallery-viewport]')!;
      const card = document.querySelector<HTMLElement>('.mh-gallery-card')!;
      const pitch = card.offsetWidth + 18;
      return {
        cards: document.querySelectorAll('.mh-gallery-card').length,
        limit: 2 * (Math.ceil(viewport.clientWidth / pitch) + 3),
        tabStops: document.querySelectorAll('.mh-gallery-open[tabindex="0"]').length,
        nonHtmlTargets: document
          .getAnimations()
          .filter(a => {
            const t = (a.effect as KeyframeEffect | null)?.target;
            return t instanceof Element && t.closest('[data-gallery-viewport]') && !(t instanceof HTMLElement);
          }).length,
        willChangeCards: [...document.querySelectorAll<HTMLElement>('.mh-gallery-card')].filter(
          c => getComputedStyle(c).willChange !== 'auto',
        ).length,
      };
    });
    expect(shape.cards).toBeLessThanOrEqual(shape.limit);
    expect(shape.tabStops).toBe(1);
    expect(shape.nonHtmlTargets).toBe(0);
    expect(shape.willChangeCards).toBe(0);
    await expect.poll(() => runningGalleryAnimations(page)).toBeGreaterThan(0);

    // Pause stops both the rows and every preview loop; the button swaps its label.
    await dock.getByRole('button', {name: 'Pause gallery'}).click();
    await expect(dock.getByRole('button', {name: 'Play gallery'})).toBeVisible();
    await expect.poll(() => runningGalleryAnimations(page)).toBe(0);
    await page.waitForTimeout(700);
    const pausedAt = await rowOffset(page);
    await page.waitForTimeout(500);
    expect(await rowOffset(page)).toBe(pausedAt);

    // Keyboard: the tab stop opens its live demo; nothing in the band animates behind the dialog.
    const firstCard = page.locator('.mh-gallery-open[tabindex="0"]').first();
    const firstId = await firstCard.evaluate(el => el.closest<HTMLElement>('.mh-gallery-card')!.dataset.demoId);
    await firstCard.focus();
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('.mh-gallery-stage')).toHaveAttribute('data-demo-id', firstId!);
    expect(await runningGalleryAnimations(page)).toBe(0);
    expect(
      (await new AxeBuilder({page}).include('dialog[open]').withTags(AXE_TAGS).analyze()).violations,
    ).toEqual([]);

    // Step to the next demo, close, and focus returns to the card of the demo last shown.
    await dialog.getByRole('button', {name: 'Next example'}).click();
    const shownId = await dialog.locator('.mh-gallery-stage').getAttribute('data-demo-id');
    expect(shownId).not.toBe(firstId);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect
      .poll(() =>
        page.evaluate(() => document.activeElement?.closest<HTMLElement>('.mh-gallery-card')?.dataset.demoId),
      )
      .toBe(shownId);

    // Reopen; "Build it with AI" offers the kit download and a prompt pre-filled with this idea.
    await page.keyboard.press('Enter');
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', {name: 'Build it with AI'}).click();
    await expect(page.getByRole('button', {name: 'Copy prompt'})).toBeVisible();
    await page.keyboard.press('Escape');

    // The components popover lists tokens; one opens the catalog and spotlights that specimen.
    await dialog.getByRole('button', {name: /^Components ·/}).click();
    const token = page.locator('.mh-gallery-tokens [role="listitem"]').first();
    await expect(token).toBeVisible();
    const specimenName = (await token.innerText()).trim();
    await token.locator('button, [role="button"]').first().click();
    await expect(dialog).toBeHidden();
    const spotlit = page.locator('.cat-specimen-card.is-spotlit');
    await expect(spotlit).toBeVisible();
    await expect(spotlit).toBeInViewport();
    expect((await spotlit.innerText()).replace(/\s+/g, '')).toContain(specimenName.replace(/\s+/g, ''));

    expect(errors).toEqual([]);
  });

  test('motion settings are chosen in the dock and remembered', async ({page}) => {
    await openStudio(page);
    const dock = page.locator('.mh-gallery-dock');
    // Hold the rows still so the popover is measured against a quiet page.
    await dock.getByRole('button', {name: 'Pause gallery'}).click();
    await dock.getByRole('button', {name: 'Motion settings'}).click();
    const settings = page.locator('[data-gallery-settings]');
    await expect(settings).toBeVisible();
    await expect(settings.getByRole('radio', {name: 'Medium'})).toBeChecked();
    await expect(settings.getByRole('button', {name: 'Restore defaults'})).toBeDisabled();
    await settings.getByRole('radio', {name: 'Fast'}).click();
    await settings.getByRole('radio', {name: 'Keep going'}).click();
    await expect(settings.getByRole('button', {name: 'Restore defaults'})).toBeEnabled();
    await page.keyboard.press('Escape');
    await expect(settings).toBeHidden();

    await openStudio(page);
    await page.locator('.mh-gallery-dock').getByRole('button', {name: 'Motion settings'}).click();
    await expect(settings.getByRole('radio', {name: 'Fast'})).toBeChecked();
    await expect(settings.getByRole('radio', {name: 'Keep going'})).toBeChecked();
  });

  for (const {hover, label, moves} of [
    {hover: 'pause', label: 'stop', moves: false},
    {hover: 'continue', label: 'keep moving', moves: true},
  ] as const) {
    test(`rows ${label} while the pointer rests on a card when hover is "${hover}"`, async ({page}) => {
      await page.addInitScript(
        value => localStorage.setItem('mehan-studio-gallery-motion', value),
        JSON.stringify({speed: 'fast', hover, direction: 'left', cardMotion: true}),
      );
      await openStudio(page, 'id');
      // Moving cards never settle, so point at the center of one fully in view instead of waiting.
      const point = await page.evaluate(() => {
        const vp = document.querySelector('[data-gallery-viewport]')!.getBoundingClientRect();
        const r = [...document.querySelectorAll('.mh-gallery-card')]
          .map(c => c.getBoundingClientRect())
          .find(b => b.left > vp.left + 40 && b.right < vp.right - 40 && b.top >= vp.top)!;
        return {x: r.left + r.width / 2, y: r.top + r.height / 2};
      });
      await page.mouse.move(point.x, point.y);
      await page.mouse.move(point.x + 2, point.y + 2);
      /** True when the rows hold still over a short window. */
      const settled = async () => {
        const before = await rowOffset(page);
        await page.waitForTimeout(300);
        return before === (await rowOffset(page));
      };
      if (moves) {
        // Polled, because frames can stall briefly when the whole suite runs in parallel.
        await page.waitForTimeout(1500);
        await expect.poll(settled, {timeout: 10_000}).toBe(false);
      } else {
        // The brake eases over about two seconds.
        await expect.poll(settled, {timeout: 10_000}).toBe(true);
      }
    });
  }

  test('applies a mood from the dock as one undoable theme change', async ({page}) => {
    test.setTimeout(90_000);
    const errors = collectErrors(page);
    await page.setViewportSize({width: 1366, height: 900});
    await openStudio(page);
    const mood = page.locator('.mh-gallery-dock').getByRole('combobox', {name: 'Mood'});
    const before = (await mood.innerText()).trim();

    await mood.click();
    const listbox = page.getByRole('listbox');
    await expect(listbox).toBeVisible();
    // Let the listbox settle into its final (possibly flipped) position before choosing.
    await page.waitForTimeout(150);
    const options = listbox.getByRole('option');
    const count = await options.count();
    expect(count).toBeGreaterThan(1);
    let target = '';
    for (let i = 0; i < count; i++) {
      const label = (await options.nth(i).innerText()).trim();
      if (label !== before) {
        target = label;
        await options.nth(i).click();
        break;
      }
    }
    expect(target).not.toBe('');
    await expect(mood).toContainText(target);

    await page.locator('body').click({position: {x: 5, y: 880}});
    await page.keyboard.press('ControlOrMeta+z');
    await expect(mood).toContainText(before);
    expect(errors).toEqual([]);
  });

  for (const viewport of [
    {width: 1366, height: 900},
    {width: 1024, height: 620},
  ]) {
    test(`frames every demo as a plate with an even margin or a full-tile screen at ${viewport.width} px`, async ({browser}) => {
      test.setTimeout(150_000);
      const context = await browser.newContext({viewport, reducedMotion: 'reduce'});
      const page = await context.newPage();
      const errors = collectErrors(page);
      await openStudio(page);
      const dock = page.locator('.mh-gallery-dock');
      const total = Number(/(\d+)/.exec(await dock.getByRole('combobox', {name: 'Collection'}).innerText())![1]);
      const seen = new Map<string, string | null>();
      for (let step = 0; step <= total && seen.size < total; step += 1) {
        for (const {id, problem} of await frameReport(page, PLATE_MARGIN)) {
          if (!seen.has(id) || problem) seen.set(id, problem);
        }
        await dock.getByRole('button', {name: 'Next example'}).click();
        await page.waitForTimeout(120);
      }
      expect(seen.size).toBe(total);
      expect([...seen].filter(([, problem]) => problem).map(([id, problem]) => `${id}: ${problem}`)).toEqual([]);
      expect(errors).toEqual([]);
      await context.close();
    });
  }

  test('keeps every preview canvas inside its card in every mood', async ({page}) => {
    test.setTimeout(150_000);
    const errors = collectErrors(page);
    await page.setViewportSize({width: 1366, height: 900});
    await openStudio(page);
    const dock = page.locator('.mh-gallery-dock');
    await dock.getByRole('button', {name: 'Pause gallery'}).click();
    const mood = dock.getByRole('combobox', {name: 'Mood'});
    const current = (await mood.innerText()).trim();
    await mood.click();
    const listbox = page.getByRole('listbox');
    await expect(listbox).toBeVisible();
    const names = (await listbox.getByRole('option').allInnerTexts()).map(s => s.trim());
    await page.keyboard.press('Escape');
    await expect(listbox).toBeHidden();
    expect(names.length).toBeGreaterThan(1);

    const canvasOverflow = () => previewOverflow(page);

    expect(await canvasOverflow(), current).toEqual([]);
    for (const name of names.filter(n => n !== current)) {
      await mood.click();
      await expect(listbox).toBeVisible();
      const option = listbox.getByRole('option', {name, exact: true});
      // Scroll the option into the listbox's own view first, so the click never scrolls the page
      // under a moving band; then let the listbox settle into its final (possibly flipped) position.
      await option.evaluate(el => el.scrollIntoView({block: 'nearest'}));
      await page.waitForTimeout(150);
      await option.click();
      await expect(mood).toContainText(name);
      await page.waitForTimeout(150);
      expect(await canvasOverflow(), name).toEqual([]);
    }
    expect(errors).toEqual([]);
  });

  test('fits a 375 px phone, starts paused for reduced motion and passes axe in dark mode', async ({browser}) => {
    test.setTimeout(120_000);
    const context = await browser.newContext({
      viewport: {width: 375, height: 812},
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    const errors = collectErrors(page);
    await openStudio(page, 'id');

    const dock = page.locator('.mh-gallery-dock');
    await expect(dock.getByRole('button', {name: 'Putar galeri'})).toBeVisible();
    await page.waitForTimeout(600);
    expect(await runningGalleryAnimations(page)).toBe(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    // Demos are laid out on a fixed canvas, so phone-width rules must not change their layout.
    expect(await previewOverflow(page)).toEqual([]);

    await page.locator('.mh-gallery-open[tabindex="0"]').first().click();
    const stage = page.locator('dialog[open] .mh-gallery-stage-inner');
    await expect(stage).toBeVisible();
    const fits = await page.evaluate(() => {
      const dialog = document.querySelector('dialog[open]')!.getBoundingClientRect();
      const inner = document.querySelector('dialog[open] .mh-gallery-stage-inner')!.getBoundingClientRect();
      return inner.left >= dialog.left - 1 && inner.right <= dialog.right + 1;
    });
    expect(fits).toBe(true);
    await page.keyboard.press('Escape');

    await page.locator('.studio-topbar').getByRole('button', {name: /Mode gelap/}).first().click();
    await page.waitForTimeout(300);
    expect(
      (await new AxeBuilder({page}).include('.mh-gallery-band').withTags(AXE_TAGS).analyze()).violations,
    ).toEqual([]);
    await page.screenshot({path: path.join(shotDir, 'gallery-375-dark-id.png')});
    expect(errors).toEqual([]);
    await context.close();
  });
});
