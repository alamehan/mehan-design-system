import React, {useId} from 'react';
import {Button, ClickableCard, Grid, Heading, IconButton, Switch, Text} from '@astryxdesign/core';
import {Check, RotateCw, Undo2, RefreshCw} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

const parts = [
  {
    id: 'Layar besar',
    en: 'Mainsail',
    path: 'M40 131L105 38V131Z',
    fold: 'M40 131L105 107V131Z',
    x: 72.5,
    y: 84.5,
    scale: 0.345,
    ink: '#ea6241',
  },
  {
    id: 'Layar kecil',
    en: 'Jib',
    path: 'M111 57L161 131H111Z',
    fold: 'M111 57L126 131H111Z',
    x: 136,
    y: 94,
    scale: 0.43,
    ink: '#f4ad2d',
  },
  {
    id: 'Lambung',
    en: 'Hull',
    path: 'M25 136H176L149 164H51Z',
    fold: 'M25 136L149 164H51Z',
    x: 100.5,
    y: 150,
    scale: 0.245,
    ink: '#3177b3',
  },
];
const start = () => ({turns: [3, 2, 1], placed: [] as number[], active: 0, hint: false, miss: false});
function RebuildASailboatDemo({lang}: GalleryDemoProps) {
  const id = lang === 'id';
  const u = useId();
  const [s, set] = useDemoState(start);
  const {active, turns, placed} = s;
  const done = placed.length === parts.length;
  const canPlace = turns[active] === 0;
  const solve = () => {
    if (!canPlace) {
      set({...s, miss: true});
      return;
    }
    const next = [...placed, active];
    const free = parts.findIndex((_, i) => !next.includes(i));
    set({...s, placed: next, active: free < 0 ? active : free, miss: false});
  };
  const undo = () => {
    if (placed.length)
      set({...s, active: placed[placed.length - 1], placed: placed.slice(0, -1), miss: false});
  };
  const msg = done
    ? id
      ? 'Siap berlayar!'
      : 'Ready to sail!'
    : s.miss
      ? id
        ? 'Putar lagi'
        : 'Rotate again'
      : canPlace
        ? id
          ? 'Pas!'
          : 'It fits!'
        : parts[active][lang];
  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard padding={0} className="mh-demo-sheet mh-demo-regatta-card">
        <div className="mh-demo-regatta-art">
          <svg viewBox="0 0 194 208" aria-hidden="true">
            <defs>
              <linearGradient id={u + 'sky'} x1="0" x2="0" y1="0" y2="1">
                <stop stopColor="var(--sky)" />
                <stop offset="1" stopColor="var(--glow)" />
              </linearGradient>
              <linearGradient id={u + 'sea'} x1="0" x2="0" y1="0" y2="1">
                <stop stopColor="var(--foam)" />
                <stop offset="1" stopColor="var(--sea)" />
              </linearGradient>
            </defs>
            <path fill={`url(#${u}sky)`} d="M0 0H194V155H0Z" />
            <circle cx="47" cy="43" r="24" fill="var(--sun)" />
            <path
              d="M-5 64H69Q68 58 57 58Q49 42 34 52Q22 41 14 58Q1 53-5 64M135 39H195V32Q182 20 171 31Q163 27 157 34Q144 31 135 39"
              fill="var(--cloud)"
            />
            <path
              d="M122 23q6-3 11 4 2-7 10-7M150 16q4-2 8 3 2-5 7-5"
              stroke="var(--line)"
              strokeWidth="1.6"
              fill="none"
              strokeLinecap="round"
            />
            <path d="M0 101L43 78 79 102 113 91 137 102 194 74V145H0Z" fill="var(--far)" />
            <path d="M0 89L35 102 52 118 107 128 153 105 194 98V154H0Z" fill="var(--cliff)" />
            <g transform="translate(166 59)">
              <path d="M0 44L4 8H14L18 44" fill="#fff1d9" />
              <path d="M1 33L2 24 16 20 17 29ZM3 16L4 9H14L14 13Z" fill="#ce5741" />
              <path d="M3 8V0L9-6 15 0V8ZM6 44V37Q9 32 12 37V44" fill="#364656" />
              <path d="M5 5V1H13V5Z" fill="#ffd064" />
              <path d="M0 9H18" stroke="#243d4d" strokeWidth="2" />
            </g>
            <path d="M0 116L28 111 63 134 130 136 159 115 194 99V146H0Z" fill="var(--land)" />
            <path d="M0 141L194 130V208H0Z" fill={`url(#${u}sea)`} />
            <path d="M108 136V25" stroke="var(--line)" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M107 26L82 33 107 39Z" fill="#e05544" />
            {parts.map((v, i) => {
              const inPlace = placed.includes(i);
              const hint = s.hint && i === active && !inPlace;
              return (
                <g key={i} strokeLinejoin="round">
                  {inPlace && (
                    <path d={v.path} fill="#0d364f" opacity=".28" transform="translate(2 3)" />
                  )}
                  <path
                    d={v.path}
                    fill={hint || inPlace ? v.ink : 'var(--cloud)'}
                    fillOpacity={inPlace ? 1 : hint ? 0.6 : 0.47}
                    stroke={inPlace ? '#fff7e5' : hint ? v.ink : 'var(--line)'}
                    strokeDasharray={inPlace ? undefined : '4 3'}
                    strokeWidth={hint ? 2.5 : 1.4}
                  />
                  {inPlace && (
                    <>
                      <path d={v.fold} fill="#182e53" opacity=".2" />
                      <path d={v.path} stroke="#fff7e5" strokeWidth="1" fill="none" />
                    </>
                  )}
                </g>
              );
            })}
            <path
              d="M0 159Q24 146 49 161T98 161T146 161T194 161V208H0Z"
              fill="var(--sea)"
              opacity=".73"
            />
            <path
              d="M3 185H27M43 192h26m7 0h4m21 6h37m16-11h33M163 150h24M7 149h13"
              stroke="#d3fff3"
              opacity=".7"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <span className="mh-demo-regatta-waves" data-gallery-loop="swell" aria-hidden="true">
            <svg viewBox="0 0 240 12">
              <path
                d={'M0 6' + 'q6-6 12 0t12 0'.repeat(10)}
                stroke="#e7fffb"
                strokeWidth="2"
                fill="none"
              />
            </svg>
          </span>
        </div>
        <div className="mh-demo-regatta-panel">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {id ? 'Perahu layar' : 'Sailboat'}
          </Heading>
          <div className="mh-demo-row mh-demo-between" aria-live="polite">
            <Text size="sm" weight="semibold">
              {msg}
            </Text>
            <Text size="xsm" color="secondary">
              {placed.length} / 3
            </Text>
          </div>
          <Grid columns={3} gap={1}>
            {parts.map((v, i) => {
              const fixed = placed.includes(i);
              const content = (
                <span className="mh-demo-regatta-paper" data-active={!fixed && i === active}>
                  {fixed ? (
                    <Check size={17} aria-hidden="true" />
                  ) : (
                    <svg viewBox="0 0 44 44" aria-hidden="true">
                      <g
                        transform={`translate(22 22) rotate(${turns[i] * 90}) scale(${v.scale}) translate(${-v.x} ${-v.y})`}
                      >
                        <path d={v.path} fill={v.ink} />
                        <path d={v.fold} fill="#122954" opacity=".22" />
                      </g>
                    </svg>
                  )}
                </span>
              );
              return fixed ? (
                <div key={v.en} role="img" aria-label={v[lang] + (id ? ' terpasang' : ' placed')}>
                  {content}
                </div>
              ) : (
                <ClickableCard
                  key={v.en}
                  padding={0}
                  className="mh-demo-regatta-tile"
                  variant="transparent"
                  label={v[lang] + (i === active ? (id ? ', dipilih' : ', selected') : '')}
                  onClick={() => set({...s, active: i, miss: false})}
                >
                  {content}
                </ClickableCard>
              );
            })}
          </Grid>
          <div className="mh-demo-row mh-demo-between">
            <Switch
              size="sm"
              label={id ? 'Petunjuk' : 'Hint'}
              value={s.hint}
              isDisabled={done}
              onChange={(hint) => set({...s, hint})}
            />
            <IconButton
              size="sm"
              variant="secondary"
              icon={<Undo2 size={15} />}
              label={id ? 'Urungkan' : 'Undo'}
              isDisabled={!placed.length}
              onClick={undo}
            />
          </div>
          {done ? (
            <Button
              size="sm"
              variant="secondary"
              icon={<RefreshCw size={14} />}
              label={id ? 'Ulangi' : 'Play again'}
              onClick={() => set(start())}
            />
          ) : (
            <div className="mh-demo-regatta-actions">
              <IconButton
                size="sm"
                variant="secondary"
                icon={<RotateCw size={16} />}
                label={id ? 'Putar 90°' : 'Rotate 90°'}
                onClick={() =>
                  set({...s, turns: turns.map((t, i) => (i === active ? (t + 1) % 4 : t)), miss: false})
                }
              />
              <Button size="sm" variant="primary" label={id ? 'Pasang' : 'Place'} onClick={solve} />
            </div>
          )}
        </div>
      </DemoCard>
    </div>
  );
}

export const rebuildASailboat: GalleryDemoDefinition = {
  id: 'rebuild-a-sailboat',
  collection: 'play',
  title: {id: 'Susun perahu layar', en: 'Rebuild a sailboat'},
  subtitle: {
    id: 'Putar tiga keping kertas hingga pas',
    en: 'Rotate three paper pieces to fit the outline',
  },
  idea: {
    id: 'Susun tiga potongan kertas menjadi perahu layar dengan petunjuk bentuk dan pilihan untuk mengurungkan langkah.',
    en: 'Rebuild a paper sailboat in a seaside puzzle with rotating pieces, silhouette hints and undo.',
  },
  components: ['card', 'heading', 'grid', 'clickable-card', 'button', 'icon-button', 'switch', 'text'],
  loops: [
    {
      target: 'swell',
      duration: 4200,
      easing: 'linear',
      keyframes: [{transform: 'translateX(0px)'}, {transform: 'translateX(-24px)'}],
    },
  ],
  Demo: RebuildASailboatDemo,
};
