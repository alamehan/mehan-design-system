import React from 'react';
import {Badge, Heading, IconButton, SegmentedControl, SegmentedControlItem, Text} from '@astryxdesign/core';
import {Gauge} from '@mehan/astryx';
import {Flame, Minus, Plus, Snowflake, Wind, type LucideIcon} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

type Mode = 'auto' | 'heat' | 'cool';

const MIN = 16;
const MAX = 30;
const ROOM = 21;

interface ThermostatState {
  mode: Mode;
  target: number;
}

function SetARoomTemperatureDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<ThermostatState>(() => ({mode: 'auto', target: 23}));
  const wantsHeat = state.target > ROOM && state.mode !== 'cool';
  const wantsCool = state.target < ROOM && state.mode !== 'heat';
  const status: {icon: LucideIcon; tone: 'warning' | 'accent' | 'success'; label: string} = wantsHeat
    ? {icon: Flame, tone: 'warning', label: isId ? 'Memanaskan' : 'Heating'}
    : wantsCool
      ? {icon: Snowflake, tone: 'accent', label: isId ? 'Mendinginkan' : 'Cooling'}
      : {icon: Wind, tone: 'success', label: isId ? 'Diam' : 'Idle'};
  const StatusIcon = status.icon;
  const change = (delta: number) => setState(s => ({...s, target: Math.min(MAX, Math.max(MIN, s.target + delta))}));

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-thermo">
        <div className="mh-demo-row mh-demo-between">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {isId ? 'Ruang keluarga' : 'Living room'}
          </Heading>
          <Badge variant="neutral" label={isId ? `Ruangan ${ROOM}°C` : `Room ${ROOM}°C`} />
        </div>
        <div className="mh-demo-thermo-dial" data-tone={status.tone}>
          <IconButton
            size="sm"
            variant="secondary"
            label={isId ? 'Turunkan suhu target' : 'Lower target temperature'}
            icon={<Minus size={16} />}
            isDisabled={state.target === MIN}
            onClick={() => change(-1)}
          />
          <div className="mh-demo-thermo-gauge">
            <span className="mh-demo-thermo-glow" data-gallery-loop="glow" aria-hidden="true" />
            <Gauge size="lg" min={MIN} max={MAX} value={state.target} unit="°C" tone={status.tone} label={isId ? 'Suhu target' : 'Target'} />
          </div>
          <IconButton
            size="sm"
            variant="secondary"
            label={isId ? 'Naikkan suhu target' : 'Raise target temperature'}
            icon={<Plus size={16} />}
            isDisabled={state.target === MAX}
            onClick={() => change(1)}
          />
        </div>
        <div className="mh-demo-row mh-demo-thermo-footer">
          <SegmentedControl label={isId ? 'Mode' : 'Mode'} size="sm" value={state.mode} onChange={mode => setState(s => ({...s, mode: mode as Mode}))}>
            <SegmentedControlItem value="auto" label="Auto" />
            <SegmentedControlItem value="heat" label={isId ? 'Panas' : 'Heat'} />
            <SegmentedControlItem value="cool" label={isId ? 'Dingin' : 'Cool'} />
          </SegmentedControl>
          <div className="mh-demo-row mh-demo-thermo-status" aria-live="polite">
            <StatusIcon size={14} aria-hidden="true" />
            <Text size="sm" weight="bold">
              {status.label}
            </Text>
          </div>
        </div>
      </DemoCard>
    </div>
  );
}

export const setARoomTemperature: GalleryDemoDefinition = {
  id: 'set-a-room-temperature',
  collection: 'home',
  title: {id: 'Termostat', en: 'Thermostat'},
  subtitle: {id: 'Mode dan suhu target', en: 'Mode and target temperature'},
  idea: {
    id: 'Termostat ruangan dengan mode otomatis, panas atau dingin dan suhu target 16 sampai 30 derajat',
    en: 'A room thermostat with auto, heat and cool modes and a target from 16 to 30 degrees',
  },
  components: ['segmented-control', 'gauge', 'icon-button', 'badge', 'card'],
  loops: [
    {
      target: 'glow',
      duration: 3600,
      easing: 'ease-in-out',
      keyframes: [{opacity: 0.35, transform: 'scale(0.96)'}, {opacity: 0.8, transform: 'scale(1.04)'}, {opacity: 0.35, transform: 'scale(0.96)'}],
    },
  ],
  Demo: SetARoomTemperatureDemo,
};
