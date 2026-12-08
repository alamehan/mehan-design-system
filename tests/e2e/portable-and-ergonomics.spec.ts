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
      <span class="mh-muted">Mehan Portable v1.2</span>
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

test.describe('Mehan v1.2 — Portable 1:1 Parity, PKZIP Offline Font Slices, 2.5D Hydration, Alertdialog & Modal Shortcut Isolation', () => {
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
        emptySvgCount: document.querySelectorAll('[data-mh-vignette="delete"] svg')
          .length,
      };
    });
    expect(refAudit.version).toBe('1.2.0');
    expect(refAudit.knownCount).toBeGreaterThanOrEqual(130);
    expect(refAudit.report).toEqual({ok: true, issues: []});
    expect(refAudit.emptySvgCount).toBe(1);
    expect(
      (
        await new AxeBuilder({page})
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
          .analyze()
      ).violations,
    ).toEqual([]);

    // 2. Verify mobile 375x812 zero overflow on golden reference app
    await page.setViewportSize({width: 375, height: 812});
    await page.waitForTimeout(80);
    const mobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(mobileOverflow).toBeLessThanOrEqual(1);

    // 3. Inject intentional violations (Tailwind-like ghost `.mh-flex-gap-4` + illegal `aria-selected` on `.mh-seg button` + header close button inside `role="alertdialog"`) and prove `audit()` catches all three!
    const caughtViolations = await page.evaluate(() => {
      const sandbox = document.createElement('div');
      sandbox.innerHTML = [
        '<div class="mh-flex-gap-4"></div>',
        '<div class="mh-seg"><button type="button" aria-selected="true">Bad</button></div>',
        '<dialog class="mh-modal" role="alertdialog"><div class="mh-modal-header"><button type="button" class="mh-icon-btn" data-mh-modal-close>X</button></div></dialog>',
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
      return report;
    });
    expect(caughtViolations.ok).toBe(false);
    expect(
      caughtViolations.issues.some(msg => msg.includes('.mh-flex-gap-4')),
    ).toBe(true);
    expect(
      caughtViolations.issues.some(msg =>
        msg.includes('Illegal aria-selected'),
      ),
    ).toBe(true);
    expect(
      caughtViolations.issues.some(msg =>
        msg.includes('Consequence alertdialog'),
      ),
    ).toBe(true);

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
        .getByRole('button', {name: 'Download ZIP + Prompt (.zip)'})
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
});
