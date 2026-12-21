import React, {useId} from 'react';
import {
  Button,
  Heading,
  SegmentedControl,
  SegmentedControlItem,
  Grid,
  Text,
  ToggleButton,
} from '@astryxdesign/core';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

type State = {period: number; guess: number; stage: 'pick' | 'moved' | 'shown'};
function CompareOrbitalPeriodsDemo({lang}: GalleryDemoProps) {
  const id = lang === 'id';
  const u = useId();
  const [s, set] = useDemoState<State>(() => ({period: 3, guess: 0, stage: 'pick'}));
  const shown = s.stage === 'shown';
  const answer = 360 / s.period;
  const angle = ((shown ? answer : s.guess) * Math.PI) / 180;
  const targetX = 96 + 76 * Math.sin(angle),
    targetY = 94 - 76 * Math.cos(angle);
  const next = () =>
    set({
      ...s,
      stage: s.stage === 'pick' ? 'moved' : shown ? 'pick' : 'shown',
      guess: shown ? 0 : s.guess,
    });
  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard padding={0} className="mh-demo-sheet mh-demo-ellipse-card">
        <div className="mh-demo-ellipse-art">
          <svg viewBox="0 0 192 206" aria-hidden="true">
            <defs>
              <radialGradient id={u + 'glow'}>
                <stop stopColor="#ffc476" stopOpacity=".7" />
                <stop offset="1" stopColor="#f35c42" stopOpacity="0" />
              </radialGradient>
              <radialGradient id={u + 'sun'} cx=".3" cy=".25" r=".8">
                <stop stopColor="#fff8c8" />
                <stop offset=".58" stopColor="#ffc055" />
                <stop offset="1" stopColor="#e8663e" />
              </radialGradient>
              <radialGradient id={u + 'outer'} cx=".24" cy=".2" r=".85">
                <stop stopColor="#d8faff" />
                <stop offset=".55" stopColor="#58d6db" />
                <stop offset="1" stopColor="#236a97" />
              </radialGradient>
            </defs>
            {Array.from({length: 48}, (_, i) => (
              <circle
                key={i}
                cx={7 + ((i * 89) % 181)}
                cy={7 + ((i * 47) % 171)}
                r={i % 3 ? 0.66 : 1.15}
                opacity=".6"
                fill="#efebef"
              />
            ))}
            <g transform="translate(96 94)">
              <circle r="41" fill={`url(#${u}glow)`} />
              <circle r="18" fill={`url(#${u}sun)`} />
              <circle
                r="43"
                fill="none"
                stroke={s.stage === 'pick' ? '#db936f' : '#ffb778'}
                strokeWidth="1.6"
                strokeDasharray={s.stage === 'pick' ? '3 3' : undefined}
              />
              <circle r="76" fill="none" stroke="#759dbd" strokeWidth="1.6" />
              {Array.from({length: 12}, (_, i) => (
                <path key={i} d="M0 -73V-80" transform={`rotate(${30 * i})`} stroke="#bdd4e0" />
              ))}
              <path d="M27 -36l7 5-8 2M30 -74l8 7-10 1" fill="#f8eacf" />
            </g>
            {s.guess > 0 && (
              <>
                <path
                  d={`M96 18A76 76 0 0 1 ${targetX} ${targetY}`}
                  fill="none"
                  stroke="#77e0db"
                  strokeDasharray={shown ? undefined : '3 3'}
                  strokeWidth="2.5"
                />
                <circle
                  cx={targetX}
                  cy={targetY}
                  r="13"
                  fill="none"
                  stroke="#e5fbff"
                  strokeDasharray="3 3"
                />
              </>
            )}
            {shown && (
              <circle cx="96" cy="18" r="10" fill="none" stroke="#94c7d8" strokeDasharray="2 3" />
            )}
            <circle
              cx={shown ? targetX : 96}
              cy={shown ? targetY : 18}
              r="10"
              fill={`url(#${u}outer)`}
            />
            <g fontSize="11" fontWeight="700" fill="#f7faff">
              <circle cx="14" cy="190" r="4" fill="#ffb76d" />
              <text x="23" y="194">
                {id ? 'Dalam' : 'Inner'} · 1
              </text>
              <circle cx="106" cy="190" r="4" fill="#71e4e2" />
              <text x="115" y="194">
                {id ? 'Luar' : 'Outer'} · {s.period}
              </text>
            </g>
          </svg>
          <div className="mh-demo-ellipse-track" data-turn={s.stage !== 'pick'}>
            <svg viewBox="0 0 192 206" aria-hidden="true">
              <g transform="translate(96 94)">
                <circle cy="-43" r="9" fill={`url(#${u}sun)`} />
                <path d="M-7-40l13-6" stroke="#b0583d" strokeWidth="2" strokeLinecap="round" />
              </g>
            </svg>
            <i data-gallery-loop="satellite" className="mh-demo-ellipse-moon" />
          </div>
        </div>
        <div className="mh-demo-ellipse-panel">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {id ? 'Dua orbit' : 'Two orbits'}
          </Heading>
          <Text size="sm" color="secondary">
            {id ? 'Rasio periode' : 'Period ratio'}
          </Text>
          <SegmentedControl
            label={id ? 'Rasio' : 'Ratio'}
            size="sm"
            value={String(s.period)}
            onChange={(v) => set({period: Number(v), stage: 'pick', guess: 0})}
          >
            {[2, 3, 4].map((n) => (
              <SegmentedControlItem key={n} value={String(n)} label={`1:${n}`} />
            ))}
          </SegmentedControl>
          <div aria-live="polite" className="mh-demo-ellipse-copy">
            <Text size="sm" weight="semibold">
              {s.stage === 'pick'
                ? id
                  ? 'Planet luar maju berapa derajat?'
                  : 'How far will the outer planet move?'
                : shown
                  ? (s.guess === answer ? (id ? 'Tepat!' : 'Correct!') : id ? 'Hasil' : 'Result') +
                    ` 360° ÷ ${s.period} = ${answer}°`
                  : id
                    ? 'Planet dalam sudah satu putaran.'
                    : 'Inner planet completed one orbit.'}
            </Text>
          </div>
          {s.stage === 'pick' ? (
            <Grid columns={3} gap={1}>
              {[90, 120, 180].map((a) => (
                <ToggleButton
                  size="sm"
                  key={a}
                  label={a + '°'}
                  isPressed={s.guess === a}
                  onPressedChange={(on) => set({...s, guess: on ? a : 0})}
                />
              ))}
            </Grid>
          ) : (
            <Text size="sm">
              {id ? 'Tebakan' : 'Prediction'} · {s.guess}°
            </Text>
          )}
          <Button
            size="sm"
            variant={shown ? 'secondary' : 'primary'}
            label={
              shown
                ? id
                  ? 'Coba lagi'
                  : 'Try again'
                : s.stage === 'pick'
                  ? id
                    ? 'Jalankan'
                    : 'Advance'
                  : id
                    ? 'Lihat hasil'
                    : 'Reveal'
            }
            isDisabled={!s.guess}
            onClick={next}
          />
        </div>
      </DemoCard>
    </div>
  );
}

export const compareOrbitalPeriods: GalleryDemoDefinition = {
  id: 'compare-orbital-periods',
  collection: 'play',
  title: {id: 'Bandingkan periode orbit', en: 'Compare orbital periods'},
  subtitle: {
    id: 'Tebak posisi planet luar setelah satu putaran planet dalam',
    en: 'Predict the outer planet after one inner orbit',
  },
  idea: {
    id: 'Buat eksperimen orbit yang memperlihatkan perpindahan sudut dua planet dengan perbandingan periode sederhana.',
    en: 'Create a two-planet orbit experiment that reveals angular travel for simple period ratios.',
  },
  components: ['card', 'heading', 'segmented-control', 'text', 'grid', 'toggle-button', 'button'],
  loops: [
    {
      target: 'satellite',
      duration: 5800,
      easing: 'linear',
      keyframes: [{transform: 'rotate(0deg)'}, {transform: 'rotate(360deg)'}],
    },
  ],
  Demo: CompareOrbitalPeriodsDemo,
};
