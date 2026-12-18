import React from 'react';
import {Code, Heading, SegmentedControl, SegmentedControlItem, Slider, Text} from '@astryxdesign/core';
import {CopyButton} from '@mehan/astryx';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

/** The gradients are content, the colours a user mixes; the interface around them uses tokens. */
const MIXES = {
  haze: ['#5a35f2', '#f78cb7', '#ffcb80'],
  tide: ['#3448a9', '#15b8c9', '#baf5c5'],
  glow: ['#e04921', '#ffba52', '#fff0c4'],
} as const;

type Mix = keyof typeof MIXES;

const css = (mix: Mix, angle: number) => `linear-gradient(${angle}deg, ${MIXES[mix].join(', ')})`;

interface GradientState {
  mix: Mix;
  angle: number;
}

function MixAGradientDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<GradientState>(() => ({mix: 'haze', angle: 124}));
  const value = css(state.mix, state.angle);

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-gradient">
        <div className="mh-demo-row mh-demo-between">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {isId ? 'Gradien' : 'Gradient'}
          </Heading>
          <SegmentedControl label={isId ? 'Palet' : 'Palette'} size="sm" value={state.mix} onChange={mix => setState(s => ({...s, mix: mix as Mix}))}>
            <SegmentedControlItem value="haze" label="Haze" />
            <SegmentedControlItem value="tide" label="Tide" />
            <SegmentedControlItem value="glow" label="Glow" />
          </SegmentedControl>
        </div>
        <div className="mh-demo-wash" aria-hidden="true">
          <span className="mh-demo-wash-fill" data-gallery-loop="wash" style={{background: value}} />
          <span className="mh-demo-wash-stops">
            {MIXES[state.mix].map(c => (
              <i key={c} style={{background: c}} />
            ))}
          </span>
        </div>
        <div className="mh-demo-row mh-demo-gradient-angle">
          <Text size="sm" color="secondary">
            {isId ? 'Sudut' : 'Angle'}
          </Text>
          <Slider
            label={isId ? 'Sudut gradien' : 'Gradient angle'}
            isLabelHidden
            min={0}
            max={360}
            valueDisplay="none"
            value={state.angle}
            onChange={(angle: number) => setState(s => ({...s, angle}))}
          />
          <Text size="sm" weight="bold" hasTabularNumbers>
            {`${state.angle}°`}
          </Text>
        </div>
        <div className="mh-demo-row mh-demo-between mh-demo-gradient-code">
          <Code>{value}</Code>
          <CopyButton value={value} variant="icon" size="sm" label={isId ? 'Salin CSS' : 'Copy CSS'} copiedLabel={isId ? 'Tersalin' : 'Copied'} />
        </div>
      </DemoCard>
    </div>
  );
}

export const mixAGradient: GalleryDemoDefinition = {
  id: 'mix-a-gradient',
  collection: 'creative',
  title: {id: 'Pencampur gradien', en: 'Gradient mixer'},
  subtitle: {id: 'Putar sudut, salin CSS', en: 'Turn it, copy the CSS'},
  idea: {
    id: 'Pencampur gradien dengan tiga palet, pengatur sudut dan baris CSS yang bisa disalin',
    en: 'A gradient mixer with three palettes, an angle control and a CSS line ready to copy',
  },
  components: ['segmented-control', 'slider', 'copy-button', 'code', 'card'],
  loops: [
    {
      target: 'wash',
      duration: 6000,
      easing: 'ease-in-out',
      keyframes: [{transform: 'rotate(-4deg) scale(1.3)'}, {transform: 'rotate(4deg) scale(1.3)'}, {transform: 'rotate(-4deg) scale(1.3)'}],
    },
  ],
  Demo: MixAGradientDemo,
};
