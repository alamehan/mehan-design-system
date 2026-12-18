import React, {memo, useEffect, useRef} from 'react';
import type {StudioLang} from '../studioState';
import type {GalleryMotionEngine} from './motion';
import {DemoRuntimeProvider} from './runtime';
import type {GalleryDemo} from './types';

export interface GalleryCardProps {
  demo: GalleryDemo;
  lang: StudioLang;
  /** Card backdrop for the current colour mode. */
  scenery: string;
  collectionLabel: string;
  column: number;
  row: number;
  left: number;
  width: number;
  height: number;
  scale: number;
  /** A repeat of a demo already reachable elsewhere in the window. */
  isCopy: boolean;
  tabIndex: 0 | -1;
  engine: GalleryMotionEngine;
  onOpen: (demoId: string, column: number, row: number) => void;
  onFocusCell: (key: string) => void;
}

export const cellKey = (column: number, row: number) => `${column}:${row}`;

/**
 * One preview card. The scaled demo is inert and hidden from assistive tech;
 * a single overlay button opens the live version.
 */
export const GalleryCard = memo(function GalleryCard({
  demo,
  lang,
  scenery,
  collectionLabel,
  column,
  row,
  left,
  width,
  height,
  scale,
  isCopy,
  tabIndex,
  engine,
  onOpen,
  onFocusCell,
}: GalleryCardProps) {
  const ref = useRef<HTMLElement | null>(null);
  const {Demo} = demo;
  const title = demo.title[lang];
  const key = cellKey(column, row);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    engine.observeCard(el, demo.loops);
    return () => engine.unobserveCard(el);
  }, [engine, demo]);

  const style = {
    left,
    width,
    height,
    background: scenery,
  };

  return (
    <article
      ref={ref}
      className="mh-gallery-card"
      data-demo-id={demo.id}
      data-cell={key}
      data-copy={isCopy ? '' : undefined}
      aria-hidden={isCopy || undefined}
      style={style}
      onPointerEnter={e => {
        if (e.pointerType === 'mouse') engine.setFlags({hovering: true});
      }}
      onPointerLeave={e => {
        if (e.pointerType === 'mouse') engine.setFlags({hovering: false});
      }}
    >
      <div
        className="mh-gallery-canvas"
        style={{transform: `scale(${scale})`}}
        inert
        aria-hidden="true"
      >
        <DemoRuntimeProvider demoId={demo.id} mode="preview">
          <Demo mode="preview" lang={lang} />
        </DemoRuntimeProvider>
      </div>
      <span className="mh-gallery-caption" aria-hidden="true">
        <span className="mh-gallery-caption-title">{title}</span>
        <span className="mh-gallery-caption-meta">{collectionLabel}</span>
      </span>
      <button
        type="button"
        className="mh-gallery-open"
        data-mehan-custom="gallery-card-open"
        aria-label={`${title} · ${demo.subtitle[lang]}`}
        tabIndex={isCopy ? -1 : tabIndex}
        onFocus={() => {
          if (!isCopy) onFocusCell(key);
        }}
        onClick={() => {
          if (engine.consumeDragClick()) return;
          onOpen(demo.id, column, row);
        }}
      />
    </article>
  );
});
