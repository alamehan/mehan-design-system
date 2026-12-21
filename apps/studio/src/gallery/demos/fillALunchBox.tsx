import React, {useId} from 'react';
import {ClickableCard, Heading, Badge, Switch, Text, Selector, Button} from '@astryxdesign/core';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

const bowls = [
  [9, 9, 103, 187],
  [120, 9, 65, 57],
  [120, 74, 65, 57],
  [120, 139, 65, 57],
];

function FillALunchBoxDemo({lang}: GalleryDemoProps) {
  const id = lang === 'id';
  const u = useId();
  const names = id
    ? [
        ['Nasi putih', 'Nasi merah'],
        ['Ikan', 'Tahu'],
        ['Telur', 'Jamur'],
        ['Brokoli', 'Wortel'],
      ]
    : [
        ['White rice', 'Brown rice'],
        ['Fish', 'Tofu'],
        ['Egg', 'Mushrooms'],
        ['Broccoli', 'Carrots'],
      ];
  const [s, set] = useDemoState(() => ({vegan: false, focus: 1, picks: [0, 0, 0, 0]}));
  const needs = (i: number) => i === 1 || i === 2;
  const gaps = s.picks.filter((v) => v < 0).length;
  const label = (i: number) => names[i][s.picks[i]] ?? (id ? 'Kosong' : 'Empty');
  const pick = (v: number) => set({...s, picks: s.picks.map((x, i) => (i === s.focus ? v : x))});
  const diet = (vegan: boolean) => {
    const picks = s.picks.map((v, i) => (vegan && needs(i) && v === 0 ? -1 : v));
    set({...s, vegan, picks, focus: picks.includes(-1) ? picks.indexOf(-1) : s.focus});
  };

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard padding={0} className="mh-demo-sheet mh-demo-bento-card">
        <div className="mh-demo-bento-art">
          <svg viewBox="0 0 194 205" aria-hidden="true">
            <defs>
              <linearGradient id={u} x2=".3" y2="1">
                <stop stopColor="#8c3925" />
                <stop offset="1" stopColor="#421e25" />
              </linearGradient>
              <clipPath id={`${u}-rice`}>
                <rect x="-45" y="-86" width="90" height="172" rx="23" />
              </clipPath>
            </defs>
            <rect width="194" height="205" rx="17" fill={`url(#${u})`} />
            {bowls.map(([x, y, w, h], i) => (
              <g key={i} transform={`translate(${x} ${y})`}>
                <rect
                  width={w}
                  height={h}
                  fill="var(--well)"
                  stroke={s.focus === i ? '#ffce64' : '#ae7252'}
                  strokeWidth={s.focus === i ? 4 : 1.5}
                  rx="12"
                />
                <g transform={`translate(${w / 2} ${h / 2})`}>
                  {s.picks[i] === -1 ? (
                    <path d="M-11 0H11M0-11V11" stroke="#f4c389" strokeWidth="4" strokeLinecap="round" />
                  ) : i === 0 ? (
                    <g>
                      <rect
                        x="-45"
                        y="-86"
                        width="90"
                        height="172"
                        rx="23"
                        fill={s.picks[0] ? '#ba7051' : '#f6e4b8'}
                      />
                      <g clipPath={`url(#${u}-rice)`}>
                        {Array.from({length: 104}, (_, k) => (
                          <ellipse
                            key={k}
                            cx={((k * 37) % 78) - 39}
                            cy={((k * 97) % 148) - 74}
                            rx="4.2"
                            ry="2.4"
                            transform={`rotate(${k % 2 ? 6 : -5})`}
                            fill={s.picks[0] ? '#ffc792' : '#fff9df'}
                            opacity={k % 4 ? 0.93 : 0.45}
                          />
                        ))}
                      </g>
                      <circle r="16" fill="#ab2e34" />
                      <circle cx="-3" cy="-4" r="10" fill="#dc4940" />
                      <path d="M-32 48l35-16-12 20Z M9 35l9-20 17 25Z" fill="#365438" />
                    </g>
                  ) : i === 1 ? (
                    s.picks[i] ? (
                      [-12, 11].map((x, k) => (
                        <g key={x} transform={`translate(${x} ${k ? 6 : -5}) rotate(-13)`}>
                          <rect x="-11" y="-8" width="23" height="23" rx="4" fill="#c18243" />
                          <rect x="-11" y="-12" width="23" height="21" rx="4" fill="#ffe5b0" />
                          <path d="M-7-8L7 4M6-7L-5 4" stroke="#c18748" />
                        </g>
                      ))
                    ) : (
                      <g transform="rotate(-22)">
                        <path d="M-24-9Q-19-21 18-13L24 13Q0 22-24 9Z" fill="#f68d58" />
                        <path
                          d="M-15-12L-8 0 -15 11M-4-14L4 1 -3 14M8-14L17 2 10 14"
                          stroke="#ffe3aa"
                          strokeWidth="3"
                          fill="none"
                        />
                      </g>
                    )
                  ) : i === 2 ? (
                    s.picks[i] ? (
                      [-12, 9].map((x) => (
                        <g key={x} transform={`translate(${x} 0) rotate(${x * 2})`}>
                          <rect x="-5" y="-4" width="10" height="20" rx="3" fill="#f6d6a1" />
                          <path d="M-13 0A13 13 0 0 1 13 0Z" fill="#c7845a" />
                        </g>
                      ))
                    ) : (
                      <>
                        <ellipse rx="23" ry="19" fill="#fff5df" />
                        <circle r="12" fill="#ffb51e" />
                        <circle r="4" cx="-3" cy="-4" fill="#ffe16d" />
                      </>
                    )
                  ) : (
                    [-13, 0, 13].map((x, k) => (
                      <g key={k} transform={`translate(${x} ${k === 1 ? -7 : 5}) rotate(${x * 2})`}>
                        {s.picks[3] ? (
                          <path d="M0 17L-8-12H8Z" fill="#ef8336" stroke="#ffad42" />
                        ) : (
                          <>
                            <path d="M0 14V0" stroke="#97b74b" strokeWidth="7" />
                            <circle cy="-5" r="11" fill={k === 1 ? '#439451' : '#72a539'} />
                          </>
                        )}
                      </g>
                    ))
                  )}
                </g>
              </g>
            ))}
          </svg>
          <span className="mh-demo-bento-vapor" data-gallery-loop="steam" aria-hidden="true">
            <svg viewBox="0 0 46 38">
              <path
                d="M10 36C25 19 0 20 12 3M32 35C47 19 20 14 34 2"
                stroke="white"
                strokeWidth="3"
                fill="none"
                strokeLinecap="round"
              />
            </svg>
          </span>
          {bowls.map(([left, top, width, height], i) => (
            <div key={i} style={{position: 'absolute', left, top, width}}>
              <ClickableCard
                className="mh-demo-bento-tile"
                variant="transparent"
                padding={0}
                label={(id ? 'Bagian ' : 'Well ') + (i + 1) + ', ' + label(i)}
                onClick={() => set({...s, focus: i})}
              >
                <span style={{display: 'block', height}} />
              </ClickableCard>
            </div>
          ))}
        </div>
        <div className="mh-demo-bento-panel">
          <div className="mh-demo-row mh-demo-between">
            <Heading level={2} accessibilityLevel={3} weight="bold">
              {id ? 'Bekal' : 'Lunch box'}
            </Heading>
            <Badge variant={gaps ? 'warning' : 'success'} label={4 - gaps + ' / 4'} />
          </div>
          <Switch size="sm" label={id ? 'Nabati' : 'Plant based'} value={s.vegan} onChange={diet} />
          <div className="mh-demo-stack-tight">
            <Text size="xsm" color="secondary">
              {id ? 'Bagian ' : 'Well '}
              {s.focus + 1}
            </Text>
            <Selector
              placement="below"
              size="sm"
              isLabelHidden
              label={id ? 'Pilih isi' : 'Select a dish'}
              value={String(s.picks[s.focus])}
              options={names[s.focus]
                .map((n, i) => ({value: String(i), label: n}))
                .filter((v) => !s.vegan || !needs(s.focus) || v.value !== '0')}
              onChange={(v) => pick(Number(v))}
              placeholder={id ? 'Pilih isi' : 'Select'}
            />
          </div>
          <div aria-live="polite">
            <Text size="sm">
              {gaps
                ? (id ? 'Pengganti · ' : 'Try ') +
                  s.picks
                    .map((v, i) => (v < 0 ? names[i][1] : ''))
                    .filter(Boolean)
                    .join(', ')
                : id
                  ? 'Ketuk bagian untuk mengganti isinya.'
                  : 'Tap a well to change its dish.'}
            </Text>
          </div>
          {gaps > 0 && (
            <Button
              size="sm"
              variant="primary"
              label={id ? 'Isi pengganti' : 'Fill gaps'}
              onClick={() => set({...s, picks: s.picks.map((v) => (v < 0 ? 1 : v))})}
            />
          )}
        </div>
      </DemoCard>
    </div>
  );
}

export const fillALunchBox: GalleryDemoDefinition = {
  id: 'fill-a-lunch-box',
  collection: 'commerce',
  title: {id: 'Isi kotak bekal', en: 'Fill a lunch box'},
  subtitle: {id: 'Pilih lauk dan coba menu nabati', en: 'Pick dishes and try a plant based box'},
  idea: {
    id: 'Rancang kotak bekal empat bagian dengan pengganti nabati untuk lauk yang tidak sesuai.',
    en: 'Build a four compartment lunch box that offers plant based swaps for incompatible dishes.',
  },
  components: ['card', 'clickable-card', 'heading', 'badge', 'switch', 'text', 'selector', 'button'],
  loops: [
    {
      target: 'steam',
      duration: 3200,
      keyframes: [
        {opacity: 0, transform: 'translate(0,4px)'},
        {opacity: 0.95, transform: 'translate(1px,-3px)'},
        {opacity: 0, transform: 'translate(-2px,-9px)', offset: 0.88},
        {opacity: 0, transform: 'translate(0,4px)'},
      ],
    },
  ],
  Demo: FillALunchBoxDemo,
};
