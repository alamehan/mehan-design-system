import React from 'react';
import {Heading, SegmentedControl, SegmentedControlItem, Slider, Switch, Text} from '@astryxdesign/core';
import {Theme} from '@astryxdesign/core/theme';
import {PendantLamp} from '../art';
import {DemoCard} from '../DemoCard';
import {useDemoState, useGalleryEnvironment} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

type Warmth = 'warm' | 'neutral' | 'cool';

interface PendantState {
  isOn: boolean;
  warmth: Warmth;
  brightness: number;
}

/** Light colours of the bulb, not interface colours. */
const LIGHT: Record<Warmth, string> = {
  warm: 'oklch(0.86 0.13 75)',
  neutral: 'oklch(0.94 0.04 95)',
  cool: 'oklch(0.89 0.07 235)',
};

function PendantLightDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const {theme} = useGalleryEnvironment();
  const [state, setState] = useDemoState<PendantState>(() => ({
    isOn: true,
    warmth: 'warm',
    brightness: 75,
  }));
  const glow = state.isOn ? 0.25 + (state.brightness / 100) * 0.75 : 0;

  return (
    <Theme theme={theme} mode="dark">
      <div
        className="mh-demo mh-demo-room"
        style={{'--lamp-light': LIGHT[state.warmth]} as React.CSSProperties}
      >
        <div className="mh-demo-layer mh-demo-room-glow" style={{opacity: glow}} />
        <div className="mh-demo-lamp" data-gallery-loop="sway">
          <div className="mh-demo-lamp-cone" style={{opacity: glow}} />
          <PendantLamp isOn={state.isOn} />
        </div>
        <DemoCard className="mh-demo-panel mh-demo-pendant">
          <div className="mh-demo-row mh-demo-between">
            <div className="mh-demo-stack-tight">
              <Heading level={3}>{isId ? 'Lampu meja makan' : 'Dining pendant'}</Heading>
              <Text size="xsm" color="secondary">
                {state.isOn
                  ? isId
                    ? `Menyala · ${state.brightness}%`
                    : `On · ${state.brightness}%`
                  : isId
                    ? 'Mati'
                    : 'Off'}
              </Text>
            </div>
            <Switch
              label={isId ? 'Daya lampu' : 'Lamp power'}
              isLabelHidden
              value={state.isOn}
              onChange={isOn => setState(s => ({...s, isOn}))}
            />
          </div>
          <SegmentedControl
            label={isId ? 'Warna cahaya' : 'Light colour'}
            size="sm"
            layout="fill"
            isDisabled={!state.isOn}
            value={state.warmth}
            onChange={value => setState(s => ({...s, warmth: value as Warmth}))}
          >
            <SegmentedControlItem value="warm" label={isId ? 'Hangat' : 'Warm'} />
            <SegmentedControlItem value="neutral" label={isId ? 'Netral' : 'Neutral'} />
            <SegmentedControlItem value="cool" label={isId ? 'Sejuk' : 'Cool'} />
          </SegmentedControl>
          <Slider
            label={isId ? 'Kecerahan' : 'Brightness'}
            min={5}
            max={100}
            valueDisplay="none"
            isDisabled={!state.isOn}
            value={state.brightness}
            onChange={(brightness: number) => setState(s => ({...s, brightness}))}
          />
        </DemoCard>
      </div>
    </Theme>
  );
}

export const pendantLight: GalleryDemoDefinition = {
  id: 'pendant-light',
  collection: 'home',
  title: {id: 'Lampu gantung', en: 'Pendant light'},
  subtitle: {id: 'Kendali lampu pintar', en: 'Smart lamp control'},
  idea: {
    id: 'Aplikasi rumah pintar untuk menyalakan lampu dan mengatur warna serta kecerahan cahaya',
    en: 'A smart home app for switching lamps and setting light colour and brightness',
  },
  components: ['switch', 'segmented-control', 'slider', 'card'],
  loops: [
    {
      target: 'sway',
      duration: 7000,
      keyframes: [
        {transform: 'rotate(-1.5deg)'},
        {transform: 'rotate(1.5deg)'},
        {transform: 'rotate(-1.5deg)'},
      ],
    },
  ],
  Demo: PendantLightDemo,
};
