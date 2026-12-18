import React from 'react';
import {Heading, SegmentedControl, SegmentedControlItem, Slider, Switch, Text} from '@astryxdesign/core';
import {Theme} from '@astryxdesign/core/theme';
import {useDemoState, useGalleryEnvironment} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

type Warmth = 'warm' | 'neutral' | 'cool';

interface PendantState {
  isOn: boolean;
  warmth: Warmth;
  brightness: number;
}

/** Light colors of the bulb, not interface colors. */
const LIGHT: Record<Warmth, string> = {
  warm: '#ffb542',
  neutral: '#ffebc1',
  cool: '#a7c8ff',
};

const LIGHT_NAME: Record<Warmth, {id: string; en: string}> = {
  warm: {id: 'Putih hangat', en: 'Warm white'},
  neutral: {id: 'Siang hari', en: 'Daylight'},
  cool: {id: 'Putih sejuk', en: 'Cool white'},
};

function PendantLightDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const {theme} = useGalleryEnvironment();
  const [state, setState] = useDemoState<PendantState>(() => ({
    isOn: true,
    warmth: 'warm',
    brightness: 78,
  }));
  const level = state.isOn ? state.brightness / 100 : 0;

  return (
    <Theme theme={theme} mode="dark">
      <div
        className="mh-demo mh-demo-lampstage"
        style={{'--lamp-light': LIGHT[state.warmth], '--lamp-level': level} as React.CSSProperties}
      >
        <div className="mh-demo-luminaire" data-gallery-loop="sway" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </div>
        <div className="mh-demo-row mh-demo-between mh-demo-lamp-head">
          <div className="mh-demo-stack-tight">
            <Heading level={2} accessibilityLevel={3} weight="bold">{isId ? 'Lampu baca' : 'Reading light'}</Heading>
            <Text size="sm" color="secondary">
              {state.isOn ? LIGHT_NAME[state.warmth][lang] : isId ? 'Mati' : 'Switched off'}
            </Text>
          </div>
          <Switch
            label={isId ? 'Lampu baca' : 'Reading light'}
            isLabelHidden
            value={state.isOn}
            onChange={isOn => setState(s => ({...s, isOn}))}
          />
        </div>
        <div className="mh-demo-lamp-settings">
          <SegmentedControl
            label={isId ? 'Warna cahaya' : 'Light color'}
            size="sm"
            value={state.warmth}
            onChange={value => setState(s => ({...s, warmth: value as Warmth, isOn: true}))}
          >
            <SegmentedControlItem value="warm" label={isId ? 'Hangat' : 'Warm'} />
            <SegmentedControlItem value="neutral" label={isId ? 'Netral' : 'Neutral'} />
            <SegmentedControlItem value="cool" label={isId ? 'Sejuk' : 'Cool'} />
          </SegmentedControl>
          <div className="mh-demo-row mh-demo-lamp-level">
            <Text size="sm" weight="semibold">
              {isId ? 'Kecerahan' : 'Brightness'}
            </Text>
            <Slider
              label={isId ? 'Kecerahan' : 'Brightness'}
              isLabelHidden
              min={1}
              max={100}
              valueDisplay="text"
              formatValue={(v: number) => `${v}%`}
              value={state.brightness}
              onChange={(brightness: number) => setState(s => ({...s, brightness, isOn: true}))}
            />
          </div>
        </div>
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
    en: 'A smart home app for switching lamps and setting light color and brightness',
  },
  components: ['switch', 'segmented-control', 'slider'],
  loops: [
    {
      target: 'sway',
      duration: 6600,
      keyframes: [
        {transform: 'rotate(-3deg)'},
        {transform: 'rotate(3deg)'},
        {transform: 'rotate(-3deg)'},
      ],
    },
  ],
  Demo: PendantLightDemo,
};
