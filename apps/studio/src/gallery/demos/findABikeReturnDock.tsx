import React from 'react';
import {
  Heading,
  SegmentedControl,
  SegmentedControlItem,
  Switch,
  Divider,
  Text,
  Button,
} from '@astryxdesign/core';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

const stops = [
    [57, 39],
    [146, 99],
    [62, 168],
  ],
  destinations = [
    [19, 89],
    [166, 163],
  ];

function FindABikeReturnDockDemo({lang}: GalleryDemoProps) {
  const id = lang === 'id';
  const [s, set] = useDemoState(() => ({dest: '0', open: true, space: [1, 2, 1]}));
  const here = destinations[Number(s.dest)];
  const meters = stops.map(([x, y]) => 5 * (Math.abs(x - here[0]) + Math.abs(y - here[1])));
  const nearest = [0, 1, 2].filter((i) => s.space[i]).sort((a, b) => meters[a] - meters[b])[0];
  const available = nearest !== undefined;
  const letter = (i: number) => 'ABC'[i];

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard padding={0} className="mh-demo-sheet mh-demo-docks-card">
        <div className="mh-demo-docks-art">
          <svg viewBox="0 0 192 206" aria-hidden="true">
            <rect width="192" height="206" fill="var(--road)" />
            {[0, 1, 2, 3].map((x) =>
              [0, 1, 2, 3].map((y) => (
                <rect
                  key={x + '-' + y}
                  x={25 + 45 * x}
                  y={-3 + 52 * y}
                  width="36"
                  height="41"
                  rx="6"
                  fill={(x + y) % 4 === 0 ? 'var(--park)' : 'var(--block)'}
                />
              )),
            )}
            <path
              d="M0 6Q109 46 131 0M139 206Q107 163 19 192"
              fill="none"
              stroke="var(--water)"
              strokeWidth="13"
            />
            {available && (
              <path
                d={`M${here[0]} ${here[1]}V${stops[nearest][1]}H${stops[nearest][0]}`}
                fill="none"
                stroke="var(--route)"
                strokeWidth="3.4"
                strokeDasharray="4 2"
              />
            )}
            {stops.map(([x, y], i) =>
              s.open && !s.space[i] ? null : (
                <g key={i} transform={`translate(${x} ${y})`}>
                  <rect
                    x="-32"
                    y="-20"
                    width="64"
                    height="40"
                    rx="10"
                    fill={i === nearest ? 'var(--route)' : '#38465e'}
                    stroke="#fdfbf4"
                    strokeWidth="2"
                  />
                  <text x="-24" y="-4" fontWeight="800" fontSize="13" fill="#fff">
                    {letter(i)} · {s.space[i]}/4
                  </text>
                  {[0, 1, 2, 3].map((k) => (
                    <rect
                      key={k}
                      x={-23 + 12 * k}
                      y="2"
                      width="8"
                      height="10"
                      rx="2"
                      stroke="#fff"
                      fill={k < s.space[i] ? '#94ffc3' : 'none'}
                    />
                  ))}
                </g>
              ),
            )}
            <circle cx={here[0]} cy={here[1]} r="8" fill="var(--route)" stroke="#fff" strokeWidth="3" />
          </svg>
          <i
            data-gallery-loop="rider"
            className="mh-demo-docks-ring"
            style={{left: here[0] - 9, top: here[1] - 9}}
          />
        </div>
        <div className="mh-demo-docks-panel">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {id ? 'Rak sepeda' : 'Bike docks'}
          </Heading>
          <SegmentedControl
            size="sm"
            label={id ? 'Tujuan' : 'Destination'}
            value={s.dest}
            onChange={(dest) => set({...s, dest})}
          >
            <SegmentedControlItem value="0" label={id ? 'Taman' : 'Park'} />
            <SegmentedControlItem value="1" label="Museum" />
          </SegmentedControl>
          <Switch
            size="sm"
            label={id ? 'Hanya tersedia' : 'Free docks only'}
            value={s.open}
            onChange={(open) => set({...s, open})}
          />
          <Divider variant="subtle" />
          <div className="mh-demo-stack-tight" aria-live="polite">
            <Text size="xsm" color="secondary">
              {id ? 'Terdekat' : 'Closest return'}
            </Text>
            <Text size="lg" weight="bold">
              {available
                ? letter(nearest) + ' · ' + meters[nearest] + ' m'
                : id
                  ? 'Semua penuh'
                  : 'All full'}
            </Text>
          </div>
          <Button
            size="sm"
            variant={available ? 'primary' : 'secondary'}
            label={
              available
                ? (id ? 'Penuhi ' : 'Fill ') + letter(nearest)
                : id
                  ? 'Pulihkan rak'
                  : 'Reset docks'
            }
            onClick={() =>
              set({...s, space: available ? s.space.map((v, j) => (j === nearest ? 0 : v)) : [1, 2, 1]})
            }
          />
        </div>
      </DemoCard>
    </div>
  );
}

export const findABikeReturnDock: GalleryDemoDefinition = {
  id: 'find-a-bike-return-dock',
  collection: 'travel',
  title: {id: 'Cari tempat pengembalian sepeda', en: 'Find a bike return dock'},
  subtitle: {id: 'Cari rak kosong di dekat tujuanmu', en: 'Find a free rack near your destination'},
  idea: {
    id: 'Pilih tujuan dan simulasikan stasiun penuh untuk menemukan tempat pengembalian berikutnya.',
    en: 'Filter bike stations by free docks and find the next closest return point when a station fills up.',
  },
  components: ['card', 'heading', 'segmented-control', 'switch', 'divider', 'text', 'button'],
  loops: [
    {
      target: 'rider',
      duration: 3400,
      keyframes: [
        {transform: 'scale(.7)', opacity: 1},
        {transform: 'scale(2.2)', opacity: 0, offset: 0.84},
        {transform: 'scale(.7)', opacity: 1},
      ],
    },
  ],
  Demo: FindABikeReturnDockDemo,
};
