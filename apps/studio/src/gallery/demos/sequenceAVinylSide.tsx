import React, {useId} from 'react';
import {Stack, Heading, Text, ClickableCard, Badge, Button} from '@astryxdesign/core';

import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

const songs = ['Aruna', 'Biru', 'Embun', 'Laju'],
  length = [8, 9, 7, 8];

function SequenceAVinylSideDemo({lang}: GalleryDemoProps) {
  const id = lang === 'id';
  const u = useId();
  const [s, set] = useDemoState(() => ({side: [0, 0, 1, 1], last: -1}));
  const sums = (side: number[]) =>
    [0, 1].map((a) => length.reduce((v, t, i) => v + (side[i] === a ? t : 0), 0));
  const totals = sums(s.side),
    over = totals.findIndex((n) => n > 18);
  const flip = (i: number) => s.side.map((x, j) => (i === j ? 1 - x : x));
  const fit = s.side.findIndex(
    (v, i) => i !== s.last && v === over && sums(flip(i)).every((t) => t <= 18),
  );
  const move = (i: number) => {
    // Replace a pending transfer when the opposite side already exceeds its limit.
    const change = over >= 0 && s.side[i] !== over;
    set({side: flip(i).map((v, j) => (change && j === s.last ? 1 - v : v)), last: i});
  };

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard padding={0} className="mh-demo-sheet mh-demo-groove-card">
        <div className="mh-demo-groove-art">
          <div className="mh-demo-groove-disc" data-gallery-loop="disc">
            <svg viewBox="0 0 130 130" aria-hidden="true">
              <circle cx="65" cy="65" r="65" fill="#161726" />
              {Array.from({length: 16}, (_, i) => (
                <circle
                  key={i}
                  cx="65"
                  cy="65"
                  r={29 + i * 2.2}
                  fill="none"
                  stroke="#434050"
                  strokeWidth=".72"
                />
              ))}
              <path d="M65 65L54 2Q75-2 91 7L65 65 72 129Q55 131 39 123Z" fill="#afbdde" opacity=".23" />
              <circle cx="65" cy="65" r="23" fill="#f27a44" />
              <path d="M45 65H85M50 75H80" stroke="#73394b" strokeWidth="3" />
              <circle cx="65" cy="65" r="4" fill="#eee1c3" />
            </svg>
          </div>
          <svg className="mh-demo-groove-cover" viewBox="0 0 176 208" aria-hidden="true">
            <defs>
              <linearGradient id={u} x2=".3" y2="1">
                <stop stopColor="#f3ad53" />
                <stop offset="1" stopColor="#c8354f" />
              </linearGradient>
            </defs>
            <path d="M6 17H87V57A33 33 0 0 0 87 121V157H6Z" fill={`url(#${u})`} />
            <circle cx="36" cy="56" r="22" fill="#ffe8ac" />
            {[0, 1, 2, 3, 4].map((i) => (
              <path
                key={i}
                d={`M6 ${75 + i * 13}Q37 ${62 + i * 13} 51 ${94 + i * 10}T87 ${126 + i * 6}V157H6Z`}
                fill={['#9a3151', '#722d52', '#4c2a50', '#352642', '#1b2337'][i]}
              />
            ))}
            <path d="M160 16V60L139 91" stroke="#6c534b" strokeWidth="8" fill="none" />
            <path d="M160 16V60L139 91" stroke="#ffe9c6" strokeWidth="4" fill="none" />
            <circle cx="160" cy="17" r="10" fill="#272e40" />
            <circle cx="160" cy="17" r="5" fill="#c5cdcc" />
            <rect
              x="133"
              y="78"
              width="11"
              height="22"
              rx="3"
              transform="rotate(33 139 90)"
              fill="#dd7738"
            />
          </svg>
          <div className="mh-demo-groove-totals">
            {totals.map((v, i) => (
              <div key={i} className="mh-demo-groove-side" data-over={v > 18}>
                {i ? 'B' : 'A'} · {v}/18
                <div>
                  <i style={{width: Math.min(100, (v / 18) * 100) + '%'}} />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="mh-demo-groove-panel">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {id ? 'Sisi rekaman' : 'Vinyl sides'}
          </Heading>
          <Text size="xsm" color="secondary">
            {id ? 'Ketuk lagu untuk pindah' : 'Tap a track to move it'}
          </Text>
          <Stack gap={1}>
            {songs.map((song, i) => (
              <ClickableCard
                className="mh-demo-groove-tile"
                variant="transparent"
                padding={0}
                key={song}
                label={song}
                onClick={() => move(i)}
              >
                <span className="mh-demo-groove-row">
                  <b>{s.side[i] ? 'B' : 'A'}</b>
                  <Text size="sm" weight="semibold">
                    {song}
                  </Text>
                  <Text size="xsm" color="secondary">
                    {length[i]} {id ? 'mnt' : 'min'}
                  </Text>
                </span>
              </ClickableCard>
            ))}
          </Stack>
          <div aria-live="polite">
            {over < 0 ? (
              <Badge variant="success" label={id ? 'Durasi pas' : 'Both sides fit'} />
            ) : (
              <div className="mh-demo-groove-swap">
                <Text size="xsm">
                  {(over ? 'B' : 'A') + ' +' + (totals[over] - 18) + (id ? ' mnt' : ' min')}
                </Text>
                <Button
                  size="sm"
                  variant="secondary"

                  label={(id ? 'Tukar ' : 'Swap ') + songs[fit]}
                  onClick={() => move(fit)}
                />
              </div>
            )}
          </div>
        </div>
      </DemoCard>
    </div>
  );
}

export const sequenceAVinylSide: GalleryDemoDefinition = {
  id: 'sequence-a-vinyl-side',
  collection: 'lifestyle',
  title: {id: 'Susun lagu di piringan hitam', en: 'Sequence a vinyl side'},
  subtitle: {id: 'Jaga tiap sisi tetap dalam batas 18 menit', en: 'Keep both sides within 18 minutes'},
  idea: {
    id: 'Susun lagu di dua sisi piringan hitam dan tawarkan pertukaran saat durasi melebihi batas.',
    en: 'Sequence two sides of a vinyl record and offer a fitting track swap when a side exceeds its limit.',
  },
  components: ['stack', 'card', 'heading', 'text', 'clickable-card', 'badge', 'button'],
  loops: [
    {
      target: 'disc',
      duration: 13000,
      easing: 'linear',
      keyframes: [{transform: 'rotate(0deg)'}, {transform: 'rotate(360deg)'}],
    },
  ],
  Demo: SequenceAVinylSideDemo,
};
