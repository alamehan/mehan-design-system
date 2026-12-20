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
    typeof rootPkg.version === 'string' ? rootPkg.version : '1.8.0';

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
  var selectStates = new WeakMap();
  var activeSelect = null;
  var hydrateSeq = 0;
  var isMutatingRuntime = false;
  var mutationScheduled = false;
  var domObserver = null;
  var pendingActiveSelectRefresh = false;
  var suppressNextDialogCancel = false;
  var CHEVRON_SVG = '<svg class="mh-select-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  var CHECK_SVG = '<svg class="mh-select-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';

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

  function withRuntimeMutation(fn) {
    var prev = isMutatingRuntime;
    isMutatingRuntime = true;
    try {
      return fn();
    } finally {
      if (!prev && domObserver) domObserver.takeRecords();
      isMutatingRuntime = prev;
    }
  }

  function resolveSelectLabelInfo(sel) {
    var labelledBy = sel.getAttribute('aria-labelledby');
    if (labelledBy && labelledBy.trim()) {
      return {labelledBy: labelledBy.trim(), label: ''};
    }
    var explicit = sel.getAttribute('aria-label');
    if (explicit && explicit.trim()) {
      return {labelledBy: '', label: explicit.trim()};
    }
    if (sel.id) {
      var selectorId = sel.id.replace(/["\\\\]/g, '\\\\$&');
      var forLabel = document.querySelector('label[for="' + selectorId + '"]');
      if (forLabel instanceof HTMLElement) {
        if (!forLabel.id) {
          hydrateSeq += 1;
          forLabel.id = 'mh-slbl-' + hydrateSeq;
        }
        return {labelledBy: forLabel.id, label: ''};
      }
    }
    var parentLabel = sel.closest('label');
    if (parentLabel instanceof HTMLElement) {
      var spanLbl = parentLabel.querySelector('.mh-label');
      if (spanLbl instanceof HTMLElement) {
        if (!spanLbl.id) {
          hydrateSeq += 1;
          spanLbl.id = 'mh-slbl-' + hydrateSeq;
        }
        return {labelledBy: spanLbl.id, label: ''};
      }
      var directText = Array.from(parentLabel.childNodes)
        .filter(function (n) { return n.nodeType === 3; })
        .map(function (n) { return (n.textContent || '').trim(); })
        .filter(Boolean)
        .join(' ');
      if (directText) {
        return {labelledBy: '', label: directText};
      }
    }
    return {labelledBy: '', label: sel.getAttribute('name') || 'Choose option'};
  }

  function syncSelectTrigger(st) {
    var sel = st.select;
    var selectedOpt = sel.selectedIndex >= 0 ? sel.options[sel.selectedIndex] : null;
    st.valueEl.textContent = selectedOpt ? selectedOpt.textContent : '';
    st.trigger.disabled = Boolean(sel.disabled);
    if (sel.getAttribute('aria-invalid') === 'true') {
      st.trigger.setAttribute('aria-invalid', 'true');
    } else {
      st.trigger.removeAttribute('aria-invalid');
    }
    var lblInfo = resolveSelectLabelInfo(sel);
    if (lblInfo.labelledBy) {
      st.trigger.setAttribute('aria-labelledby', lblInfo.labelledBy);
      st.trigger.removeAttribute('aria-label');
      st.listbox.setAttribute('aria-labelledby', lblInfo.labelledBy);
      st.listbox.removeAttribute('aria-label');
    } else {
      st.trigger.removeAttribute('aria-labelledby');
      st.trigger.setAttribute('aria-label', lblInfo.label);
      st.listbox.removeAttribute('aria-labelledby');
      st.listbox.setAttribute('aria-label', lblInfo.label);
    }
  }

  function renderSelectOptions(st) {
    var sel = st.select;
    var lb = st.listbox;
    lb.innerHTML = '';
    var optionNodes = [];
    var optCounter = 0;

    function appendOption(opt) {
      var btn = document.createElement('div');
      btn.className = 'mh-select-option';
      btn.setAttribute('role', 'option');
      btn.id = st.listboxId + '-opt-' + optCounter;
      btn.setAttribute('data-mh-opt-idx', String(optCounter));
      btn.setAttribute('aria-selected', String(Boolean(opt.selected)));
      if (opt.disabled) {
        btn.setAttribute('aria-disabled', 'true');
      }
      var textSpan = document.createElement('span');
      textSpan.textContent = opt.textContent || '';
      btn.appendChild(textSpan);
      var checkWrap = document.createElement('span');
      checkWrap.innerHTML = CHECK_SVG;
      if (checkWrap.firstElementChild) btn.appendChild(checkWrap.firstElementChild);
      btn.addEventListener('pointermove', function () {
        if (!opt.disabled) setActiveSelectOption(st, Number(btn.getAttribute('data-mh-opt-idx')));
      });
      btn.addEventListener('pointerdown', function (ev) {
        ev.preventDefault();
      });
      btn.addEventListener('click', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        if (!opt.disabled) chooseSelectOption(st, Number(btn.getAttribute('data-mh-opt-idx')));
      });
      lb.appendChild(btn);
      optionNodes.push({el: btn, opt: opt});
      optCounter += 1;
    }

    Array.from(sel.children).forEach(function (child) {
      if (child.tagName === 'OPTGROUP') {
        var grp = document.createElement('div');
        grp.className = 'mh-select-group';
        grp.setAttribute('role', 'presentation');
        grp.textContent = child.getAttribute('label') || '';
        lb.appendChild(grp);
        Array.from(child.children).forEach(function (sub) {
          if (sub.tagName === 'OPTION') appendOption(sub);
        });
      } else if (child.tagName === 'OPTION') {
        appendOption(child);
      }
    });

    st.optionNodes = optionNodes;
    if (st.open && st.activeIndex >= 0 && st.activeIndex < optionNodes.length && !optionNodes[st.activeIndex].opt.disabled) {
      return;
    }
    var selectedIdx = optionNodes.findIndex(function (item) {
      return item.opt.selected && !item.opt.disabled;
    });
    if (selectedIdx === -1) {
      selectedIdx = optionNodes.findIndex(function (item) { return !item.opt.disabled; });
    }
    st.activeIndex = selectedIdx;
  }

  function setActiveSelectOption(st, idx) {
    if (!st.optionNodes || !st.optionNodes.length) return;
    if (idx < 0 || idx >= st.optionNodes.length) return;
    if (st.optionNodes[idx].opt.disabled) return;
    st.activeIndex = idx;
    st.optionNodes.forEach(function (item, i) {
      item.el.classList.toggle('is-focused', i === idx);
    });
    var activeEl = st.optionNodes[idx].el;
    st.trigger.setAttribute('aria-activedescendant', activeEl.id);
    if (typeof activeEl.scrollIntoView === 'function') {
      activeEl.scrollIntoView({block: 'nearest'});
    }
  }

  function stepSelectOption(st, from, delta) {
    var list = st.optionNodes || [];
    for (var i = from + delta; i >= 0 && i < list.length; i += delta) {
      if (!list[i].opt.disabled) return i;
    }
    return from;
  }

  function positionSelectListbox(st) {
    var r = st.trigger.getBoundingClientRect();
    var lb = st.listbox;
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var targetMinW = Math.min(Math.max(168, Math.round(r.width)), Math.max(120, vw - 24));
    lb.style.minWidth = targetMinW + 'px';
    lb.style.left = '12px';
    lb.style.top = '12px';
    var lbRect = lb.getBoundingClientRect();
    var lbWidth = Math.min(Math.max(lbRect.width, targetMinW), Math.max(120, vw - 24));
    var left = Math.max(12, Math.min(r.left, vw - lbWidth - 12));
    var spaceBelow = vh - r.bottom - 12;
    var spaceAbove = r.top - 12;
    var desiredH = Math.min(268, lb.scrollHeight + 10);
    var placeAbove = spaceBelow < Math.min(desiredH, 160) && spaceAbove > spaceBelow;
    var avail = Math.max(96, placeAbove ? spaceAbove - 6 : spaceBelow - 6);
    var maxH = Math.min(268, avail);
    lb.style.maxHeight = maxH + 'px';
    var actualH = Math.min(lb.scrollHeight + 2, maxH);
    var top = placeAbove ? Math.max(12, r.top - actualH - 6) : Math.min(vh - actualH - 12, r.bottom + 6);
    lb.style.left = Math.round(left) + 'px';
    lb.style.top = Math.round(top) + 'px';
  }

  function closeSelect(st, restoreFocus) {
    if (!st || !st.open) return;
    withRuntimeMutation(function () {
      st.open = false;
      st.listbox.hidden = true;
      st.listbox.style.left = '';
      st.listbox.style.top = '';
      st.listbox.style.minWidth = '';
      st.listbox.style.maxHeight = '';
      if (st.listbox.parentElement !== st.wrap) {
        st.wrap.appendChild(st.listbox);
      }
      st.trigger.setAttribute('aria-expanded', 'false');
      st.trigger.removeAttribute('aria-activedescendant');
    });
    if (activeSelect === st) activeSelect = null;
    if (restoreFocus && typeof st.trigger.focus === 'function') {
      st.trigger.focus();
    }
  }

  function openSelect(st) {
    if (!st || st.select.disabled) return;
    if (activeSelect && activeSelect !== st) closeSelect(activeSelect, false);
    closeAllSplitMenus(null);
    withRuntimeMutation(function () {
      renderSelectOptions(st);
      var host = st.trigger.closest('dialog[open]') || document.body;
      if (st.listbox.parentElement !== host) {
        host.appendChild(st.listbox);
      }
      st.listbox.hidden = false;
      positionSelectListbox(st);
      st.trigger.setAttribute('aria-expanded', 'true');
      st.open = true;
      activeSelect = st;
      if (st.activeIndex >= 0) setActiveSelectOption(st, st.activeIndex);
    });
  }

  function chooseSelectOption(st, idx) {
    var item = st.optionNodes && st.optionNodes[idx];
    if (!item || item.opt.disabled) return;
    var changed = st.select.value !== item.opt.value;
    st.select.value = item.opt.value;
    syncSelectTrigger(st);
    closeSelect(st, true);
    if (changed) {
      st.select.dispatchEvent(new Event('input', {bubbles: true}));
      st.select.dispatchEvent(new Event('change', {bubbles: true}));
    }
  }

  function enhanceSelect(sel) {
    if (!(sel instanceof HTMLSelectElement)) return;
    if (sel.getAttribute('data-mh-select-ready') === 'true' && selectStates.has(sel)) {
      syncSelectTrigger(selectStates.get(sel));
      return;
    }
    if (sel.multiple || Number(sel.getAttribute('size') || 0) > 1) return;
    withRuntimeMutation(function () {
      hydrateSeq += 1;
      var lbId = 'mh-lb-' + hydrateSeq;
      var wrap = document.createElement('div');
      wrap.className = 'mh-select-wrap';
      if (sel.parentNode) sel.parentNode.insertBefore(wrap, sel);
      wrap.appendChild(sel);
      sel.classList.add('mh-select-native');
      sel.setAttribute('data-mh-select-ready', 'true');
      sel.tabIndex = -1;

      var trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.className = 'mh-select-trigger';
      trigger.setAttribute('role', 'combobox');
      trigger.setAttribute('aria-haspopup', 'listbox');
      trigger.setAttribute('aria-expanded', 'false');
      trigger.setAttribute('aria-controls', lbId);

      var valueEl = document.createElement('span');
      valueEl.className = 'mh-select-value';
      trigger.appendChild(valueEl);
      var chevWrap = document.createElement('span');
      chevWrap.innerHTML = CHEVRON_SVG;
      if (chevWrap.firstElementChild) trigger.appendChild(chevWrap.firstElementChild);

      var listbox = document.createElement('div');
      listbox.id = lbId;
      listbox.className = 'mh-select-listbox';
      listbox.setAttribute('role', 'listbox');
      listbox.hidden = true;

      wrap.appendChild(trigger);
      wrap.appendChild(listbox);

      var st = {
        select: sel,
        wrap: wrap,
        trigger: trigger,
        valueEl: valueEl,
        listbox: listbox,
        listboxId: lbId,
        optionNodes: [],
        activeIndex: -1,
        open: false,
        typedText: '',
        typedAt: 0,
      };
      selectStates.set(sel, st);
      selectStates.set(trigger, st);
      syncSelectTrigger(st);

      trigger.addEventListener('click', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        if (st.open) closeSelect(st, false);
        else openSelect(st);
      });

      trigger.addEventListener('keydown', function (ev) {
        if (ev.isComposing || ev.keyCode === 229) return;
        var k = ev.key;
        if (!st.open) {
          if (k === 'ArrowDown' || k === 'ArrowUp' || k === 'Enter' || k === ' ') {
            ev.preventDefault();
            openSelect(st);
          }
          return;
        }
        if (k === 'ArrowDown' || k === 'ArrowUp') {
          ev.preventDefault();
          setActiveSelectOption(st, stepSelectOption(st, st.activeIndex, k === 'ArrowDown' ? 1 : -1));
        } else if (k === 'Home') {
          ev.preventDefault();
          setActiveSelectOption(st, stepSelectOption(st, -1, 1));
        } else if (k === 'End') {
          ev.preventDefault();
          setActiveSelectOption(st, stepSelectOption(st, st.optionNodes.length, -1));
        } else if (k === 'Enter' || k === ' ') {
          ev.preventDefault();
          chooseSelectOption(st, st.activeIndex);
        } else if (k === 'Tab') {
          closeSelect(st, false);
        } else if (k.length === 1 && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
          var now = Date.now();
          st.typedText = (now - st.typedAt < 600 ? st.typedText : '') + k.toLowerCase();
          st.typedAt = now;
          var matchIdx = st.optionNodes.findIndex(function (item) {
            return !item.opt.disabled && (item.opt.textContent || '').trim().toLowerCase().indexOf(st.typedText) === 0;
          });
          if (matchIdx >= 0) setActiveSelectOption(st, matchIdx);
        }
      });

      sel.addEventListener('change', function () {
        syncSelectTrigger(st);
      });
    });
  }

  function hydrate(root) {
    var scope = root && root.querySelectorAll ? root : document;
    withRuntimeMutation(function () {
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
      scope.querySelectorAll('select.mh-select').forEach(enhanceSelect);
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

    // Intercept clicks outside open custom .mh-select-listbox BEFORE dialog backdrop close!
    var openSelectBeforeClick = activeSelect && activeSelect.open ? activeSelect : null;
    if (openSelectBeforeClick) {
      if (!target.closest('.mh-select-listbox') && !target.closest('.mh-select-trigger')) {
        closeSelect(openSelectBeforeClick, false);
        if (target instanceof HTMLDialogElement) {
          e.stopPropagation();
          return;
        }
      }
    }

    // Forward <label for="..."> or wrapping <label> clicks onto hydrated .mh-select-trigger (toggling cleanly if already open)
    var clickedLabel = target.closest('label');
    if (clickedLabel instanceof HTMLLabelElement && !target.closest('.mh-select-trigger') && !target.closest('.mh-select-listbox')) {
      var forId = clickedLabel.getAttribute('for');
      var linkedSel = forId ? document.getElementById(forId) : clickedLabel.querySelector('select.mh-select[data-mh-select-ready="true"]');
      if (linkedSel instanceof HTMLSelectElement && selectStates.has(linkedSel)) {
        var linkedSt = selectStates.get(linkedSel);
        e.preventDefault();
        linkedSt.trigger.focus();
        if (openSelectBeforeClick !== linkedSt) {
          openSelect(linkedSt);
        }
        return;
      }
    }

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
        if (activeSelect && activeSelect.open) closeSelect(activeSelect, false);
        menu.hidden = !opening;
        splitTrigger.setAttribute('aria-expanded', String(opening));
        if (opening) {
          menu.style.left = '';
          menu.style.right = '';
          menu.style.transform = '';
          var mr = menu.getBoundingClientRect();
          if (mr.left < 12) {
            menu.style.transform = 'translateX(' + Math.round(12 - mr.left) + 'px)';
          } else if (mr.right > window.innerWidth - 12) {
            menu.style.transform = 'translateX(' + Math.round(window.innerWidth - 12 - mr.right) + 'px)';
          }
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

  // Capture-phase Escape & native <dialog> cancel interception so Escape inside an open .mh-select-listbox closes ONLY the listbox
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (activeSelect && activeSelect.open) {
        e.preventDefault();
        e.stopPropagation();
        suppressNextDialogCancel = true;
        closeSelect(activeSelect, true);
      } else {
        suppressNextDialogCancel = false;
      }
    }
  }, true);

  document.addEventListener('cancel', function (e) {
    if ((activeSelect && activeSelect.open) || suppressNextDialogCancel) {
      e.preventDefault();
      suppressNextDialogCancel = false;
      if (activeSelect && activeSelect.open) closeSelect(activeSelect, true);
    }
  }, true);

  window.addEventListener('resize', function () {
    if (activeSelect && activeSelect.open) {
      if (!activeSelect.trigger.isConnected) closeSelect(activeSelect, false);
      else positionSelectListbox(activeSelect);
    }
  });

  window.addEventListener('scroll', function (e) {
    if (!activeSelect || !activeSelect.open) return;
    if (e.target instanceof Node && activeSelect.listbox.contains(e.target)) return;
    if (!activeSelect.trigger.isConnected) {
      closeSelect(activeSelect, false);
      return;
    }
    var tr = activeSelect.trigger.getBoundingClientRect();
    if (tr.bottom < 0 || tr.top > window.innerHeight) {
      closeSelect(activeSelect, false);
      return;
    }
    positionSelectListbox(activeSelect);
  }, {capture: true, passive: true});

  document.addEventListener('reset', function () {
    setTimeout(function () {
      document.querySelectorAll('select.mh-select[data-mh-select-ready="true"]').forEach(function (sel) {
        if (selectStates.has(sel)) syncSelectTrigger(selectStates.get(sel));
      });
    }, 0);
  }, true);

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
      if (activeSelect && activeSelect.open && (dlg.contains(activeSelect.trigger) || !activeSelect.trigger.isConnected)) {
        closeSelect(activeSelect, false);
      }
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

    scope.querySelectorAll('button, input, select, textarea, details, dialog, progress, meter, table').forEach(function (el) {
      if (el.hasAttribute('hidden')) return;
      if (el.tagName === 'SELECT' && el.getAttribute('data-mh-select-ready') === 'true') return;
      if (el.tagName === 'INPUT' && el.getAttribute('type') === 'hidden') return;
      if (el.tagName === 'INPUT' && el.getAttribute('type') === 'file') {
        if (el.closest('.mh-dropzone') || (typeof getComputedStyle === 'function' && getComputedStyle(el).display === 'none')) {
          return;
        }
      }
      var customHost = el.closest('[data-mh-custom], [data-mehan-custom]');
      var hasCustomAttr = Boolean(
        customHost &&
          (customHost.getAttribute('data-mh-custom') || customHost.getAttribute('data-mehan-custom') || '').trim()
      );
      if (el.tagName === 'SELECT') {
        if (!hasCustomAttr) {
          flag(el, 'Raw unhydrated <select> falls back to stiff native OS dropdown; use class="mh-select" (auto-hydrated Listbox) or .mh-seg / .mh-choice-tiles.');
        }
        return;
      }
      if (el.tagName === 'DETAILS') {
        if (!el.classList.contains('mh-disclosure') && !hasCustomAttr) {
          flag(el, 'Raw unstyled <details> missing .mh-disclosure class.');
        }
        return;
      }
      if (el.tagName === 'DIALOG') {
        var dCls = String(el.className || '');
        if (!/\\b(mh-modal|mh-drawer|mh-cmd-palette|mehan-|astryx-)\\b/.test(dCls) && !hasCustomAttr) {
          flag(el, 'Raw unstyled <dialog> missing .mh-modal, .mh-drawer, or .mh-cmd-palette.');
        }
        return;
      }
      if (el.tagName === 'PROGRESS' || el.tagName === 'METER') {
        if (!hasCustomAttr) {
          flag(el, 'Raw browser <' + el.tagName.toLowerCase() + '> leaks native OS bar chrome; use .mh-progress > .mh-progress-fill.');
        }
        return;
      }
      if (el.tagName === 'TABLE') {
        var tCls = String(el.className || '');
        if (!/\\b(mh-table|mh-sr-only|mehan-sr-only|astryx-table)\\b/.test(tCls) && !hasCustomAttr) {
          flag(el, 'Raw unstyled <table> missing .mh-table inside .mh-table-wrap.');
        }
        return;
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
      if (!el.closest('.mh-otp, .mh-seg, .mh-anchor-grid')) {
        var cls = el.className || '';
        if (!hasCustomAttr && typeof cls === 'string' && !/\\b(mh-|mehan-|astryx-)/.test(cls)) {
          flag(el, 'Raw unstyled <' + el.tagName.toLowerCase() + '> missing Mehan class (or data-mh-custom="<reason>").');
        }
      }
      if (typeof getComputedStyle === 'function' && el instanceof HTMLElement && el.getClientRects().length > 0) {
        var cs = getComputedStyle(el);
        if (cs.borderTopStyle === 'outset' || cs.borderTopStyle === 'inset') {
          flag(el, 'Browser-default UA border (' + cs.borderTopStyle + ') leaked on <' + el.tagName.toLowerCase() + '>.');
        }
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
      if (!dlg.querySelector('[data-mh-vignette]')) {
        flag(dlg, 'Consequence alertdialog missing [data-mh-vignette="delete|reset|replace|restore"].');
      }
    });

    // UX & Interface Writing Guards (Accessible Labels, Concrete Placeholders & Specific Verb+Noun CTAs)
    var BANNED_VAGUE_BTN_RE = /^(?:submit|ok|okay|yes|no|proceed|process|oke|ya|tidak)$/i;
    var CREATE_DLG_RE = /^(?:add|create|new|invite|register|propose|tambah|buat|undang|daftarkan)\\b/i;
    var BARE_SAVE_RE = /^(?:save|simpan)$/i;
    var LAZY_PH_RE = /^(?:enter\\s+(?:text|value|here|name|email|title)|type\\s+(?:here|something|text)|input\\s+(?:here|text|value)|write\\s+here|masukkan\\s+(?:teks|nilai|data|nama|email|di\\s+sini)|ketik\\s+(?:di\\s+sini|sesuatu)|isi\\s+di\\s+sini|\\.{2,}|-+)$/i;
    var NON_TEXT_INPUT_RE = /^(?:hidden|submit|button|reset|image|checkbox|radio|range|color|file|date|time|datetime-local|month|week|number)$/i;

    scope.querySelectorAll('input, textarea').forEach(function (el) {
      if (el.hasAttribute('hidden')) return;
      if (el.closest('[data-mh-specimen], [data-mehan-specimen], .mh-otp')) return;
      var customHost = el.closest('[data-mh-custom], [data-mehan-custom]');
      if (customHost && (customHost.getAttribute('data-mh-custom') || customHost.getAttribute('data-mehan-custom') || '').trim()) {
        return;
      }
      var tag = el.tagName.toLowerCase();
      var inputType = tag === 'input' ? String(el.getAttribute('type') || 'text').trim().toLowerCase() : 'textarea';
      if (tag === 'input' && inputType === 'hidden') return;
      if (tag === 'input' && inputType === 'file' && (el.closest('.mh-dropzone') || (typeof getComputedStyle === 'function' && getComputedStyle(el).display === 'none'))) {
        return;
      }
      if (tag === 'input' && (inputType === 'submit' || inputType === 'button' || inputType === 'reset' || inputType === 'image')) {
        return;
      }
      if (tag === 'input' && String(el.getAttribute('maxlength') || '') === '1') return;

      var wrapLabel = el.closest('label');
      var forLabel = el.id ? scope.querySelector('label[for="' + el.id.replace(/\\\\/g, '\\\\\\\\').replace(/"/g, '\\\\"') + '"]') : null;
      var ariaLabel = (el.getAttribute('aria-label') || '').trim();
      var ariaLabelledBy = (el.getAttribute('aria-labelledby') || '').trim();
      if (!wrapLabel && !forLabel && !ariaLabel && !ariaLabelledBy) {
        flag(el, 'Editable <' + tag + '> missing an accessible <label> or aria-label.');
      }

      if (tag === 'input' && (NON_TEXT_INPUT_RE.test(inputType) || inputType === 'password')) return;
      if (el.readOnly || el.disabled) return;
      var ph = String(el.getAttribute('placeholder') || '').trim();
      var labelNode = forLabel || (wrapLabel ? (wrapLabel.querySelector('.mh-label') || wrapLabel) : null);
      var labelText = labelNode ? String(labelNode.textContent || '').replace(/\\s+/g, ' ').trim() : ariaLabel;
      var escapedLbl = labelText ? labelText.replace(/[.*+?^{}$()|[\\]\\\\]/g, '\\\\$&') : '';
      var isEchoPh = Boolean(
        ph &&
          escapedLbl &&
          new RegExp('^(?:enter|type|input|fill|write|masukkan|ketik|isi)\\\\s+(?:your\\\\s+|the\\\\s+)?' + escapedLbl + '\\\\.?$', 'i').test(ph),
      );
      if (ph && (LAZY_PH_RE.test(ph) || isEchoPh)) {
        flag(el, 'Lazy placeholder "' + ph + '" on <' + tag + '>; provide a concrete example (e.g., "e.g., Nadia Putri") instead of echoing the label.');
      } else if (!ph && !String(el.value || '').trim() && !String(el.defaultValue || '').trim()) {
        flag(el, 'Blank free-text <' + tag + '> missing a concrete example placeholder (e.g., "e.g., Nadia Putri").');
      }
    });

    scope.querySelectorAll('button').forEach(function (btn) {
      if (btn.hasAttribute('hidden') || btn.closest('[data-mh-specimen], [data-mehan-specimen]')) return;
      if (
        btn.classList.contains('mh-icon-btn') ||
        btn.classList.contains('mh-panel-toggle') ||
        btn.classList.contains('mh-chip') ||
        btn.classList.contains('mh-choice') ||
        btn.classList.contains('mh-tab') ||
        btn.classList.contains('mh-select-option') ||
        btn.classList.contains('mh-select-trigger') ||
        btn.closest('.mh-seg') ||
        btn.getAttribute('role') === 'radio' ||
        btn.getAttribute('role') === 'tab' ||
        btn.getAttribute('role') === 'switch'
      ) {
        return;
      }
      var txt = String(btn.textContent || '').replace(/\\s+/g, ' ').trim();
      if (txt && BANNED_VAGUE_BTN_RE.test(txt)) {
        flag(btn, 'Vague button label "' + txt + '"; use a specific Verb + Noun label in Sentence case (e.g., "Add employee", "Save changes").');
      }
    });

    scope.querySelectorAll('dialog.mh-modal, dialog.mh-drawer').forEach(function (dlg) {
      if (dlg.closest('[data-mh-specimen], [data-mehan-specimen]') || dlg.getAttribute('role') === 'alertdialog') return;
      var titleEl = dlg.querySelector('.mh-modal-header strong, .mh-modal-header h1, .mh-modal-header h2, .mh-modal-header h3, .mh-modal-header h4');
      var dlgTitle = String((titleEl ? titleEl.textContent : dlg.getAttribute('aria-label')) || '').replace(/\\s+/g, ' ').trim();
      if (!dlgTitle || !CREATE_DLG_RE.test(dlgTitle)) return;
      var primaryBtn = dlg.querySelector('.mh-modal-footer .mh-btn-primary');
      if (!primaryBtn) return;
      var pTxt = String(primaryBtn.textContent || '').replace(/\\s+/g, ' ').trim();
      if (pTxt && BARE_SAVE_RE.test(pTxt)) {
        flag(primaryBtn, 'Creation dialog ("' + dlgTitle + '") uses bare "' + pTxt + '" CTA; use a specific Verb + Noun label matching the action (e.g., "' + dlgTitle + '").');
      }
    });

    // UX Flow & Decision-Context Guards (skipped inside component gallery specimens)
    scope.querySelectorAll('.mh-modal-footer, .mh-empty-actions').forEach(function (bar) {
      if (bar.closest('[data-mh-specimen]')) return;
      var primaries = Array.from(bar.querySelectorAll('.mh-btn-primary')).filter(function (b) {
        return !b.hasAttribute('hidden');
      });
      if (primaries.length > 1) {
        flag(bar, 'Competing primary CTAs (' + primaries.length + ' .mh-btn-primary) inside one decision action bar.');
      }
      if (bar.classList.contains('mh-empty-actions')) {
        var topControls = Array.from(bar.querySelectorAll('.mh-split, button, a.mh-btn')).filter(function (c) {
          return !c.parentElement || !c.parentElement.closest('.mh-split');
        });
        if (topControls.length > 2) {
          flag(bar, 'Empty state renders ' + topControls.length + ' top-level controls (max 2; group extras inside .mh-split).');
        }
      }
    });

    scope.querySelectorAll('.mh-seg').forEach(function (seg) {
      if (seg.closest('[data-mh-specimen]')) return;
      var btns = Array.from(seg.querySelectorAll(':scope > button')).filter(function (b) {
        return b.getClientRects().length > 0;
      });
      if (btns.length === 1) {
        flag(seg, 'Segmented control (.mh-seg) has only 1 option; requires at least 2.');
      } else if (btns.length > 1) {
        var firstTop = btns[0].getBoundingClientRect().top;
        if (btns.some(function (b) { return Math.abs(b.getBoundingClientRect().top - firstTop) > 4; })) {
          flag(seg, 'Segmented control (.mh-seg) wraps onto multiple rows; shorten labels or use .mh-select.');
        }
      }
    });

    scope.querySelectorAll('select.mh-select').forEach(function (sel) {
      if (sel.closest('[data-mh-specimen]')) return;
      if (sel.options && sel.options.length < 2) {
        flag(sel, 'Select control (.mh-select) has fewer than 2 options.');
      }
    });

    // Inner-Container Horizontal Overflow Check (catches clipped/overflowing badges, buttons & controls on mobile!)
    scope.querySelectorAll('.mh-badge, .mh-btn, .mh-seg, .mh-choice-tiles, .mh-input, .mh-select-trigger').forEach(function (el) {
      if (!(el instanceof HTMLElement) || !el.getClientRects().length) return;
      if (el.closest('.mh-chip-row-scroll, .mh-table-scroll, .mh-table-wrap, .mh-tabs, .mh-column-view')) return;
      var host = el.closest('.mh-card, dialog.mh-modal[open], dialog.mh-drawer[open]');
      if (!host) return;
      var hr = host.getBoundingClientRect();
      var er = el.getBoundingClientRect();
      if (er.right > hr.right + 2 || er.left < hr.left - 2) {
        flag(el, 'Inner container horizontal overflow on <' + el.tagName.toLowerCase() + '> inside ' + (host.className || host.tagName));
      }
    });

    var overflow = document.documentElement.scrollWidth - window.innerWidth;
    if (overflow > 2) {
      issues.push('Horizontal viewport overflow: +' + Math.round(overflow) + 'px');
    }
    return {ok: issues.length === 0, issues: issues};
  }

  function startMutationObserver() {
    if (typeof MutationObserver === 'undefined' || !document.body) return;
    domObserver = new MutationObserver(function (mutations) {
      if (isMutatingRuntime) return;
      var needsHydrate = false;
      for (var i = 0; i < mutations.length; i += 1) {
        var m = mutations[i];
        var t = m.target;
        if (t instanceof Element && t.closest('.mh-select-listbox, .mh-toast-stack')) continue;
        if (t instanceof HTMLSelectElement || (t instanceof Element && t.closest('select.mh-select'))) {
          needsHydrate = true;
          if (activeSelect && activeSelect.open && (t === activeSelect.select || activeSelect.select.contains(t))) {
            pendingActiveSelectRefresh = true;
          }
          continue;
        }
        if (m.type === 'childList' && m.addedNodes.length > 0) {
          for (var j = 0; j < m.addedNodes.length; j += 1) {
            var n = m.addedNodes[j];
            if (n instanceof Element && !n.classList.contains('mh-select-listbox') && !n.classList.contains('mh-toast-stack')) {
              needsHydrate = true;
              break;
            }
          }
        }
      }
      if (!needsHydrate || mutationScheduled) return;
      mutationScheduled = true;
      var run = function () {
        mutationScheduled = false;
        var refreshOpen = pendingActiveSelectRefresh;
        pendingActiveSelectRefresh = false;
        hydrate(document);
        if (refreshOpen && activeSelect && activeSelect.open) {
          withRuntimeMutation(function () {
            renderSelectOptions(activeSelect);
            positionSelectListbox(activeSelect);
            if (activeSelect.activeIndex >= 0) setActiveSelectOption(activeSelect, activeSelect.activeIndex);
          });
        }
      };
      if (typeof requestAnimationFrame === 'function') requestAnimationFrame(run);
      else setTimeout(run, 16);
    });
    domObserver.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['disabled', 'aria-invalid', 'label', 'selected'],
    });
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
      startMutationObserver();
      runDoctorIfRequested();
    });
  } else {
    hydrate(document);
    startMutationObserver();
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
