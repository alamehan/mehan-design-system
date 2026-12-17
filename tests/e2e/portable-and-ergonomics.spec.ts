import fs from 'node:fs';
import http from 'node:http';
import type {AddressInfo} from 'node:net';
import os from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import AxeBuilder from '@axe-core/playwright';
import {expect, test} from '@playwright/test';
import {readZipArchive} from '@mehan/portable';

const repoRoot = path.resolve(import.meta.dirname, '../..');
const rootPkg = JSON.parse(
  fs.readFileSync(path.join(repoRoot, 'package.json'), 'utf8'),
) as {version: string};
const releaseDir = path.join(repoRoot, 'release');
const studioFileUrl = pathToFileURL(path.join(repoRoot, 'STUDIO.html')).href;
const shotDir =
  process.env.MEHAN_SHOT_DIR ?? path.join(os.tmpdir(), 'mehan-playwright-shots');

const PORTABLE_SHOWCASE_HTML = `<!doctype html>
<html lang="en" data-theme="light" data-accent="mint">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>SignalMesh Studio — Mehan Portable Parity Proof</title>
  <link rel="stylesheet" href="/mehan-fonts.css" />
  <link rel="stylesheet" href="/mehan-portable.css" />
</head>
<body>
  <div class="mh-studio-shell">
    <header class="mh-studio-topbar">
      <div class="mh-row">
        <button type="button" class="mh-panel-toggle" data-mh-panel-toggle="start-rail" aria-label="Toggle explorer rail" aria-expanded="true">☰</button>
        <span class="mh-icon-tile" data-size="sm" data-motion="hover" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/><circle cx="17" cy="7" r="3"/></svg>
        </span>
        <strong class="mh-h3">SignalMesh Workbench</strong>
      </div>
      <div class="mh-row">
        <div class="mh-seg" role="radiogroup" aria-label="View mode">
          <button type="button" role="radio" aria-checked="true" class="is-active">Live</button>
          <button type="button" role="radio" aria-checked="false">History</button>
        </div>
        <button type="button" class="mh-icon-btn is-ghost" data-mh-theme-toggle aria-label="Toggle color mode">◐</button>
        <button type="button" id="open-delete-btn" class="mh-btn mh-btn-danger mh-btn-sm" data-mh-modal-open="delete-dlg">Delete key</button>
      </div>
    </header>

    <div class="mh-studio-body">
      <aside id="start-rail" class="mh-studio-rail" aria-label="Pipelines">
        <div class="mh-tray">
          <span class="mh-label">Topology</span>
          <div class="mh-choice-tiles" data-cols="1" role="radiogroup" aria-label="Topology layout">
            <button type="button" role="radio" aria-checked="true" class="mh-choice is-active">
              <span class="mh-choice-visual">
                <svg class="mh-visual-tile" viewBox="0 0 88 44"><rect x="8" y="7" width="22" height="30" rx="4" fill="currentColor" opacity=".22" stroke="currentColor" stroke-width="1.4"/><rect x="35" y="7" width="45" height="30" rx="4" fill="currentColor" opacity=".11" stroke="currentColor" stroke-width="1.4"/></svg>
              </span>
              <span class="mh-choice-title">Split workbench</span>
            </button>
            <button type="button" role="radio" aria-checked="false" class="mh-choice">
              <span class="mh-material-gem" style="--mh-gem:#0d9468"></span>
              <span class="mh-choice-title">Canvas stage</span>
            </button>
          </div>
        </div>
      </aside>

      <main class="mh-studio-stage">
        <div class="mh-card">
          <div class="mh-empty">
            <div class="mh-empty-scene" data-mh-empty-scene="workbench"></div>
            <h2 class="mh-h2">No active pipelines yet</h2>
            <p class="mh-muted">Create your first telemetry pipeline or load a starter sample below.</p>
            <div class="mh-empty-actions">
              <button type="button" class="mh-btn mh-btn-primary" onclick="window.mhToast('Pipeline initialized')">Create pipeline</button>
              <div class="mh-split">
                <button type="button" class="mh-btn mh-btn-secondary">Load sample</button>
                <button type="button" class="mh-btn mh-btn-secondary" data-mh-split-trigger aria-label="More samples" aria-expanded="false">▾</button>
                <div class="mh-split-menu" hidden>
                  <button type="button" class="mh-split-item">Load edge latency sample</button>
                  <button type="button" class="mh-split-item">Load billing queue sample</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>

    <footer class="mh-studio-statusbar">
      <span class="mh-mono">ap-southeast-1 · 14ms</span>
      <span class="mh-muted">Mehan Portable v1.3</span>
    </footer>
  </div>

  <dialog id="delete-dlg" class="mh-modal" role="alertdialog" aria-labelledby="del-title" aria-describedby="del-desc">
    <div class="mh-scroll-body">
      <div data-mh-vignette="delete"></div>
      <div class="mh-modal-body">
        <h2 id="del-title" class="mh-h2">Delete production key?</h2>
        <p id="del-desc" class="mh-muted">Connected edge workers will stop authenticating immediately. This action cannot be undone.</p>
      </div>
    </div>
    <div class="mh-modal-footer">
      <button type="button" id="cancel-delete-btn" class="mh-btn mh-btn-ghost" data-mh-modal-close>Cancel</button>
      <button type="button" class="mh-btn mh-btn-danger" data-mh-modal-close>Delete production key</button>
    </div>
  </dialog>

  <script src="/mehan-portable.js"></script>
</body>
</html>`;

test.describe('Mehan v1.3 — Portable 1:1 Parity, Custom Listbox, Mobile Containment, PKZIP Offline Font Slices, 2.5D Hydration & Modal Isolation', () => {
  test('renders Portable HTML with real WOFF2 fonts, standalone data-accent, 2.5D scenes/vignettes, roving radio keys, alertdialog guard, 100dvh StudioShell & 0 axe violations', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    fs.mkdirSync(shotDir, {recursive: true});
    const errors: string[] = [];
    page.on('pageerror', err => errors.push(err.message));
    page.on('console', msg => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    const mimeTypes: Record<string, string> = {
      '.html': 'text/html; charset=utf-8',
      '.css': 'text/css; charset=utf-8',
      '.js': 'application/javascript; charset=utf-8',
      '.woff2': 'font/woff2',
      '.svg': 'image/svg+xml',
    };

    const server = http.createServer((req, res) => {
      const reqPath = (req.url ?? '/').split('?')[0];
      if (reqPath === '/favicon.ico') {
        res.writeHead(204);
        res.end();
        return;
      }
      if (reqPath === '/' || reqPath === '/portable.html') {
        res.writeHead(200, {'Content-Type': mimeTypes['.html']});
        res.end(PORTABLE_SHOWCASE_HTML);
        return;
      }
      const safeRel = path.normalize(reqPath).replace(/^(\.\.[/\\])+/, '');
      const filePath = path.join(releaseDir, safeRel);
      if (
        !filePath.startsWith(releaseDir) ||
        !fs.existsSync(filePath) ||
        fs.statSync(filePath).isDirectory()
      ) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, {
        'Content-Type': mimeTypes[ext] ?? 'application/octet-stream',
      });
      res.end(fs.readFileSync(filePath));
    });

    await new Promise<void>(resolve => server.listen(0, '127.0.0.1', () => resolve()));
    const {port} = server.address() as AddressInfo;
    const baseUrl = `http://127.0.0.1:${port}`;

    try {
      await page.setViewportSize({width: 1366, height: 900});
      await page.goto(`${baseUrl}/portable.html`, {waitUntil: 'networkidle'});

      // 1. Verify bundled WOFF2 fonts loaded, standalone data-accent="mint" applied without data-atmosphere,
      // 2.5D EmptyScene hydrated, 0px outer StudioShell scroll, and MehanPortable.audit() === ok!
      const initialCheck = await page.evaluate(async () => {
        await document.fonts.ready;
        const accent = getComputedStyle(document.documentElement)
          .getPropertyValue('--mh-accent')
          .trim()
          .toLowerCase();
        const emptySvgCount = document.querySelectorAll(
          '[data-mh-empty-scene="workbench"] svg',
        ).length;
        const vignetteSvgCount = document.querySelectorAll(
          '[data-mh-vignette="delete"] svg',
        ).length;
        const outerScrollDelta =
          document.documentElement.scrollHeight - window.innerHeight;
        const auditReport = (
          window as unknown as {
            MehanPortable: {audit: () => {ok: boolean; issues: string[]}};
          }
        ).MehanPortable.audit();
        return {
          bricolage: document.fonts.check('600 18px "Bricolage Grotesque"'),
          figtree: document.fonts.check('400 14px "Figtree"'),
          accent,
          emptySvgCount,
          vignetteSvgCount,
          outerScrollDelta,
          auditReport,
        };
      });

      expect(initialCheck.bricolage).toBe(true);
      expect(initialCheck.figtree).toBe(true);
      expect(initialCheck.accent).not.toBe('#2563eb'); // Mint accent active without data-atmosphere!
      expect(initialCheck.emptySvgCount).toBe(1);
      expect(initialCheck.vignetteSvgCount).toBe(1);
      expect(initialCheck.outerScrollDelta).toBeLessThanOrEqual(1);
      expect(initialCheck.auditReport).toEqual({ok: true, issues: []});

      await page.screenshot({
        path: path.join(shotDir, 'portable-v1-1-studio-light-1366.png'),
        fullPage: false,
      });
      expect(
        (
          await new AxeBuilder({page})
            .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
            .analyze()
        ).violations,
      ).toEqual([]);

      // 2. Verify keyboard arrow roving on .mh-choice-tiles (role="radio" + aria-checked, zero aria-selected)
      const firstChoice = page
        .getByRole('radiogroup', {name: 'Topology layout'})
        .getByRole('radio', {name: 'Split workbench'});
      const secondChoice = page
        .getByRole('radiogroup', {name: 'Topology layout'})
        .getByRole('radio', {name: 'Canvas stage'});
      await firstChoice.focus();
      await page.keyboard.press('ArrowDown');
      await expect(secondChoice).toHaveAttribute('aria-checked', 'true');
      await expect(firstChoice).toHaveAttribute('aria-checked', 'false');

      // 3. Role-based alertdialog guard: focuses Cancel first, ignores backdrop click, restores opener focus on Escape!
      const opener = page.locator('#open-delete-btn');
      await opener.click();
      const dialog = page.locator('#delete-dlg');
      await expect(dialog).toBeVisible();
      await expect(page.locator('#cancel-delete-btn')).toBeFocused();
      await page.screenshot({
        path: path.join(shotDir, 'portable-v1-1-alertdialog-vignette-1366.png'),
        fullPage: false,
      });

      // Click outside dialog bounds (backdrop at 10, 10) -> alertdialog MUST stay open!
      await page.mouse.click(10, 10);
      await expect(dialog).toBeVisible();

      // Press Escape -> closes and restores focus to opener button!
      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
      await expect(opener).toBeFocused();

      // 4. Switch to Dark mode + Cacao atmosphere -> verify orthogonal [cacao x mint] contrast passes WCAG 2.2 AA
      await page.evaluate(() => {
        document.documentElement.setAttribute('data-atmosphere', 'cacao');
      });
      await page.getByRole('button', {name: 'Toggle color mode'}).click();
      await page.waitForTimeout(120);
      await page.screenshot({
        path: path.join(shotDir, 'portable-v1-1-cacao-mint-dark-1366.png'),
        fullPage: false,
      });
      expect(
        (
          await new AxeBuilder({page})
            .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
            .analyze()
        ).violations,
      ).toEqual([]);

      // 5. Verify 200% zoom compact height (1366x500) & Mobile 375x812 release cleanly with 0px horizontal overflow
      await page.setViewportSize({width: 1366, height: 500});
      await page.waitForTimeout(80);
      const compactHeightStyle = await page.evaluate(
        () => getComputedStyle(document.querySelector('.mh-studio-shell')!).height,
      );
      expect(compactHeightStyle).not.toBe('500px');

      await page.setViewportSize({width: 375, height: 812});
      await page.waitForTimeout(100);
      const mobileMetrics = await page.evaluate(() => {
        const topbarH =
          document.querySelector<HTMLElement>('.mh-studio-topbar')?.getBoundingClientRect()
            .height ?? 0;
        const overflow = document.documentElement.scrollWidth - window.innerWidth;
        return {topbarH, overflow};
      });
      expect(mobileMetrics.topbarH).toBeLessThanOrEqual(240);
      expect(mobileMetrics.overflow).toBeLessThanOrEqual(1);
      await page.screenshot({
        path: path.join(shotDir, 'portable-v1-1-mobile-375.png'),
        fullPage: false,
      });

      expect(errors).toEqual([]);
    } finally {
      server.closeAllConnections?.();
      await new Promise<void>(resolve => server.close(() => resolve()));
    }
  });

  test('renders examples/reference-single-file.html from mehan-portable-kit.zip with 0 audit/axe issues and verifies Closed-Vocabulary MehanPortable.audit() diagnostics', async ({
    page,
  }) => {
    test.setTimeout(90_000);
    const errors: string[] = [];
    page.on('pageerror', err => errors.push(err.message));
    page.on('console', msg => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    const zipBytes = new Uint8Array(
      fs.readFileSync(path.join(releaseDir, 'mehan-portable-kit.zip')),
    );
    const entries = readZipArchive(zipBytes);
    const refEntry = entries.find(
      e => e.path === 'examples/reference-single-file.html',
    );
    expect(refEntry).toBeDefined();
    const refHtml = new TextDecoder().decode(refEntry!.data);

    await page.setViewportSize({width: 1366, height: 900});
    await page.setContent(refHtml, {waitUntil: 'load'});

    // 1. Golden reference single-file HTML passes audit() + WCAG 2.2 AA with 0 issues
    const refAudit = await page.evaluate(() => {
      const runtime = (
        window as unknown as {
          MehanPortable: {
            version: string;
            knownClasses: string[];
            audit: () => {ok: boolean; issues: string[]};
          };
        }
      ).MehanPortable;
      return {
        version: runtime.version,
        knownCount: runtime.knownClasses.length,
        report: runtime.audit(),
        resetVignetteSvgCount: document.querySelectorAll('[data-mh-vignette="reset"] svg')
          .length,
      };
    });
    expect(refAudit.version).toBe(rootPkg.version);
    expect(refAudit.knownCount).toBeGreaterThanOrEqual(130);
    expect(refAudit.report).toEqual({ok: true, issues: []});
    expect(refAudit.resetVignetteSvgCount).toBe(1);

    // 1a. Verify live Reward-early-punish-late drawer validation (.mh-field-error + aria-invalid)
    await page.locator('[data-mh-drawer-open="create-check-drawer"]').click();
    await expect(page.locator('#new-gate-title-err')).toBeHidden();
    await page.locator('#btn-save-gate').click();
    await expect(page.locator('#new-gate-title-err')).toBeVisible();
    await expect(page.locator('#new-gate-title')).toHaveAttribute('aria-invalid', 'true');
    await page.locator('#new-gate-title').fill('Zero-downtime index check');
    await expect(page.locator('#new-gate-title-err')).toBeHidden();
    await expect(page.locator('#new-gate-title')).not.toHaveAttribute('aria-invalid', 'true');
    await page.locator('#create-check-drawer [data-mh-drawer-close]').first().click();
    expect(
      (
        await new AxeBuilder({page})
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
          .analyze()
      ).violations,
    ).toEqual([]);

    // 1a-dark. Verify Dark mode primary button & icon-tile ink stays white (#ffffff) with 0 axe contrast issues,
    // and verify compact (32px) / standard (36px) / comfortable (42px) density attribute switching works cleanly!
    await page.locator('[data-mh-theme-toggle]').click();
    const darkPrimaryInk = await page.evaluate(() => {
      const btn = document.querySelector<HTMLElement>('.mh-btn-primary');
      const tile = document.querySelector<HTMLElement>('.mh-icon-tile');
      return {
        theme: document.documentElement.dataset.theme,
        btnColor: btn ? getComputedStyle(btn).color : '',
        tileColor: tile ? getComputedStyle(tile).color : '',
      };
    });
    expect(darkPrimaryInk).toEqual({
      theme: 'dark',
      btnColor: 'rgb(255, 255, 255)',
      tileColor: 'rgb(255, 255, 255)',
    });
    expect(
      (
        await new AxeBuilder({page})
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
          .analyze()
      ).violations,
    ).toEqual([]);
    const densityHeights = await page.evaluate(() => {
      const html = document.documentElement;
      const prev = html.dataset.density ?? 'standard';
      const smBtn = document.querySelector<HTMLElement>('.mh-btn-primary.mh-btn-sm');
      const mdCtrl = document.querySelector<HTMLElement>('.mh-select-trigger');
      const measure = (d: string) => {
        html.dataset.density = d;
        return {
          sm: smBtn ? Math.round(smBtn.getBoundingClientRect().height) : 0,
          md: mdCtrl ? Math.round(mdCtrl.getBoundingClientRect().height) : 0,
        };
      };
      const out = {
        compact: measure('compact'),
        standard: measure('standard'),
        comfortable: measure('comfortable'),
      };
      html.dataset.density = prev;
      return out;
    });
    expect(densityHeights).toEqual({
      compact: {sm: 28, md: 32},
      standard: {sm: 32, md: 36},
      comfortable: {sm: 38, md: 42},
    });
    await page.locator('[data-mh-theme-toggle]').click();

    // 1b. Verify custom tactile .mh-select floating Listbox hydration, <label for> click,
    // keyboard ArrowDown+Enter selection, bubbling change event, and dynamic <option> MutationObserver sync!
    const regionSelectCheck = await page.evaluate(() => {
      const sel = document.getElementById('region-select') as HTMLSelectElement | null;
      const wrap = sel?.closest('.mh-select-wrap');
      const trigger = wrap?.querySelector<HTMLButtonElement>('.mh-select-trigger');
      const lbId = trigger?.getAttribute('aria-controls') ?? '';
      const lb = lbId ? document.getElementById(lbId) : null;
      let changeCount = 0;
      sel?.addEventListener('change', () => {
        changeCount += 1;
        (window as unknown as {__mhSelectChanges?: number}).__mhSelectChanges = changeCount;
      });
      return {
        isNativeHidden: sel ? getComputedStyle(sel).display === 'none' : false,
        role: trigger?.getAttribute('role'),
        hasListbox: lb?.getAttribute('role') === 'listbox',
        initialValue: sel?.value,
      };
    });
    expect(regionSelectCheck).toEqual({
      isNativeHidden: true,
      role: 'combobox',
      hasListbox: true,
      initialValue: 'ap-southeast',
    });

    await page.locator('label[for="region-select"]').click();
    const regionTrigger = page.locator('#region-select').locator('..').locator('.mh-select-trigger');
    await expect(regionTrigger).toHaveAttribute('aria-expanded', 'true');
    // Clicking the same <label for> while open toggles the listbox closed cleanly
    await page.locator('label[for="region-select"]').click();
    await expect(regionTrigger).toHaveAttribute('aria-expanded', 'false');
    // Re-open via <label for>, screenshot, and pick Europe Central via keyboard
    await page.locator('label[for="region-select"]').click();
    await expect(regionTrigger).toHaveAttribute('aria-expanded', 'true');
    await page.screenshot({
      path: path.join(shotDir, 'portable-v1-3-select-listbox-desktop-1366.png'),
      fullPage: false,
    });
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(regionTrigger).toHaveAttribute('aria-expanded', 'false');
    const afterSelect = await page.evaluate(() => ({
      value: (document.getElementById('region-select') as HTMLSelectElement).value,
      changes: (window as unknown as {__mhSelectChanges?: number}).__mhSelectChanges ?? 0,
    }));
    expect(afterSelect).toEqual({value: 'eu-central', changes: 1});

    // Dynamic JS <option> mutation syncs via MutationObserver automatically
    await page.evaluate(() => {
      const sel = document.getElementById('region-select') as HTMLSelectElement;
      const opt = document.createElement('option');
      opt.value = 'sa-east';
      opt.textContent = 'South America';
      sel.appendChild(opt);
    });
    await page.waitForTimeout(80);
    await regionTrigger.click();
    await expect(page.getByRole('option', {name: 'South America'})).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(regionTrigger).toHaveAttribute('aria-expanded', 'false');

    // 1c. Verify Top-Layer <dialog class="mh-drawer"> .mh-select Listbox & Escape isolation!
    // Opening .mh-select inside <dialog> teleports listbox into the open <dialog>;
    // pressing Escape closes ONLY the listbox while keeping the parent <dialog> open!
    await page.getByRole('button', {name: 'New check'}).click();
    const drawer = page.locator('#create-check-drawer');
    await expect(drawer).toBeVisible();
    const drawerSelectTrigger = drawer.locator('.mh-select-trigger').first();
    await drawerSelectTrigger.click();
    await expect(drawerSelectTrigger).toHaveAttribute('aria-expanded', 'true');
    const drawerListboxParentTag = await page.evaluate(() => {
      const trig = document.querySelector('#create-check-drawer .mh-select-trigger');
      const lb = document.getElementById(trig?.getAttribute('aria-controls') ?? '');
      return lb?.parentElement?.tagName.toLowerCase() ?? '';
    });
    expect(drawerListboxParentTag).toBe('dialog');
    await page.screenshot({
      path: path.join(shotDir, 'portable-v1-3-dialog-select-listbox-1366.png'),
      fullPage: false,
    });
    await page.keyboard.press('Escape');
    await expect(drawerSelectTrigger).toHaveAttribute('aria-expanded', 'false');
    await expect(drawer).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();

    // 2. Verify mobile 360x780 & 375x812 containment (long status .mh-badge wraps cleanly with 0px outer & inner card overflow, Light & Dark + axe)
    await page.setViewportSize({width: 360, height: 780});
    await page.waitForTimeout(100);
    const mobile360Metrics = await page.evaluate(() => {
      const outerOverflow = document.documentElement.scrollWidth - window.innerWidth;
      const badge = document.getElementById('canary-status-badge');
      const card = badge?.closest('.mh-card');
      const bRect = badge?.getBoundingClientRect();
      const cRect = card?.getBoundingClientRect();
      const badgeInnerOverflow =
        bRect && cRect ? Math.max(0, bRect.right - cRect.right) : 999;
      const auditReport = (
        window as unknown as {
          MehanPortable: {audit: () => {ok: boolean; issues: string[]}};
        }
      ).MehanPortable.audit();
      return {
        outerOverflow,
        badgeInnerOverflow,
        badgeWhiteSpace: badge ? getComputedStyle(badge).whiteSpace : '',
        auditReport,
      };
    });
    expect(mobile360Metrics.outerOverflow).toBeLessThanOrEqual(1);
    expect(mobile360Metrics.badgeInnerOverflow).toBeLessThanOrEqual(2);
    expect(mobile360Metrics.badgeWhiteSpace).toBe('normal');
    expect(mobile360Metrics.auditReport).toEqual({ok: true, issues: []});
    await page.screenshot({
      path: path.join(shotDir, 'portable-v1-3-mobile-360-light.png'),
      fullPage: false,
    });
    expect(
      (
        await new AxeBuilder({page})
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
          .analyze()
      ).violations,
    ).toEqual([]);

    // Switch mobile 360x780 to Dark mode and verify axe + zero overflow
    await page.getByRole('button', {name: 'Toggle color mode'}).click();
    await page.waitForTimeout(100);
    await page.screenshot({
      path: path.join(shotDir, 'portable-v1-3-mobile-360-dark.png'),
      fullPage: false,
    });
    expect(
      (
        await new AxeBuilder({page})
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
          .analyze()
      ).violations,
    ).toEqual([]);

    // Verify viewport-clamped .mh-split-menu never clips past left or right viewport edge on 360px mobile
    await page.evaluate(() => {
      document.getElementById('search-input')?.dispatchEvent(new Event('input', {bubbles: true}));
      const input = document.getElementById('search-input') as HTMLInputElement;
      input.value = '___no-match___';
      input.dispatchEvent(new Event('input', {bubbles: true}));
    });
    await page.locator('[data-mh-split-trigger]').click();
    await page.waitForTimeout(60);
    const splitClamp = await page.evaluate(() => {
      const menu = document.querySelector<HTMLElement>('.mh-split-menu');
      const r = menu?.getBoundingClientRect();
      return r
        ? {left: r.left, right: r.right, vw: window.innerWidth}
        : {left: -99, right: 9999, vw: window.innerWidth};
    });
    expect(splitClamp.left).toBeGreaterThanOrEqual(11);
    expect(splitClamp.right).toBeLessThanOrEqual(splitClamp.vw - 11);
    await page.keyboard.press('Escape');

    // 3. Inject intentional violations (ghost class, illegal aria-selected, alertdialog close X & missing vignette,
    // raw <details>/<progress>/<table>, >1 primary CTA in modal footer, >2 controls in empty-actions,
    // blank free-text input missing placeholder, lazy placeholder, vague "Submit" button, bare "Simpan" in create modal)
    // and prove `audit()` catches every single one while passing an explicit `data-mh-custom` widget!
    const caughtViolations = await page.evaluate(() => {
      const sandbox = document.createElement('div');
      sandbox.innerHTML = [
        '<div class="mh-flex-gap-4"></div>',
        '<div class="mh-seg"><button type="button" aria-selected="true">Bad</button></div>',
        '<dialog class="mh-modal" role="alertdialog"><div class="mh-modal-header"><button type="button" class="mh-icon-btn" data-mh-modal-close>X</button></div></dialog>',
        '<details><summary>Raw details</summary>Body</details>',
        '<progress value="40" max="100"></progress>',
        '<table><tr><td>Bare table</td></tr></table>',
        '<div class="mh-modal-footer"><button type="button" class="mh-btn mh-btn-primary">A</button><button type="button" class="mh-btn mh-btn-primary">B</button></div>',
        '<div class="mh-empty-actions"><button type="button" class="mh-btn mh-btn-primary">1</button><button type="button" class="mh-btn mh-btn-secondary">2</button><button type="button" class="mh-btn mh-btn-ghost">3</button></div>',
        '<label class="mh-field"><span class="mh-label">Nama lengkap</span><input class="mh-input" /></label>',
        '<label class="mh-field"><span class="mh-label">Email kerja</span><input class="mh-input" placeholder="Masukkan email kerja" /></label>',
        '<button type="button" class="mh-btn mh-btn-primary">Submit</button>',
        '<dialog class="mh-modal"><div class="mh-modal-header"><strong class="mh-h3">Tambah karyawan</strong></div><div class="mh-modal-footer"><button type="button" class="mh-btn mh-btn-primary">Simpan</button></div></dialog>',
      ].join('');
      document.body.appendChild(sandbox);
      const runtime = (
        window as unknown as {
          MehanPortable: {
            hydrate: (root?: Element) => void;
            audit: (root?: Element) => {ok: boolean; issues: string[]};
          };
        }
      ).MehanPortable;
      runtime.hydrate(sandbox);
      const report = runtime.audit(sandbox);
      sandbox.remove();

      const okBox = document.createElement('div');
      okBox.innerHTML =
        '<div data-mh-custom="timeline-widget"><button type="button" style="border:1px solid var(--mh-line);background:var(--mh-surface);color:var(--mh-ink)">Pin</button></div>';
      document.body.appendChild(okBox);
      const okReport = runtime.audit(okBox);
      okBox.remove();
      return {report, okReport};
    });
    expect(caughtViolations.report.ok).toBe(false);
    expect(
      caughtViolations.report.issues.some(msg => msg.includes('.mh-flex-gap-4')),
    ).toBe(true);
    expect(
      caughtViolations.report.issues.some(msg =>
        msg.includes('Illegal aria-selected'),
      ),
    ).toBe(true);
    expect(
      caughtViolations.report.issues.some(msg =>
        msg.includes('Consequence alertdialog must not render'),
      ),
    ).toBe(true);
    expect(
      caughtViolations.report.issues.some(msg =>
        msg.includes('missing [data-mh-vignette'),
      ),
    ).toBe(true);
    expect(
      caughtViolations.report.issues.some(msg => msg.includes('<details>')),
    ).toBe(true);
    expect(
      caughtViolations.report.issues.some(msg => msg.includes('<progress>')),
    ).toBe(true);
    expect(
      caughtViolations.report.issues.some(msg => msg.includes('<table>')),
    ).toBe(true);
    expect(
      caughtViolations.report.issues.some(msg => msg.includes('primary CTA')),
    ).toBe(true);
    expect(
      caughtViolations.report.issues.some(msg => msg.includes('top-level controls')),
    ).toBe(true);
    expect(
      caughtViolations.report.issues.some(msg =>
        msg.includes('missing a concrete example placeholder'),
      ),
    ).toBe(true);
    expect(
      caughtViolations.report.issues.some(msg =>
        msg.includes('Lazy placeholder'),
      ),
    ).toBe(true);
    expect(
      caughtViolations.report.issues.some(msg =>
        msg.includes('Vague button label "Submit"'),
      ),
    ).toBe(true);
    expect(
      caughtViolations.report.issues.some(msg =>
        msg.includes('Creation dialog ("Tambah karyawan") uses bare "Simpan" CTA'),
      ),
    ).toBe(true);
    expect(caughtViolations.okReport).toEqual({ok: true, issues: []});

    expect(errors).toEqual([]);
  });

  test('enforces modal shortcut isolation in STUDIO.html, verifies offline file:// ZIP WOFF2 latin vs latin-ext slice integrity, and exercises StudioShell, ChoiceTiles, EmptyScene & ConfirmDialog specimens', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    fs.mkdirSync(shotDir, {recursive: true});
    const errors: string[] = [];
    page.on('pageerror', err => errors.push(err.message));
    page.on('console', msg => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.setViewportSize({width: 1366, height: 900});
    await page.goto(studioFileUrl, {waitUntil: 'load'});
    await page.getByText('EN', {exact: true}).click();

    // 0. Verify live offline `file://` STUDIO.html `.zip` export preserves BOTH `latin` and `latin-ext` WOFF2 slices with valid `wOF2` magic headers!
    const [zipDownload] = await Promise.all([
      page.waitForEvent('download'),
      page
        .getByRole('button', {name: /Download Kit \(\.zip\)/})
        .first()
        .click(),
    ]);
    const tmpZipPath = path.join(shotDir, 'offline-studio-verified-kit.zip');
    await zipDownload.saveAs(tmpZipPath);
    const zipEntries = readZipArchive(new Uint8Array(fs.readFileSync(tmpZipPath)));
    fs.rmSync(tmpZipPath, {force: true});
    const bricolageLatin = zipEntries.find(
      e => e.path === 'mehan/fonts/bricolage-grotesque-latin-opsz-normal.woff2',
    );
    const bricolageLatinExt = zipEntries.find(
      e =>
        e.path === 'mehan/fonts/bricolage-grotesque-latin-ext-opsz-normal.woff2',
    );
    expect(bricolageLatin).toBeDefined();
    expect(bricolageLatinExt).toBeDefined();
    expect(bricolageLatin!.data.byteLength).toBeGreaterThan(60_000);
    expect(bricolageLatinExt!.data.byteLength).toBeLessThan(45_000);
    for (const fontEntry of zipEntries.filter(e => e.path.endsWith('.woff2'))) {
      expect(Array.from(fontEntry.data.slice(0, 4))).toEqual([
        0x77, 0x4f, 0x46, 0x32,
      ]);
    }

    // 1. Open `?` ShortcutSheet on Overview tab, blur filter input, press `/` -> background tab MUST stay Overview!
    await expect(
      page.locator('.studio-topbar').getByRole('tab', {name: 'Overview'}),
    ).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('?');
    await expect(page.getByText('Studio keyboard shortcuts')).toBeVisible();
    // Focus the modal heading/close area (outside text input) and press `/`
    await page.getByText('Studio keyboard shortcuts').click();
    await page.keyboard.press('/');
    await expect(
      page.locator('.studio-topbar').getByRole('tab', {name: 'Overview'}),
    ).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('Escape');
    await expect(page.getByText('Studio keyboard shortcuts')).toBeHidden();

    // 2. Inspect new v1.1 specimens in Components catalog
    await page
      .locator('.studio-topbar')
      .getByRole('tab', {name: 'Components'})
      .click();

    // Layout -> StudioShell (verify strictly single start/end PanelToggleButtons, zero duplicates!)
    const studioCard = page.locator('[data-component="studio-shell"]');
    await expect(studioCard).toBeVisible();
    await expect(
      studioCard.locator('.mehan-studio-topbar button'),
    ).toHaveCount(2);
    await studioCard.getByRole('button', {name: 'Hide Layers'}).click();
    await expect(
      studioCard.getByRole('button', {name: 'Show Layers'}),
    ).toBeVisible();
    await studioCard.getByRole('button', {name: 'Show Layers'}).click();

    // Form Controls -> ChoiceTiles
    await page
      .locator('.cat-sidebar .cat-nav-btn', {hasText: 'Form Controls'})
      .click();
    const choiceCard = page.locator('[data-component="choice-tiles"]');
    await choiceCard.scrollIntoViewIfNeeded();
    await choiceCard.getByRole('radio', {name: /Canvas stage/}).click();
    await expect(
      choiceCard.getByRole('radio', {name: /Canvas stage/}),
    ).toHaveAttribute('aria-checked', 'true');
    await page.screenshot({
      path: path.join(shotDir, 'studio-v1-1-choicetiles-1366.png'),
      fullPage: false,
    });

    // Content -> EmptyScene & IconTile
    await page
      .locator('.cat-sidebar .cat-nav-btn', {hasText: 'Content'})
      .click();
    const emptyCard = page.locator('[data-component="empty-scene"]');
    await emptyCard.scrollIntoViewIfNeeded();
    await expect(emptyCard.locator('.mehan-empty-scene svg')).toHaveCount(1);
    await page.screenshot({
      path: path.join(shotDir, 'studio-v1-1-empty-scene-1366.png'),
      fullPage: false,
    });

    // Overlay -> ModalVignette & ConfirmDialog
    await page
      .locator('.cat-sidebar .cat-nav-btn', {hasText: 'Overlay'})
      .click();
    const vignetteCard = page.locator('[data-component="modal-vignette"]');
    await vignetteCard.scrollIntoViewIfNeeded();
    await vignetteCard.getByRole('button', {name: 'Open ConfirmDialog'}).click();
    await expect(page.getByRole('alertdialog')).toBeVisible();
    await page.waitForTimeout(240);
    await page.screenshot({
      path: path.join(shotDir, 'studio-v1-1-confirm-dialog-1366.png'),
      fullPage: false,
    });
    await page.keyboard.press('Escape');
    await expect(page.getByRole('alertdialog')).toBeHidden();

    expect(errors).toEqual([]);
  });

  test('verifies 3-Door Quickstart ChoiceTiles, SplitButton clamping, manifest & bilingual parity across Desktop and Mobile 360px', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', err => errors.push(err.message));
    page.on('console', msg => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    const assertQuickstartClean = async (viewportW: number) => {
      const audit = await page.evaluate(vw => {
        const card = document.querySelector<HTMLElement>('.mh-quickstart-card');
        const tiles = Array.from(
          document.querySelectorAll<HTMLElement>('.mh-qs-doors .mehan-choice-tile'),
        );
        const heads = Array.from(
          document.querySelectorAll<HTMLElement>('.mh-qs-doors .mehan-choice-head'),
        );
        const badges = Array.from(
          document.querySelectorAll<HTMLElement>('.mh-qs-doors .mehan-choice-badge'),
        );
        const manifestCodes = Array.from(
          document.querySelectorAll<HTMLElement>('.mh-qs-manifest code'),
        );
        const cardRect = card?.getBoundingClientRect();
        const maxTileOverflow = Math.max(
          0,
          ...tiles.map(el => el.scrollWidth - el.clientWidth),
          ...heads.map(el => el.scrollWidth - el.clientWidth),
          ...badges.map(el => el.scrollWidth - el.clientWidth),
          ...manifestCodes.map(el => el.scrollWidth - el.clientWidth),
        );
        return {
          pageOverflow:
            document.documentElement.scrollWidth -
            document.documentElement.clientWidth,
          cardOverflow: card ? getComputedStyle(card).overflow : '',
          cardExceedsViewport: cardRect ? cardRect.right > vw + 1 : false,
          tileCount: tiles.length,
          maxTileOverflow,
        };
      }, viewportW);
      expect(audit.pageOverflow).toBeLessThanOrEqual(0);
      expect(audit.cardOverflow).toBe('visible');
      expect(audit.cardExceedsViewport).toBe(false);
      expect(audit.tileCount).toBe(3);
      expect(audit.maxTileOverflow).toBeLessThanOrEqual(1);
    };

    // 1. Desktop 1366x900 — Indonesian (default) Light
    await page.setViewportSize({width: 1366, height: 900});
    await page.goto(studioFileUrl, {waitUntil: 'load'});

    const quickstartCard = page.locator('.mh-quickstart-card');
    await quickstartCard.scrollIntoViewIfNeeded();
    await assertQuickstartClean(1366);

    // Door 1: verify 5-file manifest + SplitButton localized menu without English "options" leak
    await expect(quickstartCard.locator('.mh-qs-manifest-row')).toHaveCount(5);
    const aiSplitTrigger = quickstartCard.getByRole('button', {
      name: '2. Salin Prompt Chat AI — Alternatif tanpa ZIP',
    });
    await aiSplitTrigger.click();
    const aiMenu = quickstartCard.getByRole('menu', {
      name: '2. Salin Prompt Chat AI — Alternatif tanpa ZIP',
    });
    await expect(aiMenu).toBeVisible();
    await expect(aiMenu.getByRole('menuitem')).toHaveCount(2);
    const aiMenuRect = await aiMenu.boundingBox();
    expect(aiMenuRect).not.toBeNull();
    expect(aiMenuRect!.x).toBeGreaterThanOrEqual(0);
    expect(aiMenuRect!.x + aiMenuRect!.width).toBeLessThanOrEqual(1366);
    // WAI-ARIA APG: Tab closes open SplitButton menu cleanly
    await page.keyboard.press('Tab');
    await expect(aiMenu).toBeHidden();

    // Primary click on 2. Salin Prompt Chat AI also closes open menu & shows toast feedback
    await aiSplitTrigger.click();
    await expect(aiMenu).toBeVisible();
    await quickstartCard
      .getByRole('button', {name: '2. Salin Prompt Chat AI', exact: true})
      .click();
    await expect(aiMenu).toBeHidden();

    // Door 2 via keyboard ArrowRight on ChoiceTiles: verify 2-item SplitButton + localized ID comments
    const doorAiRadio = quickstartCard.getByRole('radio', {name: /Chat AI Web/});
    await doorAiRadio.focus();
    await page.keyboard.press('ArrowRight');
    await expect(
      quickstartCard.getByRole('radio', {name: /HTML & Web Non-React/}),
    ).toHaveAttribute('aria-checked', 'true');
    await expect(quickstartCard).toContainText('# Pasang otomatis tanpa git clone');
    const htmlSplitTrigger = quickstartCard.getByRole('button', {
      name: 'Salin perintah npx — Opsi tambahan web',
    });
    await htmlSplitTrigger.click();
    const htmlMenu = quickstartCard.getByRole('menu', {
      name: 'Salin perintah npx — Opsi tambahan web',
    });
    await expect(htmlMenu).toBeVisible();
    await expect(htmlMenu.getByRole('menuitem')).toHaveCount(2);
    await page.keyboard.press('Escape');

    // Door 3 via click: verify semantic <ol> 3 steps + localized Mode CSS + localized CodeBlock
    await quickstartCard
      .getByRole('radio', {name: /React, Next\.js & AI IDE/})
      .click();
    await expect(quickstartCard.locator('ol.mh-qs-steps > li.mh-qs-step')).toHaveCount(3);
    await expect(
      quickstartCard.getByRole('radiogroup', {name: 'Mode CSS'}),
    ).toBeVisible();
    await expect(quickstartCard).toContainText('Setup Tanpa Clone + src/mehan.css');

    // Docked Theme Editor at 1200x900: verify zero overflow on narrowed main pane
    await page.setViewportSize({width: 1200, height: 900});
    await page.getByRole('button', {name: 'Theme Editor', exact: true}).click();
    await quickstartCard.scrollIntoViewIfNeeded();
    await assertQuickstartClean(1200);
    await page.getByRole('button', {name: 'Theme Editor', exact: true}).click();

    // Switch back to Door 1, verify Mobile 360x780 ID Light across Doors 1, 2 & 3 + clamped SplitButton menu
    await doorAiRadio.click();
    await page.setViewportSize({width: 360, height: 780});
    await quickstartCard.scrollIntoViewIfNeeded();
    await assertQuickstartClean(360);

    await aiSplitTrigger.click();
    await expect(aiMenu).toBeVisible();
    const mobileMenuRect = await aiMenu.boundingBox();
    expect(mobileMenuRect).not.toBeNull();
    expect(mobileMenuRect!.x).toBeGreaterThanOrEqual(0);
    expect(mobileMenuRect!.x + mobileMenuRect!.width).toBeLessThanOrEqual(360);
    await page.keyboard.press('Escape');

    await quickstartCard.getByRole('radio', {name: /HTML & Web Non-React/}).click();
    await assertQuickstartClean(360);
    await quickstartCard.getByRole('radio', {name: /React, Next\.js & AI IDE/}).click();
    await assertQuickstartClean(360);
    await doorAiRadio.click();

    // Verify EN Dark at 1366x900
    await page.setViewportSize({width: 1366, height: 900});
    await page.getByText('EN', {exact: true}).click();
    await page.getByRole('button', {name: /Dark mode|Mode gelap/}).click();
    await quickstartCard.scrollIntoViewIfNeeded();
    await assertQuickstartClean(1366);
    await expect(
      quickstartCard.getByRole('button', {
        name: '2. Copy Chat AI Prompt — No-ZIP alternatives',
      }),
    ).toBeVisible();

    const axeResults = await new AxeBuilder({page}).analyze();
    expect(axeResults.violations).toEqual([]);
    expect(errors).toEqual([]);
  });
});
