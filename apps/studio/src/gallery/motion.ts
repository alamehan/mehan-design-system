import type {GalleryLoop} from './types';

/** Auto-scroll speeds in CSS pixels per millisecond. */
export const GALLERY_SPEEDS = {slow: 0.016, normal: 0.03, fast: 0.055} as const;
/** Share of the auto speed kept while the pointer rests on a card. */
export const GALLERY_HOVER_FACTOR = {pause: 0, slow: 0.25, continue: 1} as const;

export type GallerySpeed = keyof typeof GALLERY_SPEEDS;
export type GalleryHoverMode = keyof typeof GALLERY_HOVER_FACTOR;
export type GalleryDirection = 'left' | 'right';

export interface GalleryMotionSettings {
  speed: GallerySpeed;
  hover: GalleryHoverMode;
  direction: GalleryDirection;
  /** Quiet preview loops inside the cards. */
  cardMotion: boolean;
}

export const DEFAULT_MOTION_SETTINGS: GalleryMotionSettings = {
  speed: 'normal',
  hover: 'slow',
  direction: 'left',
  cardMotion: true,
};
/** Columns rendered before the first visible column. */
export const BUFFER_COLUMNS = 1;
/** Pointer travel (px) after which a press counts as a drag, not a click. */
const DRAG_THRESHOLD = 6;
const GLIDE_MS = 520;
const MAX_MOMENTUM = 3;

export interface GalleryGeometry {
  /** Card width + gap. */
  pitch: number;
  /** Width of the clipped gallery viewport. */
  viewportWidth: number;
  /** Horizontal offset of each row wrapper (stagger and inset). */
  rowOffsets: readonly number[];
}

export interface GalleryMotionFlags {
  userPaused: boolean;
  reducedMotion: boolean;
  bandVisible: boolean;
  documentVisible: boolean;
  dialogOpen: boolean;
  /** Focus or pointer inside the dock (its listboxes may be open). */
  dockActive: boolean;
  /** Pointer resting on a card: rows follow the hover setting. */
  hovering: boolean;
}

interface Glide {
  from: number;
  to: number;
  start: number;
  duration: number;
}

interface LoopEntry {
  loops: readonly GalleryLoop[];
  animations: Animation[];
}

const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;
const mod = (n: number, m: number) => ((n % m) + m) % m;

/** Tallest and shortest ruler tick, in pixels, and how many ticks the swell spans. */
const TICK_MAX = 23;
const TICK_MIN = 9;
const TICK_REACH = 3;

/**
 * Swells the ticks around the current position like a magnifier: the nearest
 * tick is tallest and takes the accent; the rest settle to a short rest height.
 */
function drawRulerTicks(ruler: HTMLElement, progress: number) {
  const ticks = ruler.children;
  const last = ticks.length - 1;
  if (last < 1) return;
  const at = progress * last;
  for (let i = 0; i <= last; i++) {
    const tick = ticks[i] as HTMLElement;
    const distance = Math.abs(at - i);
    const swell = Math.max(0, 1 - distance / TICK_REACH);
    const scale = (TICK_MIN + (TICK_MAX - TICK_MIN) * swell) / TICK_MAX;
    const nextTransform = `scaleY(${scale.toFixed(3)})`;
    if (tick.style.transform !== nextTransform) tick.style.transform = nextTransform;
    tick.classList.toggle('is-current', distance < 0.72);
  }
}

/**
 * Imperative motion core of the gallery. It owns the continuous position,
 * writes one transform per row wrapper per frame, asks React for a new slot
 * window only when a column boundary is crossed, and runs preview loops only
 * on cards that are intersecting. It never re-renders React per frame.
 */
/** Minimum interval (ms) between React window swaps while actively scrubbing the ruler across many columns. */
const SCRUB_WINDOW_INTERVAL_MS = 140;

export class GalleryMotionEngine {
  private pos = 0;
  private speed = 0;
  private momentum = 0;
  private glide: Glide | null = null;
  private dragging = false;
  private scrubbing = false;
  private dragX = 0;
  private dragT = 0;
  private dragVelocity = 0;
  private dragTravel = 0;
  private suppressClick = false;
  private requestedStart = Number.NaN;
  private lastWindowFlushT = 0;
  private viewport: HTMLElement | null = null;
  private rows: Array<HTMLElement | null> = [];
  private ruler: HTMLElement | null = null;
  /** Last ruler position drawn, in hundredths; the ticks only change when it does. */
  private rulerStep = -1;
  private raf = 0;
  private lastT = 0;
  private cycleColumns = 1;
  private geometry: GalleryGeometry = {pitch: 1, viewportWidth: 0, rowOffsets: [0]};
  private flags: GalleryMotionFlags = {
    userPaused: false,
    reducedMotion: false,
    bandVisible: true,
    documentVisible: true,
    dialogOpen: false,
    dockActive: false,
    hovering: false,
  };
  private settings: GalleryMotionSettings = DEFAULT_MOTION_SETTINGS;
  private observer: IntersectionObserver | null = null;
  private loopEntries = new Map<Element, LoopEntry>();
  private pendingLoops = new Map<Element, readonly GalleryLoop[]>();

  constructor(private readonly onWindowChange: (startColumn: number, urgent?: boolean) => void) {}

  // ── Wiring ────────────────────────────────────────────────────────────

  attachRow(index: number, el: HTMLElement | null) {
    if (this.rows[index] === el) return;
    this.rows[index] = el;
    if (el) this.applyTransformsOnly();
  }

  attachRuler(el: HTMLElement | null) {
    if (this.ruler === el) return;
    this.ruler = el;
    this.rulerStep = -1;
    if (el) this.applyRulerOnly();
  }

  attachViewport(el: HTMLElement | null) {
    this.viewport = el;
    this.observer?.disconnect();
    this.observer = null;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    this.observer = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) this.startLoops(entry.target);
          else this.stopLoops(entry.target);
        }
      },
      {root: el, threshold: 0},
    );
    for (const [card, loops] of this.pendingLoops) {
      this.loopEntries.set(card, {loops, animations: []});
      this.observer.observe(card);
    }
    this.pendingLoops.clear();
  }

  observeCard(card: Element, loops: readonly GalleryLoop[]) {
    if (loops.length === 0) return;
    if (!this.observer) {
      this.pendingLoops.set(card, loops);
      return;
    }
    this.loopEntries.set(card, {loops, animations: []});
    this.observer.observe(card);
  }

  unobserveCard(card: Element) {
    this.pendingLoops.delete(card);
    this.stopLoops(card);
    this.loopEntries.delete(card);
    this.observer?.unobserve(card);
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.observer?.disconnect();
    for (const card of this.loopEntries.keys()) this.stopLoops(card);
    this.loopEntries.clear();
  }

  // ── State ─────────────────────────────────────────────────────────────

  get position() {
    return this.pos;
  }

  /** First column of the window React should render for the current position. */
  desiredStart() {
    return Math.floor(this.pos / this.geometry.pitch) - BUFFER_COLUMNS;
  }

  setGeometry(next: GalleryGeometry) {
    const prev = this.geometry;
    if (prev.pitch > 1 && next.pitch !== prev.pitch) {
      this.pos = (this.pos / prev.pitch) * next.pitch;
      if (this.glide) {
        this.glide.from = (this.glide.from / prev.pitch) * next.pitch;
        this.glide.to = (this.glide.to / prev.pitch) * next.pitch;
      }
    }
    this.geometry = next;
    this.apply();
  }

  /** Columns in one full cycle of the filtered collection (drives the ruler). */
  setCycle(columns: number) {
    this.cycleColumns = Math.max(1, columns);
    this.apply();
  }

  /** Resets the position, e.g. after a filter change. */
  reset(position: number) {
    this.glide = null;
    this.momentum = 0;
    this.scrubbing = false;
    this.pos = position;
    this.requestedStart = Number.NaN;
    this.apply(true);
  }

  setFlags(partial: Partial<GalleryMotionFlags>) {
    const before = this.flags;
    // Ignore card hover churn while dragging across cards.
    if (this.dragging && 'hovering' in partial && Object.keys(partial).length === 1) return;
    this.flags = {...before, ...partial};
    if (this.loopsDisabled()) {
      for (const card of this.loopEntries.keys()) this.stopLoops(card);
    } else if (before.reducedMotion && !this.flags.reducedMotion) {
      this.restartVisibleLoops();
    }
    this.syncLoopPlayback();
    this.ensureRunning();
  }

  setSettings(next: GalleryMotionSettings) {
    const before = this.settings;
    this.settings = next;
    if (!next.cardMotion) {
      for (const card of this.loopEntries.keys()) this.stopLoops(card);
    } else if (!before.cardMotion) {
      this.restartVisibleLoops();
    }
    this.ensureRunning();
  }

  // ── Input ─────────────────────────────────────────────────────────────

  private setViewportDragging(active: boolean) {
    if (!this.viewport) return;
    if (active) this.viewport.dataset.dragging = 'true';
    else delete this.viewport.dataset.dragging;
  }

  pointerDown(x: number, t: number) {
    this.dragging = true;
    this.glide = null;
    this.momentum = 0;
    this.dragX = x;
    this.dragT = t;
    this.dragVelocity = 0;
    this.dragTravel = 0;
    this.suppressClick = false;
    this.syncLoopPlayback();
  }

  pointerMove(x: number, t: number) {
    if (!this.dragging) return;
    const dx = x - this.dragX;
    const dt = Math.max(1, t - this.dragT);
    this.pos -= dx;
    this.dragTravel += Math.abs(dx);
    this.dragVelocity = this.dragVelocity * 0.6 + (-dx / dt) * 0.4;
    this.dragX = x;
    this.dragT = t;
    if (this.dragTravel > DRAG_THRESHOLD && !this.suppressClick) {
      this.suppressClick = true;
      this.setViewportDragging(true);
    }
    // Coalesce transform + window updates into the display frame instead of firing per raw mouse event.
    this.ensureRunning();
  }

  pointerUp() {
    if (!this.dragging) return;
    this.dragging = false;
    this.setViewportDragging(false);
    this.momentum = Math.max(-MAX_MOMENTUM, Math.min(MAX_MOMENTUM, this.dragVelocity));
    this.syncLoopPlayback();
    this.apply();
    this.ensureRunning();
  }

  /** True once if the last press was a drag; the card click should be ignored. */
  consumeDragClick() {
    const was = this.suppressClick;
    this.suppressClick = false;
    return was;
  }

  wheel(dx: number) {
    this.glide = null;
    this.momentum = 0;
    this.pos += dx;
    this.ensureRunning();
    this.apply();
  }

  /** Moves by whole columns with a short glide. */
  nudge(columns: number) {
    const base = this.glide ? this.glide.to : this.pos;
    const pitch = this.geometry.pitch;
    this.scrubbing = false;
    this.glideTo((Math.round(base / pitch) + columns) * pitch);
  }

  /** Glides so `column` is fully inside the viewport (no-op when it already is). */
  ensureColumnVisible(column: number) {
    const {pitch, viewportWidth, rowOffsets} = this.geometry;
    const inset = rowOffsets[0] ?? 0;
    const left = column * pitch + inset - this.pos;
    const right = left + pitch;
    if (left >= 0 && right <= viewportWidth) return;
    const target = left < 0 ? column * pitch : column * pitch + pitch - viewportWidth + inset * 2;
    this.scrubbing = false;
    this.glideTo(target);
  }

  /** Instantly centers `column`, used before restoring focus to a recycled card. */
  jumpToColumn(column: number) {
    const {pitch, viewportWidth} = this.geometry;
    this.glide = null;
    this.momentum = 0;
    this.scrubbing = false;
    this.pos = column * pitch + pitch / 2 - viewportWidth / 2;
    this.apply(true);
  }

  /** Scrubs within the current cycle; `fraction` is 0–1 across the ruler. */
  scrubTo(fraction: number, continuous = false) {
    const pitch = this.geometry.pitch;
    const cycle = this.cycleColumns;
    const lap = Math.floor(this.pos / pitch / cycle);
    const target = (lap * cycle + fraction * cycle) * pitch;
    if (continuous) {
      if (!this.scrubbing) {
        this.scrubbing = true;
        this.setViewportDragging(true);
        this.syncLoopPlayback();
      }
      this.glide = null;
      this.momentum = 0;
      this.pos = target;
      this.ensureRunning();
      return;
    }
    this.scrubbing = false;
    this.glideTo(target, 260);
  }

  /** Finishes a continuous ruler scrub and flushes the final card window immediately. */
  endScrub() {
    if (!this.scrubbing) return;
    this.scrubbing = false;
    this.setViewportDragging(false);
    this.syncLoopPlayback();
    this.apply(true);
    this.ensureRunning();
  }

  // ── Frame loop ────────────────────────────────────────────────────────

  private canMove() {
    const f = this.flags;
    return !f.userPaused && !f.dialogOpen && f.documentVisible && f.bandVisible && !f.dockActive;
  }

  private targetSpeed() {
    if (!this.canMove()) return 0;
    const {speed, hover, direction} = this.settings;
    const factor = this.flags.hovering ? GALLERY_HOVER_FACTOR[hover] : 1;
    return GALLERY_SPEEDS[speed] * factor * (direction === 'left' ? 1 : -1);
  }

  private isActive() {
    return (
      this.glide !== null ||
      this.dragging ||
      this.scrubbing ||
      this.momentum !== 0 ||
      Math.abs(this.speed) > 0.0005 ||
      this.targetSpeed() !== 0
    );
  }

  private glideTo(target: number, duration = GLIDE_MS) {
    this.momentum = 0;
    this.glide = {from: this.pos, to: target, start: performance.now(), duration};
    this.ensureRunning();
  }

  private ensureRunning() {
    if (this.raf || !this.isActive()) return;
    this.lastT = performance.now();
    this.raf = requestAnimationFrame(this.tick);
  }

  private tick = (t: number) => {
    this.raf = 0;
    const dt = Math.min(64, Math.max(0, t - this.lastT));
    this.lastT = t;

    if (this.glide) {
      const p = Math.min(1, (t - this.glide.start) / this.glide.duration);
      this.pos = this.glide.from + (this.glide.to - this.glide.from) * easeOutCubic(p);
      if (p >= 1) this.glide = null;
    } else if (!this.dragging && !this.scrubbing) {
      if (this.momentum !== 0) {
        this.pos += this.momentum * dt;
        this.momentum *= Math.exp(-dt / 325);
        if (Math.abs(this.momentum) < 0.004) this.momentum = 0;
      }
      // Hover eases to a stop for inspection; an explicit pause, dialog or dock focus brakes quickly.
      const tau = this.canMove() ? 420 : 140;
      this.speed += (this.targetSpeed() - this.speed) * Math.min(1, dt / tau);
      if (Math.abs(this.speed) < 0.0005 && this.targetSpeed() === 0) this.speed = 0;
      this.pos += this.speed * dt;
    }

    this.apply();
    if (this.isActive()) this.raf = requestAnimationFrame(this.tick);
  };

  private applyTransformsOnly() {
    const {rowOffsets} = this.geometry;
    for (let i = 0; i < this.rows.length; i++) {
      const row = this.rows[i];
      if (row) row.style.transform = `translate3d(${-this.pos + (rowOffsets[i] ?? 0)}px,0,0)`;
    }
  }

  private applyRulerOnly() {
    if (!this.ruler) return;
    const progress = mod(this.pos / this.geometry.pitch, this.cycleColumns) / this.cycleColumns;
    const step = Math.round(progress * 100);
    if (step !== this.rulerStep) {
      this.rulerStep = step;
      drawRulerTicks(this.ruler, progress);
    }
  }

  /** Writes world-space row transforms and ruler position; requests a new window when needed. */
  private apply(urgent = false) {
    this.applyTransformsOnly();
    this.applyRulerOnly();
    const want = this.desiredStart();
    if (want === this.requestedStart) return;
    // During continuous ruler scrubbing across 100 demos, coalesce intermediate thrown-away windows.
    if (!urgent && this.scrubbing) {
      const now = performance.now();
      if (now - this.lastWindowFlushT < SCRUB_WINDOW_INTERVAL_MS) return;
      this.lastWindowFlushT = now;
    }
    this.requestedStart = want;
    this.onWindowChange(want, urgent);
  }

  // ── Preview loops ─────────────────────────────────────────────────────

  private loopsDisabled() {
    return this.flags.reducedMotion || !this.settings.cardMotion;
  }

  /** Starts loops on cards that are already on screen (after loops were re-enabled). */
  private restartVisibleLoops() {
    const observer = this.observer;
    if (!observer) return;
    for (const card of this.loopEntries.keys()) {
      observer.unobserve(card);
      observer.observe(card);
    }
  }

  private loopsPaused() {
    const f = this.flags;
    return (
      this.dragging ||
      this.scrubbing ||
      f.userPaused ||
      f.dialogOpen ||
      !f.documentVisible ||
      !f.bandVisible
    );
  }

  private startLoops(card: Element) {
    const entry = this.loopEntries.get(card);
    if (!entry || entry.animations.length > 0 || this.loopsDisabled()) return;
    if (typeof (card as HTMLElement).animate !== 'function') return;
    const now = Number(document.timeline?.currentTime ?? performance.now());
    for (const loop of entry.loops) {
      const targets = card.querySelectorAll<HTMLElement>(`[data-gallery-loop="${loop.target}"]`);
      targets.forEach((target, i) => {
        const animation = target.animate(loop.keyframes, {
          duration: loop.duration,
          iterations: Infinity,
          easing: loop.easing ?? 'ease-in-out',
        });
        // Phase-lock to the shared clock so re-entering cards continue seamlessly.
        animation.currentTime = mod(now + (loop.delay ?? 0) + i * (loop.stagger ?? 0), loop.duration);
        if (this.loopsPaused()) animation.pause();
        entry.animations.push(animation);
      });
    }
  }

  private stopLoops(card: Element) {
    const entry = this.loopEntries.get(card);
    if (!entry) return;
    for (const animation of entry.animations) animation.cancel();
    entry.animations = [];
  }

  private syncLoopPlayback() {
    const paused = this.loopsPaused();
    for (const entry of this.loopEntries.values()) {
      for (const animation of entry.animations) {
        if (paused && animation.playState === 'running') animation.pause();
        else if (!paused && animation.playState === 'paused') animation.play();
      }
    }
  }
}
