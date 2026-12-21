import React, {
  memo,
  startTransition,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type {DefinedTheme} from '@astryxdesign/core/theme';
import type {StudioCopy} from '../i18n';
import type {NamedStudioPreset, StudioLang} from '../studioState';
import {DemoDialog, type DemoCloseReason} from './DemoDialog';
import {GalleryCard, cellKey} from './GalleryCard';
import {GalleryDock} from './GalleryDock';
import {
  BUFFER_COLUMNS,
  DEFAULT_MOTION_SETTINGS,
  GALLERY_HOVER_FACTOR,
  GALLERY_SPEEDS,
  GalleryMotionEngine,
  type GalleryMotionSettings,
} from './motion';
import {arrangeDemos} from './conceptRules';
import {GALLERY_COLLECTIONS, GALLERY_DEMOS} from './registry';
import {GalleryEnvironmentProvider, type GalleryStateStore} from './runtime';
import type {GalleryDemo} from './types';
import './gallery.css';

/** Logical canvas every demo is designed for; previews scale it uniformly. */
export const GALLERY_CANVAS = {width: 440, height: 300} as const;

export interface GalleryBandProps {
  lang: StudioLang;
  mode: 'light' | 'dark';
  copy: StudioCopy['gallery'];
  theme: DefinedTheme;
  presets: readonly NamedStudioPreset[];
  activePresetId: string | undefined;
  onApplyPreset: (preset: NamedStudioPreset) => void;
  /** `dock`: the dock button. `ai`: step 1 of the "Build it with AI" hand-off. */
  onDownloadKit: () => void;
  /** Builds the chat-AI prompt with the demo's app idea pre-filled. */
  buildPrompt: (appIdea: string) => string;
  onOpenSpecimen: (specimenId: string) => void;
}

interface Geometry {
  width: number;
  height: number;
  rows: 1 | 2;
  gap: number;
  scale: number;
  cardWidth: number;
  cardHeight: number;
  pitch: number;
  columns: number;
  inset: number;
  stagger: number;
}

interface Cell {
  key: string;
  column: number;
  row: number;
  slot: number;
  demo: GalleryDemo;
}

const mod = (n: number, m: number) => ((n % m) + m) % m;

const SETTINGS_KEY = 'mehan-studio-gallery-motion';

/** Reads remembered motion settings, ignoring anything malformed. */
function readMotionSettings(): GalleryMotionSettings {
  try {
    const raw = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? 'null') as Partial<GalleryMotionSettings> | null;
    if (!raw || typeof raw !== 'object') return DEFAULT_MOTION_SETTINGS;
    return {
      speed: raw.speed && raw.speed in GALLERY_SPEEDS ? raw.speed : DEFAULT_MOTION_SETTINGS.speed,
      hover: raw.hover && raw.hover in GALLERY_HOVER_FACTOR ? raw.hover : DEFAULT_MOTION_SETTINGS.hover,
      direction: raw.direction === 'right' ? 'right' : 'left',
      cardMotion: typeof raw.cardMotion === 'boolean' ? raw.cardMotion : DEFAULT_MOTION_SETTINGS.cardMotion,
    };
  } catch {
    return DEFAULT_MOTION_SETTINGS;
  }
}

function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() =>
    typeof window === 'undefined' ? false : window.matchMedia(query).matches,
  );
  useEffect(() => {
    const mql = window.matchMedia(query);
    const sync = () => setMatches(mql.matches);
    sync();
    mql.addEventListener('change', sync);
    return () => mql.removeEventListener('change', sync);
  }, [query]);
  return matches;
}

function computeGeometry(width: number, height: number, short: boolean): Geometry | null {
  if (width < 1 || height < 1) return null;
  const rows: 1 | 2 = short ? 1 : 2;
  const compact = width <= 640;
  const gap = compact ? 12 : 18;
  const inset = gap;
  let cardHeight = (height - (rows - 1) * gap) / rows;
  let scale = cardHeight / GALLERY_CANVAS.height;
  const maxWidth = width - inset * 2;
  if (GALLERY_CANVAS.width * scale > maxWidth) {
    scale = maxWidth / GALLERY_CANVAS.width;
    cardHeight = GALLERY_CANVAS.height * scale;
  }
  const cardWidth = GALLERY_CANVAS.width * scale;
  const pitch = cardWidth + gap;
  return {
    width,
    height,
    rows,
    gap,
    scale,
    cardWidth,
    cardHeight,
    pitch,
    columns: Math.ceil(width / pitch) + BUFFER_COLUMNS + 2,
    inset,
    stagger: rows === 2 ? (compact ? pitch / 4 : pitch / 2) : 0,
  };
}

/**
 * Full-bleed, two-row, endlessly wrapping gallery of live example screens.
 * Rows move as units; only the cards inside the slot window are mounted.
 */
export const GalleryBand = memo(function GalleryBand({
  lang,
  mode,
  copy,
  theme,
  presets,
  activePresetId,
  onApplyPreset,
  onDownloadKit,
  buildPrompt,
  onOpenSpecimen,
}: GalleryBandProps) {
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const shortViewport = useMediaQuery('(max-height: 559px)');
  const compactDock = useMediaQuery('(max-width: 640px)');

  const [collection, setCollection] = useState<string>('all');
  const [userPaused, setUserPaused] = useState(reducedMotion);
  const [motionSettings, setMotionSettings] = useState<GalleryMotionSettings>(readMotionSettings);
  const [startColumn, setStartColumn] = useState(0);
  const [size, setSize] = useState({width: 0, height: 0});
  const [openDemoId, setOpenDemoId] = useState<string | null>(null);
  const [resetToken, setResetToken] = useState(0);
  const [focusKey, setFocusKey] = useState<string | null>(null);
  const [pendingFocusDemo, setPendingFocusDemo] = useState<string | null>(null);

  const storeRef = useRef<GalleryStateStore>(new Map());
  const bandRef = useRef<HTMLElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const pressRef = useRef<{id: number; x: number; captured: boolean} | null>(null);
  const engineRef = useRef<GalleryMotionEngine | null>(null);
  if (!engineRef.current) {
    engineRef.current = new GalleryMotionEngine((start, urgent) => {
      if (urgent) setStartColumn(start);
      else startTransition(() => setStartColumn(start));
    });
  }
  const engine = engineRef.current;

  const rowRefs = useMemo(
    () => [
      (el: HTMLDivElement | null) => engine.attachRow(0, el),
      (el: HTMLDivElement | null) => engine.attachRow(1, el),
    ],
    [engine],
  );

  const togglePaused = useCallback(() => setUserPaused(p => !p), []);

  useEffect(() => () => engine.destroy(), [engine]);

  // Reduced motion starts paused; an explicit Play may still move the rows.
  useEffect(() => {
    if (reducedMotion) setUserPaused(true);
  }, [reducedMotion]);

  const demos = useMemo(
    () =>
      collection === 'all'
        ? GALLERY_DEMOS
        : arrangeDemos(GALLERY_DEMOS.filter(d => d.collection === collection)),
    [collection],
  );

  const geometry = useMemo(
    () => computeGeometry(size.width, size.height, shortViewport),
    [size, shortViewport],
  );

  // Measure the clipped viewport (layout size, unaffected by transforms).
  useLayoutEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    let frame = 0;
    const read = () => {
      frame = 0;
      const width = el.clientWidth;
      const height = el.clientHeight;
      setSize(prev =>
        Math.abs(prev.width - width) < 0.5 && Math.abs(prev.height - height) < 0.5
          ? prev
          : {width, height},
      );
    };
    read();
    const ro = new ResizeObserver(() => {
      if (!frame) frame = requestAnimationFrame(read);
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  // Bleed the band to the viewport edges (or to the docked editor) from inside the padded main column.
  useLayoutEffect(() => {
    const band = bandRef.current;
    const main = band?.parentElement;
    if (!band || !main) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const rect = main.getBoundingClientRect();
      const style = getComputedStyle(main);
      const padLeft = parseFloat(style.paddingLeft) || 0;
      const padRight = parseFloat(style.paddingRight) || 0;
      const docked = main.closest('.has-docked-editor') !== null;
      const viewportWidth = document.documentElement.clientWidth;
      const left = Math.max(padLeft, rect.left + padLeft);
      const right = docked ? padRight : Math.max(padRight, viewportWidth - rect.right + padRight);
      band.style.setProperty('--gallery-bleed-left', `${Math.round(left)}px`);
      band.style.setProperty('--gallery-bleed-right', `${Math.round(right)}px`);
    };
    measure();
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    const ro = new ResizeObserver(schedule);
    ro.observe(main);
    window.addEventListener('resize', schedule);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  useLayoutEffect(() => {
    engine.attachViewport(viewportRef.current);
    return () => engine.attachViewport(null);
  }, [engine]);

  useLayoutEffect(() => {
    if (!geometry) return;
    engine.setGeometry({
      pitch: geometry.pitch,
      viewportWidth: geometry.width,
      rowOffsets: geometry.rows === 2
        ? [geometry.inset, geometry.inset - geometry.stagger]
        : [geometry.inset],
    });
  }, [engine, geometry]);

  // One cycle = columns until the (column, row) → demo mapping repeats.
  const cycleColumns = useMemo(() => {
    const n = Math.max(1, demos.length);
    if (geometry?.rows === 1) return n;
    return n % 2 === 0 ? n / 2 : n;
  }, [demos.length, geometry?.rows]);

  useLayoutEffect(() => {
    engine.setCycle(cycleColumns);
  }, [engine, cycleColumns]);

  // A filter change restarts from the first column.
  const firstFilterRender = useRef(true);
  useLayoutEffect(() => {
    if (firstFilterRender.current) {
      firstFilterRender.current = false;
      return;
    }
    engine.reset(0);
    setFocusKey(null);
  }, [engine, collection]);

  // Motion flags that React owns.
  useEffect(() => {
    engine.setFlags({userPaused, reducedMotion, dialogOpen: openDemoId !== null});
  }, [engine, userPaused, reducedMotion, openDemoId]);

  useEffect(() => {
    engine.setSettings(motionSettings);
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(motionSettings));
    } catch {
      // Storage may be unavailable (private mode); settings still apply for this visit.
    }
  }, [engine, motionSettings]);

  // Page visibility and band visibility pause everything.
  useEffect(() => {
    const onVisibility = () =>
      engine.setFlags({documentVisible: document.visibilityState !== 'hidden'});
    onVisibility();
    document.addEventListener('visibilitychange', onVisibility);
    const band = bandRef.current;
    let io: IntersectionObserver | null = null;
    if (band && typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(entries => {
        engine.setFlags({bandVisible: entries.some(e => e.isIntersecting)});
      });
      io.observe(band);
    }
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      io?.disconnect();
    };
  }, [engine]);

  // Horizontal wheel / trackpad (or Shift + wheel) moves the rows; vertical wheel scrolls the page.
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      const horizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      const dx = horizontal ? e.deltaX : e.shiftKey ? e.deltaY : 0;
      if (!dx) return;
      e.preventDefault();
      engine.wheel(dx);
    };
    el.addEventListener('wheel', onWheel, {passive: false});
    return () => el.removeEventListener('wheel', onWheel);
  }, [engine]);

  const itemAt = useCallback(
    (column: number, row: number): GalleryDemo | undefined => {
      const n = demos.length;
      if (n === 0) return undefined;
      const index = geometry?.rows === 1 ? column : 2 * column + row;
      return demos[mod(index, n)];
    },
    [demos, geometry?.rows],
  );

  const cells = useMemo<Cell[]>(() => {
    if (!geometry || demos.length === 0) return [];
    const list: Cell[] = [];
    for (let slot = 0; slot < geometry.columns; slot++) {
      const column = startColumn + slot;
      for (let row = 0; row < geometry.rows; row++) {
        const demo = itemAt(column, row);
        if (demo) list.push({key: cellKey(column, row), column, row, slot, demo});
      }
    }
    return list;
  }, [geometry, demos.length, startColumn, itemAt]);

  // The instance of each demo nearest the viewport center is the reachable one;
  // other repeats in the window are visual copies.
  const primaryKeys = useMemo(() => {
    const keys = new Set<string>();
    if (!geometry) return keys;
    // Fast path when the collection is larger than the visible window: every card is unique.
    if (demos.length >= cells.length) {
      for (const cell of cells) keys.add(cell.key);
      return keys;
    }
    const center = engine.position + geometry.width / 2;
    const best = new Map<string, {key: string; distance: number}>();
    for (const cell of cells) {
      const mid = cell.column * geometry.pitch + geometry.inset + geometry.cardWidth / 2;
      const distance = Math.abs(mid - center) + cell.row * 0.5;
      const current = best.get(cell.demo.id);
      if (!current || distance < current.distance) best.set(cell.demo.id, {key: cell.key, distance});
    }
    for (const {key} of best.values()) keys.add(key);
    return keys;
    // engine.position is read at window commits, which is when this matters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cells, demos.length, geometry, engine]);

  const orderedPrimaries = useMemo(
    () =>
      cells
        .filter(c => primaryKeys.has(c.key))
        .sort((a, b) => a.column - b.column || a.row - b.row),
    [cells, primaryKeys],
  );

  const firstVisibleColumn = startColumn + BUFFER_COLUMNS;
  const tabStopKey =
    focusKey && primaryKeys.has(focusKey)
      ? focusKey
      : (orderedPrimaries.find(c => c.column >= firstVisibleColumn) ?? orderedPrimaries[0])?.key;

  const focusCellButton = useCallback((key: string) => {
    const button = viewportRef.current?.querySelector<HTMLButtonElement>(
      `.mh-gallery-card[data-cell="${key}"] .mh-gallery-open`,
    );
    button?.focus({preventScroll: true});
    return Boolean(button);
  }, []);

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const forward = e.key === 'ArrowRight' || e.key === 'ArrowDown';
    const backward = e.key === 'ArrowLeft' || e.key === 'ArrowUp';
    if (!forward && !backward) return;
    e.preventDefault();
    const current = orderedPrimaries.findIndex(c => c.key === tabStopKey);
    const next = orderedPrimaries[current + (forward ? 1 : -1)];
    if (!next) {
      engine.nudge(forward ? 1 : -1);
      return;
    }
    setFocusKey(next.key);
    engine.ensureColumnVisible(next.column);
    focusCellButton(next.key);
  };

  // Pointer drag with momentum; capture only once it is clearly a drag so clicks still land.
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    pressRef.current = {id: e.pointerId, x: e.clientX, captured: false};
    engine.pointerDown(e.clientX, e.timeStamp);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const press = pressRef.current;
    if (!press || press.id !== e.pointerId) return;
    engine.pointerMove(e.clientX, e.timeStamp);
    if (!press.captured && Math.abs(e.clientX - press.x) > 6) {
      e.currentTarget.setPointerCapture(e.pointerId);
      press.captured = true;
    }
  };
  const endPress = (e: React.PointerEvent<HTMLDivElement>) => {
    const press = pressRef.current;
    if (!press || press.id !== e.pointerId) return;
    pressRef.current = null;
    engine.pointerUp();
  };

  const openDemo = useCallback((demoId: string) => {
    setOpenDemoId(demoId);
  }, []);

  const openIndex = openDemoId ? demos.findIndex(d => d.id === openDemoId) : -1;
  const openDemoEntry = openIndex >= 0 ? demos[openIndex] : null;

  const closeDemo = useCallback(
    (reason: DemoCloseReason) => {
      const target = openDemoId;
      setOpenDemoId(null);
      if (reason === 'specimen' || !target || !geometry) return;
      // Restore focus to the card of the demo that was last shown in the dialog.
      const rendered = orderedPrimaries.find(c => c.demo.id === target);
      if (rendered) {
        setFocusKey(rendered.key);
        engine.ensureColumnVisible(rendered.column);
        requestAnimationFrame(() => focusCellButton(rendered.key));
        return;
      }
      const centerColumn = Math.round(engine.position / geometry.pitch);
      const span = Math.max(1, demos.length) * 2;
      for (let d = 0; d <= span; d++) {
        for (const column of d === 0 ? [centerColumn] : [centerColumn + d, centerColumn - d]) {
          for (let row = 0; row < geometry.rows; row++) {
            if (itemAt(column, row)?.id === target) {
              engine.jumpToColumn(column);
              setPendingFocusDemo(target);
              return;
            }
          }
        }
      }
    },
    [openDemoId, geometry, orderedPrimaries, engine, focusCellButton, demos.length, itemAt],
  );

  // After a jump re-renders the window, focus the restored demo's card.
  useLayoutEffect(() => {
    if (!pendingFocusDemo) return;
    const cell = orderedPrimaries.find(c => c.demo.id === pendingFocusDemo);
    if (!cell) return;
    setPendingFocusDemo(null);
    setFocusKey(cell.key);
    requestAnimationFrame(() => focusCellButton(cell.key));
  }, [pendingFocusDemo, orderedPrimaries, focusCellButton]);

  const stepDemo = useCallback(
    (delta: 1 | -1) => {
      if (openIndex < 0 || demos.length === 0) return;
      setOpenDemoId(demos[mod(openIndex + delta, demos.length)].id);
    },
    [openIndex, demos],
  );

  const resetDemo = useCallback(() => {
    if (!openDemoId) return;
    storeRef.current.delete(openDemoId);
    setResetToken(t => t + 1);
  }, [openDemoId]);

  const collectionOptions = useMemo(
    () => [
      {value: 'all', label: `${copy.all} · ${GALLERY_DEMOS.length}`},
      // Collections still waiting for their first demo stay out of the filter.
      ...GALLERY_COLLECTIONS.flatMap(c => {
        const count = GALLERY_DEMOS.filter(d => d.collection === c.id).length;
        return count > 0 ? [{value: c.id, label: `${c.label[lang]} · ${count}`}] : [];
      }),
    ],
    [copy.all, lang],
  );

  const collectionLabels = useMemo(
    () =>
      Object.fromEntries(GALLERY_COLLECTIONS.map(c => [c.id, c.label[lang]])) as Record<
        string,
        string
      >,
    [lang],
  );

  const rowTop = (row: number) => {
    if (!geometry) return 0;
    const total = geometry.rows * geometry.cardHeight + (geometry.rows - 1) * geometry.gap;
    return (geometry.height - total) / 2 + row * (geometry.cardHeight + geometry.gap);
  };

  return (
    <GalleryEnvironmentProvider theme={theme} store={storeRef.current}>
      <section ref={bandRef} className="mh-gallery-band" aria-label={copy.bandLabel}>
        <div
          ref={viewportRef}
          className="mh-gallery-viewport"
          data-gallery-viewport=""
          role="region"
          aria-roledescription="carousel"
          aria-label={copy.carouselLabel}
          onKeyDown={onKeyDown}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endPress}
          onPointerCancel={endPress}
          onPointerLeave={() => engine.setFlags({hovering: false})}
        >
          {geometry &&
            Array.from({length: geometry.rows}, (_, row) => (
              <div
                key={row}
                ref={rowRefs[row]}
                className="mh-gallery-row"
                style={{top: rowTop(row), height: geometry.cardHeight}}
              >
                {cells
                  .filter(cell => cell.row === row)
                  .map(cell => (
                    <GalleryCard
                      key={`${cell.key}:${cell.demo.id}`}
                      demo={cell.demo}
                      lang={lang}
                      scenery={cell.demo.scenery[mode]}
                      collectionLabel={collectionLabels[cell.demo.collection] ?? ''}
                      column={cell.column}
                      row={cell.row}
                      left={cell.column * geometry.pitch}
                      width={geometry.cardWidth}
                      height={geometry.cardHeight}
                      scale={geometry.scale}
                      isCopy={!primaryKeys.has(cell.key)}
                      tabIndex={cell.key === tabStopKey ? 0 : -1}
                      engine={engine}
                      onOpen={openDemo}
                      onFocusCell={setFocusKey}
                    />
                  ))}
              </div>
            ))}
        </div>

        <GalleryDock
          copy={copy}
          engine={engine}
          collectionOptions={collectionOptions}
          collection={collection}
          onCollectionChange={setCollection}
          paused={userPaused}
          settings={motionSettings}
          onSettingsChange={setMotionSettings}
          reducedMotion={reducedMotion}
          onTogglePaused={togglePaused}
          presets={presets}
          activePresetId={activePresetId}
          onApplyPreset={onApplyPreset}
          onDownloadKit={onDownloadKit}
          isCompact={compactDock}
        />

        <DemoDialog
          demo={openDemoEntry}
          index={Math.max(0, openIndex)}
          total={demos.length}
          lang={lang}
          mode={mode}
          copy={copy}
          resetToken={resetToken}
          onClose={closeDemo}
          onStep={stepDemo}
          onReset={resetDemo}
          onOpenSpecimen={onOpenSpecimen}
          onDownloadKit={onDownloadKit}
          buildPrompt={buildPrompt}
        />
      </section>
    </GalleryEnvironmentProvider>
  );
});
