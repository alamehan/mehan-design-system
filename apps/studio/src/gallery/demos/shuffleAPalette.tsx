import React from 'react';
import {Heading, IconButton, Text} from '@astryxdesign/core';
import {ColorSwatch, CopyButton} from '@mehan/astryx';
import {Palette, Shuffle} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

/** The palettes are content, the colours a user would pick; the interface around them uses tokens. */
const PALETTES = [
  ['#5039A9', '#8863E6', '#C4A2FD', '#FFB8CE', '#FF875F'],
  ['#006058', '#00A896', '#7BE0C8', '#FFDA77', '#FE9658'],
  ['#093F79', '#1178E8', '#52BAFA', '#9EE8F4', '#FDEDBE'],
  ['#841D50', '#CE3D61', '#F97462', '#F9AF87', '#FFE5C1'],
] as const;

interface PaletteState {
  palette: number;
  swatch: number;
}

function ShuffleAPaletteDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<PaletteState>(() => ({palette: 0, swatch: 1}));
  const colors = PALETTES[state.palette];
  const color = colors[state.swatch];

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-palette">
        <div className="mh-demo-row mh-demo-between">
          <div className="mh-demo-row">
            <span className="mh-demo-palette-icon" aria-hidden="true">
              <Palette size={18} />
            </span>
            <Heading level={2} accessibilityLevel={3} weight="bold">
              {isId ? 'Palet warna' : 'Colour palette'}
            </Heading>
          </div>
          <IconButton
            size="sm"
            variant="ghost"
            label={isId ? 'Acak palet' : 'Shuffle palette'}
            icon={<Shuffle size={16} />}
            onClick={() => setState(s => ({...s, palette: (s.palette + 1) % PALETTES.length}))}
          />
        </div>
        <div className="mh-demo-palette-strip" aria-hidden="true">
          {colors.map((c, i) => (
            <span key={c} data-selected={i === state.swatch ? 'true' : undefined} style={{background: c}} />
          ))}
        </div>
        <div className="mh-demo-row mh-demo-between">
          <div className="mh-demo-row mh-demo-palette-swatches" role="group" aria-label={isId ? 'Warna palet' : 'Palette colours'}>
            {colors.map((c, i) => (
              <span key={c} data-gallery-loop="swatch">
                <ColorSwatch
                  color={c}
                  label={c}
                  size="sm"
                  isSelected={i === state.swatch}
                  onSelect={() => setState(s => ({...s, swatch: i}))}
                />
              </span>
            ))}
          </div>
          <div className="mh-demo-row mh-demo-palette-copy">
            <Text size="sm" weight="bold" hasTabularNumbers>
              <span className="mh-demo-palette-hex">{color}</span>
            </Text>
            <CopyButton value={color} variant="icon" size="sm" label={isId ? `Salin ${color}` : `Copy ${color}`} copiedLabel={isId ? 'Tersalin' : 'Copied'} />
          </div>
        </div>
      </DemoCard>
    </div>
  );
}

export const shuffleAPalette: GalleryDemoDefinition = {
  id: 'shuffle-a-palette',
  collection: 'lifestyle',
  title: {id: 'Palet warna', en: 'Palette picker'},
  subtitle: {id: 'Acak, pilih, salin', en: 'Shuffle, pick and copy'},
  idea: {
    id: 'Pembuat palet warna dengan lima warna yang bisa diacak, dipilih dan disalin kode hex-nya',
    en: 'A colour palette maker with five colours to shuffle, pick and copy as hex codes',
  },
  components: ['color-swatch', 'copy-button', 'icon-button', 'card'],
  loops: [
    {
      target: 'swatch',
      duration: 3000,
      stagger: 180,
      easing: 'ease-in-out',
      keyframes: [{transform: 'translateY(0)'}, {transform: 'translateY(-2px)'}, {transform: 'translateY(0)'}],
    },
  ],
  Demo: ShuffleAPaletteDemo,
};
