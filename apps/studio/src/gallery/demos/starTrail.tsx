import React from 'react';
import {Badge, Button, Heading, ProgressBar, Text} from '@astryxdesign/core';
import {Theme} from '@astryxdesign/core/theme';
import {Lightbulb, Sparkles} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState, useGalleryEnvironment} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

/** A fictional constellation, in the order its stars are joined. */
const FOX: ReadonlyArray<readonly [number, number]> = [
  [52, 150],
  [86, 116],
  [124, 128],
  [152, 98],
  [186, 108],
  [198, 148],
];
const LINKS = FOX.length - 1;

/** Background stars, placed once with a fixed sequence so every visit matches. */
const FIELD = Array.from({length: 30}, (_, i) => {
  const angle = i * 2.399963;
  const radius = 18 + ((i * 37) % 92);
  return {x: 125 + Math.cos(angle) * radius, y: 150 + Math.sin(angle) * radius, r: 0.6 + ((i * 7) % 5) * 0.25};
});

/** Twinkling stars drawn as HTML so their loop stays on the compositor. */
const TWINKLES = [
  {left: 64, top: 74},
  {left: 196, top: 210},
  {left: 150, top: 46},
];

interface StarState {
  linked: number;
  hint: boolean;
}

/** Sky colors of the illustration, not interface colors. */
const STAR = 'oklch(0.96 0.03 95)';

function SkyChart({linked, hint}: {linked: number; hint: boolean}) {
  const isComplete = linked >= LINKS;
  const next = FOX[Math.min(linked + 1, FOX.length - 1)];
  return (
    <svg className="mh-demo-art" viewBox="0 0 250 300" aria-hidden="true">
      <circle cx="125" cy="150" r="118" fill="oklch(0.26 0.05 265)" />
      <circle cx="125" cy="150" r="118" fill="none" stroke={STAR} strokeOpacity="0.18" strokeDasharray="2 5" />
      <circle cx="125" cy="150" r="80" fill="none" stroke={STAR} strokeOpacity="0.08" />
      {FIELD.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={STAR} opacity="0.55" />
      ))}
      <path
        d="M34 176 C54 140 88 116 124 128 C142 134 150 112 152 98 L164 74 L170 100 C188 102 206 120 200 152 C196 174 166 186 136 182 C104 178 76 194 46 200 C30 202 26 188 34 176 Z"
        fill={STAR}
        opacity={isComplete ? 0.14 : 0}
        className="mh-demo-star-fox"
      />
      {FOX.slice(0, linked + 1).map(([x, y], i) =>
        i === 0 ? null : (
          <line
            key={i}
            x1={FOX[i - 1][0]}
            y1={FOX[i - 1][1]}
            x2={x}
            y2={y}
            stroke={STAR}
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.85"
          />
        ),
      )}
      {FOX.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i <= linked ? 4.2 : 3} fill={STAR} />
      ))}
      {hint && !isComplete && (
        <circle cx={next[0]} cy={next[1]} r="10" fill="none" stroke="oklch(0.85 0.12 85)" strokeWidth="2" />
      )}
    </svg>
  );
}

function StarTrailDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const {theme} = useGalleryEnvironment();
  const [state, setState] = useDemoState<StarState>(() => ({linked: 2, hint: false}));
  const isComplete = state.linked >= LINKS;

  return (
    <Theme theme={theme} mode="dark">
      <div className="mh-demo mh-demo-night">
        <div className="mh-demo-star-sky">
          <SkyChart linked={state.linked} hint={state.hint} />
          {TWINKLES.map((t, i) => (
            <span
              key={i}
              className="mh-demo-twinkle"
              style={{left: t.left, top: t.top}}
              data-gallery-loop="twinkle"
              aria-hidden="true"
            />
          ))}
        </div>
        <DemoCard className="mh-demo-panel mh-demo-star-panel">
          <div className="mh-demo-stack-tight">
            <Heading level={2} accessibilityLevel={3} weight="bold">{isId ? 'Rasi Rubah' : 'The Fox'}</Heading>
            <Text size="xsm" color="secondary">
              {isComplete
                ? isId
                  ? 'Rasi lengkap. Rubahnya muncul.'
                  : 'Complete. The fox appears.'
                : isId
                  ? 'Hubungkan bintang sesuai urutan.'
                  : 'Join the stars in order.'}
            </Text>
          </div>
          <div className="mh-demo-row mh-demo-between">
            <Badge
              variant={isComplete ? 'success' : 'neutral'}
              label={isId ? `${state.linked} dari ${LINKS} garis` : `${state.linked} of ${LINKS} lines`}
            />
          </div>
          <ProgressBar
            label={isId ? 'Kemajuan rasi' : 'Constellation progress'}
            isLabelHidden
            value={state.linked}
            max={LINKS}
          />
          <div className="mh-demo-star-actions">
            <Button
              variant="primary"
              size="sm"
              width="100%"
              label={isId ? 'Sambung' : 'Link a star'}
              icon={<Sparkles size={14} />}
              isDisabled={isComplete}
              onClick={() => setState(s => ({linked: Math.min(LINKS, s.linked + 1), hint: false}))}
            />
            <Button
              variant="ghost"
              size="sm"
              width="100%"
              label={state.hint ? (isId ? 'Tutup petunjuk' : 'Hide hint') : isId ? 'Petunjuk' : 'Hint'}
              icon={state.hint ? undefined : <Lightbulb size={14} />}
              isDisabled={isComplete}
              onClick={() => setState(s => ({...s, hint: !s.hint}))}
            />
          </div>
        </DemoCard>
      </div>
    </Theme>
  );
}

export const starTrail: GalleryDemoDefinition = {
  id: 'star-trail',
  collection: 'lifestyle',
  title: {id: 'Jejak bintang', en: 'Star trail'},
  subtitle: {id: 'Hubungkan rasi bintang', en: 'Join a constellation'},
  idea: {
    id: 'Aplikasi pengamat langit untuk menghubungkan bintang sebuah rasi sampai gambarnya muncul',
    en: 'A stargazing app for joining the stars of a constellation until its picture appears',
  },
  components: ['progress-bar', 'button', 'badge', 'card'],
  loops: [
    {
      target: 'twinkle',
      duration: 3200,
      stagger: 900,
      easing: 'ease-in-out',
      keyframes: [
        {transform: 'scale(1)', opacity: 1},
        {transform: 'scale(0.6)', opacity: 0.35},
        {transform: 'scale(1)', opacity: 1},
      ],
    },
  ],
  Demo: StarTrailDemo,
};
