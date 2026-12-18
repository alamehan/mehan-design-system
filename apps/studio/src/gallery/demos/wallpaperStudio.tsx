import React, {useMemo, useRef} from 'react';
import {Button, SegmentedControl, SegmentedControlItem, Slider, Text} from '@astryxdesign/core';
import {Download} from 'lucide-react';
import {useDemoState} from '../runtime';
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
  const count = Math.round(3 + (density / 100) * 9);
  if (pattern === 'waves') {
    return Array.from({length: count}, (_, i) => {
      const y = ((i + 1) * ART_H) / (count + 1);
      const amp = 8 + (i % 3) * 4;
      return `<path d="M0 ${y} C ${ART_W * 0.25} ${y - amp}, ${ART_W * 0.5} ${y + amp}, ${ART_W} ${y - amp / 2}" fill="none" stroke="ACCENT" stroke-width="2.5" stroke-linecap="round" opacity="${(0.35 + (i % 4) * 0.15).toFixed(2)}"/>`;
    }).join('');
  }
  if (pattern === 'orbs') {
    return Array.from({length: count}, (_, i) => {
      const x = ((i * 67) % ART_W) + 12;
      const y = ((i * 41) % ART_H) + 10;
      const r = 10 + ((i * 13) % 26);
      return `<circle cx="${x}" cy="${y}" r="${r}" fill="ACCENT" opacity="${(0.18 + (i % 4) * 0.12).toFixed(2)}"/>`;
    }).join('');
  }
  const step = ART_W / (count + 1);
  return Array.from({length: count * 2}, (_, i) => {
    const vertical = i < count;
    const p = ((i % count) + 1) * step * (vertical ? 1 : ART_H / ART_W);
    return vertical
      ? `<line x1="${p}" y1="0" x2="${p}" y2="${ART_H}" stroke="ACCENT" stroke-width="1.5" opacity="0.45"/>`
      : `<line x1="0" y1="${p}" x2="${ART_W}" y2="${p}" stroke="ACCENT" stroke-width="1.5" opacity="0.45"/>`;
  }).join('');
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
  scenery: {
    light:
      'conic-gradient(from 210deg at 80% 20%, color-mix(in oklab, var(--color-accent) 30%, var(--color-background-body)), var(--color-background-body) 40%, color-mix(in oklab, var(--color-accent) 16%, var(--color-background-body)))',
    dark:
      'conic-gradient(from 210deg at 80% 20%, color-mix(in oklab, var(--color-accent) 34%, var(--color-background-body)), var(--color-background-body) 40%, color-mix(in oklab, var(--color-accent) 20%, var(--color-background-body)))',
  },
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
