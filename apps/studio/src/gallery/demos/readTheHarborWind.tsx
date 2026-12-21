import React, {useId} from 'react';
import {Heading, SegmentedControl, SegmentedControlItem, Selector, Text} from '@astryxdesign/core';
import {Theme} from '@astryxdesign/core/theme';
import {useDemoState, useGalleryEnvironment} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

// A hundred observations per month, clockwise from north. Each pair
// gives the observation count and the modal speed band in knots.
const months = {
  jan: [
    [13, 1],
    [26, 2],
    [19, 2],
    [11, 1],
    [6, 0],
    [5, 0],
    [8, 1],
    [12, 1],
  ],
  jul: [
    [7, 1],
    [8, 1],
    [12, 1],
    [22, 2],
    [27, 2],
    [13, 1],
    [6, 0],
    [5, 0],
  ],
};
const speeds = ['1–5', '6–10', '11–15'];
const labels = {
  id: ['Utara', 'Timur laut', 'Timur', 'Tenggara', 'Selatan', 'Barat daya', 'Barat', 'Barat laut'],
  en: ['North', 'Northeast', 'East', 'Southeast', 'South', 'Southwest', 'West', 'Northwest'],
};
const points = {
  id: ['U', 'TL', 'T', 'TG', 'S', 'BD', 'B', 'BL'],
  en: ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'],
};

function ReadTheHarborWindDemo({lang}: GalleryDemoProps) {
  const {theme} = useGalleryEnvironment();
  const id = lang === 'id';
  const u = useId();
  const [s, set] = useDemoState<{month: keyof typeof months; direction: number}>(() => ({
    month: 'jan',
    direction: 1,
  }));
  const rose = months[s.month];
  const [share, band] = rose[s.direction];
  return (
    <Theme theme={theme} mode="dark">
      <div className="mh-demo mh-demo-gust-night">
        <svg viewBox="0 0 440 300" className="mh-demo-gust-coast" aria-hidden="true">
          <defs>
            <linearGradient id={u + '-sea'} x2="0" y2="1">
              <stop stopColor="var(--night)" />
              <stop offset=".76" stopColor="var(--horizon)" />
              <stop offset="1" stopColor="#0b263b" />
            </linearGradient>
          </defs>
          <rect width="440" height="300" fill={`url(#${u}-sea)`} />
          {Array.from({length: 35}, (_, i) => (
            <circle
              key={i}
              cx={(i * 127) % 440}
              cy={(i * 43) % 190}
              r={i % 3 ? 0.65 : 1.2}
              fill="#d2fafa"
              opacity=".38"
            />
          ))}
          <path
            d="M0 243L56 251 124 241 190 257 272 250 311 265 409 245 440 245V300H0Z"
            fill="#0b203a"
          />
          <path d="M0 264H440V300H0Z" fill="#123755" />
          {Array.from({length: 18}, (_, i) => (
            <g key={i} transform={`translate(${i * 24} 0)`}>
              <path
                d={`M0 ${272 + ((i * 7) % 25)}h${12 + (i % 5) * 4}`}
                stroke="#6faccb"
                opacity=".42"
              />
              <circle cx="8" cy={260 - (i % 3)} r="1.5" fill="#ffcd85" />
              <path d="M8 268v8" stroke="#ffbb71" opacity=".3" />
            </g>
          ))}
        </svg>
        <div className="mh-demo-gust-compass">
          <svg
            viewBox="-104 -104 208 208"
            role="img"
            aria-label={rose.map(([n], i) => `${labels[lang][i]} ${n}%`).join(', ')}
          >
            <defs>
              <radialGradient id={u + '-dial'}>
                <stop stopColor="#245777" />
                <stop offset="1" stopColor="#081c30" />
              </radialGradient>
              <linearGradient id={u + '-petal'} x2="0" y2="1">
                <stop stopColor="#a0eff4" />
                <stop offset="1" stopColor="#2492b9" stopOpacity=".58" />
              </linearGradient>
            </defs>
            <circle r="103" fill={`url(#${u}-dial)`} stroke="#6799b5" strokeWidth="1.3" />
            {[32, 49, 67, 84].map((r) => (
              <circle
                key={r}
                r={r}
                stroke="#648fab"
                fill="none"
                opacity=".55"
                strokeDasharray={r < 84 ? '2 3' : undefined}
              />
            ))}
            {Array.from({length: 72}, (_, i) => (
              <path
                d={i % 9 ? 'M0 -84v3' : 'M0 -84v65'}
                transform={`rotate(${i * 5})`}
                stroke="#7896b2"
                opacity=".7"
                key={i}
              />
            ))}
            {rose.map(([n], i) => {
              const theta = (i * Math.PI) / 4;
              const size = 23 + n * 2.06;
              const on = i === s.direction;
              return (
                <g key={i}>
                  <g transform={`rotate(${45 * i})`}>
                    <path
                      d={`M0 -12Q-26 -35 0 ${-size}Q26 -35 0 -12`}
                      fill={on ? '#ffb36a' : `url(#${u}-petal)`}
                      stroke={on ? '#ffe1a3' : '#87eeee'}
                      strokeWidth="1.2"
                    />
                    <path d={`M0 -12V${-size}Q26 -35 0 -12`} fill="#07182e" opacity=".24" />
                  </g>
                  <text
                    x={93 * Math.sin(theta)}
                    y={-93 * Math.cos(theta) + 3.6}
                    textAnchor="middle"
                    fill={on ? '#ffc889' : '#d7f3fc'}
                    fontWeight="bold"
                    fontSize="10.8"
                  >
                    {points[lang][i]}
                  </text>
                </g>
              );
            })}
            <circle r="21" fill="#113653" stroke="#6497a7" />
            <path d="M-15 7H15L10 13H-9Z" fill="#ffb36a" />
            <path d="M-2 4H-14L-2-11ZM1 4V-9L12 4Z" fill="#fff3d4" />
            <path d="M-1 7V-19" stroke="#faebcb" strokeWidth="1.5" />
          </svg>
          <i className="mh-demo-gust-flag" data-gallery-loop="pennant" aria-hidden="true" />
        </div>
        <div className="mh-demo-gust-panel">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {id ? 'Angin teluk' : 'Bay winds'}
          </Heading>
          <SegmentedControl
            label={id ? 'Bulan' : 'Month'}
            value={s.month}
            size="sm"
            onChange={(v) => set({...s, month: v as keyof typeof months})}
          >
            <SegmentedControlItem value="jan" label={id ? 'Januari' : 'January'} />
            <SegmentedControlItem value="jul" label={id ? 'Juli' : 'July'} />
          </SegmentedControl>
          <Selector
            placement="below"
            label={id ? 'Angin dari' : 'Wind from'}
            size="sm"
            value={String(s.direction)}
            options={labels[lang].map((label, i) => ({label, value: String(i)}))}
            onChange={(v) => set({...s, direction: Number(v)})}
          />
          <div aria-live="polite" className="mh-demo-stack-tight">
            <Text size="2xl" weight="bold" hasTabularNumbers>
              {share}%
            </Text>
            <Text size="sm" hasTabularNumbers>
              {id ? 'Umumnya' : 'Typical'} {speeds[band]} {id ? 'knot' : 'kn'}
            </Text>
          </div>
        </div>
      </div>
    </Theme>
  );
}

export const readTheHarborWind: GalleryDemoDefinition = {
  id: 'read-the-harbor-wind',
  collection: 'insights',
  title: {id: 'Angin di pelabuhan', en: 'Read the harbor wind'},
  subtitle: {id: 'Bandingkan arah dan kecepatan angin', en: 'Compare wind directions and speeds'},
  idea: {
    id: 'Buat mawar angin interaktif yang membandingkan frekuensi arah dan rentang kecepatan angin antarbulan.',
    en: 'Build a wind rose that compares direction frequencies and typical speed ranges across months.',
  },
  components: ['heading', 'segmented-control', 'selector', 'text'],
  loops: [
    {
      target: 'pennant',
      duration: 2500,
      keyframes: [
        {transform: 'skewY(0deg) scaleX(1)'},
        {transform: 'skewY(9deg) scaleX(.84)'},
        {transform: 'skewY(-7deg) scaleX(.94)'},
        {transform: 'skewY(0deg) scaleX(1)'},
      ],
    },
  ],
  Demo: ReadTheHarborWindDemo,
};
