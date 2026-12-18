import React from 'react';
import {Heading, Text} from '@astryxdesign/core';
import {ChoiceTiles, ColorSwatch} from '@mehan/astryx';
import {Paintbrush} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

type Surface = 'light' | 'dim' | 'dark';

/** Accent paints for the miniature app (illustration colours, not kit tokens). */
const ACCENTS: ReadonlyArray<{color: string; label: {id: string; en: string}}> = [
  {color: '#225fe7', label: {id: 'Biru', en: 'Blue'}},
  {color: '#7850d8', label: {id: 'Ungu', en: 'Purple'}},
  {color: '#da416a', label: {id: 'Mawar', en: 'Rose'}},
  {color: '#de621b', label: {id: 'Oranye', en: 'Orange'}},
  {color: '#179158', label: {id: 'Hijau', en: 'Green'}},
  {color: '#157d93', label: {id: 'Toska', en: 'Teal'}},
];

const SURFACES: ReadonlyArray<{id: Surface; label: {id: string; en: string}}> = [
  {id: 'light', label: {id: 'Terang', en: 'Light'}},
  {id: 'dim', label: {id: 'Redup', en: 'Dim'}},
  {id: 'dark', label: {id: 'Gelap', en: 'Dark'}},
];

interface AccentState {
  surface: Surface;
  accent: number;
}

/** A tiny app window: sidebar, two text lines and a button in the accent. */
function MiniApp({surface, paint, isSelected}: {surface: Surface; paint: string; isSelected: boolean}) {
  return (
    <span
      className={`mh-demo-mini mh-demo-mini-${surface}`}
      style={{'--mini-paint': paint} as React.CSSProperties}
      data-gallery-loop={isSelected ? 'mini' : undefined}
      aria-hidden="true"
    >
      <span />
      <i />
      <b />
    </span>
  );
}

function PickAnAppAccentDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<AccentState>(() => ({surface: 'dim', accent: 2}));
  const paint = ACCENTS[state.accent].color;

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-accent">
        <div className="mh-demo-row mh-demo-between">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {isId ? 'Tampilan' : 'Appearance'}
          </Heading>
          <Paintbrush size={18} aria-hidden="true" />
        </div>
        <ChoiceTiles
          label={isId ? 'Warna permukaan' : 'Surface colour'}
          isLabelHidden
          columns={3}
          density="compact"
          value={state.surface}
          onChange={value => setState(s => ({...s, surface: value as Surface}))}
          options={SURFACES.map(surface => ({
            value: surface.id,
            label: surface.label[lang],
            visual: <MiniApp surface={surface.id} paint={paint} isSelected={surface.id === state.surface} />,
          }))}
        />
        <div className="mh-demo-row mh-demo-between">
          <Text weight="bold">{isId ? 'Aksen' : 'Accent'}</Text>
          <div className="mh-demo-row mh-demo-accent-swatches" role="radiogroup" aria-label={isId ? 'Warna aksen' : 'Accent colour'}>
            {ACCENTS.map((accent, i) => (
              <ColorSwatch
                key={accent.color}
                color={accent.color}
                label={accent.label[lang]}
                size="sm"
                isSelected={state.accent === i}
                onSelect={() => setState(s => ({...s, accent: i}))}
              />
            ))}
          </div>
        </div>
      </DemoCard>
    </div>
  );
}

export const pickAnAppAccent: GalleryDemoDefinition = {
  id: 'pick-an-app-accent',
  collection: 'forms',
  title: {id: 'Tampilan aplikasi', en: 'App appearance'},
  subtitle: {id: 'Permukaan dan warna aksen', en: 'Surface and accent colour'},
  idea: {
    id: 'Pengaturan tampilan aplikasi dengan pilihan permukaan terang, redup, atau gelap dan warna aksen',
    en: 'An app appearance setting with a light, dim or dark surface and an accent colour',
  },
  components: ['choice-tiles', 'color-swatch', 'heading', 'card'],
  loops: [
    {
      target: 'mini',
      duration: 3600,
      easing: 'ease-in-out',
      keyframes: [{transform: 'translateY(0)'}, {transform: 'translateY(-2px)'}, {transform: 'translateY(0)'}],
    },
  ],
  Demo: PickAnAppAccentDemo,
};
