import React, {useRef} from 'react';
import {Button, Heading, IconButton, SegmentedControl, SegmentedControlItem} from '@astryxdesign/core';
import {Download, Shuffle} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

const SCHEMES = [
  {id: 'pop', label: 'Pop', colors: ['#202e66', '#a4b1ff', '#ff6b48', '#fff3cf', '#f6b6c5']},
  {id: 'grove', label: 'Grove', colors: ['#0b4544', '#11a975', '#a5e1c9', '#f8facb', '#ffc46a']},
  {id: 'plum', label: 'Plum', colors: ['#25243a', '#984fae', '#ff9799', '#fff4d7', '#fec243']},
] as const;

const SHAPES = [
  'M0 100A100 100 0 0 1 100 0V100Z',
  'M0 0H100L0 100Z',
  'M0 0A100 100 0 0 1 100 100A100 100 0 0 1 0 0',
  'M0 0H100A50 50 0 0 1 0 0M0 100H100A50 50 0 0 0 0 100',
  'M0 50A50 50 0 1 0 100 50A50 50 0 1 0 0 50',
];

/** The tile that turns in the preview loop. */
const TURNING_TILE = 10;

/** 24 tiles from a seeded generator, so the same seed always weaves the same quilt. */
function weave(seed: number) {
  let n = seed;
  const rand = () => {
    n = (1664525 * n + 1013904223) >>> 0;
    return n / 4294967296;
  };
  return Array.from({length: 24}, () => {
    const base = Math.floor(rand() * 5);
    const accent = (1 + base + Math.floor(rand() * 4)) % 5;
    return {base, accent, turn: Math.floor(rand() * 4) * 90, shape: SHAPES[Math.floor(rand() * 5)]};
  });
}

/** One tile: its base square and accent shape, turned by the tile's own rotation. */
function QuiltTile({tile, colors}: {tile: ReturnType<typeof weave>[number]; colors: readonly string[]}) {
  return (
    <g transform={`rotate(${tile.turn} 50 50)`}>
      {/* One unit past every edge, whatever the turn, so neighbors overlap and no hairline seam shows. */}
      <rect x="-1" y="-1" width="102" height="102" fill={colors[tile.base]} />
      <path d={tile.shape} fill={colors[tile.accent]} />
    </g>
  );
}

interface LoomState {
  scheme: string;
  seed: number;
}

function WeaveATilePatternDemo({mode, lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<LoomState>(() => ({scheme: 'pop', seed: 305}));
  const quiltRef = useRef<SVGSVGElement>(null);
  const tiles = weave(state.seed);
  const scheme = SCHEMES.find(s => s.id === state.scheme) ?? SCHEMES[0];

  // Saving builds the file from the drawing on the device; nothing is uploaded.
  const save = () => {
    if (mode !== 'live' || !quiltRef.current) return;
    const svg = new XMLSerializer().serializeToString(quiltRef.current);
    const url = URL.createObjectURL(new Blob([svg], {type: 'image/svg+xml'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = isId ? 'pola-tenun.svg' : 'tile-pattern.svg';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-loom">
        <div className="mh-demo-row mh-demo-between">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {isId ? 'Pembuat pola' : 'Pattern maker'}
          </Heading>
          <IconButton
            size="sm"
            variant="ghost"
            label={isId ? 'Acak ubin' : 'Shuffle tiles'}
            icon={<Shuffle size={16} />}
            onClick={() => setState(s => ({...s, seed: s.seed + 13}))}
          />
        </div>
        <div className="mh-demo-quilt-frame">
          <svg
            ref={quiltRef}
            className="mh-demo-quilt"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 800 300"
            role="img"
            aria-label={isId ? `Pola ubin geometris, warna ${scheme.label}` : `Geometric tile pattern, ${scheme.label} colors`}
          >
            {tiles.map((tile, i) => (
              <g key={i} transform={`translate(${(i % 8) * 100} ${Math.floor(i / 8) * 100})`}>
                <QuiltTile tile={tile} colors={scheme.colors} />
              </g>
            ))}
          </svg>
          {/* In previews one tile turns: an HTML-wrapped copy laid over its cell, so the loop never animates SVG children. */}
          {mode === 'preview' && (
            <span
              className="mh-demo-quilt-turn"
              style={{left: `${(TURNING_TILE % 8) * 12.5}%`, top: `${Math.floor(TURNING_TILE / 8) * (100 / 3)}%`}}
              data-gallery-loop="tile"
              aria-hidden="true"
            >
              <svg viewBox="0 0 100 100" focusable="false">
                <QuiltTile tile={tiles[TURNING_TILE]} colors={scheme.colors} />
              </svg>
            </span>
          )}
        </div>
        <div className="mh-demo-row mh-demo-between">
          <SegmentedControl
            label={isId ? 'Warna pola' : 'Pattern colors'}
            size="sm"
            value={state.scheme}
            onChange={value => setState(s => ({...s, scheme: value}))}
          >
            {SCHEMES.map(s => (
              <SegmentedControlItem key={s.id} value={s.id} label={s.label} />
            ))}
          </SegmentedControl>
          <Button
            variant="secondary"
            size="sm"
            icon={<Download size={14} />}
            label={isId ? 'Simpan SVG' : 'Save SVG'}
            onClick={save}
          />
        </div>
      </DemoCard>
    </div>
  );
}

export const weaveATilePattern: GalleryDemoDefinition = {
  id: 'weave-a-tile-pattern',
  collection: 'creative',
  title: {id: 'Pola ubin', en: 'Tile patterns'},
  subtitle: {id: 'Acak ubin, simpan SVG', en: 'Shuffle tiles, save SVG'},
  idea: {
    id: 'Pembuat pola ubin geometris yang bisa diacak, diganti keluarga warnanya dan disimpan sebagai berkas vektor',
    en: 'A geometric tile pattern maker that can be shuffled, recolored and saved as a vector file',
  },
  components: ['segmented-control', 'icon-button', 'button', 'heading', 'card'],
  loops: [
    {
      target: 'tile',
      duration: 4000,
      easing: 'ease-in-out',
      keyframes: [
        {transform: 'rotate(0deg)', offset: 0},
        {transform: 'rotate(0deg)', offset: 0.35},
        {transform: 'rotate(90deg)', offset: 0.5},
        {transform: 'rotate(90deg)', offset: 0.85},
        {transform: 'rotate(0deg)', offset: 1},
      ],
    },
  ],
  Demo: WeaveATilePatternDemo,
};
