#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import esbuild from 'esbuild';

const pkgRoot = path.resolve(import.meta.dirname, '..');
const repoRoot = path.resolve(pkgRoot, '../..');
const dnaDistUrl = pathToFileURL(
  path.join(repoRoot, 'packages/dna/dist/index.js'),
).href;
const portableRulesPath = path.join(pkgRoot, 'src/portable-rules.ts');
const outPath = path.join(pkgRoot, 'src/runtime.generated.ts');

export async function generatePortableRuntime() {
  const rootPkg = JSON.parse(
    fs.readFileSync(path.join(repoRoot, 'package.json'), 'utf8'),
  );
  const version =
    typeof rootPkg.version === 'string' ? rootPkg.version : '1.2.0';

  const {
    EMPTY_SCENE_PRESET_IDS,
    MODAL_VIGNETTE_KINDS,
    renderEmptyScenePreset,
    renderModalVignetteSvg,
  } = await import(dnaDistUrl);

  const rulesText = fs.readFileSync(portableRulesPath, 'utf8');
  // Strip CSS comments before extracting `.mh-*` class tokens so prose comments never pollute KNOWN_CLASSES
  const strippedRules = rulesText.replace(/\/\*[\s\S]*?\*\//g, '');
  const classSet = new Set(['mh-theme-toggle']);
  const classRe = /\.(mh-[a-z0-9-]+)/g;
  let match;
  while ((match = classRe.exec(strippedRules)) !== null) {
    classSet.add(match[1]);
  }
  const knownClasses = [...classSet].sort();

  const compactSvg = svg =>
    String(svg)
      .replace(/>\s+</g, '><')
      .replace(/\s{2,}/g, ' ')
      .trim();

  const scenes = Object.fromEntries(
    EMPTY_SCENE_PRESET_IDS.map(id => [
      id,
      compactSvg(renderEmptyScenePreset(id, '__MHS__')),
    ]),
  );
  const vignettes = Object.fromEntries(
    MODAL_VIGNETTE_KINDS.map(k => [
      k,
      compactSvg(renderModalVignetteSvg(k, '__MHS__')),
    ]),
  );

  const rawRuntimeJs = `/* Mehan Portable Progressive Runtime v${version} (Zero Dependencies) */
(function () {
  var SCENES = ${JSON.stringify(scenes)};
  var VIGNETTES = ${JSON.stringify(vignettes)};
  var KNOWN_CLASSES = ${JSON.stringify(knownClasses)};
  var KNOWN_SET = new Set(KNOWN_CLASSES);
  var dialogOpeners = new WeakMap();
  var hydrateSeq = 0;

  try {
    var saved = localStorage.getItem('mehan-mode');
    if (saved === 'dark' || saved === 'light') {
      document.documentElement.setAttribute('data-theme', saved);
      document.documentElement.style.colorScheme = saved;
    }
  } catch (e) {}

  function scopeSvgIds(svg, uid) {
    return String(svg).replace(/mhs-__MHS__-/g, 'mhs-' + uid + '-');
  }

  function hydrate(root) {
    var scope = root && root.querySelectorAll ? root : document;
    scope.querySelectorAll('[data-mh-empty-scene]').forEach(function (el) {
      var key = el.getAttribute('data-mh-empty-scene') || 'workbench';
      if (el.getAttribute('data-mh-hydrated') === key && el.querySelector('svg')) return;
      var raw = SCENES[key] || SCENES.workbench;
      hydrateSeq += 1;
      el.innerHTML = scopeSvgIds(raw, 'es' + hydrateSeq);
      el.setAttribute('aria-hidden', 'true');
      el.setAttribute('data-mh-hydrated', key);
    });
    scope.querySelectorAll('[data-mh-vignette]').forEach(function (el) {
      var key = el.getAttribute('data-mh-vignette') || 'reset';
      if (el.getAttribute('data-mh-hydrated') === key && el.querySelector('svg')) return;
      var raw = VIGNETTES[key] || VIGNETTES.reset;
      hydrateSeq += 1;
      el.innerHTML = scopeSvgIds(raw, 'vg' + hydrateSeq);
      el.setAttribute('aria-hidden', 'true');
      el.setAttribute('data-mh-hydrated', key);
    });
    scope.querySelectorAll('.mh-seg').forEach(function (seg) {
      if (!seg.getAttribute('role')) seg.setAttribute('role', 'radiogroup');
      var btns = Array.from(seg.querySelectorAll('button'));
      var activeIdx = btns.findIndex(function (b) {
        return b.getAttribute('aria-checked') === 'true' || b.getAttribute('aria-selected') === 'true' || b.classList.contains('is-active');
      });
      if (activeIdx === -1 && btns.length > 0) activeIdx = 0;
      btns.forEach(function (b, idx) {
        var on = idx === activeIdx;
        if (b.hasAttribute('aria-selected')) {
          b.setAttribute('data-mh-illegal-aria-selected', 'true');
        }
        b.setAttribute('role', 'radio');
        b.removeAttribute('aria-selected');
        b.setAttribute('aria-checked', String(on));
        b.tabIndex = on ? 0 : -1;
        b.classList.toggle('is-active', on);
      });
    });
    scope.querySelectorAll('.mh-choice-tiles').forEach(function (grp) {
      if (!grp.getAttribute('role')) grp.setAttribute('role', 'radiogroup');
      var tiles = Array.from(grp.querySelectorAll('.mh-choice'));
      var activeIdx = tiles.findIndex(function (b) {
        return b.getAttribute('aria-checked') === 'true' || b.classList.contains('is-active');
      });
      if (activeIdx === -1 && tiles.length > 0) activeIdx = 0;
      tiles.forEach(function (b, idx) {
        var on = idx === activeIdx;
        if (b.hasAttribute('aria-selected')) {
          b.setAttribute('data-mh-illegal-aria-selected', 'true');
        }
        b.setAttribute('role', 'radio');
        b.removeAttribute('aria-selected');
        b.setAttribute('aria-checked', String(on));
        b.tabIndex = on ? 0 : -1;
        b.classList.toggle('is-active', on);
      });
    });
    scope.querySelectorAll('.mh-anchor-grid').forEach(function (grid) {
      if (!grid.getAttribute('role')) grid.setAttribute('role', 'radiogroup');
      var cells = Array.from(grid.querySelectorAll('button'));
      var activeIdx = cells.findIndex(function (b) {
        return b.getAttribute('aria-checked') === 'true' || b.classList.contains('is-active');
      });
      if (activeIdx === -1 && cells.length > 0) activeIdx = Math.floor(cells.length / 2);
      cells.forEach(function (b, idx) {
        var on = idx === activeIdx;
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', String(on));
        b.tabIndex = on ? 0 : -1;
      });
    });
    scope.querySelectorAll('.mh-tabs').forEach(function (bar) {
      if (!bar.getAttribute('role')) bar.setAttribute('role', 'tablist');
      var tabs = Array.from(bar.querySelectorAll('.mh-tab'));
      var activeIdx = tabs.findIndex(function (t) {
        return t.getAttribute('aria-selected') === 'true' || t.classList.contains('is-active');
      });
      if (activeIdx === -1 && tabs.length > 0) activeIdx = 0;
      tabs.forEach(function (t, idx) {
        var on = idx === activeIdx;
        t.setAttribute('role', 'tab');
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        t.classList.toggle('is-active', on);
      });
    });
  }

  window.mhToast = function (message, options) {
    var opts = options && typeof options === 'object' ? options : {};
    var stack = document.querySelector('.mh-toast-stack');
    if (!stack) {
      stack = document.createElement('div');
      stack.className = 'mh-toast-stack';
      stack.setAttribute('role', 'status');
      stack.setAttribute('aria-live', 'polite');
      document.body.appendChild(stack);
    }
    while (stack.children.length >= 3) {
      stack.firstElementChild.remove();
    }
    var item = document.createElement('div');
    item.className = 'mh-toast';
    var span = document.createElement('span');
    span.textContent = String(message || '');
    item.appendChild(span);
    if (opts.undoLabel && typeof opts.onUndo === 'function') {
      var undoBtn = document.createElement('button');
      undoBtn.type = 'button';
      undoBtn.className = 'mh-btn mh-btn-sm mh-btn-secondary';
      undoBtn.textContent = String(opts.undoLabel);
      undoBtn.addEventListener('click', function () {
        opts.onUndo();
        item.remove();
      });
      item.appendChild(undoBtn);
    }
    stack.appendChild(item);
    var duration = typeof opts.duration === 'number'
      ? opts.duration
      : (opts.type === 'error' || opts.undoLabel ? 8000 : 4500);
    var remaining = duration;
    var startedAt = Date.now();
    var timer = setTimeout(function () { item.remove(); }, remaining);
    function pause() {
      clearTimeout(timer);
      remaining = Math.max(800, remaining - (Date.now() - startedAt));
    }
    function resume() {
      startedAt = Date.now();
      clearTimeout(timer);
      timer = setTimeout(function () { item.remove(); }, remaining);
    }
    item.addEventListener('mouseenter', pause);
    item.addEventListener('mouseleave', resume);
    item.addEventListener('focusin', pause);
    item.addEventListener('focusout', resume);
    return item;
  };

  function closeAllSplitMenus(except) {
    document.querySelectorAll('.mh-split-menu:not([hidden])').forEach(function (menu) {
      if (menu === except) return;
      menu.hidden = true;
      var trig = menu.parentElement && menu.parentElement.querySelector('[data-mh-split-trigger]');
      if (trig) trig.setAttribute('aria-expanded', 'false');
    });
  }

  function closeDialogAndRestore(dlg) {
    if (!dlg) return;
    var opener = dialogOpeners.get(dlg);
    dlg.close();
    if (opener && typeof opener.focus === 'function') {
      opener.focus();
    }
  }

  function selectRadioButton(group, chosen, selector) {
    var items = Array.from(group.querySelectorAll(selector));
    items.forEach(function (b) {
      var on = b === chosen;
      b.setAttribute('role', 'radio');
      b.removeAttribute('aria-selected');
      b.setAttribute('aria-checked', String(on));
      b.tabIndex = on ? 0 : -1;
      b.classList.toggle('is-active', on);
    });
  }

  document.addEventListener('click', function (e) {
    var target = e.target;
    if (!(target instanceof Element)) return;

    if (!target.closest('.mh-split')) {
      closeAllSplitMenus(null);
    }

    if (target instanceof HTMLDialogElement && (target.classList.contains('mh-modal') || target.classList.contains('mh-drawer'))) {
      if (target.getAttribute('role') === 'alertdialog' || target.hasAttribute('data-mh-alert')) {
        return;
      }
      var r = target.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
        closeDialogAndRestore(target);
        return;
      }
    }

    var splitTrigger = target.closest('[data-mh-split-trigger]');
    if (splitTrigger) {
      var wrap = splitTrigger.closest('.mh-split');
      var menu = wrap && wrap.querySelector('.mh-split-menu');
      if (menu) {
        var opening = menu.hidden;
        closeAllSplitMenus(menu);
        menu.hidden = !opening;
        splitTrigger.setAttribute('aria-expanded', String(opening));
        if (opening) {
          var firstItem = menu.querySelector('.mh-split-item, button');
          if (firstItem) firstItem.focus();
        }
      }
      return;
    }

    if (target.closest('.mh-split-item')) {
      closeAllSplitMenus(null);
    }

    var segBtn = target.closest('.mh-seg button');
    if (segBtn && segBtn.parentElement) {
      selectRadioButton(segBtn.parentElement, segBtn, 'button');
    }

    var choiceBtn = target.closest('.mh-choice-tiles .mh-choice');
    if (choiceBtn) {
      var cGroup = choiceBtn.closest('.mh-choice-tiles');
      if (cGroup) selectRadioButton(cGroup, choiceBtn, '.mh-choice');
    }

    var chip = target.closest('.mh-chip[aria-pressed]');
    if (chip) {
      var nextChip = chip.getAttribute('aria-pressed') !== 'true';
      chip.setAttribute('aria-pressed', String(nextChip));
      chip.classList.toggle('is-active', nextChip);
    }

    var sw = target.closest('.mh-switch');
    if (sw) {
      var next = sw.getAttribute('aria-checked') !== 'true';
      sw.setAttribute('aria-checked', String(next));
      sw.classList.toggle('is-on', next);
    }

    var tab = target.closest('.mh-tab[data-tab], .mh-tabs .mh-tab');
    if (tab && tab.parentElement) {
      var tabId = tab.getAttribute('data-tab');
      var siblingTabs = Array.from(tab.parentElement.querySelectorAll('.mh-tab'));
      var groupTabIds = new Set(
        siblingTabs
          .map(function (t) { return t.getAttribute('data-tab'); })
          .filter(Boolean)
      );
      siblingTabs.forEach(function (t) {
        var active = t === tab;
        t.setAttribute('role', 'tab');
        t.setAttribute('aria-selected', String(active));
        t.tabIndex = active ? 0 : -1;
        t.classList.toggle('is-active', active);
      });
      if (tabId && groupTabIds.size > 0) {
        document.querySelectorAll('[data-tab-panel]').forEach(function (p) {
          if (p instanceof HTMLElement) {
            var pid = p.getAttribute('data-tab-panel') || '';
            if (groupTabIds.has(pid)) {
              p.hidden = pid !== tabId;
            }
          }
        });
      }
    }

    var panelBtn = target.closest('[data-mh-panel-toggle]');
    if (panelBtn) {
      var railId = panelBtn.getAttribute('data-mh-panel-toggle');
      var rail = railId ? document.getElementById(railId) : document.querySelector('.mh-studio-rail');
      if (rail instanceof HTMLElement) {
        rail.hidden = !rail.hidden;
        panelBtn.setAttribute('aria-expanded', String(!rail.hidden));
      }
    }

    var openBtn = target.closest('[data-mh-modal-open],[data-mh-drawer-open]');
    if (openBtn instanceof HTMLElement) {
      var dlgId = openBtn.getAttribute('data-mh-modal-open') || openBtn.getAttribute('data-mh-drawer-open') || '';
      var dlg = document.getElementById(dlgId);
      if (dlg instanceof HTMLDialogElement && typeof dlg.showModal === 'function') {
        dialogOpeners.set(dlg, openBtn);
        hydrate(dlg);
        dlg.showModal();
        if (dlg.getAttribute('role') === 'alertdialog' || dlg.hasAttribute('data-mh-alert')) {
          var cancelBtn = dlg.querySelector('[data-mh-modal-close]');
          if (cancelBtn instanceof HTMLElement) cancelBtn.focus();
        }
      }
    }

    var closeBtn = target.closest('[data-mh-modal-close],[data-mh-drawer-close]');
    if (closeBtn) {
      var parentDlg = closeBtn.closest('dialog');
      if (parentDlg instanceof HTMLDialogElement) {
        closeDialogAndRestore(parentDlg);
      }
    }

    var themeBtn = target.closest('[data-mh-theme-toggle], .mh-theme-toggle');
    if (themeBtn) {
      var root = document.documentElement;
      var isDark = root.getAttribute('data-theme') === 'dark' ||
        (!root.getAttribute('data-theme') && matchMedia('(prefers-color-scheme: dark)').matches);
      var nextMode = isDark ? 'light' : 'dark';
      root.setAttribute('data-theme', nextMode);
      root.style.colorScheme = nextMode;
      try { localStorage.setItem('mehan-mode', nextMode); } catch (err) {}
    }

    var copyBtn = target.closest('[data-mh-copy]');
    if (copyBtn) {
      var payload = copyBtn.getAttribute('data-mh-copy') || '';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(payload).catch(function () {});
      }
      copyBtn.setAttribute('data-copied', 'true');
      setTimeout(function () { copyBtn.removeAttribute('data-copied'); }, 1800);
    }

    var toastBtn = target.closest('[data-mh-toast]');
    if (toastBtn) {
      window.mhToast(toastBtn.getAttribute('data-mh-toast') || 'Action completed');
    }

    var anchorCell = target.closest('.mh-anchor-grid button');
    if (anchorCell && anchorCell.parentElement) {
      anchorCell.parentElement.querySelectorAll('button').forEach(function (b) {
        var on = b === anchorCell;
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', String(on));
        b.tabIndex = on ? 0 : -1;
      });
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.isComposing || e.keyCode === 229) return;
    var target = e.target;

    if (e.key === 'Escape') {
      var openMenu = document.querySelector('.mh-split-menu:not([hidden])');
      if (openMenu) {
        e.preventDefault();
        var ownerTrigger = openMenu.parentElement
          ? openMenu.parentElement.querySelector('[data-mh-split-trigger]')
          : null;
        closeAllSplitMenus(null);
        if (ownerTrigger instanceof HTMLElement) ownerTrigger.focus();
        return;
      }
    }

    if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key === '\\\\') {
      if (document.querySelector('dialog[open]')) return;
      var toggle = document.querySelector('[data-mh-panel-toggle]');
      if (toggle instanceof HTMLElement) {
        e.preventDefault();
        toggle.click();
        return;
      }
    }

    if (target instanceof HTMLElement) {
      var rovingGroup = target.closest('.mh-seg, .mh-choice-tiles, .mh-anchor-grid, .mh-tabs, .mh-split-menu');
      if (rovingGroup) {
        var isMenu = rovingGroup.classList.contains('mh-split-menu');
        var isTabs = rovingGroup.classList.contains('mh-tabs');
        var itemSel = isMenu
          ? '.mh-split-item, button'
          : isTabs
            ? '.mh-tab'
            : rovingGroup.classList.contains('mh-choice-tiles')
              ? '.mh-choice'
              : 'button';
        var items = Array.from(rovingGroup.querySelectorAll(itemSel)).filter(function (el) {
          return !el.hasAttribute('disabled');
        });
        var idx = items.indexOf(target);
        if (idx !== -1 && items.length > 0) {
          var nextIdx = -1;
          if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
            nextIdx = (idx + 1) % items.length;
          } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
            nextIdx = (idx - 1 + items.length) % items.length;
          } else if (e.key === 'Home') {
            nextIdx = 0;
          } else if (e.key === 'End') {
            nextIdx = items.length - 1;
          }
          if (nextIdx !== -1) {
            e.preventDefault();
            var nextEl = items[nextIdx];
            nextEl.focus();
            if (!isMenu) nextEl.click();
            return;
          }
        }
      }
    }

    if (target instanceof HTMLInputElement && target.closest('.mh-otp')) {
      if (e.key === 'Backspace' && !target.value && target.previousElementSibling instanceof HTMLInputElement) {
        target.previousElementSibling.focus();
      }
    }
  });

  document.addEventListener('close', function (e) {
    var dlg = e.target;
    if (dlg instanceof HTMLDialogElement) {
      var opener = dialogOpeners.get(dlg);
      if (opener && typeof opener.focus === 'function') opener.focus();
    }
  }, true);

  document.addEventListener('wheel', function (e) {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
    var t = e.target;
    if (!(t instanceof Element)) return;
    var box = t.closest('.mh-table-scroll, .mh-table-wrap, textarea.mh-textarea, pre');
    if (!(box instanceof HTMLElement)) return;
    var maxScroll = box.scrollHeight - box.clientHeight;
    if (maxScroll <= 1) return;
    var atTop = e.deltaY < 0 && box.scrollTop <= 0;
    var atBottom = e.deltaY > 0 && box.scrollTop >= maxScroll - 1;
    if (atTop || atBottom) {
      window.scrollBy({top: e.deltaY, behavior: 'auto'});
    }
  }, {passive: true});

  document.addEventListener('input', function (e) {
    var input = e.target;
    if (!(input instanceof HTMLInputElement) || !input.closest('.mh-otp')) return;
    var digit = input.value.replace(/[^0-9a-zA-Z]/g, '').slice(-1);
    input.value = digit;
    if (digit && input.nextElementSibling instanceof HTMLInputElement) {
      input.nextElementSibling.focus();
    }
  });

  document.addEventListener('paste', function (e) {
    var input = e.target;
    if (!(input instanceof HTMLInputElement) || !input.closest('.mh-otp')) return;
    var text = (e.clipboardData ? e.clipboardData.getData('text') : '').replace(/[\\s-]+/g, '');
    if (!text) return;
    e.preventDefault();
    var cells = Array.from(input.closest('.mh-otp').querySelectorAll('input'));
    var startIdx = Math.max(0, cells.indexOf(input));
    for (var i = 0; i < text.length && startIdx + i < cells.length; i++) {
      cells[startIdx + i].value = text[i];
    }
    var focusIdx = Math.min(cells.length - 1, startIdx + text.length);
    if (cells[focusIdx]) cells[focusIdx].focus();
  });

  function audit(root, options) {
    var scope = root && root.querySelectorAll ? root : document;
    var highlight = Boolean(options && options.highlight);
    var issues = [];

    function flag(el, msg) {
      issues.push(msg);
      if (highlight && el && el instanceof HTMLElement) {
        el.setAttribute('data-mh-doctor-issue', msg);
        el.style.outline = '2px solid #dc2626';
        el.style.outlineOffset = '2px';
      }
    }

    var classNodes = Array.from(scope.querySelectorAll('[class*="mh-"]'));
    if (scope instanceof Element && scope.className && String(scope.className).indexOf('mh-') !== -1) {
      classNodes.unshift(scope);
    }
    classNodes.forEach(function (el) {
      if (!el.classList) return;
      el.classList.forEach(function (cls) {
        if (cls.indexOf('mh-') === 0 && !KNOWN_SET.has(cls)) {
          flag(el, 'Unknown Mehan class ".' + cls + '" on <' + el.tagName.toLowerCase() + '> (use semantic .mh-* classes only, never utility classes).');
        }
      });
    });

    scope.querySelectorAll('button, input, select, textarea').forEach(function (el) {
      if (el.hasAttribute('hidden')) return;
      if (el.tagName === 'INPUT' && el.getAttribute('type') === 'hidden') return;
      if (el.tagName === 'INPUT' && el.getAttribute('type') === 'file') {
        if (el.closest('.mh-dropzone') || (typeof getComputedStyle === 'function' && getComputedStyle(el).display === 'none')) {
          return;
        }
      }
      if (el.tagName === 'BUTTON' && !el.getAttribute('type')) {
        flag(el, 'Button missing explicit type="button|submit": ' + (el.textContent || '').trim().slice(0, 32));
      }
      if (el.tagName === 'BUTTON' && (el.hasAttribute('aria-selected') || el.getAttribute('data-mh-illegal-aria-selected') === 'true')) {
        var role = el.getAttribute('role') || '';
        if (el.getAttribute('data-mh-illegal-aria-selected') === 'true' || !/^(tab|option|treeitem|gridcell|row|columnheader)$/.test(role)) {
          flag(el, 'Illegal aria-selected on button element without tab/option role.');
        }
      }
      if (el.closest('.mh-otp, .mh-seg, .mh-anchor-grid')) return;
      var cls = el.className || '';
      if (typeof cls === 'string' && !/\\b(mh-|mehan-|astryx-)/.test(cls)) {
        flag(el, 'Raw unstyled <' + el.tagName.toLowerCase() + '> missing Mehan class.');
      }
    });

    scope.querySelectorAll('.mh-empty, .mh-empty-hero, .mh-empty-compact').forEach(function (el) {
      if (el.classList.contains('mh-dropzone')) return;
      if (typeof getComputedStyle === 'function' && getComputedStyle(el).borderTopStyle === 'dashed') {
        flag(el, 'Forbidden dashed border on empty state (.mh-empty); reserve dashed borders strictly for .mh-dropzone.');
      }
    });

    scope.querySelectorAll('dialog[role="alertdialog"], dialog[data-mh-alert]').forEach(function (dlg) {
      var badClose = dlg.querySelector('.mh-modal-header [data-mh-modal-close], .mh-icon-btn[data-mh-modal-close]');
      if (badClose) {
        flag(badClose, 'Consequence alertdialog must not render a header/icon close button.');
      }
    });

    var overflow = document.documentElement.scrollWidth - window.innerWidth;
    if (overflow > 2) {
      issues.push('Horizontal viewport overflow: +' + Math.round(overflow) + 'px');
    }
    return {ok: issues.length === 0, issues: issues};
  }

  function runDoctorIfRequested() {
    try {
      if (typeof location !== 'undefined' && /[?&]mh-doctor=1(?:&|$)/.test(location.search)) {
        var res = audit(document, {highlight: true});
        if (res.ok) {
          console.info('[Mehan Doctor] PASS — 0 compliance issues.');
        } else {
          console.warn('[Mehan Doctor] ' + res.issues.length + ' compliance issue(s):', res.issues);
        }
      }
    } catch (err) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      hydrate(document);
      runDoctorIfRequested();
    });
  } else {
    hydrate(document);
    runDoctorIfRequested();
  }

  window.MehanPortable = {
    version: '${version}',
    knownClasses: KNOWN_CLASSES,
    hydrate: hydrate,
    toast: window.mhToast,
    audit: audit,
  };
})();`;

  const minified = await esbuild.transform(rawRuntimeJs, {
    loader: 'js',
    minify: true,
    target: 'es2020',
  });
  const safeMinifiedJs = `/* Mehan Portable Runtime v${version} */\n${minified.code
    .trim()
    .replace(/<\/script/gi, '<\\/script')}`;

  const generatedTs = [
    '// Auto-generated by packages/portable/scripts/generate-runtime.mjs — do not edit manually.',
    `export const KNOWN_PORTABLE_CLASSES: readonly string[] = ${JSON.stringify(knownClasses, null, 2)};`,
    `export const MEHAN_PORTABLE_RUNTIME_JS = ${JSON.stringify(rawRuntimeJs)};`,
    `export const MEHAN_PORTABLE_RUNTIME_MIN_JS = ${JSON.stringify(safeMinifiedJs)};`,
    '',
  ].join('\n');

  fs.writeFileSync(outPath, generatedTs, 'utf8');
  return {
    knownClassCount: knownClasses.length,
    rawBytes: Buffer.byteLength(rawRuntimeJs, 'utf8'),
    minBytes: Buffer.byteLength(safeMinifiedJs, 'utf8'),
  };
}

if (
  import.meta.url === pathToFileURL(process.argv[1] ?? '').href
) {
  const stats = await generatePortableRuntime();
  console.log(
    `✅ Generated runtime.generated.ts (${stats.knownClassCount} known .mh-* classes · raw ${(stats.rawBytes / 1024).toFixed(1)} KB -> minified ${(stats.minBytes / 1024).toFixed(1)} KB)`,
  );
}
