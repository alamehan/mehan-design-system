import React, {useId} from 'react';
import {Button, Heading, Slider, Switch, Text} from '@astryxdesign/core';
import {PropertyRow} from '@mehan/astryx';
import {Scan} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

function SeparateTheInkLayersDemo({lang}: GalleryDemoProps) {
  const id = lang === 'id';
  const [s, set] = useDemoState(() => ({shift: 5, blue: true}));
  const uid = useId();
  const aligned = s.shift === 0;
  const blue = '#194276',
    red = '#df4939';
  const target = 'M-6 0H6M0 -6V6M-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0';
  const dots = `url(#${uid}-dots)`;
  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-press-card" padding={0}>
        <div className="mh-demo-press-print">
          <svg viewBox="0 0 164 208" aria-hidden="true">
            <defs>
              <linearGradient id={uid + '-paper'} x2=".8" y2="1">
                <stop stopColor="var(--stock)" />
                <stop offset="1" stopColor="var(--pulp)" />
              </linearGradient>
              <pattern
                id={uid + '-dots'}
                width="4"
                height="4"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(28)"
              >
                <circle cx="2" cy="2" r="1.24" fill={blue} />
              </pattern>
              <pattern id={uid + '-stipple'} width="3.4" height="3.4" patternUnits="userSpaceOnUse">
                <circle cx="1.7" cy="1.7" r="1.18" fill={red} />
              </pattern>
              <path id={uid + '-leaf'} d="M0 0Q-37-14 -31-52Q1-43 0 0Z" />
              <clipPath id={uid + '-crop'}>
                <rect x="16" y="16" width="132" height="176" />
              </clipPath>
            </defs>
            <rect width="164" height="208" rx="6" fill={`url(#${uid}-paper)`} />
            <path
              d="M5 16H13M16 5V13M148 5V13M151 16H159M5 192H13M16 195V203M148 195V203M151 192H159"
              stroke="#453139"
              fill="none"
            />
            {s.blue && <path d={target} transform="translate(82 9)" stroke={blue} fill="none" />}
            <g clipPath={`url(#${uid}-crop)`}>
              {s.blue && (
                <g>
                  <circle cx="63" cy="84" r="60" fill={dots} />
                  <path
                    d="M77 194C74 130 118 123 78 73M84 170Q128 139 117 94M79 158Q46 126 45 85"
                    stroke={blue}
                    fill="none"
                    strokeWidth="3"
                  />
                  {[
                    [78, 166, 1, 0],
                    [82, 176, -1, 7],
                    [62, 134, 1, -13],
                    [113, 136, -1, 2],
                    [108, 150, 1, 15],
                    [83, 187, 1, -20],
                  ].map(([x, y, scale, turn], i) => (
                    <g key={i} transform={`translate(${x} ${y}) scale(${scale} 1) rotate(${turn})`}>
                      <use
                        href={'#' + uid + '-leaf'}
                        fill={i === 4 ? dots : blue}
                        stroke={blue}
                        strokeWidth="1.5"
                      />
                      <path
                        d="M0 0Q-13 -30 -28 -48M-12 -25l-12 -7M-7 -16l-11 -5M-15 -31l-1 -8"
                        fill="none"
                        stroke="var(--stock)"
                        strokeWidth="1.3"
                      />
                    </g>
                  ))}
                  <circle cx="75" cy="72" r="17" fill={blue} />
                </g>
              )}
              <g transform={`translate(${s.shift} 0)`} style={{mixBlendMode: 'multiply'}}>
                {Array.from({length: 10}, (_, i) => (
                  <ellipse
                    key={i}
                    cx="75"
                    cy="44"
                    rx="12"
                    ry="23"
                    transform={`rotate(${i * 36} 75 72)`}
                    fill={i % 3 ? red : `url(#${uid}-stipple)`}
                    stroke={red}
                    strokeWidth="1.4"
                  />
                ))}
                <circle
                  cx="75"
                  cy="72"
                  r="17"
                  fill={`url(#${uid}-stipple)`}
                  stroke={red}
                  strokeWidth="2"
                />
                <circle cx="119" cy="88" r="10" fill={red} />
                <circle cx="45" cy="86" r="7" fill={red} />
                <path d="M16 178H148V192H16Z" fill={`url(#${uid}-stipple)`} />
              </g>
            </g>
            <path transform={`translate(${82 + s.shift} 9)`} d={target} stroke={red} fill="none" />
            {s.blue && <path transform="translate(82 199)" d={target} stroke={blue} fill="none" />}
          </svg>
          <span
            className="mh-demo-press-register"
            style={{left: 76 + s.shift}}
            data-gallery-loop="register"
          >
            <svg viewBox="-6 -6 12 12" aria-hidden="true">
              <path d={target} fill="none" stroke={red} />
            </svg>
          </span>
        </div>
        <div className="mh-demo-press-panel">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {id ? 'Dua tinta' : 'Two inks'}
          </Heading>
          <Slider
            label={id ? 'Geser merah' : 'Red offset'}
            min={-8}
            max={8}
            step={1}
            value={s.shift}
            valueDisplay="text"
            formatValue={(v) => `${v > 0 ? '+' : ''}${v} px`}
            onChange={(shift: number) => set({...s, shift})}
          />
          <PropertyRow label={id ? 'Tinta biru' : 'Blue ink'} labelWidth={90}>
            <Switch
              label={id ? 'Tinta biru' : 'Blue ink'}
              isLabelHidden
              value={s.blue}
              onChange={(blue) => set({...s, blue})}
            />
          </PropertyRow>
          <span aria-live="polite">
            <Text size="sm" color="secondary">
              {!s.blue
                ? id
                  ? 'Hanya merah'
                  : 'Red only'
                : aligned
                  ? id
                    ? 'Tanda sejajar'
                    : 'Marks aligned'
                  : id
                    ? 'Tanda bergeser'
                    : 'Marks offset'}
            </Text>
          </span>
          <Button
            variant="secondary"
            size="sm"
            width="100%"
            label={id ? 'Sejajarkan' : 'Align plates'}
            icon={<Scan size={15} />}
            isDisabled={aligned && s.blue}
            onClick={() => set({shift: 0, blue: true})}
          />
        </div>
      </DemoCard>
    </div>
  );
}

export const separateTheInkLayers: GalleryDemoDefinition = {
  id: 'separate-the-ink-layers',
  collection: 'creative',
  title: {id: 'Pisahkan lapisan tinta', en: 'Separate the ink layers'},
  subtitle: {
    id: 'Geser pelat merah dan cocokkan tanda cetak',
    en: 'Shift the red plate and match the registration marks',
  },
  idea: {
    id: 'Buat pratinjau sablon botani dua warna dengan pelat geser, pola titik, dan tanda registrasi.',
    en: 'Make a two-ink botanical print preview with an adjustable plate, tiled halftones and registration marks.',
  },
  components: ['card', 'heading', 'slider', 'switch', 'property-row', 'text', 'button'],
  loops: [
    {
      target: 'register',
      duration: 3800,
      keyframes: [
        {transform: 'translateX(0)'},
        {transform: 'translateX(-5px)'},
        {transform: 'translateX(0)'},
      ],
    },
  ],
  Demo: SeparateTheInkLayersDemo,
};
