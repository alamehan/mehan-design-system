import React, {memo, useRef} from 'react';
import {Button, IconButton, Selector} from '@astryxdesign/core';
import {ChevronLeft, ChevronRight, Download, Pause, Play} from 'lucide-react';
import type {StudioCopy} from '../i18n';
import type {NamedStudioPreset} from '../studioState';
import type {GalleryMotionEngine} from './motion';

const RULER_TICKS = 17;

export interface GalleryDockProps {
  copy: StudioCopy['gallery'];
  engine: GalleryMotionEngine;
  collectionOptions: ReadonlyArray<{value: string; label: string}>;
  collection: string;
  onCollectionChange: (value: string) => void;
  paused: boolean;
  onTogglePaused: () => void;
  presets: readonly NamedStudioPreset[];
  activePresetId: string | undefined;
  onApplyPreset: (preset: NamedStudioPreset) => void;
  onDownloadKit: () => void;
  isCompact: boolean;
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
  presets,
  activePresetId,
  onApplyPreset,
  onDownloadKit,
  isCompact,
}: GalleryDockProps) {
  const rulerRef = useRef<HTMLDivElement | null>(null);

  const scrubFromPointer = (clientX: number) => {
    const el = rulerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    engine.scrubTo(Math.min(1, Math.max(0, (clientX - rect.left) / rect.width)));
  };

  return (
    <div
      className="mh-gallery-dock"
      role="group"
      aria-label={copy.carouselLabel}
      onFocus={() => engine.setFlags({dockActive: true})}
      onBlur={e => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          engine.setFlags({dockActive: false});
        }
      }}
      onPointerEnter={() => engine.setFlags({dockActive: true})}
      onPointerLeave={e => {
        if (!e.currentTarget.contains(document.activeElement)) {
          engine.setFlags({dockActive: false});
        }
      }}
    >
      <div className="mh-gallery-dock-group">
        <Selector
          label={copy.collection}
          placement="below"
          isLabelHidden
          size="sm"
          width={isCompact ? 104 : 148}
          options={collectionOptions.map(o => ({value: o.value, label: o.label}))}
          value={collection}
          onChange={onCollectionChange}
        />
      </div>

      <div className="mh-gallery-dock-group">
        <IconButton
          variant="ghost"
          size="sm"
          label={copy.previous}
          icon={<ChevronLeft size={16} />}
          onClick={() => engine.nudge(-1)}
        />
        <div
          ref={el => {
            rulerRef.current = el;
            engine.attachRuler(el);
          }}
          className="mh-gallery-ruler"
          aria-hidden="true"
          onPointerDown={e => {
            e.currentTarget.setPointerCapture(e.pointerId);
            scrubFromPointer(e.clientX);
          }}
          onPointerMove={e => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) scrubFromPointer(e.clientX);
          }}
        >
          {Array.from({length: RULER_TICKS}, (_, i) => (
            <i key={i} className="mh-gallery-tick" />
          ))}
          <span className="mh-gallery-ruler-thumb" />
        </div>
        <IconButton
          variant="ghost"
          size="sm"
          label={copy.next}
          icon={<ChevronRight size={16} />}
          onClick={() => engine.nudge(1)}
        />
      </div>

      <div className="mh-gallery-dock-group">
        <IconButton
          variant="secondary"
          size="sm"
          label={paused ? copy.play : copy.pause}
          icon={paused ? <Play size={15} /> : <Pause size={15} />}
          onClick={onTogglePaused}
        />
      </div>

      <div className="mh-gallery-dock-group">
        <Selector
          label={copy.mood}
          placement="below"
          isLabelHidden
          size="sm"
          width={isCompact ? 112 : 172}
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
