import React, {memo, useCallback, useRef} from 'react';
import {
  Button,
  IconButton,
  Popover,
  SegmentedControl,
  SegmentedControlItem,
  Selector,
  Switch,
  Text,
} from '@astryxdesign/core';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Download,
  LayoutGrid,
  Palette,
  Pause,
  Play,
  SlidersHorizontal,
} from 'lucide-react';
import type {StudioCopy} from '../i18n';
import type {NamedStudioPreset} from '../studioState';
import {
  DEFAULT_MOTION_SETTINGS,
  type GalleryDirection,
  type GalleryHoverMode,
  type GalleryMotionEngine,
  type GalleryMotionSettings,
  type GallerySpeed,
} from './motion';

const RULER_TICKS = 21;

export interface GalleryDockProps {
  copy: StudioCopy['gallery'];
  engine: GalleryMotionEngine;
  collectionOptions: ReadonlyArray<{value: string; label: string}>;
  collection: string;
  onCollectionChange: (value: string) => void;
  paused: boolean;
  onTogglePaused: () => void;
  settings: GalleryMotionSettings;
  onSettingsChange: (next: GalleryMotionSettings) => void;
  reducedMotion: boolean;
  presets: readonly NamedStudioPreset[];
  activePresetId: string | undefined;
  onApplyPreset: (preset: NamedStudioPreset) => void;
  onDownloadKit: () => void;
  isCompact: boolean;
}

/** True when an event comes from the motion settings popover, which should not pause the rows. */
const fromSettings = (target: EventTarget | null) =>
  target instanceof Element && target.closest('[data-gallery-settings]') !== null;

/**
 * Keyboard focus in the dock holds the rows still so its controls stay put;
 * focus left behind by a pointer click does not, so new settings show at once.
 */
const holdsForKeyboard = (target: EventTarget | null) =>
  target instanceof Element && !fromSettings(target) && target.matches(':focus-visible');

function MotionSettings({
  copy,
  settings,
  onChange,
  reducedMotion,
}: {
  copy: StudioCopy['gallery'];
  settings: GalleryMotionSettings;
  onChange: (next: GalleryMotionSettings) => void;
  reducedMotion: boolean;
}) {
  const isDefault =
    settings.speed === DEFAULT_MOTION_SETTINGS.speed &&
    settings.hover === DEFAULT_MOTION_SETTINGS.hover &&
    settings.direction === DEFAULT_MOTION_SETTINGS.direction &&
    settings.cardMotion === DEFAULT_MOTION_SETTINGS.cardMotion;

  return (
    <div className="mh-gallery-settings" data-gallery-settings="">
      <Text weight="semibold">{copy.settings}</Text>
      <div className="mh-gallery-settings-field">
        <Text size="sm" color="secondary">{copy.speed}</Text>
        <SegmentedControl
          label={copy.speed}
          size="sm"
          layout="fill"
          value={settings.speed}
          onChange={value => onChange({...settings, speed: value as GallerySpeed})}
        >
          <SegmentedControlItem value="slow" label={copy.speedSlow} />
          <SegmentedControlItem value="normal" label={copy.speedNormal} />
          <SegmentedControlItem value="fast" label={copy.speedFast} />
        </SegmentedControl>
      </div>
      <div className="mh-gallery-settings-field">
        <Text size="sm" color="secondary">{copy.hover}</Text>
        <SegmentedControl
          label={copy.hover}
          size="sm"
          layout="fill"
          value={settings.hover}
          onChange={value => onChange({...settings, hover: value as GalleryHoverMode})}
        >
          <SegmentedControlItem value="pause" label={copy.hoverPause} />
          <SegmentedControlItem value="slow" label={copy.hoverSlow} />
          <SegmentedControlItem value="continue" label={copy.hoverContinue} />
        </SegmentedControl>
      </div>
      <div className="mh-gallery-settings-field">
        <Text size="sm" color="secondary">{copy.direction}</Text>
        <SegmentedControl
          label={copy.direction}
          size="sm"
          layout="fill"
          value={settings.direction}
          onChange={value => onChange({...settings, direction: value as GalleryDirection})}
        >
          <SegmentedControlItem value="left" label={copy.directionLeft} icon={<ArrowLeft size={14} />} />
          <SegmentedControlItem value="right" label={copy.directionRight} icon={<ArrowRight size={14} />} />
        </SegmentedControl>
      </div>
      <Switch
        label={copy.cardMotion}
        description={reducedMotion ? copy.reducedMotionNote : copy.cardMotionHelp}
        isDisabled={reducedMotion}
        value={settings.cardMotion && !reducedMotion}
        onChange={cardMotion => onChange({...settings, cardMotion})}
      />
      <div className="mh-gallery-settings-foot">
        <Button
          variant="ghost"
          size="sm"
          label={copy.resetSettings}
          isDisabled={isDefault}
          onClick={() => onChange(DEFAULT_MOTION_SETTINGS)}
        />
      </div>
    </div>
  );
}

/** The floating control dock under the gallery rows. */
export const GalleryDock = memo(function GalleryDock({
  copy,
  engine,
  collectionOptions,
  collection,
  onCollectionChange,
  paused,
  onTogglePaused,
  settings,
  onSettingsChange,
  reducedMotion,
  presets,
  activePresetId,
  onApplyPreset,
  onDownloadKit,
  isCompact,
}: GalleryDockProps) {
  const rulerRef = useRef<HTMLDivElement | null>(null);
  // A stable ref, so the ruler is attached once and not redrawn on every dock render.
  const attachRuler = useCallback(
    (el: HTMLDivElement | null) => {
      rulerRef.current = el;
      engine.attachRuler(el);
    },
    [engine],
  );

  const scrubFromPointer = (clientX: number, continuous: boolean) => {
    const el = rulerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    engine.scrubTo(Math.min(1, Math.max(0, (clientX - rect.left) / rect.width)), continuous);
  };

  return (
    <div
      className="mh-gallery-dock"
      role="group"
      aria-label={copy.dockLabel}
      onFocus={e => engine.setFlags({dockActive: holdsForKeyboard(e.target)})}
      onBlur={e => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          engine.setFlags({dockActive: false});
        }
      }}
      onPointerOver={e => engine.setFlags({dockActive: !fromSettings(e.target)})}
      onPointerLeave={() => engine.setFlags({dockActive: false})}
    >
      <div className="mh-gallery-dock-group">
        <Selector
          label={copy.collection}
          placement="below"
          isLabelHidden
          variant="ghost"
          size="sm"
          startIcon={<LayoutGrid size={15} />}
          width={isCompact ? 140 : 150}
          options={collectionOptions.map(o => ({value: o.value, label: o.label}))}
          value={collection}
          onChange={onCollectionChange}
        />
      </div>

      <span className="mh-gallery-dock-divider" aria-hidden="true" />

      <div className="mh-gallery-dock-group mh-gallery-scrubber">
        <IconButton
          variant="ghost"
          size="sm"
          label={copy.previous}
          icon={<ChevronLeft size={16} />}
          onClick={() => engine.nudge(-1)}
        />
        <div
          ref={attachRuler}
          className="mh-gallery-ruler"
          aria-hidden="true"
          onPointerDown={e => {
            e.currentTarget.setPointerCapture(e.pointerId);
            scrubFromPointer(e.clientX, false);
          }}
          onPointerMove={e => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) scrubFromPointer(e.clientX, true);
          }}
          onPointerUp={e => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) engine.endScrub();
          }}
          onPointerCancel={() => engine.endScrub()}
        >
          {Array.from({length: RULER_TICKS}, (_, i) => (
            <i key={i} className="mh-gallery-tick" />
          ))}
        </div>
        <IconButton
          variant="ghost"
          size="sm"
          label={copy.next}
          icon={<ChevronRight size={16} />}
          onClick={() => engine.nudge(1)}
        />
      </div>

      <span className="mh-gallery-dock-divider" aria-hidden="true" />

      <div className="mh-gallery-dock-group">
        <IconButton
          variant="secondary"
          size="sm"
          label={paused ? copy.play : copy.pause}
          icon={paused ? <Play size={15} /> : <Pause size={15} />}
          onClick={onTogglePaused}
        />
        <Popover
          placement="above"
          alignment="center"
          width={320}
          label={copy.settings}
          content={
            <MotionSettings
              copy={copy}
              settings={settings}
              onChange={onSettingsChange}
              reducedMotion={reducedMotion}
            />
          }
        >
          <IconButton
            variant="ghost"
            size="sm"
            label={copy.settings}
            icon={<SlidersHorizontal size={15} />}
          />
        </Popover>
      </div>

      <span className="mh-gallery-dock-divider" aria-hidden="true" />

      <div className="mh-gallery-dock-group">
        <Selector
          label={copy.mood}
          placement="below"
          isLabelHidden
          variant="ghost"
          size="sm"
          startIcon={<Palette size={15} />}
          width={isCompact ? 156 : 176}
          placeholder={copy.moodCustom}
          options={presets.map(p => ({value: p.id, label: p.name}))}
          value={activePresetId}
          onChange={id => {
            const preset = presets.find(p => p.id === id);
            if (preset) onApplyPreset(preset);
          }}
        />
        <Button
          variant="primary"
          size="sm"
          label={copy.downloadKit}
          isIconOnly={isCompact}
          icon={<Download size={14} />}
          onClick={onDownloadKit}
        />
      </div>
    </div>
  );
});
