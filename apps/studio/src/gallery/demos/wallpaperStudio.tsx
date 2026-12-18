import React, {useMemo, useRef} from 'react';
import {Button, SegmentedControl, SegmentedControlItem, Slider, Text} from '@astryxdesign/core';
import {Download} from 'lucide-react';
import {useDemoState} from '../runtime';
import {pastelScenery} from '../scenery';
import type {GalleryDemo, GalleryDemoProps} from '../types';

type Pattern = 'waves' | 'orbs' | 'grid';

interface WallpaperState {
  pattern: Pattern;
  density: number;
}

const ART_W = 240;
const ART_H = 150;

/** Deterministic pattern geometry; colours are filled in by the caller. */
function patternShapes(pattern: Pattern, density: number): string {
  const count = Math.round(3 + (density / 100) * 7);
  if (pattern === 'waves') {
    // Stacked filled bands, lighter at the top, deeper towards the bottom.
    return Array.from({length: count}, (_, i) => {
      const y = ART_H * 0.18 + (i * ART_H * 0.82) / count;
      const amp = 7 + (i % 3) * 5;
      const shift = (i % 2) * ART_W * 0.18;
      const d = `M0 ${y.toFixed(1)} C ${(ART_W * 0.3 + shift).toFixed(1)} ${(y - amp).toFixed(1)}, ${(ART_W * 0.6 - shift).toFixed(1)} ${(y + amp).toFixed(1)}, ${ART_W} ${(y - amp / 2).toFixed(1)} L${ART_W} ${ART_H} L0 ${ART_H} Z`;
      return `<path d="${d}" fill="ACCENT" opacity="${(0.16 + (i / count) * 0.5).toFixed(2)}"/>`;
    }).join('');
  }
  if (pattern === 'orbs') {
    // Golden-ratio spacing keeps the orbs evenly spread; they favour the centre,
    // which stays visible when the preview crops the sides.
    return Array.from({length: count + 2}, (_, i) => {
      const x = ART_W * (0.28 + 0.44 * ((i * 0.618034) % 1));
      const y = ART_H * ((i * 0.381966 + 0.12) % 1);
      const r = 10 + ((i * 13) % 24);
      return `<circle cx="${x}" cy="${y}" r="${r}" fill="ACCENT" opacity="${(0.16 + (i % 4) * 0.14).toFixed(2)}"/>`;
    }).join('');
  }
  // A mosaic of rounded tiles whose depth varies across the grid.
  const cols = count + 2;
  const size = ART_W / cols;
  const rows = Math.ceil(ART_H / size);
  const tiles: string[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const depth = ((c * 7 + r * 11) % 5) / 4;
      tiles.push(
        `<rect x="${(c * size + 2).toFixed(1)}" y="${(r * size + 2).toFixed(1)}" width="${(size - 4).toFixed(1)}" height="${(size - 4).toFixed(1)}" rx="${(size * 0.28).toFixed(1)}" fill="ACCENT" opacity="${(0.12 + depth * 0.6).toFixed(2)}"/>`,
      );
    }
  }
  return tiles.join('');
}

function wallpaperSvg(pattern: Pattern, density: number, accent: string, base: string, size = 1) {
  const body = patternShapes(pattern, density).replace(/ACCENT/g, accent);
  const fit = size === 1 ? ' preserveAspectRatio="xMidYMid slice"' : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ART_W} ${ART_H}" width="${ART_W * size}" height="${ART_H * size}"${fit}><rect width="${ART_W}" height="${ART_H}" fill="${base}"/>${body}</svg>`;
}

function WallpaperStudioDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<WallpaperState>(() => ({pattern: 'waves', density: 55}));
  const artRef = useRef<HTMLDivElement | null>(null);

  // The on-screen art follows the live theme through CSS variables.
  const markup = useMemo(
    () =>
      wallpaperSvg(
        state.pattern,
        state.density,
        'var(--color-accent)',
        'color-mix(in oklab, var(--color-accent) 12%, var(--color-background-card))',
      ),
    [state.pattern, state.density],
  );

  const download = () => {
    const el = artRef.current;
    if (!el) return;
    // Resolve theme colours to concrete values so the file stands on its own.
    const style = getComputedStyle(el);
    const accent = style.color;
    const base = style.backgroundColor;
    const svg = wallpaperSvg(state.pattern, state.density, accent, base, 8);
    const url = URL.createObjectURL(new Blob([svg], {type: 'image/svg+xml'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = `wallpaper-${state.pattern}.svg`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="mh-demo">
      <div className="mh-demo-panel mh-demo-wallpaper">
        <div
          ref={artRef}
          className="mh-demo-wallpaper-art"
          role="img"
          aria-label={isId ? 'Pratinjau wallpaper' : 'Wallpaper preview'}
          dangerouslySetInnerHTML={{__html: markup}}
        />
        <div className="mh-demo-wallpaper-controls">
          <Text weight="semibold">{isId ? 'Studio wallpaper' : 'Wallpaper studio'}</Text>
          <SegmentedControl
            label={isId ? 'Pola' : 'Pattern'}
            size="sm"
            layout="fill"
            value={state.pattern}
            onChange={value => setState(s => ({...s, pattern: value as Pattern}))}
          >
            <SegmentedControlItem value="waves" label={isId ? 'Ombak' : 'Waves'} />
            <SegmentedControlItem value="orbs" label={isId ? 'Bola' : 'Orbs'} />
            <SegmentedControlItem value="grid" label={isId ? 'Kisi' : 'Grid'} />
          </SegmentedControl>
          <Slider
            label={isId ? 'Kepadatan' : 'Density'}
            min={0}
            max={100}
            valueDisplay="text"
            value={state.density}
            onChange={(density: number) => setState(s => ({...s, density}))}
          />
          <Button
            variant="primary"
            size="sm"
            label={isId ? 'Unduh .svg' : 'Download .svg'}
            icon={<Download size={14} />}
            onClick={download}
          />
        </div>
      </div>
      <span className="mh-demo-sparkle" data-gallery-loop="sparkle" aria-hidden="true" />
    </div>
  );
}

export const wallpaperStudio: GalleryDemo = {
  id: 'wallpaper-studio',
  collection: 'creative',
  title: {id: 'Studio wallpaper', en: 'Wallpaper studio'},
  subtitle: {id: 'Pembuat pola', en: 'Pattern maker'},
  idea: {
    id: 'Pembuat wallpaper pola dengan pilihan ombak, bola, atau kisi dan unduhan SVG',
    en: 'A pattern wallpaper maker with waves, orbs or grid styles and SVG download',
  },
  components: ['segmented-control', 'slider', 'button', 'card'],
  scenery: pastelScenery(80),
  loops: [
    {
      target: 'sparkle',
      duration: 3600,
      keyframes: [
        {transform: 'rotate(0deg) scale(0.8)', opacity: 0.4},
        {transform: 'rotate(45deg) scale(1)', opacity: 1},
        {transform: 'rotate(0deg) scale(0.8)', opacity: 0.4},
      ],
    },
  ],
  Demo: WallpaperStudioDemo,
};
