import React, {useId} from 'react';
import {Heading, SegmentedControl, SegmentedControlItem, Stack, Text} from '@astryxdesign/core';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

const profiles = [
  {name: 'Kiko', id: 'Ia suka berlari dan sering ditemani.', en: 'He likes room to run and company.'},
  {name: 'Milo', id: 'Ia betah sendiri saat kamu bekerja.', en: 'He enjoys quiet days on his own.'},
  {name: 'Pipi', id: 'Ia suka sudut kecil dan banyak teman.', en: 'She likes cozy spaces and company.'},
];

function FindAStudioCompanionDemo({lang}: GalleryDemoProps) {
  const id = lang === 'id';
  const u = useId();
  const [s, set] = useDemoState(() => ({space: 'studio', away: '2'}));
  const large = s.space === 'large';
  const match = s.away === '8' ? 1 : large ? 0 : 2;
  const pet = profiles[match];
  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-haven-card" padding={0}>
        <div className="mh-demo-haven-art">
          <svg
            viewBox="0 0 186 208"
            role="img"
            aria-label={
              id
                ? 'Anjing Kiko, kucing Milo, dan kelinci Pipi'
                : 'Kiko the dog, Milo the cat and Pipi the rabbit'
            }
          >
            <defs>
              <linearGradient id={u + 'fur'} x2=".2" y2="1">
                <stop stopColor="#ffc17b" />
                <stop offset="1" stopColor="#da7538" />
              </linearGradient>
              <linearGradient id={u + 'wood'} x2="0" y2="1">
                <stop stopColor="#f2af70" />
                <stop offset="1" stopColor="#96502e" />
              </linearGradient>
              <g id={u + 'eye'}>
                <ellipse rx="3" ry="4.4" fill="#322635" />
                <circle cx="1" cy="-1.7" r="1.1" fill="white" />
              </g>
            </defs>
            <circle cx="144" cy="29" r="15" fill="var(--sun)" />
            <path d="M0 69Q37 31 87 79Q149 31 186 62V158H0Z" fill="var(--hill)" />
            <g transform={large ? 'translate(93 15) scale(1.35 1)' : 'translate(93 15)'}>
              <path d="M-48 86V37L0 5 48 37V86Z" fill="var(--house)" />
              <path
                d="M-55 40L0 3 55 40"
                stroke="#a95740"
                strokeWidth="8"
                strokeLinejoin="round"
                fill="none"
              />
              {[-22, 22].map((x) => (
                <g key={x} transform={`translate(${x} 46)`}>
                  <rect x="-9" y="-10" width="18" height="22" rx="3" fill="#548897" />
                  <path d="M-9 0H9M0 -10V12" stroke="#fff1c8" strokeWidth="2" />
                </g>
              ))}
            </g>
            <path d="M0 137Q36 118 85 137T186 128V167H0Z" fill="#498175" />
          </svg>
          <span className="mh-demo-haven-tail" data-gallery-loop="curl">
            <svg viewBox="0 0 32 48" aria-hidden="true">
              <path
                d="M13 45C-12 6 22 -6 26 9Q30 23 17 19"
                stroke="#c76c33"
                strokeWidth="8"
                fill="none"
                strokeLinecap="round"
              />
              <path
                d="M26 13Q26 21 17 19"
                stroke="#ffe4af"
                strokeWidth="8"
                fill="none"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <svg viewBox="0 0 186 208" className="mh-demo-haven-pets" aria-hidden="true">
            <g transform="translate(36 124)">
              <ellipse cx="0" cy="27" rx="24" ry="27" fill="#b46944" />
              <ellipse cy="-1" rx="26" ry="27" fill="#f6d49b" />
              <path
                d="M-16 -24Q-34 -25 -31 6Q-28 20 -17 3L-8 -24Z M14 -25Q34 -22 30 8Q28 17 18 8L8 -26Z"
                fill="#784132"
              />
              <ellipse cx="10" cy="-5" rx="9" ry="12" fill="#c78658" />
              <use href={'#' + u + 'eye'} x="-10" y="-4" />
              <use href={'#' + u + 'eye'} x="10" y="-4" />
              <ellipse cy="10" rx="14" ry="10" fill="#fff4d7" />
              <path d="M-4 13Q0 28 4 13" fill="#e77e79" />
              <path d="M-6 6Q0 3 6 6Q3 15 0 12T-6 6" fill="#34232a" />
            </g>
            <g transform="translate(94 117)">
              <ellipse cy="26" rx="27" ry="31" fill="#e89b54" />
              <path
                d="M-28 -9L-26 -39L-8 -25Q0-27 9-25L26-39L28-8Q37 23 0 26Q-37 23 -28-9"
                fill={`url(#${u}fur)`}
              />
              <path d="M-23-30l10 8-10 6ZM23-30l-10 8 10 6Z" fill="#c36e62" />
              {[-8, 0, 8].map((x) => (
                <path key={x} d={`M${x - 3} -24l3 11 3-11Z`} fill="#a75330" />
              ))}
              <ellipse cy="10" rx="15" ry="11" fill="#ffecca" />
              <path d="M-4 5H4L0 9Z" fill="#774038" />
              <path
                d="M0 9q-3 7-7 3m7-3q3 7 7 3M-14 7l-19-4m19 8-17 2M14 7l19-4m-19 8 17 2"
                stroke="#754332"
                strokeWidth="1.2"
                fill="none"
              />
              <path d="M-20 22Q0 32 20 22" stroke="#266b6b" strokeWidth="6" fill="none" />
              <circle cy="29" r="5" fill="#ffdb7c" />
            </g>
            <g transform="translate(152 126)">
              {[-1, 1].map((d) => (
                <g key={d} transform={`scale(${d} 1)`}>
                  <ellipse
                    cx="13"
                    cy="-32"
                    rx="9"
                    ry="28"
                    transform="rotate(11 13 -32)"
                    fill="#fff9e9"
                  />
                  <ellipse
                    cx="13"
                    cy="-34"
                    rx="4"
                    ry="20"
                    transform="rotate(11 13 -32)"
                    fill="#edb09f"
                  />
                </g>
              ))}
              <ellipse cy="25" rx="21" ry="23" fill="#e0c9b1" />
              <ellipse rx="25" ry="23" fill="#fff8ea" />
              <use href={'#' + u + 'eye'} x="-10" />
              <use href={'#' + u + 'eye'} x="10" />
              <path d="M-4 6H4L0 10Z" fill="#ce7b76" />
              <path d="M0 10q-2 5-5 2m5-2q2 5 5 2" fill="none" stroke="#81544f" />
            </g>
            <path d="M0 155H186V208H0Z" fill={`url(#${u}wood)`} />
            <path d="M0 156H186M0 164H186" stroke="#fcd59b" strokeWidth="2" />
            {profiles.map((p, i) => (
              <g key={p.name} transform={`translate(${36 + i * 58} 0)`}>
                {[-14, 14].map((x) => (
                  <ellipse
                    key={x}
                    cx={x}
                    cy="155"
                    rx="8"
                    ry="6"
                    fill={['#fff0c7', '#ffc373', '#fff8ef'][i]}
                  />
                ))}
                <rect
                  x="-25"
                  y="171"
                  width="50"
                  height="23"
                  rx="5"
                  fill={i === match ? '#155952' : '#ffedc6'}
                />
                <text
                  x="0"
                  y="187"
                  fontSize="12"
                  textAnchor="middle"
                  fontWeight="bold"
                  fill={i === match ? 'white' : '#573832'}
                >
                  {p.name}
                </text>
              </g>
            ))}
          </svg>
          <span className="mh-demo-haven-eyes" data-gallery-loop="blink" aria-hidden="true">
            <i />
            <i />
          </span>
        </div>
        <div className="mh-demo-haven-panel">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {id ? 'Teman baru' : 'Pet match'}
          </Heading>
          <Stack gap={1}>
            <Text size="sm" weight="semibold">
              {id ? 'Ukuran rumah' : 'Home size'}
            </Text>
            <SegmentedControl
              size="sm"
              label={id ? 'Rumah' : 'Home'}
              value={s.space}
              onChange={(space) => set({...s, space})}
            >
              <SegmentedControlItem value="studio" label="Studio" />
              <SegmentedControlItem value="large" label={id ? 'Luas' : 'Large'} />
            </SegmentedControl>
          </Stack>
          <Stack gap={1}>
            <Text size="sm" weight="semibold">
              {id ? 'Di luar rumah' : 'Time away'}
            </Text>
            <SegmentedControl
              size="sm"
              label={id ? 'Durasi' : 'Hours away'}
              value={s.away}
              onChange={(away) => set({...s, away})}
            >
              {['2', '8'].map((v) => (
                <SegmentedControlItem key={v} value={v} label={v + (id ? ' jam' : ' hours')} />
              ))}
            </SegmentedControl>
          </Stack>
          <div className="mh-demo-haven-note" aria-live="polite">
            <Text size="sm">
              <strong>{pet.name}</strong> · {pet[lang]}
            </Text>
          </div>
        </div>
      </DemoCard>
    </div>
  );
}

export const findAStudioCompanion: GalleryDemoDefinition = {
  id: 'find-a-studio-companion',
  collection: 'forms',
  title: {id: 'Cari teman di rumah', en: 'Find a studio companion'},
  subtitle: {
    id: 'Cocokkan tiga profil hewan dengan rutinitasmu',
    en: 'Match three shelter pets to your routine',
  },
  idea: {
    id: 'Buat pencocok hewan adopsi berdasarkan luas rumah dan waktu pemilik di luar rumah.',
    en: 'Build a shelter pet matcher using home size and hours away from home.',
  },
  components: ['card', 'heading', 'segmented-control', 'stack', 'text'],
  loops: [
    {
      target: 'blink',
      duration: 4200,
      keyframes: [
        {transform: 'scaleY(1)'},
        {transform: 'scaleY(1)', offset: 0.42},
        {transform: 'scaleY(.08)', offset: 0.46},
        {transform: 'scaleY(1)', offset: 0.5},
        {transform: 'scaleY(1)'},
      ],
    },
    {
      target: 'curl',
      duration: 4200,
      keyframes: [
        {transform: 'rotate(0deg)'},
        {transform: 'rotate(-18deg)'},
        {transform: 'rotate(0deg)'},
      ],
    },
  ],
  Demo: FindAStudioCompanionDemo,
};
