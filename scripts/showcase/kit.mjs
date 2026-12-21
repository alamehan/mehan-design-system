#!/usr/bin/env node
/**
 * Generates self-contained Mehan Showcase BYOAI Handoff Kits in `.showcase-byoai/`:
 *   - MEHAN-SHOWCASE-BYOAI-KIT.md       (1-file attachment with 23-rule contract & high-fidelity preview harness)
 *   - PROMPT-STARTER.txt                (copy-paste kickoff with Step 0 Mandatory Sandbox Preflight)
 *   - mehan-showcase-byoai-kit.zip      (Strategy 2 Surgical Source-Slice ZIP + _OFFLOAD/ + real CSS + 2 plate & 2 full refs)
 *   - mehan-showcase-full-repo-kit.zip  (Strategy 1 Clean Full-Repo ZIP via `--full-repo` + Privacy & Noise Firewall)
 *   - REGISTRY-STATE.json               (live snapshot with baseCommit, concepts, claimed recipes, and catalog IDs)
 *   - README.md + inbox/                (local dropzone for `pnpm showcase:import`)
 *
 * Re-run any time (and automatically after `pnpm showcase:import`) so remaining slots
 * and claimed component signatures stay 100% synchronized with the live repository.
 */
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {
  COMMON_COMPONENTS,
  SHARED_GALLERY_CLASSES,
  arrangeDemos,
  arrangementViolations,
  renderTagsForSpecimen,
} from './validate-capsule.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const galleryDir = path.join(repoRoot, 'apps/studio/src/gallery');
const catalogDir = path.join(repoRoot, 'apps/studio/src/catalog');
const outDir = path.join(repoRoot, '.showcase-byoai');

// Built from fragments so this script never triggers repo hygiene scans itself.
const OUTBOUND_FORBIDDEN_RE = new RegExp(
  [
    'port' + 'folio-v5',
    'owner-' + 'vault',
    'session-' + 'logs',
    'chron' + 'icle\\.json',
    '(?<![A-Za-z0-9:/])[A-Za-z]:\\\\',
    '\\b[A-Za-z]:/(?:Us' + 'ers|ho' + 'me|work' + 'space|re' + 'pos)\\b',
    '/Us' + 'ers/[A-Za-z0-9_-]{3,}',
    '/ho' + 'me/(?!runner\\b)[A-Za-z0-9_-]{3,}',
    'sk-' + 'ant-',
    'sk-' + 'proj-',
    'AIza' + 'Sy',
    'ghp' + '_',
    'github_' + 'pat_',
  ].join('|'),
  'i',
);

const FULL_REPO_BINARY_EXT_RE = /\.(?:woff2?|ttf|otf|png|jpe?g|webp|gif|ico|bmp|tgz|gz|zip|pdf|mp4|webm|mp3|wav|pyc)$/i;

function getHeadCommit() {
  try {
    return execFileSync('git', ['rev-parse', '--short', 'HEAD'], {
      cwd: repoRoot,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      windowsHide: true,
    }).trim();
  } catch {
    return 'unknown';
  }
}

function assertCleanOutboundEntries(entries) {
  for (const entry of entries) {
    if (typeof entry.data !== 'string') continue;
    const hit = OUTBOUND_FORBIDDEN_RE.exec(entry.data);
    if (hit) {
      throw new Error(
        `Outbound Privacy Firewall blocked "${entry.path}" due to restricted token "${hit[0]}". Scrub before packing.`,
      );
    }
  }
}

function buildPreviewShimsSource() {
  return `// Copy ONLY the extra component shims actually used by your chosen slot into Zone 1.
// All prop contracts match real @astryxdesign/core & @mehan/astryx components 1:1.
// All controls lock --color-accent to neutral Mehan Blueberry (Rule R5: never restyle controls to match art hue).

const Token = ({label, color = 'neutral', onClick}) => {
  const Tag = onClick ? 'button' : 'span';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      className={\`mh-pv-token\${color && color !== 'neutral' ? ' is-selected' : ''}\`}
      onClick={onClick}
    >
      {label}
    </Tag>
  );
};

const SegmentedControl = ({label, value, onChange, children}) => (
  <div className="mh-pv-seg" role="radiogroup" aria-label={label}>
    {React.Children.map(children, child =>
      React.isValidElement(child)
        ? React.cloneElement(child, {active: child.props.value === value, onSelect: () => onChange?.(child.props.value)})
        : child,
    )}
  </div>
);
const SegmentedControlItem = ({label, icon, active, onSelect}) => (
  <button type="button" role="radio" aria-checked={Boolean(active)} className={\`mh-pv-seg-item\${active ? ' is-active' : ''}\`} onClick={onSelect}>
    {icon}
    <span>{label}</span>
  </button>
);

const Switch = ({label, value, onChange, isDisabled}) => (
  <button type="button" role="switch" aria-checked={Boolean(value)} disabled={isDisabled} className={\`mh-pv-switch\${value ? ' is-on' : ''}\`} onClick={() => onChange?.(!value)}>
    <span className="mh-pv-switch-track"><span className="mh-pv-switch-thumb" /></span>
    {label ? <span className="mh-pv-switch-label">{label}</span> : null}
  </button>
);

const CheckboxInput = ({label, value, onChange, isDisabled}) => (
  <label className="mh-pv-check">
    <input type="checkbox" checked={Boolean(value)} disabled={isDisabled} onChange={e => onChange?.(e.target.checked)} />
    <span>{label}</span>
  </label>
);

const Selector = ({label, value, options = [], onChange}) => (
  <label className="mh-pv-select-wrap">
    {label ? <span className="mh-pv-field-label">{label}</span> : null}
    <select className="mh-pv-select" value={value} onChange={e => onChange?.(e.target.value)}>
      {options.map(opt => (
        <option key={opt.value ?? opt.id} value={opt.value ?? opt.id}>{opt.label}</option>
      ))}
    </select>
  </label>
);

const InlineMessage = ({message, status = 'info', fieldId}) => (
  <div id={fieldId} role={status === 'error' ? 'alert' : 'status'} className={\`mh-pv-inline mh-pv-inline-\${status}\`}>
    <span>{message}</span>
  </div>
);

const MetricCard = ({label, value, delta, caption, icon}) => (
  <div className="mh-pv-metric">
    <span className="mh-pv-metric-label">{icon}{label}</span>
    <strong className="mh-pv-metric-val">{value}</strong>
    {delta ? <span className="mh-pv-metric-delta">{typeof delta === 'object' ? delta.value : delta}</span> : null}
    {caption ? <span className="mh-pv-metric-label">{caption}</span> : null}
  </div>
);

const StatusDot = ({variant = 'success', label}) => (
  <span className="mh-pv-dot-wrap" role={label ? 'img' : undefined} aria-label={label}>
    <span className={\`mh-pv-dot mh-pv-dot-\${variant}\`} aria-hidden="true" />
  </span>
);

const ProgressBar = ({value = 0, max = 100, label}) => (
  <div className="mh-pv-progress" role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}>
    <div className="mh-pv-progress-fill" style={{width: \`\${Math.max(0, Math.min(100, (value / Math.max(1, max)) * 100))}%\`}} />
  </div>
);

const Divider = () => <hr className="mh-pv-divider" />;

const ClickableCard = ({className = '', onClick, label, children}) => (
  <div className={\`astryx-card mh-pv-clickable \${className}\`}>
    <button type="button" aria-label={label} onClick={onClick} />
    {children}
  </div>
);

const ChoiceTiles = ({label, value, options = [], columns = 2, onChange, isDisabled}) => (
  <div className="mh-pv-tiles" role="radiogroup" aria-label={label} style={{gridTemplateColumns: \`repeat(\${columns}, minmax(0, 1fr))\`}}>
    {options.map(opt => {
      const selected = opt.value === value;
      return (
        <button key={opt.value} type="button" role="radio" aria-checked={selected} disabled={Boolean(isDisabled || opt.isDisabled)} className={\`mh-pv-tile\${selected ? ' is-selected' : ''}\`} onClick={() => onChange?.(opt.value)}>
          {opt.visual}
          <span className="mh-pv-tile-label">{opt.label}</span>
          {opt.description ? <span className="mh-pv-tile-detail">{opt.description}</span> : null}
          {opt.badge ? <span className="mh-pv-badge mh-pv-badge-neutral">{opt.badge}</span> : null}
        </button>
      );
    })}
  </div>
);

const ToggleButton = ({label, icon, isPressed, onPressedChange}) => (
  <button type="button" aria-pressed={Boolean(isPressed)} className={\`mh-pv-btn mh-pv-btn-secondary\${isPressed ? ' is-pressed' : ''}\`} onClick={() => onPressedChange?.(!isPressed)}>
    {icon}
    {label}
  </button>
);

const NumberInput = ({label, value = 0, min = 0, max = 999, step = 1, onChange}) => (
  <div className="mh-pv-num" aria-label={label}>
    <button type="button" onClick={() => onChange?.(Math.max(min, Number(value) - step))}>−</button>
    <span>{value}</span>
    <button type="button" onClick={() => onChange?.(Math.min(max, Number(value) + step))}>+</button>
  </div>
);

const ColorSwatch = ({color, label, isSelected, onSelect}) => (
  <button type="button" aria-label={label} aria-pressed={Boolean(isSelected)} className={\`mh-pv-swatch\${isSelected ? ' is-selected' : ''}\`} style={{background: color}} onClick={() => onSelect?.(color)} />
);

const CopyButton = ({value, label = 'Copy'}) => {
  const [copied, setCopied] = useState(false);
  return (
    <button type="button" className="mh-pv-btn mh-pv-btn-secondary mh-pv-btn-sm" onClick={() => { navigator.clipboard?.writeText?.(String(value)); setCopied(true); setTimeout(() => setCopied(false), 1200); }}>
      {copied ? 'Copied' : label}
    </button>
  );
};

const Avatar = ({name = 'A', size = 'md'}) => {
  const px = typeof size === 'number' ? size : size === 'sm' ? 28 : size === 'lg' ? 44 : 36;
  return (
    <span className="mh-pv-avatar" style={{width: px, height: px, fontSize: Math.round(px * 0.4)}} aria-hidden="true">
      {String(name).slice(0, 2).toUpperCase()}
    </span>
  );
};
`;
}

function buildOffloadEntryMd({builtCount, openCount, baseCommit, mode, isFullRepo = false}) {
  const refPrefix = isFullRepo ? 'apps/studio/src/gallery/demos' : 'references';
  const docsNote = isFullRepo
    ? '`apps/studio/src/gallery/GUIDE.md` and `apps/studio/src/gallery/POLISH.md`'
    : '`docs/GUIDE.md` and `docs/POLISH.md`';
  return `# _OFFLOAD/ENTRY.md — Mehan Showcase GPS Control Plane

> **Snapshot:** \`${baseCommit}\` · **Kit Version:** \`2\` · **Package Mode:** \`${mode}\` · **Built:** \`${builtCount}\` · **Open Planned Slots:** \`${openCount}\` (plus unlimited \`101+\` Expansion)

## Mandatory Start Order (Do Not Wander Repo Blindly!)
1. **Step 0 · Sandbox Preflight:** Confirm Python 3 execution works, read \`_OFFLOAD/MANIFEST.json\`, and print:
   \`SANDBOX: OK | PYTHON: <version> | SNAPSHOT: ${baseCommit} | OPEN_SLOTS: ${openCount}\`
   *(If code execution is disabled in this chat tab, STOP and tell the user — never pretend to read a ZIP from passive text preview!)*
2. **Read Rules & Live Slots:** Open \`MEHAN-SHOWCASE-BYOAI-KIT.md\` (or \`_OFFLOAD/MANIFEST.json\` + \`REGISTRY-STATE.json\`) to inspect \`Pack A..H\`, \`Exp-A..H\`, claimed recipes, and all **23 Hard Gate Rules**.
3. **Inspect Authentic References:**
   - Guidelines & polish rubric: ${docsNote}.
   - Golden \`v1.8.0\` references (\`2 plate + 2 full\`): \`${refPrefix}/followADesignToken.tsx\`, \`${refPrefix}/readAnAnalogClock.tsx\`, \`${refPrefix}/seeATableJoin.tsx\`, \`${refPrefix}/sneakerDesigner.tsx\`.
   - Extra faithful Canvas preview shims (copy ONLY what your slot uses): \`_OFFLOAD/PREVIEW-SHIMS.jsx\`.
   - Real Mehan token CSS reference: \`tokens/mehan-portable.css\`${isFullRepo ? ' and `apps/studio/src/gallery/gallery.css`' : ''}.
4. **Choose Output Lane With User:**
   - **Lane A (Live 440×300 Canvas, 1 demo/turn):** Render the Dual-Mode Canvas Capsule with the Mehan Tactile Preview Skin + live \`R19\`/\`R21\` Gate Sensor.
   - **Lane B (Sandbox Batch ZIP, 3–5 demos/batch):** Write pure \`// @mehan-capsule\` \`.tsx\` files (placed flat at the ZIP root, e.g. \`fold-a-field-guide.tsx\`), verify ALL pass \`python3 validate-capsule.py <files...> --state REGISTRY-STATE.json\` with **\`0 failed\`**, and export a single downloadable \`showcase-batch.zip\`.
`;
}

/** Parses GALLERY_CONCEPTS from `apps/studio/src/gallery/concepts.ts`. */
export function loadLiveConcepts() {
  const src = fs.readFileSync(path.join(galleryDir, 'concepts.ts'), 'utf8');
  const start = src.indexOf('export const GALLERY_CONCEPTS');
  const arrStart = src.indexOf('[', start);
  const arrEnd = src.lastIndexOf('];');
  const body = src.slice(arrStart + 1, arrEnd);

  const concepts = [];
  const objMatches = body.match(/\{\s*id:\s*['"][a-z0-9-]+['"][\s\S]*?status:\s*['"](?:idea|approved|built)['"],?\s*\}/g) ?? [];
  const readStr = (chunk, key) => {
    const m = chunk.match(new RegExp(`\\b${key}:\\s*(['"\`])([\\s\\S]*?)\\1`));
    return m ? m[2] : undefined;
  };
  const readNum = (chunk, key) => {
    const m = chunk.match(new RegExp(`\\b${key}:\\s*(-?\\d+(?:\\.\\d+)?)`));
    return m ? Number(m[1]) : 0;
  };

  for (const chunk of objMatches) {
    concepts.push({
      id: readStr(chunk, 'id'),
      collection: readStr(chunk, 'collection'),
      title: readStr(chunk, 'title'),
      verb: readStr(chunk, 'verb'),
      subject: readStr(chunk, 'subject'),
      motif: readStr(chunk, 'motif'),
      lead: readStr(chunk, 'lead'),
      tone: readStr(chunk, 'tone'),
      frame: readStr(chunk, 'frame'),
      hue: readNum(chunk, 'hue'),
      preview: readStr(chunk, 'preview'),
      interaction: readStr(chunk, 'interaction'),
      loop: readStr(chunk, 'loop'),
      status: readStr(chunk, 'status'),
    });
  }
  return concepts;
}

/** Extracts all canonical specimen IDs and rich specimen definitions from `apps/studio/src/catalog/`. */
export function loadCatalogSpecimens() {
  const cardSrc = fs.readFileSync(path.join(catalogDir, 'SpecimenCard.tsx'), 'utf8');
  const formBlock = cardSrc.match(/FORM_CONTROL_SUBGROUPS[\s\S]*?\n\];/)?.[0] ?? '';
  const formIds = [...formBlock.matchAll(/['"]([a-z0-9-]+)['"]/g)]
    .map(m => m[1])
    .filter(id => !['text-editors', 'selection-search', 'numeric-spatial', 'dates-time', 'color-media'].includes(id));

  const catBlock = cardSrc.match(/CANONICAL_CATEGORY_SPECIMEN_IDS[\s\S]*?\n\};/)?.[0] ?? '';
  const otherIds = [...catBlock.matchAll(/['"]([a-z][a-z0-9-]*)['"]/g)].map(m => m[1]);
  const allIds = [...new Set([...otherIds, ...formIds])];

  // Collect real exported component names from @astryxdesign/core and @mehan/astryx
  const corePkg = JSON.parse(
    fs.readFileSync(path.join(repoRoot, 'node_modules/@astryxdesign/core/package.json'), 'utf8'),
  );
  const coreComponents = new Set(
    Object.keys(corePkg.exports ?? {})
      .filter(k => /^\.\/[A-Z][A-Za-z0-9]+$/.test(k))
      .map(k => k.slice(2)),
  );
  for (const extra of ['DemoCard', 'Card', 'Step', 'BreadcrumbItem', 'SegmentedControlItem', 'ListItem']) {
    coreComponents.add(extra);
  }
  const mehanIndex = fs.readFileSync(path.join(repoRoot, 'packages/astryx/src/index.ts'), 'utf8');
  const mehanComponents = new Set([...mehanIndex.matchAll(/\b([A-Z][A-Za-z0-9]+)\b/g)].map(m => m[1]));

  // Parse SpecimenDefinition metadata across Catalog*.tsx
  const detailsById = new Map();
  for (const file of fs.readdirSync(catalogDir)) {
    if (!file.startsWith('Catalog') || !file.endsWith('.tsx')) continue;
    const text = fs.readFileSync(path.join(catalogDir, file), 'utf8');
    const entryRe =
      /\{\s*id:\s*'([a-z0-9-]+)',\s*name:\s*'([^']+)',\s*category:\s*'([^']+)',\s*pkg:\s*'(core|mehan)'[\s\S]*?summaryEn:\s*(?:'([^']*)'|"([^"]*)"|`([^`]*)`)[\s\S]*?code:\s*`([\s\S]*?)`,/g;
    for (const m of text.matchAll(entryRe)) {
      const id = m[1];
      const summary = (m[5] ?? m[6] ?? m[7] ?? '').replace(/\s+/g, ' ').trim();
      const code = m[8].replace(/\\n/g, '\n').replace(/\\`/g, '`').trim();
      detailsById.set(id, {
        id,
        name: m[2],
        category: m[3],
        pkg: m[4],
        summary,
        code,
      });
    }
  }

  // Filter which specimen IDs can safely appear in `demo.components` (their renderTags exist as real JSX components)
  const nonDemoIds = new Set([
    'app-shell',
    'studio-shell',
    'workspace-layout',
    'resizable',
    'icon',
    'toast',
    'top-nav',
    'side-nav',
    'mobile-nav',
    'dialog',
    'alert-dialog',
    'modal-vignette',
    'drawer',
    'bottom-sheet',
    'command-palette',
    'shortcut-sheet',
    'tour',
    'lightbox',
    'overlay',
    'visually-hidden',
    'media-theme',
    'syntax-theme',
  ]);
  const renderableSpecimens = allIds.filter(id => {
    if (id.startsWith('hook-') || nonDemoIds.has(id)) return false;
    const tags = renderTagsForSpecimen(id);
    return tags.some(t => coreComponents.has(t) || mehanComponents.has(t));
  });

  return {allIds, renderableSpecimens, detailsById, coreComponents, mehanComponents};
}

/** Scans built demos for claimed component recipes and CSS classes. */
export function loadBuiltDemoClaims() {
  const demosDir = path.join(galleryDir, 'demos');
  const claimedSignatures = {};
  const usedSpecimens = new Set();
  const claimedCssClasses = {};

  for (const file of fs.readdirSync(demosDir)) {
    if (!file.endsWith('.tsx')) continue;
    const text = fs.readFileSync(path.join(demosDir, file), 'utf8');
    const idMatch = text.match(/GalleryDemoDefinition\s*=\s*\{\s*id:\s*'([a-z0-9-]+)'/);
    if (!idMatch) continue;
    const demoId = idMatch[1];
    const compMatch = text.match(/components:\s*\[([^\]]+)\]/);
    if (compMatch) {
      const comps = [...compMatch[1].matchAll(/'([a-z0-9-]+)'/g)].map(m => m[1]);
      for (const c of comps) usedSpecimens.add(c);
      const sig = comps
        .filter(c => !COMMON_COMPONENTS.has(c))
        .sort()
        .join('+');
      if (sig) claimedSignatures[sig] = demoId;
    }
    for (const clsMatch of text.matchAll(/\b(mh-demo-[a-z0-9-]+)\b/g)) {
      const cls = clsMatch[1];
      if (!SHARED_GALLERY_CLASSES.has(cls)) {
        claimedCssClasses[cls] = demoId;
      }
    }
  }
  return {claimedSignatures, usedSpecimens, claimedCssClasses};
}

/** Natural full-frame candidates among the planned idea slots (at most 1 placed per Pack). */
const NATURAL_FULL_IDEAS = new Set([
  'read-the-harbor-wind',
  'where-readers-go',
  'track-a-chart-climb',
  'explore-the-lunch-rush',
  'find-overlap-across-cities',
  'build-an-isometric-room',
  'set-a-cleaning-zone',
  'make-a-connection',
]);

/** Domain-tailored, canvas-friendly component recipes for the 39 planned slots. */
const CURATED_SLOT_RECIPES = {
  'fold-a-field-guide': ['segmented-control', 'divider', 'badge', 'button', 'card'],
  'make-a-festival-pass': ['text-input', 'toggle-button', 'badge', 'button', 'card'],
  'find-a-studio-companion': ['selectable-card', 'inline-message', 'badge', 'button', 'card'],
  'book-a-bike-repair': ['selector', 'inline-message', 'badge', 'button', 'card'],
  'trade-a-shift': ['avatar', 'inline-message', 'badge', 'button', 'card'],
  'find-the-blocker': ['button-group', 'inline-message', 'badge', 'button', 'card'],
  'prepare-a-safe-preview': ['checkbox-list', 'segmented-control', 'badge', 'button', 'card'],
  'find-overlap-across-cities': ['slider', 'token', 'badge', 'button'],
  'where-readers-go': ['segmented-control', 'metric-card', 'badge', 'button'],
  'read-the-harbor-wind': ['segmented-control', 'status-dot', 'badge', 'button'],
  'track-a-chart-climb': ['selector', 'token', 'badge', 'button'],
  'explore-the-lunch-rush': ['switch', 'metric-card', 'badge', 'button'],
  'plan-a-climbing-sequence': ['clickable-card', 'button-group', 'badge', 'button', 'card'],
  'sequence-a-vinyl-side': ['list', 'inline-message', 'badge', 'button', 'card'],
  'animate-a-paper-bird': ['segmented-control', 'switch', 'toggle-button', 'badge', 'card'],
  'cut-shapes-from-shapes': ['segmented-control', 'precision-slider', 'info-tip', 'badge', 'card'],
  'build-an-isometric-room': ['clickable-card', 'segmented-control', 'badge', 'button'],
  'separate-the-ink-layers': ['slider', 'checkbox-input', 'badge', 'button', 'card'],
  'set-a-cleaning-zone': ['checkbox-input', 'status-dot', 'badge', 'button'],
  'shelter-the-patio': ['segmented-control', 'slider', 'inline-message', 'badge', 'card'],
  'set-a-guest-access-window': ['toggle-button', 'selector', 'inline-message', 'badge', 'card'],
  'organize-the-fridge': ['clickable-card', 'token', 'badge', 'button', 'card'],
  'fill-a-lunch-box': ['selector', 'clickable-card', 'badge', 'button', 'card'],
  'exchange-a-size': ['segmented-control', 'color-swatch', 'inline-message', 'badge', 'button', 'card'],
  'reconcile-the-shelf': ['clickable-card', 'number-input', 'inline-message', 'badge', 'button', 'card'],
  'tailor-a-jacket': ['precision-slider', 'radio-list', 'badge', 'button', 'card'],
  'unlock-a-production-run': ['number-input', 'progress-bar', 'inline-confirm', 'badge', 'card'],
  'collect-city-memories': ['tab-list', 'segmented-control', 'badge', 'button', 'card'],
  'make-a-connection': ['choice-tiles', 'status-dot', 'badge', 'button'],
  'find-a-bike-return-dock': ['selector', 'switch', 'status-dot', 'badge', 'card'],
  'choose-a-train-carriage': ['choice-tiles', 'inline-message', 'badge', 'button', 'card'],
  'count-foreign-change': ['clickable-card', 'progress-bar', 'badge', 'button', 'card'],
  'complete-a-reflection': ['clickable-card', 'switch', 'badge', 'button', 'card'],
  'build-a-sentence': ['token', 'inline-message', 'badge', 'button', 'card'],
  'compare-orbital-periods': ['segmented-control', 'angle-dial', 'badge', 'button', 'card'],
  'rebuild-a-sailboat': ['clickable-card', 'inline-message', 'badge', 'button', 'card'],
  'test-a-responsive-component': ['slider', 'more-menu', 'badge', 'button', 'card'],
  'align-a-tiny-icon': ['precision-slider', 'segmented-control', 'code', 'badge', 'card'],
  'rehearse-a-failed-save': ['text-area', 'banner', 'badge', 'button', 'card'],
};

/** Compact 440×300-friendly anchor specimens for 101+ Expansion Recipes. */
const ANCHOR_POOL_ORDER = [
  'property-row',
  'split-button',
  'selectable-card',
  'angle-dial',
  'selector',
  'text-area',
  'divider',
  'pagination',
  'tab-list',
  'toolbar',
  'dropdown-menu',
  'more-menu',
  'popover',
  'tooltip',
  'hover-card',
  'banner',
  'error-summary',
  'blockquote',
  'markdown',
  'middle-truncate',
  'timestamp',
  'timer',
  'thumbnail',
  'link',
  'date-input',
  'time-input',
  'color-well',
  'timeline-scrubber',
  'digit-entry',
  'overflow-list',
  'item',
  'section',
  'scrollable-area',
  'field',
  'input-group',
  'theme-switch',
];

const SECONDARY_MIXERS = [
  'segmented-control',
  'slider',
  'switch',
  'progress-bar',
  'inline-message',
  'info-tip',
  'token',
  'code',
  'copy-button',
  'number-input',
  'toggle-button',
  'button-group',
  'status-dot',
  'stepper',
  'collapsible',
  'breadcrumbs',
];

function allocateUniqueRecipes(openConcepts, renderableSet, claimedSignatures) {
  const taken = new Set(Object.keys(claimedSignatures));
  const pool = ANCHOR_POOL_ORDER.filter(id => renderableSet.has(id));

  const pickRecipe = (seedIndex, frame) => {
    const base = frame === 'plate' ? ['badge', 'button', 'card'] : ['badge', 'button'];
    // First try single unused anchor
    for (let offset = 0; offset < pool.length; offset += 1) {
      const anchor = pool[(seedIndex + offset) % pool.length];
      const sig = [anchor].sort().join('+');
      if (!taken.has(sig)) {
        taken.add(sig);
        return {recipe: [anchor, ...base], signature: sig};
      }
    }
    // Next try anchor + secondary mixer pairs
    for (let i = 0; i < pool.length; i += 1) {
      const a = pool[(seedIndex + i) % pool.length];
      for (let j = 0; j < SECONDARY_MIXERS.length; j += 1) {
        const b = SECONDARY_MIXERS[(seedIndex + j) % SECONDARY_MIXERS.length];
        if (a === b || !renderableSet.has(b)) continue;
        const sig = [a, b].sort().join('+');
        if (!taken.has(sig)) {
          taken.add(sig);
          return {recipe: [a, b, ...base], signature: sig};
        }
      }
    }
    throw new Error('Exhausted unique component recipe combinations.');
  };

  // Partition open concepts: art-led first, ui-led second, interleaved so each Pack of 5 has <= 1 full
  const openFull = openConcepts.filter(c => NATURAL_FULL_IDEAS.has(c.id));
  const openPlateArt = openConcepts.filter(c => !NATURAL_FULL_IDEAS.has(c.id) && c.lead === 'art');
  const openPlateUi = openConcepts.filter(c => !NATURAL_FULL_IDEAS.has(c.id) && c.lead === 'ui');
  const plateOrdered = [...openPlateArt, ...openPlateUi];

  const packCount = Math.max(1, Math.ceil(openConcepts.length / 5));
  const packs = Array.from({length: openConcepts.length === 0 ? 0 : packCount}, (_, idx) => ({
    packId: `Pack ${String.fromCharCode(65 + idx)}`,
    focus: '',
    slots: [],
  }));

  let fullIdx = 0;
  let plateIdx = 0;
  for (let p = 0; p < packs.length; p += 1) {
    if (fullIdx < openFull.length) {
      packs[p].slots.push({...openFull[fullIdx++], assignedFrame: 'full'});
    }
    while (packs[p].slots.length < 5 && plateIdx < plateOrdered.length) {
      packs[p].slots.push({...plateOrdered[plateIdx++], assignedFrame: 'plate'});
    }
  }
  while (plateIdx < plateOrdered.length) {
    packs[packs.length - 1].slots.push({...plateOrdered[plateIdx++], assignedFrame: 'plate'});
  }
  while (fullIdx < openFull.length) {
    packs[packs.length - 1].slots.push({...openFull[fullIdx++], assignedFrame: 'full'});
  }

  let recipeCursor = 0;
  for (const pack of packs) {
    const artCount = pack.slots.filter(s => s.lead === 'art').length;
    pack.focus =
      artCount >= Math.ceil(pack.slots.length / 2)
        ? 'Illustration-led (Ideal: Claude Web / Gemini Web)'
        : 'Interface & interactive logic (Ideal: ChatGPT Web / Claude Web)';
    for (const slot of pack.slots) {
      const curated = CURATED_SLOT_RECIPES[slot.id];
      if (curated && curated.every(id => renderableSet.has(id) || COMMON_COMPONENTS.has(id))) {
        const sig = curated
          .filter(id => !COMMON_COMPONENTS.has(id))
          .sort()
          .join('+');
        if (!taken.has(sig)) {
          taken.add(sig);
          slot.suggestedComponents = curated;
          slot.suggestedSignature = sig;
          continue;
        }
      }
      const {recipe, signature} = pickRecipe(recipeCursor++, slot.assignedFrame);
      slot.suggestedComponents = recipe;
      slot.suggestedSignature = signature;
    }
  }

  // Pre-deal 40 collision-free Expansion Recipes (Exp-A .. Exp-H, 5 each) for 101+ new ideas
  const expansionPacks = Array.from({length: 8}, (_, pIdx) => {
    const letter = String.fromCharCode(65 + pIdx);
    const items = Array.from({length: 5}, (__, itemIdx) => {
      const frame = itemIdx === 4 ? 'full' : 'plate';
      const {recipe, signature} = pickRecipe(recipeCursor++, frame);
      return {
        slotTag: `Exp-${letter}${itemIdx + 1}`,
        recommendedFrame: frame,
        recommendedLead: itemIdx < 3 ? 'art' : 'ui',
        suggestedComponents: recipe,
        suggestedSignature: signature,
      };
    });
    return {packId: `Exp-${letter}`, items};
  });

  return {packs, expansionPacks};
}

function buildStarterPrompt(builtCount, openCount, baseCommit) {
  return `LANGKAH 0 WAJIB — SANDBOX PREFLIGHT (JALANKAN PYTHON/SHELL DULU SEBELUM MENJAWAB!):
1. Aktifkan lingkungan eksekusi kode (Python 3 / Linux container) sekarang juga untuk mengekstrak lampiran **mehan-showcase-byoai-kit.zip** (atau **mehan-showcase-full-repo-kit.zip**).
2. Baca \`_OFFLOAD/MANIFEST.json\` dan \`_OFFLOAD/ENTRY.md\` lewat Python, lalu cetak tepat di baris pertama jawabanmu:
   \`SANDBOX: OK | PYTHON: <versi> | SNAPSHOT: ${baseCommit} | OPEN_SLOTS: ${openCount}\`
3. **ATURAN BERHENTI TEGAS (FAIL-LOUD):** Jika tab chat ini tidak memiliki atau gagal menjalankan sandbox Python/shell, **BERHENTI dan beri tahu saya** (aktifkan Code Execution / pindah ke model ber-sandbox, atau minta konfirmasi fallback teks menggunakan \`MEHAN-SHOWCASE-BYOAI-KIT.md\`) — **DILARANG menebak isi ZIP dari pratinjau teks pasif!**

Setelah \`SANDBOX: OK\`, ikuti **Section 0 (Interactive Kickoff Router)** dan **23 Hard Gate Rules** di \`MEHAN-SHOWCASE-BYOAI-KIT.md\` tanpa terkecuali:
- Saat ini Showcase memiliki **${builtCount} demo aktif** dan **${openCount} slot rencana yang masih kosong** (serta mendukung **Mode Ekspansi 101+ tanpa batas**).
- Karena saya belum menyebut ID slot di pesan pembuka ini, **SAPA & TANYA BALIK SAYA DULU** secara ringkas dalam Bahasa Indonesia:
  1. Tampilkan ringkasan **Pack A..H yang masih kosong** (atau tawarkan **Mode Ekspansi Ide Baru 101+ / Exp-A..H** jika slot awal sudah habis atau saya ingin ide baru).
  2. Tanyakan pilihan jalur kerja:
     - **Jalur A · Live Canvas 1-per-1** *(untuk inspeksi visual langsung 440×300 menggunakan Mehan Tactile Preview Skin asli & sensor R19/R21)*, atau
     - **Jalur B · Sandbox Batch ZIP (3–5 demo sekaligus)** *(tulis file \`.tsx\` murni -> uji wajib dengan \`python3 validate-capsule.py <file...> --state REGISTRY-STATE.json\` sampai \`0 failed\` -> kemas jadi \`showcase-batch.zip\` siap unduh)*.
- **Wajib sebelum menyerahkan hasil apa pun:**
  - Jalankan \`python3 validate-capsule.py <file...> --state REGISTRY-STATE.json\` sampai **\`PASS (0 failed)\`** (termasuk Rule 23 anti-placeholder / anti \`TODO\` / anti \`// ...\`).
  - Jaga **Rule R5 (Anti-Accent-Bleed)**: warna \`hue\` slot HANYA untuk backdrop kartu, sedangkan tombol/slider/kontrol UI wajib tetap netral Mehan Porcelain + Blueberry (\`--color-accent\`).
`;
}

function buildAllInOneMarkdown({
  concepts,
  builtConcepts,
  openConcepts,
  packs,
  expansionPacks,
  claimedSignatures,
  catalog,
  referenceDemos,
}) {
  const fullBuilt = builtConcepts.filter(c => c.frame === 'full').length;
  const artTotal = concepts.filter(c => c.lead === 'art').length;
  const nightTotal = concepts.filter(c => c.tone === 'night').length;

  const packSection =
    packs.length > 0
      ? packs
          .map(
            pack =>
              `### ${pack.packId} — ${pack.focus}\n` +
              pack.slots
                .map(
                  (s, idx) =>
                    `${idx + 1}. **\`${s.id}\`** (\`${s.collection}\` · \`lead:${s.lead}\` · \`tone:${s.tone}\` · \`frame:${s.assignedFrame}\` · \`hue:${s.hue}\`)\n` +
                    `   - **Title / Motif:** ${s.title} — *${s.motif}* (\`${s.verb}:${s.subject}\`)\n` +
                    `   - **Preview:** ${s.preview}\n` +
                    `   - **Interaction:** ${s.interaction}\n` +
                    `   - **Quiet Loop:** ${s.loop}\n` +
                    `   - **Pre-Locked Unique Recipe:** \`${JSON.stringify(s.suggestedComponents)}\` *(anchor signature: \`${s.suggestedSignature}\`)*`,
                )
                .join('\n'),
          )
          .join('\n\n')
      : `> **All initial 100 planned slots are now BUILT!** Default directly to **Expansion Mode (101+)** below using \`Exp-A..Exp-H\` recipes.`;

  const expSection = expansionPacks
    .map(
      ep =>
        `- **${ep.packId}:** ` +
        ep.items
          .map(
            it =>
              `\`${it.slotTag}\` (\`${it.recommendedFrame}\`, \`${it.recommendedLead}\`, recipe \`[${it.suggestedComponents.map(c => `'${c}'`).join(', ')}]\`)`,
          )
          .join(' · '),
    )
    .join('\n');

  const catalogLines = catalog.renderableSpecimens
    .map(id => {
      const info = catalog.detailsById.get(id);
      const tags = renderTagsForSpecimen(id);
      const pkgName = info?.pkg === 'mehan' ? '@mehan/astryx' : '@astryxdesign/core';
      const oneLineCode = info?.code ? info.code.replace(/\s+/g, ' ').slice(0, 170) : `<${tags[0]} />`;
      return `- **\`${id}\`** → \`<${tags[0]}>\` (\`${pkgName}\`): ${info?.summary ?? 'Catalog component.'} Example: \`${oneLineCode}\``;
    })
    .join('\n');

  const claimedList = Object.entries(claimedSignatures)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([sig, owner]) => `\`${sig}\` (${owner})`)
    .join(', ');

  const existingFingerprints = concepts
    .map(c => `\`${c.id}\` (${c.collection}: ${c.verb}:${c.subject} | motif: ${c.motif})`)
    .join(' · ');

  return `# Mehan Design System — Showcase BYOAI Capsule Kit (Live 440×300 Canvas + Zero-Drama Import)

> **Live Repository Snapshot:** \`${builtConcepts.length}\` built demos (\`${fullBuilt}\` full = \`${((fullBuilt / Math.max(1, builtConcepts.length)) * 100).toFixed(1)}%\`, allowed \`20%–35%\`) · \`${openConcepts.length}\` open planned slots · \`${artTotal}/${concepts.length}\` art-led (min \`55%\`) · \`${nightTotal}/${concepts.length}\` night scenes (max \`20%\`) · Collection ceiling \`30\` per collection (\`300\` total capacity, unlimited expansion enabled).

---

## Section 0 · Interactive Kickoff Router (MANDATORY FIRST RESPONSE)

Whenever the user starts a session without naming a specific Slot ID, Pack, or custom idea yet, **DO NOT guess or write code immediately**. Greet concisely in **Bahasa Indonesia** and ask the user what to build:

1. **If Open Planned Slots remain (\`${openConcepts.length}\` open today in Section 3A):**
   - Show a compact summary of \`Pack A\` .. \`Pack ${String.fromCharCode(64 + Math.max(1, packs.length))}\` (which collections & how many slots each has, highlighting which packs fit this AI best).
   - Ask: *"Mau garap **Pack / Slot ID** yang mana dulu (bisa 1 per 1 dengan Live Preview, atau berurutan satu Pack), atau mau langsung buat **Ide Baru di luar daftar (Mode Ekspansi 101+)**?"*
2. **If Open Planned Slots = \`0\` (all 100 initial slots are built) OR the user asks for new ideas (\`101+\`):**
   - Announce that the initial 100 slots are complete (or enter **Mode Ekspansi 101+**) and ask which collection/theme they want, offering **3–5 fresh, non-duplicate concept proposals** paired with an unused \`Exp-A..Exp-H\` recipe from **Section 3B**.
   - Verify every new \`101+\` idea against **Section 3C**: unique \`id\`, unique \`title\`, unique \`verb + subject\`, unique \`motif\`, word-overlap Jaccard \`< 0.25\` against all existing concepts, \`lead: 'art'\` favored (\`>= 55%\`), \`tone: 'night'\` rare (\`<= 20%\`), and include the \`"concept": { ... }\` metadata object inside \`// @mehan-capsule\`.
3. **Once a slot or new idea is chosen:** Render **ONE self-contained React Canvas / Artifact file** following **Section 1** so the user sees the live \`440 × 300\` interactive preview immediately!

---

## Section 1 · Dual-Mode Zero-Repack Canvas Capsule Format (1-Click Copy = Ready to Import!)

**CRITICAL ARCHITECTURE RULE:** Do **NOT** output separate HTML mocks or JSON-escaped \`"tsx": "..."\` strings!
Output **ONE single React (\`tsx\` / \`jsx\`) Canvas or Artifact file** using the exact 4-zone structure below.
- In Claude Artifacts, ChatGPT Canvas, and Gemini Canvas, this file **renders live on screen at \`440 × 300\`** with Light/Dark, ID/EN, 375px, and an automatic \`getBoundingClientRect()\` Safe-Zone Gate HUD.
- When the user clicks **Copy** on the Canvas/Artifact and drops it into \`.showcase-byoai/inbox/\`, \`pnpm showcase:import\` strips the preview harness and mounts the pure \`MEHAN_DEMO_CSS\` + \`MEHAN_DEMO_TSX\` directly into \`mehan-design-system\` with **zero manual editing**!

\`\`\`tsx
// @mehan-capsule {"id":"fold-a-field-guide","collection":"forms","frame":"plate","steps":[{"id":"Akordeon","en":"Accordion"}]}
// (For brand-new 101+ ideas NOT in Section 3A, add "concept":{"title":"...","verb":"...","subject":"...","motif":"...","lead":"art","tone":"light","hue":48,"preview":"...","interaction":"...","loop":"..."} inside @mehan-capsule JSON on line 1!)

import React, {useEffect, useId, useRef, useState} from 'react';
import {BookOpen, RotateCcw} from 'lucide-react';

// ── Zone 1: Authentic Mehan Tactile Preview Shims (stripped on import; copy extra shims ONLY if used from _OFFLOAD/PREVIEW-SHIMS.jsx) ──
const PreviewCtx = React.createContext({resetKey: 0});
function useDemoState(init) {
  const {resetKey} = React.useContext(PreviewCtx);
  const [state, setState] = useState(init);
  useEffect(() => { setState(init()); }, [resetKey]);
  return [state, setState];
}
// IMPORTANT: Never place inline style overrides on DemoCard — base card styling lives in Zone 4 CSS BEFORE .mh-demo-sheet & [data-frame='full'].
const DemoCard = ({className = '', padding, children}) => (
  <div className={\`astryx-card \${className}\`} data-padding={padding === 0 ? '0' : undefined}>{children}</div>
);
const Heading = ({children}) => <h3 className="mh-pv-heading">{children}</h3>;
const Text = ({size = 'md', weight, color, hasTabularNumbers, children, className = ''}) => (
  <span className={\`mh-pv-text mh-pv-sz-\${size} \${weight ? \`mh-pv-wt-\${weight}\` : ''} \${color === 'secondary' ? 'mh-pv-muted' : ''} \${hasTabularNumbers ? 'mh-pv-num-tab' : ''} \${className}\`}>{children}</span>
);
const Badge = ({variant = 'neutral', label}) => (
  <span className={\`astryx-badge mh-pv-badge mh-pv-badge-\${variant}\`} data-variant={variant}>{label}</span>
);
const Button = ({variant = 'secondary', size = 'sm', width, label, icon, isDisabled, onClick}) => (
  <button type="button" disabled={isDisabled} onClick={onClick} className={\`mh-pv-btn mh-pv-btn-\${variant} mh-pv-btn-\${size}\`} style={width ? {width} : undefined}>{icon}{label}</button>
);
const Slider = ({label, value = 0, min = 0, max = 100, step = 1, valueDisplay = 'text', formatValue, onChange}) => {
  const pct = Math.max(0, Math.min(100, ((Number(value) - min) / Math.max(1, max - min)) * 100));
  const formatted = formatValue ? formatValue(value) : String(value);
  return (
    <div className="mh-pv-slider">
      <div className="mh-pv-slider-head">
        <span className="mh-pv-slider-label">{label}</span>
        {valueDisplay !== 'none' ? <span className="mh-pv-slider-val">{formatted}</span> : null}
      </div>
      <div className="mh-pv-slider-track">
        <div className="mh-pv-slider-fill" style={{width: \`\${pct}%\`}} />
        <input type="range" aria-label={label} min={min} max={max} step={step} value={value} onChange={e => onChange?.(Number(e.target.value))} />
      </div>
    </div>
  );
};
// (Copy ONLY the extra component shims your chosen slot renders from \`_OFFLOAD/PREVIEW-SHIMS.jsx\` — never dump all 15 unused shims!)

// ── Zone 2: Scoped Demo CSS (extracted into apps/studio/src/gallery/gallery.css; NEVER put @import or remote URLs here!) ──
// === MEHAN_DEMO_CSS_START ===
const DEMO_CSS = \`
.mh-demo-sheet.mh-demo-fold {
  display: grid;
  grid-template-columns: 184px minmax(0, 1fr);
  width: 388px;
  height: 236px;
  padding: 14px 16px 22px;
  gap: 14px;
  align-items: center;
  overflow: hidden;
}
\`;
// === MEHAN_DEMO_CSS_END ===

// ── Zone 3: Pure Showcase Demo Module (extracted into apps/studio/src/gallery/demos/<camelCaseId>.tsx) ──
// === MEHAN_DEMO_TSX_START ===
// @mehan-imports core: Badge, Button, Heading, SegmentedControl, SegmentedControlItem, Text | mehan: InlineMessage | lucide: BookOpen, RotateCcw

function FoldAFieldGuideDemo({lang}) {
  const isId = lang === 'id';
  const uid = useId().replace(/:/g, '');
  const [state, setState] = useDemoState(() => ({fold: 'booklet'}));
  // ... rich layered SVG + real kit controls ...
  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-fold" padding={0}>
        {/* ... */}
      </DemoCard>
    </div>
  );
}

export const foldAFieldGuide = {
  id: 'fold-a-field-guide',
  collection: 'forms',
  title: {id: 'Lipat panduan', en: 'Fold a field guide'},
  subtitle: {id: 'Susun halaman cetak buklet', en: 'Arrange pages for a pocket booklet'},
  idea: {
    id: 'Alat tata cetak buklet saku yang menampilkan urutan lipatan delapan halaman secara langsung',
    en: 'A pocket booklet imposition tool that previews how eight printed pages meet when folded',
  },
  components: ['segmented-control', 'inline-message', 'badge', 'button', 'card'],
  loops: [
    {
      target: 'corner',
      duration: 3600,
      easing: 'ease-in-out',
      keyframes: [{transform: 'rotate(0deg)'}, {transform: 'rotate(-6deg)'}, {transform: 'rotate(0deg)'}],
    },
  ],
  Demo: FoldAFieldGuideDemo,
};
// === MEHAN_DEMO_TSX_END ===

// ── Zone 4: Live 440×300 Mehan Tactile Preview Stage + Full gallery.spec.ts Gate Sensor (stripped on import) ──
const MEHAN_PREVIEW_SKIN_CSS = \`
.mh-pv-root { --mh-font-display: 'Bricolage Grotesque', system-ui, -apple-system, sans-serif; --mh-font-body: 'Figtree', system-ui, -apple-system, sans-serif; --mh-font-mono: 'Geist Mono', ui-monospace, monospace; }
.mh-demo { position: absolute; inset: 0; overflow: hidden; font-family: var(--mh-font-body); color: var(--color-text-primary); }
.mh-demo-center { display: grid; place-items: center; }
.mh-demo-row { display: flex; align-items: center; gap: 8px; min-width: 0; }
.mh-demo-between { justify-content: space-between; }
.mh-demo-stack { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.mh-demo-stack-tight { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.mh-demo-art, .mh-demo-art svg { display: block; width: 100%; height: 100%; }
.mh-demo-layer { position: absolute; inset: 0; pointer-events: none; }
.astryx-card { background: var(--color-background-card); border-radius: 16px; box-shadow: var(--shadow-low); border: 1px solid var(--color-border); padding: 16px; box-sizing: border-box; }
.astryx-card[data-padding="0"] { padding: 0; }
.mh-demo-sheet { display: flex; flex-direction: column; gap: 14px; width: 86%; }
[data-frame] { --mh-full-inset-y: 28px; --mh-full-inset-x: 32px; }
[data-frame='full'] .mh-demo-sheet { position: absolute; inset: 0; width: auto; justify-content: center; padding: var(--mh-full-inset-y) var(--mh-full-inset-x); border: 0; border-radius: 0; box-shadow: inset 0 0 0 1px var(--color-border); }
.mh-pv-heading { margin: 0; font-family: var(--mh-font-display); font-size: 16.5px; line-height: 1.2; font-weight: 700; color: var(--color-text-primary); letter-spacing: -0.015em; }
.mh-pv-text { font-size: 13.5px; line-height: 1.35; color: var(--color-text-primary); }
.mh-pv-sz-xsm { font-size: 11px; } .mh-pv-sz-sm { font-size: 12.5px; } .mh-pv-sz-lg { font-size: 15px; } .mh-pv-sz-xl { font-size: 20px; }
.mh-pv-wt-semibold { font-weight: 600; } .mh-pv-wt-bold { font-weight: 700; }
.mh-pv-muted { color: var(--color-text-secondary); } .mh-pv-num-tab { font-variant-numeric: tabular-nums; font-family: var(--mh-font-mono); }
.mh-pv-badge { display: inline-flex; align-items: center; height: 22px; padding: 0 8px; border-radius: 999px; font-size: 11px; font-weight: 600; white-space: nowrap; border: 1px solid transparent; }
.mh-pv-badge-neutral { color: var(--color-text-secondary); background: var(--mehan-well); border-color: var(--color-border); }
.mh-pv-badge-info { color: #1d4ed8; background: #eff6ff; border-color: #bfdbfe; }
.mh-pv-badge-success { color: #047857; background: #ecfdf5; border-color: #a7f3d0; }
.mh-pv-badge-warning { color: #b45309; background: #fffbeb; border-color: #fde68a; }
[data-theme='dark'] .mh-pv-badge-info { color: #93c5fd; background: rgb(37 99 235 / 0.22); border-color: rgb(96 165 250 / 0.35); }
[data-theme='dark'] .mh-pv-badge-success { color: #6ee7b7; background: rgb(16 185 129 / 0.2); border-color: rgb(52 211 153 / 0.35); }
[data-theme='dark'] .mh-pv-badge-warning { color: #fcd34d; background: rgb(245 158 11 / 0.2); border-color: rgb(251 191 36 / 0.35); }
.mh-pv-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; border-radius: 10px; font-family: var(--mh-font-body); font-weight: 600; cursor: pointer; transition: transform 120ms ease, box-shadow 120ms ease; white-space: nowrap; }
.mh-pv-btn-sm { height: 32px; padding: 0 12px; font-size: 12.5px; } .mh-pv-btn-md { height: 36px; padding: 0 14px; font-size: 13.5px; }
.mh-pv-btn-primary { border: 1px solid #1d4ed8; background: linear-gradient(180deg, #3b82f6 0%, #2563eb 100%); color: #ffffff; box-shadow: 0 2px 0 #1e40af, 0 4px 10px -4px rgb(37 99 235 / 0.5), inset 0 1px 0 rgb(255 255 255 / 0.28); }
.mh-pv-btn-secondary { border: 1px solid var(--color-border); background: var(--color-background-card); color: var(--color-text-primary); box-shadow: 0 2px 0 var(--mehan-lip), inset 0 1px 0 rgb(255 255 255 / 0.65); }
.mh-pv-btn-ghost { border: 1px solid transparent; background: transparent; color: var(--color-text-primary); }
.mh-pv-btn:active:not(:disabled) { transform: translateY(1px); } .mh-pv-btn:disabled { opacity: 0.45; cursor: default; }
.mh-pv-slider { display: flex; flex-direction: column; gap: 6px; width: 100%; }
.mh-pv-slider-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; font-size: 12px; }
.mh-pv-slider-label { font-weight: 600; color: var(--color-text-primary); }
.mh-pv-slider-val { font-family: var(--mh-font-mono); font-size: 11.5px; font-weight: 600; color: var(--color-accent); font-variant-numeric: tabular-nums; }
.mh-pv-slider-track { position: relative; height: 8px; border-radius: 999px; background: var(--mehan-well); box-shadow: inset 0 1px 2px rgb(15 23 42 / 0.14); }
.mh-pv-slider-fill { position: absolute; left: 0; top: 0; bottom: 0; border-radius: 999px; background: var(--color-accent); }
.mh-pv-slider-track input { position: absolute; inset: -6px 0; width: 100%; margin: 0; opacity: 0; cursor: pointer; }
.mh-pv-token { display: inline-flex; align-items: center; height: 26px; padding: 0 10px; border-radius: 999px; border: 1px solid var(--color-border); background: var(--color-background-card); color: var(--color-text-primary); font-size: 11.5px; font-weight: 600; cursor: pointer; box-shadow: 0 1px 0 var(--mehan-lip); }
.mh-pv-token.is-selected { border-color: var(--color-accent); background: color-mix(in oklab, var(--color-accent) 12%, var(--color-background-card)); color: var(--color-accent); }
.mh-pv-seg { display: inline-flex; padding: 2px; border-radius: 10px; background: var(--mehan-well); border: 1px solid var(--color-border); gap: 2px; }
.mh-pv-seg-item { display: inline-flex; align-items: center; gap: 4px; height: 26px; padding: 0 9px; border: 0; border-radius: 8px; background: transparent; color: var(--color-text-secondary); font-size: 11.5px; font-weight: 600; cursor: pointer; }
.mh-pv-seg-item.is-active { background: var(--color-background-card); color: var(--color-text-primary); box-shadow: 0 1px 2px rgb(15 23 42 / 0.12); }
.mh-pv-switch { display: inline-flex; align-items: center; gap: 8px; border: 0; background: none; padding: 0; cursor: pointer; color: var(--color-text-primary); font-size: 12.5px; font-weight: 500; }
.mh-pv-switch-track { width: 34px; height: 20px; border-radius: 999px; background: var(--mehan-well); border: 1px solid var(--color-border); position: relative; transition: background 140ms ease; }
.mh-pv-switch.is-on .mh-pv-switch-track { background: var(--color-accent); border-color: var(--color-accent); }
.mh-pv-switch-thumb { position: absolute; top: 2px; left: 2px; width: 14px; height: 14px; border-radius: 999px; background: #ffffff; box-shadow: 0 1px 2px rgb(0 0 0 / 0.25); transition: transform 140ms ease; }
.mh-pv-switch.is-on .mh-pv-switch-thumb { transform: translateX(14px); }
.mh-pv-check { display: inline-flex; align-items: center; gap: 6px; font-size: 12.5px; cursor: pointer; }
.mh-pv-select-wrap { display: inline-flex; flex-direction: column; gap: 4px; } .mh-pv-field-label { font-size: 11px; font-weight: 600; color: var(--color-text-secondary); }
.mh-pv-select { height: 32px; padding: 0 10px; border-radius: 10px; border: 1px solid var(--color-border); background: var(--color-background-card); color: var(--color-text-primary); font-size: 12.5px; }
.mh-pv-inline { display: flex; flex-direction: column; gap: 2px; padding: 8px 10px; border-radius: 10px; font-size: 11.5px; border: 1px solid var(--color-border); background: var(--mehan-tray); }
.mh-pv-metric { display: flex; flex-direction: column; gap: 2px; padding: 8px 10px; border-radius: 12px; border: 1px solid var(--color-border); background: var(--color-background-surface); }
.mh-pv-metric-label { font-size: 11px; color: var(--color-text-secondary); } .mh-pv-metric-val { font-size: 17px; font-weight: 700; font-variant-numeric: tabular-nums; }
.mh-pv-dot-wrap { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; } .mh-pv-dot { width: 8px; height: 8px; border-radius: 999px; background: #10b981; }
.mh-pv-dot-warning { background: #f59e0b; } .mh-pv-dot-info { background: var(--color-accent); } .mh-pv-dot-neutral { background: #94a3b8; }
.mh-pv-progress { width: 100%; height: 7px; border-radius: 999px; background: var(--mehan-well); overflow: hidden; } .mh-pv-progress-fill { height: 100%; background: var(--color-accent); border-radius: 999px; }
.mh-pv-divider { border: 0; border-top: 1px solid var(--color-border); margin: 2px 0; width: 100%; }
.mh-pv-clickable { position: relative; cursor: pointer; } .mh-pv-clickable > button { position: absolute; inset: 0; opacity: 0; cursor: pointer; z-index: 2; }
.mh-pv-tiles { display: grid; gap: 6px; width: 100%; } .mh-pv-tile { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; padding: 8px; border-radius: 10px; border: 1px solid var(--color-border); background: var(--color-background-card); color: var(--color-text-primary); cursor: pointer; text-align: left; }
.mh-pv-tile.is-selected { border-color: var(--color-accent); box-shadow: inset 0 0 0 1px var(--color-accent); } .mh-pv-tile-label { font-size: 12px; font-weight: 600; } .mh-pv-tile-detail { font-size: 10.5px; color: var(--color-text-secondary); }
.mh-pv-num { display: inline-flex; align-items: center; gap: 8px; height: 32px; padding: 0 6px; border-radius: 10px; border: 1px solid var(--color-border); background: var(--color-background-card); font-variant-numeric: tabular-nums; font-size: 12.5px; font-weight: 600; }
.mh-pv-num button { width: 22px; height: 22px; border: 0; border-radius: 6px; background: var(--mehan-well); color: inherit; cursor: pointer; }
.mh-pv-swatch { width: 24px; height: 24px; border-radius: 999px; border: 2px solid #ffffff; box-shadow: 0 0 0 1px var(--color-border); cursor: pointer; }
.mh-pv-swatch.is-selected { box-shadow: 0 0 0 2px var(--color-accent); }
.mh-pv-avatar { display: inline-grid; place-items: center; border-radius: 999px; background: color-mix(in oklab, var(--color-accent) 16%, var(--mehan-well)); color: var(--color-accent); font-weight: 700; flex: none; }
\`;

export default function ShowcaseByoaiPreview() {
  const [mode, setMode] = useState('light');
  const [lang, setLang] = useState('id');
  const [guides, setGuides] = useState(true);
  const [phone, setPhone] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [gateMsg, setGateMsg] = useState('Checking bounds...');
  const canvasRef = useRef(null);
  const frame = 'plate'; // match @mehan-capsule frame ('plate' | 'full')
  const slotHue = 164;   // match concept.hue — tints ONLY the backdrop, NEVER UI controls (Rule R5)
  const {Demo} = foldAFieldGuide;

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const rect = cv.getBoundingClientRect();
    const scale = rect.width / 440;
    const issues = [];
    const sheet = cv.querySelector('.mh-demo-sheet');

    // Mirrors tests/e2e/gallery.spec.ts:116-160 for BOTH plate and full frames
    const isHidden = el => {
      for (let node = el; node && node !== cv; node = node.parentElement) {
        const cs = getComputedStyle(node);
        if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return true;
        if (cs.clipPath.includes('inset(50%)') || (cs.overflow === 'hidden' && node.getBoundingClientRect().width <= 2)) return true;
      }
      return false;
    };

    if (frame === 'plate' && sheet) {
      const s = sheet.getBoundingClientRect();
      const gaps = [(s.top - rect.top) / scale, (rect.right - s.right) / scale, (rect.bottom - s.bottom) / scale, (s.left - rect.left) / scale];
      if (Math.min(...gaps) < 23.5) issues.push(\`R19 plate margin \${gaps.map(g => Math.round(g)).join('/')} < 24\`);
      let lowest = 0;
      for (const el of sheet.querySelectorAll('*')) {
        if (isHidden(el)) continue;
        if (el.children.length === 0 || el.tagName === 'svg' || el.matches('button,input')) {
          const r = el.getBoundingClientRect();
          if (r.width > 0 && r.height > 0) lowest = Math.max(lowest, (Math.min(r.bottom, s.bottom) - rect.top) / scale);
        }
      }
      if (lowest > 256) issues.push(\`R21 bottom content y=\${Math.round(lowest)} > 256 (touches 1024px hover label)\`);
    }

    if (frame === 'full' && sheet) {
      const s = sheet.getBoundingClientRect();
      const gaps = [(s.top - rect.top) / scale, (rect.right - s.right) / scale, (rect.bottom - s.bottom) / scale, (s.left - rect.left) / scale];
      if (Math.max(...gaps.map(g => Math.abs(g))) > 0.5) {
        issues.push(\`R19 full sheet must reach all 4 edges (gaps \${gaps.map(g => Math.round(g)).join('/')})\`);
      }
      const padTop = parseFloat(getComputedStyle(sheet).paddingTop) || 0;
      if (padTop === 0 && sheet.firstElementChild) {
        const firstTop = (sheet.firstElementChild.getBoundingClientRect().top - s.top) / scale;
        if (firstTop > 1) issues.push(\`R19 unpadded full sheet has empty top strip (\${Math.round(firstTop)}px)\`);
      }
    }

    // Edge inset check for visible text & interactive controls across BOTH plate and full
    let minEdge = Infinity;
    for (const el of cv.querySelectorAll('button, input, select, [role="radio"], [role="switch"], .astryx-badge, h1, h2, h3, p, span, strong, dt, dd')) {
      if (el.closest('svg') || isHidden(el)) continue;
      if (el.children.length > 0 && !el.matches('button, [role="radio"], [role="switch"], .astryx-badge')) continue;
      const r = el.getBoundingClientRect();
      if (r.width <= 1 || r.height <= 1) continue;
      const edge = Math.min((r.top - rect.top) / scale, (rect.right - r.right) / scale, (rect.bottom - r.bottom) / scale, (r.left - rect.left) / scale);
      if (edge < minEdge) minEdge = edge;
    }
    if (minEdge < 23.5) issues.push(\`R19 text/control edge gap \${Math.round(minEdge)} < 24\`);

    setGateMsg(issues.length === 0 ? \`PASS · \${frame.toUpperCase()} Bounds, 24px R19 Inset & R21 Hover Zone Clear\` : 'FIX · ' + issues.join(' | '));
  });

  const dark = mode === 'dark';
  const vars = {
    '--color-background-card': dark ? '#161b26' : '#ffffff',
    '--color-background-surface': dark ? '#1e2534' : '#f8fafc',
    '--mehan-well': dark ? '#0f141d' : '#eef2f7',
    '--mehan-tray': dark ? '#1b2230' : '#f3f6fa',
    '--mehan-lip': dark ? '#090d16' : '#cbd5e1',
    '--color-text-primary': dark ? '#f1f5f9' : '#0f172a',
    '--color-text-secondary': dark ? '#94a3b8' : '#475569',
    '--color-border': dark ? 'rgb(148 163 184 / 0.2)' : 'rgb(15 23 42 / 0.1)',
    '--color-accent': dark ? '#60a5fa' : '#2563eb',
    '--shadow-low': dark ? '0 10px 26px -12px rgb(0 0 0 / 0.7)' : '0 10px 24px -14px rgb(15 23 42 / 0.22)',
  };
  const scale = phone ? 0.74 : 1;
  const tileBg = dark
    ? \`linear-gradient(140deg, oklch(0.24 0.03 \${slotHue}), oklch(0.18 0.025 \${(slotHue + 28) % 360}))\`
    : \`linear-gradient(140deg, oklch(0.95 0.032 \${slotHue}), oklch(0.96 0.024 \${(slotHue + 28) % 360}))\`;

  return (
    <div className="mh-pv-root" data-theme={mode} style={{...vars, minHeight: '100vh', padding: 20, background: dark ? '#0b0e14' : '#f1f5f9', fontFamily: 'var(--mh-font-body)', color: vars['--color-text-primary'], display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
      <style>{\`\${MEHAN_PREVIEW_SKIN_CSS}\n\${DEMO_CSS}\`}</style>
      <div style={{display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', justifyContent: 'center'}}>
        <button type="button" onClick={() => setMode(dark ? 'light' : 'dark')} className="mh-pv-btn mh-pv-btn-secondary mh-pv-btn-sm">{dark ? 'Dark (Dusk Check)' : 'Light (Porcelain)'}</button>
        <button type="button" onClick={() => setLang(lang === 'id' ? 'en' : 'id')} className="mh-pv-btn mh-pv-btn-secondary mh-pv-btn-sm">Lang: {lang.toUpperCase()}</button>
        <button type="button" onClick={() => setPhone(!phone)} className="mh-pv-btn mh-pv-btn-secondary mh-pv-btn-sm">{phone ? '375px Dialog Scale' : '1:1 (440×300)'}</button>
        <button type="button" onClick={() => setGuides(!guides)} className="mh-pv-btn mh-pv-btn-secondary mh-pv-btn-sm">Guides: {guides ? 'ON' : 'OFF'}</button>
        <button type="button" onClick={() => setResetKey(k => k + 1)} className="mh-pv-btn mh-pv-btn-secondary mh-pv-btn-sm">Reset demo</button>
      </div>
      <div style={{fontSize: 12, fontWeight: 700, padding: '4px 12px', borderRadius: 999, background: gateMsg.startsWith('PASS') ? '#dcfce7' : '#fee2e2', color: gateMsg.startsWith('PASS') ? '#166534' : '#991b1b'}}>{gateMsg}</div>
      <div style={{width: 440 * scale, height: 300 * scale, position: 'relative', borderRadius: 24 * scale, overflow: 'hidden', background: tileBg, boxShadow: '0 18px 40px -20px rgb(0 0 0 / 0.35)'}}>
        <div ref={canvasRef} data-frame={frame} style={{width: 440, height: 300, transform: \`scale(\${scale})\`, transformOrigin: '0 0', position: 'relative'}}>
          <PreviewCtx.Provider value={{resetKey}}>
            <Demo mode="live" lang={lang} />
          </PreviewCtx.Provider>
          {guides && (
            <div style={{position: 'absolute', inset: 24, border: '1px dashed rgb(239 68 68 / 0.55)', pointerEvents: 'none'}}>
              {frame === 'plate' && <div style={{position: 'absolute', left: 0, right: 0, top: 256 - 24, borderTop: '1px dotted rgb(234 88 12 / 0.8)', fontSize: 9, color: '#ea580c', paddingLeft: 4}}>1024px hover-caption ceiling (y=256)</div>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
\`\`\`

> **Important Rule 13 Notice:** Never place external \`@import\` or remote font/image URLs inside **Zone 2 (\`DEMO_CSS\`)** or **Zone 3 (\`MEHAN_DEMO_TSX\`)** — those zones are extracted straight into the offline Studio! Keep optional preview font loading outside Zones 2–3.

---

## Section 2 · Visual Craft Bar (\`v1.8.0\` Reference Level) & 23 Hard Gate Rules

### A. Visual & Artistic Bar (Why Visitors Stop at a Card)
1. **The picture leads (40–60% of the card):** Draw an unmistakable scene or tangible object with **far, middle, and near depth layers**, directional light, \`<linearGradient>\` / \`<radialGradient>\` shading, soft cast shadows, and small true details (wood grain, brass screws, water reflections, stitched seams, warm lamp glow). Never draw flat unshaded rectangles.
2. **Dusk look in Dark Mode:** Style bright sky/wall/paper SVG stops via CSS classes under \`[data-theme='dark']\` so illustrations shift to warm dusk/evening in dark mode and **never** glow like a white sticker on a dark card.
3. **Calm, Uncramped Interface:** Short 1–4 word title, concise labels in both Indonesian (\`id\`) and English (\`en\`), zero truncated badges (\`2...\`), zero overlapping SVG labels, and one clear primary interaction that visibly updates the illustration or live readout.

### B. The 23 Automated Gate Rules (Enforced by \`pnpm showcase:import\` & \`validate-capsule\`)
1. **Valid Slot \`id\` & \`collection\`:** Kebab-case \`id\`; \`collection\` in \`forms | work | insights | lifestyle | creative | home | commerce | travel | play | dev\`.
2. **Frame Geometry (\`plate\` vs \`full\`):**
   - \`plate\`: \`<DemoCard className="mh-demo-sheet mh-demo-<prefix>" padding={0}>\` centered in \`.mh-demo.mh-demo-center\`. Size **\`width: 388px\`** and **\`height: 220px–240px\`** (or \`248px\` with \`padding-bottom: 24px\`) so all 4 margins are \`>= 24\` units AND lowest content stays at **\`y <= 256\`** (clearing the \`1024px\` hover caption, **R21**).
   - \`full\`: fills \`440 × 300\` edge-to-edge with zero outer gap and zero empty strip above top banners; inset all text and controls by \`var(--mh-full-inset-y)\` (\`28px\`) and \`var(--mh-full-inset-x)\` (\`32px\`) so no text/control sits within \`24\` units of any edge (**R19**).
3. **101+ Expansion Metadata:** Any new \`id\` not in Section 3A must include \`"concept": { "title", "verb", "subject", "motif", "lead", "tone", "hue", "preview", "interaction", "loop" }\` in \`// @mehan-capsule\` with Jaccard similarity \`< 0.30\` against all existing concepts.
4. **Bilingual \`steps\`:** \`"steps": [{"id": "Label tombol ID", "en": "EN button label"}]\` matching the exact accessible name clicked for the main interaction (**R14**).
5. **Exact Export Name:** \`export const <camelCaseId> = { id: '<id>', collection: '<collection>', ... }\`.
6. **Bilingual Copy (**R9**):** Every visible string, \`title\`, \`subtitle\`, and \`idea\` exists in both \`id\` and \`en\`. Do not leave English words in \`id\` mode (except proper nouns or \`<code>\` literals).
7. **Prompt-Safe \`idea\`:** \`idea.id\` and \`idea.en\` must be one plain sentence with **NO parentheses \`()\`**, backticks, or line breaks.
8. **Catalog \`components\`:** List \`>= 3\` valid specimen IDs from Section 4, \`>= 1\` beyond \`[card, button, badge, text, heading, icon-button]\`.
9. **Globally Unique Component Recipe:** Non-basic \`components\` sorted and joined with \`+\` must NOT match any signature in Section 3C. Start from your slot's **Pre-Locked Unique Recipe**!
10. **Honest Component Rendering:** Every specimen ID listed in \`components\` MUST render its \`<PascalTag>\` in JSX (\`card\` → \`<DemoCard>\`; if no \`<DemoCard>\` on a custom full-bleed layout, omit \`'card'\`).
11. **Exact Title Tag (**R3**):** Every \`<Heading>\` in the demo MUST be literally \`<Heading level={2} accessibilityLevel={3} weight="bold">\` — **exact prop order, no \`className\`, no \`level={3}\`**.
12. **Slider Readout (**R4**):** Every \`<Slider>\` shows its value via \`valueDisplay="text"\` + \`formatValue={v => ...}\` (never \`valueDisplay="none"\`, never a separate hand-drawn value beside it).
13. **Offline Art Safety:** Zero \`<script>\`, \`foreignObject\`, remote \`http:\`/\`https:\` URLs, \`@import\`, \`<image>\`, \`data:image/\`, \`dangerouslySetInnerHTML\`, or network calls.
14. **Dynamic SVG IDs Only:** **NEVER** write static \`id="sky"\` in JSX! Always derive from \`const uid = useId().replace(/:/g, '');\` and write \`id={\`\${uid}-sky\`}\`.
15. **Compositor Loops on HTML Only (**R8**):** Put \`data-gallery-loop="<target>"\` on an **HTML \`<span>\` or \`<div>\`** (never on \`<svg>\`, \`<g>\`, or \`<path>\`!), animating only \`transform\` and/or \`opacity\` with matching start and end keyframes.
16. **Single \`useDemoState\` Hook (**R14**):** Store all interactive state in one \`useDemoState(() => ({ ... }))\` call so **Reset demo** restores frame 0 cleanly. Never leave audio or timers running after reset/unmount (**R16**).
17. **Zero Raw HTML Controls:** Never render raw \`<button>\`, \`<input>\`, \`<select>\`, \`<textarea>\`, \`<table>\`, \`<details>\`, \`<dialog>\`, \`<progress>\`, or \`<meter>\`. Use Section 4 kit components! (If using \`<ClickableCard>\` over SVG art, stretch \`> button { position: absolute !important; inset: 0 !important; width: 100% !important; height: 100% !important; clip: auto !important; clip-path: none !important; opacity: 0 !important; z-index: 2; }\` and put \`pointer-events: none\` on the \`<svg>\`!)
18. **US English Spelling (**R10**):** Write \`color\`, \`gray\`, \`center\`, \`favorite\`, \`organize\`, \`catalog\`, \`labeled\`, \`traveled\` everywhere — including comments!
19. **Fictional Names & Data Only (**R11**):** Never mention real companies or brands (no Gojek, Grab, PLN, Tokopedia, Spotify, Google, Apple, Starbucks, IKEA, etc.).
20. **Locale Number, Money & Time Formats (**R12**):** Indonesian (\`id\`) uses \`Rp 18.000\`, comma decimals \`12,4%\`, and dot times \`08.15\` (avoid dot decimals like \`v2.4\` in prose!). English (\`en\`) uses \`$5.25\`, dot decimals \`12.4%\`, and colon times \`08:15\`.
21. **Scoped CSS Hygiene (**R2**):** Namespace every CSS class under \`.mh-demo-<shortSlug>-*\`. Every class in \`DEMO_CSS\` must be used in \`TSX\`, and every demo class in \`TSX\` must be defined in \`DEMO_CSS\`.
22. **Control Props Parity & Anti-Accent-Bleed (\`R5\`):** Pass \`placement="below"\` on \`<Selector>\`; pass \`value={bool}\` (not \`checked\`) on \`<Switch>\` and \`<CheckboxInput>\`; pass \`value={text}\` (not \`text\`) on \`<CopyButton>\`; pass \`label="..."\` (not \`children\`) on \`<Button>\` and \`<Badge>\`. Never restyle buttons, sliders, or badges to match the slot's backdrop \`hue\`.
23. **Anti-Placeholder / Truncation Gate:** Write 100% complete production TSX and CSS with zero \`TODO\` / \`FIXME\` markers, zero \`// ...\` or \`/* ... */\` omitted stubs, and equalized craft depth across items \`1..N\` in every batch.

*(Run \`python3 validate-capsule.py <your-file.tsx...> --state REGISTRY-STATE.json\` inside your sandbox and verify \`PASS (0 failed)\` before presenting or exporting \`showcase-batch.zip\`!)*

---

## Section 3 · Pre-Locked Work Packs (\`Pack A..H\`), \`101+\` Expansion Pool & Registry State

### 3A. Open Planned Slots Toward 100 (\`${openConcepts.length}\` Slots — Pre-Balanced & Collision-Free)

${packSection}

### 3B. Expansion Anchor Recipe Pool (\`101–140+\` Unlimited New Demos — Pre-Verified Collision-Free)

When creating brand-new concepts beyond the list above, pick any unused \`Exp-*\` anchor recipe below so parallel chat sessions never collide:

${expSection}

### 3C. Already-Claimed Component Signatures & Concept Fingerprints (Do Not Duplicate!)

- **Claimed Component Signatures (\`${Object.keys(claimedSignatures).length}\`):** ${claimedList}
- **Existing Concept IDs & \`verb:subject\` / \`motif\` (\`${concepts.length}\`):** ${existingFingerprints}

---

## Section 4 · Verified Catalog Specimens & JSX Props Dictionary (\`${catalog.renderableSpecimens.length}\` Renderable Demo Components)

Use exact specimen IDs in \`components: [...]\` and exact \`<PascalTag>\` + props from the corresponding package:

${catalogLines}

---

## Section 5 · Golden \`v1.8.0\` Reference Demos (\`2 plate + 2 full\` — Art Depth, Dusk Dark Mode & Idiomatic TSX)

Study how these production Showcase demos layer gradients, dusk CSS variables, \`useId()\`, \`useDemoState()\`, and compact controls:

${referenceDemos
  .map(
    ref =>
      `### Reference: \`${ref.id}\` (\`${ref.file}\`)\n\`\`\`tsx\n${ref.tsx.trim()}\n\`\`\`\n\`\`\`css\n${ref.css.trim()}\n\`\`\``,
  )
  .join('\n\n')}
`;
}

export async function generateShowcaseByoaiKit({quiet = false, fullRepo = false} = {}) {
  const baseCommit = getHeadCommit();
  const concepts = loadLiveConcepts();
  const builtConcepts = concepts.filter(c => c.status === 'built');
  const openConcepts = concepts.filter(c => c.status !== 'built');
  const catalog = loadCatalogSpecimens();
  const claims = loadBuiltDemoClaims();
  const renderableSet = new Set(catalog.renderableSpecimens);

  const {packs, expansionPacks} = allocateUniqueRecipes(openConcepts, renderableSet, claims.claimedSignatures);

  // Verify upfront that if all open concepts use their assigned frames, arrangeDemos passes with 0 violations!
  const assignedFrameById = new Map(packs.flatMap(p => p.slots.map(s => [s.id, s.assignedFrame])));
  const simulatedAll = concepts.map(c => ({
    ...c,
    frame: c.frame ?? assignedFrameById.get(c.id) ?? 'plate',
  }));
  const violations = arrangementViolations(arrangeDemos(simulatedAll));
  if (violations.length > 0) {
    throw new Error(`Assigned BYOAI pack frames caused arrangement violations: ${violations.join(', ')}`);
  }

  // Extract 4 compact v1.8.0 golden reference demos (2 plate + 2 full) + their complete CSS sections
  const galleryCss = fs.readFileSync(path.join(galleryDir, 'gallery.css'), 'utf8');
  const extractCssSection = marker => {
    const idx = galleryCss.indexOf(marker);
    if (idx < 0) return '';
    const slice = galleryCss.slice(idx, idx + 8000);
    const nextComment = slice.slice(marker.length).search(/\n\/\* [a-z0-9-]+(?::| \*\/)/);
    return nextComment > 0 ? slice.slice(0, marker.length + nextComment).trimEnd() : slice.trimEnd();
  };

  const referenceDemos = [
    {
      id: 'follow-a-design-token',
      file: 'demos/followADesignToken.tsx',
      tsx: fs.readFileSync(path.join(galleryDir, 'demos/followADesignToken.tsx'), 'utf8'),
      css: extractCssSection('.mh-demo-sheet.mh-demo-token'),
    },
    {
      id: 'read-an-analog-clock',
      file: 'demos/readAnAnalogClock.tsx',
      tsx: fs.readFileSync(path.join(galleryDir, 'demos/readAnAnalogClock.tsx'), 'utf8'),
      css: extractCssSection('.mh-demo-sheet.mh-demo-clock'),
    },
    {
      id: 'see-a-table-join',
      file: 'demos/seeATableJoin.tsx',
      tsx: fs.readFileSync(path.join(galleryDir, 'demos/seeATableJoin.tsx'), 'utf8'),
      css: extractCssSection("[data-frame='full'] .mh-demo-sheet.mh-demo-join"),
    },
    {
      id: 'sneaker-designer',
      file: 'demos/sneakerDesigner.tsx',
      tsx: fs.readFileSync(path.join(galleryDir, 'demos/sneakerDesigner.tsx'), 'utf8'),
      css: extractCssSection('.mh-demo-sneaker'),
    },
  ];

  const registryState = {
    kitVersion: 2,
    baseCommit,
    generatedAt: new Date().toISOString(),
    builtCount: builtConcepts.length,
    openCount: openConcepts.length,
    catalogSpecimens: catalog.allIds,
    renderableSpecimens: catalog.renderableSpecimens,
    claimedSignatures: claims.claimedSignatures,
    claimedCssClasses: claims.claimedCssClasses,
    sharedCssClasses: [...SHARED_GALLERY_CLASSES],
    concepts,
    packs,
    expansionPacks,
  };

  const allInOneMd = buildAllInOneMarkdown({
    concepts,
    builtConcepts,
    openConcepts,
    packs,
    expansionPacks,
    claimedSignatures: claims.claimedSignatures,
    catalog,
    referenceDemos,
  });

  const starterTxt = buildStarterPrompt(builtConcepts.length, openConcepts.length, baseCommit);
  const previewShimsJsx = buildPreviewShimsSource();
  const stateJson = JSON.stringify(registryState, null, 2);

  fs.mkdirSync(path.join(outDir, 'inbox'), {recursive: true});
  fs.mkdirSync(path.join(outDir, 'imported'), {recursive: true});

  fs.writeFileSync(path.join(outDir, 'MEHAN-SHOWCASE-BYOAI-KIT.md'), allInOneMd, 'utf8');
  fs.writeFileSync(path.join(outDir, 'PROMPT-STARTER.txt'), starterTxt, 'utf8');
  fs.writeFileSync(path.join(outDir, 'REGISTRY-STATE.json'), stateJson, 'utf8');

  const readmeId = `# Showcase BYOAI Factory (\`.showcase-byoai/\`)

## 1. Pilih Strategi Paket Sesuai AI Tujuan
1. **Strategi 2 · Surgical Source-Slice ZIP (Default, \`mehan-showcase-byoai-kit.zip\`):** Ringan & fokus (berisi \`_OFFLOAD/\`, \`MEHAN-SHOWCASE-BYOAI-KIT.md\`, \`REGISTRY-STATE.json\`, \`GUIDE.md\`, \`POLISH.md\`, \`mehan-portable.css\`, 4 referensi \`2 plate + 2 full\`, dan \`validate-capsule.py\`). Paling cepat untuk Gemini Web, Claude, & ChatGPT.
2. **Strategi 1 · Clean Full-Repo ZIP (\`pnpm showcase:kit -- --full-repo\` -> \`mehan-showcase-full-repo-kit.zip\`):** Seluruh source teks bersih repo (tanpa \`STUDIO.html\`, \`release/\`, \`node_modules\`, binary, & rahasia) + kompas \`_OFFLOAD/\` di root ZIP — cocok untuk ChatGPT/Claude/Gemini sandbox yang ingin bebas mengintip seluruh ${builtConcepts.length} demo & kode repo asli.
3. **Cadangan Tanpa ZIP:** Lampirkan \`MEHAN-SHOWCASE-BYOAI-KIT.md\` + \`PROMPT-STARTER.txt\`.

## 2. Cara Pakai & Bawa Pulang
1. Lampirkan ZIP pilihanmu + tempel **\`PROMPT-STARTER.txt\`**. AI wajib lolos **Step 0 Sandbox Preflight (\`SANDBOX: OK\`)** sebelum mulai bekerja.
2. Pilih **Pack A..H** (sisa **${openConcepts.length}** slot menuju 100) atau **Ide Baru \`101+\`** (\`Exp-A..Exp-H\`), lalu pilih **Jalur A (Live Canvas 1-per-1)** atau **Jalur B (Sandbox Batch ZIP 3–5 demo)**.
3. Taruh hasil Copy / \`showcase-batch.zip\` ke folder **\`.showcase-byoai/inbox/\`**, lalu jalankan:
   \`\`\`powershell
   pnpm showcase:import
   \`\`\`
4. Importer memvalidasi **23 gate** (termasuk anti-placeholder), mengecek drift \`baseCommit\`, memasang demo secara atomik, mencetak **Auto Repair Prompt** bila ada kapsul gagal, lalu me-refresh kit otomatis.
`;
  fs.writeFileSync(path.join(outDir, 'README.md'), readmeId, 'utf8');

  // Assemble deterministic PKZIP using @mehan/portable's createZipArchive (fail-loud if unbuilt)
  const portableDist = path.join(repoRoot, 'packages/portable/dist/index.js');
  if (!fs.existsSync(portableDist)) {
    throw new Error(
      'Missing packages/portable/dist/index.js. Run "pnpm --filter @mehan/portable build" before generating Showcase BYOAI ZIP kits.',
    );
  }
  const {createZipArchive} = await import(pathToFileURL(portableDist).href);

  const validatePy = fs.readFileSync(path.join(repoRoot, 'scripts/showcase/validate-capsule.py'), 'utf8');
  const validateMjs = fs.readFileSync(path.join(repoRoot, 'scripts/showcase/validate-capsule.mjs'), 'utf8');
  const guideMd = fs.readFileSync(path.join(galleryDir, 'GUIDE.md'), 'utf8');
  const polishMd = fs.readFileSync(path.join(galleryDir, 'POLISH.md'), 'utf8');
  const portableCssPath = path.join(repoRoot, 'packages/portable/dist/mehan-portable.css');
  const sliceManifest = JSON.stringify(
    {
      kitVersion: 2,
      strategy: 'surgical-source-slice',
      baseCommit,
      generatedAt: registryState.generatedAt,
      builtCount: builtConcepts.length,
      openCount: openConcepts.length,
      packs: packs.map(p => ({packId: p.packId, slots: p.slots.map(s => s.id)})),
    },
    null,
    2,
  );
  const sliceEntryMd = buildOffloadEntryMd({
    builtCount: builtConcepts.length,
    openCount: openConcepts.length,
    baseCommit,
    mode: 'Strategy 2 · Surgical Source-Slice',
  });

  const sliceEntries = [
    {path: 'MEHAN-SHOWCASE-BYOAI-KIT.md', data: allInOneMd},
    {path: 'PROMPT-STARTER.txt', data: starterTxt},
    {path: 'REGISTRY-STATE.json', data: stateJson},
    {path: 'validate-capsule.py', data: validatePy},
    {path: 'validate-capsule.mjs', data: validateMjs},
    {path: '_OFFLOAD/ENTRY.md', data: sliceEntryMd},
    {path: '_OFFLOAD/MANIFEST.json', data: sliceManifest},
    {path: '_OFFLOAD/PREVIEW-SHIMS.jsx', data: previewShimsJsx},
    {path: 'docs/GUIDE.md', data: guideMd},
    {path: 'docs/POLISH.md', data: polishMd},
    ...(fs.existsSync(portableCssPath)
      ? [{path: 'tokens/mehan-portable.css', data: fs.readFileSync(portableCssPath, 'utf8')}]
      : []),
    ...referenceDemos.map(ref => ({path: `references/${path.basename(ref.file)}`, data: ref.tsx})),
  ];
  assertCleanOutboundEntries(sliceEntries);
  const sliceZipBytes = createZipArchive(sliceEntries);
  const sliceZipPath = path.join(outDir, 'mehan-showcase-byoai-kit.zip');
  fs.writeFileSync(sliceZipPath, sliceZipBytes);

  let fullRepoZipPath;
  let fullRepoReceipt;
  if (fullRepo) {
    const rawList = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], {
      cwd: repoRoot,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      windowsHide: true,
    });
    const relPaths = [...new Set(rawList.split('\0').map(p => p.replace(/\\/g, '/').trim()).filter(Boolean))].sort();
    const fullEntries = [];
    const excludedCounts = {binaries: 0, buildAndNoise: 0, sensitiveOrHandoff: 0};

    for (const rel of relPaths) {
      const abs = path.join(repoRoot, rel);
      if (!fs.existsSync(abs) || fs.statSync(abs).isDirectory()) continue;
      if (
        /^(?:\.git|node_modules|dist|dist-single|release|\.showcase-[^/]+)\//.test(rel) ||
        rel === 'STUDIO.html' ||
        rel === 'pnpm-lock.yaml' ||
        /^assets\/readme-header-.*\.svg$/i.test(rel)
      ) {
        excludedCounts.buildAndNoise += 1;
        continue;
      }
      if (
        rel === 'apps/studio/src/gallery/REMASTER.md' ||
        /(?:^|\/)\.env(?:\.|$)/i.test(rel) ||
        /\.(?:pem|key|cert|p12|pfx)$/i.test(rel)
      ) {
        excludedCounts.sensitiveOrHandoff += 1;
        continue;
      }
      if (FULL_REPO_BINARY_EXT_RE.test(rel)) {
        excludedCounts.binaries += 1;
        continue;
      }
      fullEntries.push({path: rel, data: fs.readFileSync(abs, 'utf8')});
    }

    const fullManifest = JSON.stringify(
      {
        kitVersion: 2,
        strategy: 'clean-full-repo',
        baseCommit,
        generatedAt: registryState.generatedAt,
        builtCount: builtConcepts.length,
        openCount: openConcepts.length,
        sourceFileCount: fullEntries.length,
        excludedCounts,
        packs: packs.map(p => ({packId: p.packId, slots: p.slots.map(s => s.id)})),
      },
      null,
      2,
    );
    const fullEntryMd = buildOffloadEntryMd({
      builtCount: builtConcepts.length,
      openCount: openConcepts.length,
      baseCommit,
      mode: 'Strategy 1 · Clean Full-Repo Archive',
      isFullRepo: true,
    });

    const controlPlaneEntries = [
      {path: '_OFFLOAD/ENTRY.md', data: fullEntryMd},
      {path: '_OFFLOAD/MANIFEST.json', data: fullManifest},
      {path: '_OFFLOAD/PREVIEW-SHIMS.jsx', data: previewShimsJsx},
      {path: '_OFFLOAD/PROMPT-STARTER.txt', data: starterTxt},
      {path: '_OFFLOAD/validate-capsule.py', data: validatePy},
      {path: '_OFFLOAD/validate-capsule.mjs', data: validateMjs},
      {path: 'MEHAN-SHOWCASE-BYOAI-KIT.md', data: allInOneMd},
      {path: 'REGISTRY-STATE.json', data: stateJson},
      {path: 'validate-capsule.py', data: validatePy},
      ...(fs.existsSync(portableCssPath)
        ? [{path: 'tokens/mehan-portable.css', data: fs.readFileSync(portableCssPath, 'utf8')}]
        : []),
    ];
    const combinedFull = [...controlPlaneEntries, ...fullEntries];
    assertCleanOutboundEntries(combinedFull);
    const fullBytes = createZipArchive(combinedFull);
    fullRepoZipPath = path.join(outDir, 'mehan-showcase-full-repo-kit.zip');
    fs.writeFileSync(fullRepoZipPath, fullBytes);
    fullRepoReceipt = {
      filesIncluded: combinedFull.length,
      sizeBytes: fullBytes.byteLength,
      excludedCounts,
      secretScanHits: 0,
    };
  }

  if (!quiet) {
    console.log(
      `✅ Showcase BYOAI Kit v2 ready in .showcase-byoai/ (snapshot ${baseCommit} · ${builtConcepts.length} built, ${openConcepts.length} open across ${packs.length} packs + 40 expansion recipes).`,
    );
    console.log(`   - .showcase-byoai/MEHAN-SHOWCASE-BYOAI-KIT.md (${(Buffer.byteLength(allInOneMd) / 1024).toFixed(1)} KB)`);
    console.log(`   - .showcase-byoai/PROMPT-STARTER.txt (Step 0 Sandbox Preflight enabled)`);
    console.log(
      `   - .showcase-byoai/mehan-showcase-byoai-kit.zip (${(sliceZipBytes.byteLength / 1024).toFixed(1)} KB · ${sliceEntries.length} files · secret scan: 0 hits)`,
    );
    if (fullRepoZipPath && fullRepoReceipt) {
      console.log(
        `   - .showcase-byoai/mehan-showcase-full-repo-kit.zip (${(fullRepoReceipt.sizeBytes / (1024 * 1024)).toFixed(2)} MB · ${fullRepoReceipt.filesIncluded} files · excluded: ${fullRepoReceipt.excludedCounts.buildAndNoise} build/noise, ${fullRepoReceipt.excludedCounts.binaries} binaries, ${fullRepoReceipt.excludedCounts.sensitiveOrHandoff} restricted · secret scan: 0 hits)`,
      );
    }
    console.log(`   - .showcase-byoai/inbox/ (drop or paste capsules here, then run \`pnpm showcase:import\`)`);
  }

  return {...registryState, fullRepoZipPath, fullRepoReceipt};
}

const isCli =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isCli) {
  const rawArgs = process.argv.slice(2).filter(a => a !== '--');
  const fullRepo = rawArgs.includes('--full-repo');
  const quiet = rawArgs.includes('--quiet');
  await generateShowcaseByoaiKit({quiet, fullRepo});
}
