import React from 'react';
import {Badge, Button, ButtonGroup, Heading, Slider, Text} from '@astryxdesign/core';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

/** Towers seen through the window, redrawn from the draft: x, top and color per tower. */
const TOWER_COLORS = ['#56708e', '#8399b5', '#475474', '#929dae'] as const;
const TOWERS = Array.from({length: 16}, (_, i) => ({
  x: i * 16 - 2,
  y: 37 + ((i * 23) % 45),
  fill: TOWER_COLORS[i % 4],
}));

/** The city view behind the shade. Illustration colors are literal. */
function WindowView() {
  return (
    <svg viewBox="0 0 248 132" preserveAspectRatio="xMidYMid slice" focusable="false">
      <circle cx="168" cy="36" r="20" fill="#ffe49b" />
      {TOWERS.map((tower, i) => (
        <g key={i}>
          <rect x={tower.x} y={tower.y} width="17" height="115" fill={tower.fill} />
          {Array.from({length: 9}, (_, j) => (
            <rect
              key={j}
              x={i * 16 + (j % 3) * 4}
              y={tower.y + 4 + Math.floor(j / 3) * 7}
              width="2"
              height="4"
              fill={(i + j) % 4 ? '#c1cde1' : '#ffdb7a'}
            />
          ))}
        </g>
      ))}
      <path fill="#27494a" d="M0 79Q32 116 67 102Q89 88 121 109Q143 94 194 100Q223 89 248 86V132H0Z" />
    </svg>
  );
}

const PRESETS = [
  {open: 0, id: 'Tutup', en: 'Close'},
  {open: 50, id: 'Setengah', en: 'Halfway'},
  {open: 100, id: 'Buka penuh', en: 'Open fully'},
] as const;

function AdjustSmartBlindsDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [open, setOpen] = useDemoState<number>(() => 68);

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-blinds">
        <div className="mh-demo-row mh-demo-between">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {isId ? 'Tirai jendela' : 'Window shades'}
          </Heading>
          <Badge variant="neutral" label={isId ? 'Kamar tidur' : 'Bedroom'} />
        </div>
        <div
          className="mh-demo-window"
          style={{'--shade': `${100 - open}%`} as React.CSSProperties}
          aria-hidden="true"
        >
          <WindowView />
          <i className="mh-demo-window-frame" />
          <span className="mh-demo-window-sway" data-gallery-loop="shade">
            <b className="mh-demo-window-shade" />
          </span>
        </div>
        <div className="mh-demo-row mh-demo-blinds-open">
          <Text size="sm" weight="semibold">
            {isId ? 'Buka' : 'Open'}
          </Text>
          <Slider
            label={isId ? 'Bukaan tirai' : 'Shade opening'}
            isLabelHidden
            min={0}
            max={100}
            valueDisplay="text"
            formatValue={(v: number) => `${v}%`}
            value={open}
            onChange={(next: number) => setOpen(next)}
          />
        </div>
        <ButtonGroup label={isId ? 'Posisi tirai' : 'Shade presets'} size="sm">
          {PRESETS.map(preset => (
            <Button
              key={preset.en}
              variant="secondary"
              label={preset[lang]}
              onClick={() => setOpen(preset.open)}
            />
          ))}
        </ButtonGroup>
      </DemoCard>
    </div>
  );
}

export const adjustSmartBlinds: GalleryDemoDefinition = {
  id: 'adjust-smart-blinds',
  collection: 'home',
  title: {id: 'Tirai pintar', en: 'Smart blinds'},
  subtitle: {id: 'Kendali tirai jendela', en: 'Window shade control'},
  idea: {
    id: 'Aplikasi rumah pintar untuk mengatur bukaan tirai jendela dengan penggeser atau pilihan cepat',
    en: 'A smart home app for setting how far the window shades open, with a slider or quick presets',
  },
  components: ['slider', 'button-group', 'button', 'badge', 'card'],
  loops: [
    {
      target: 'shade',
      duration: 9400,
      keyframes: [
        {transform: 'translateY(0)'},
        {transform: 'translateY(-8px)'},
        {transform: 'translateY(0)'},
      ],
    },
  ],
  Demo: AdjustSmartBlindsDemo,
};
