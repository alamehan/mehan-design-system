import React from 'react';
import {
  Heading,
  Badge,
  SegmentedControl,
  SegmentedControlItem,
  Text,
  Slider,
  Stack,
} from '@astryxdesign/core';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

function MakeAConnectionDemo({lang}: GalleryDemoProps) {
  const id = lang === 'id';
  const [s, set] = useDemoState(() => ({route: 'walk', start: 5}));
  const walk = s.route === 'walk',
    departure = Math.ceil((s.start + 2) / 6) * 6;
  const arrival = walk ? s.start + 12 : departure + 4 + 3;
  const left = 25 - arrival;
  const time = (t: number) => '10' + (id ? '.' : ':') + String(t).padStart(2, '0');

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard padding={0} className="mh-demo-sheet mh-demo-layover-card">
        <div className="mh-demo-row mh-demo-between">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {id ? 'Transit' : 'Connection'}
          </Heading>
          <Badge
            variant={left > 0 ? 'success' : 'warning'}
            label={
              left > 0
                ? id
                  ? 'Sisa ' + left + ' menit'
                  : left + ' min left'
                : left === 0
                  ? id
                    ? 'Gerbang tutup'
                    : 'Gate closed'
                  : (id ? 'Telat ' : 'Late by ') + -left + (id ? ' menit' : ' min')
            }
          />
        </div>
        <div className="mh-demo-layover-map">
          <svg viewBox="0 0 376 85" aria-hidden="true">
            <path
              d="M27 42H60V16H234V42H350M60 42V69H234V42"
              stroke="var(--ground)"
              strokeWidth="25"
              strokeLinejoin="round"
              fill="none"
            />
            <path d="M27 42H60M234 42H350" stroke="var(--ink)" strokeWidth="4" />
            <path
              d="M60 42V16H234V42"
              stroke={walk ? 'var(--ink)' : 'var(--quiet)'}
              strokeWidth="4"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M60 42V69H234V42"
              stroke={!walk ? 'var(--ink)' : 'var(--quiet)'}
              strokeWidth="4"
              fill="none"
              strokeDasharray="6 4"
            />
            {[26, 350].map((x, i) => (
              <g key={x}>
                <rect x={x - 20} y="26" width="40" height="32" rx="9" fill="var(--ink)" />
                <text
                  x={x}
                  y="47"
                  fontSize="14"
                  fontWeight="700"
                  textAnchor="middle"
                  fill="var(--paper)"
                >
                  {i ? 'B7' : 'A2'}
                </text>
              </g>
            ))}
            <g fontSize="12" fontWeight="650" fill="currentColor" textAnchor="middle">
              <text x="148" y="46">
                {id ? 'Jalan 9 menit' : 'Walk 9 min'}
              </text>
              <text x="282" y="27">
                {id ? '3 menit' : '3 min'}
              </text>
            </g>
            <g transform="translate(134 57)">
              <rect width="28" height="18" rx="4" fill="var(--ink)" />
              <path d="M4 4H24V10H4Z" fill="var(--paper)" />
              <circle cx="6" cy="18" r="3" fill="currentColor" />
              <circle cx="22" cy="18" r="3" fill="currentColor" />
            </g>
          </svg>
          <span className="mh-demo-layover-mask">
            <span data-gallery-loop="belt">❯ ❯</span>
          </span>
        </div>
        <div className="mh-demo-row mh-demo-between">
          <SegmentedControl
            size="sm"
            label={id ? 'Rute' : 'Route'}
            value={s.route}
            onChange={(route) => set({...s, route})}
          >
            <SegmentedControlItem value="walk" label={id ? 'Jalan' : 'Walk'} />
            <SegmentedControlItem value="bus" label={id ? 'Bus' : 'Shuttle'} />
          </SegmentedControl>
          <Text size="xsm" color="secondary">
            {id ? 'B7 tutup ' : 'B7 closes '}
            {time(25)}
          </Text>
        </div>
        <Slider
          valueDisplay="text"
          label={id ? 'Berangkat dari A2' : 'Leave A2'}
          min={0}
          max={18}
          step={1}
          value={s.start}
          formatValue={time}
          onChange={(start: number) => set({...s, start})}
        />
        <div aria-live="polite">
          <Stack gap={1}>
            <div className="mh-demo-row mh-demo-between">
              <Text size="sm" weight="semibold">
                {id ? 'Tiba di B7 ' : 'At B7 '}
                {time(arrival)}
              </Text>
              <Text size="sm">
                {id ? 'Bus ' : 'Shuttle '}
                {time(departure)} · {id ? 'tunggu ' : 'wait '}
                {departure - s.start - 2} {id ? 'menit' : 'min'}
              </Text>
            </div>
            <Text size="xsm" color="secondary">
              {id
                ? 'Ke halte 2 menit, naik bus 4 menit, lalu jalan 3 menit.'
                : 'Shuttle route · 2 min to stop, 4 min ride, 3 min walk.'}
            </Text>
          </Stack>
        </div>
      </DemoCard>
    </div>
  );
}

export const makeAConnection: GalleryDemoDefinition = {
  id: 'make-a-connection',
  collection: 'travel',
  title: {id: 'Kejar penerbangan lanjutan', en: 'Make a connection'},
  subtitle: {id: 'Bandingkan rute menuju gerbang B7', en: 'Compare two routes to gate B7'},
  idea: {
    id: 'Bandingkan jalan kaki dan bus antarjemput dengan waktu tunggu dan sisa waktu sebelum gerbang tutup.',
    en: 'Compare walking and shuttle routes with the next departure and time left before the gate closes.',
  },
  components: ['card', 'heading', 'badge', 'segmented-control', 'text', 'slider', 'stack'],
  loops: [
    {
      target: 'belt',
      duration: 2800,
      easing: 'linear',
      keyframes: [{transform: 'translateX(-46px)'}, {transform: 'translateX(111px)'}],
    },
  ],
  Demo: MakeAConnectionDemo,
};
