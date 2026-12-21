import React, {memo, useEffect, useRef} from 'react';
import type {StudioLang} from '../studioState';
import type {GalleryMotionEngine} from './motion';
import {DemoRuntimeProvider} from './runtime';
import type {GalleryDemo} from './types';

export interface GalleryCardProps {
  demo: GalleryDemo;
  lang: StudioLang;
  /** Card backdrop for the current color mode. */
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
  onOpen: (demoId: string) => void;
  onFocusCell: (key: string) => void;
}

export const cellKey = (column: number, row: number) => `${column}:${row}`;

/** Memoized preview subtree so tabIndex updates never re-render the demo or its SVG art. */
const GalleryDemoPreview = memo(function GalleryDemoPreview({
  demo,
  lang,
  scale,
}: {
  demo: GalleryDemo;
  lang: StudioLang;
  scale: number;
}) {
  const {Demo} = demo;
  return (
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
  );
});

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
      data-frame={demo.frame}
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
      <GalleryDemoPreview demo={demo} lang={lang} scale={scale} />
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
          onOpen(demo.id);
        }}
      />
    </article>
  );
});
