import React, {useId} from 'react';
import {
  Badge,
  Button,
  ClickableCard,
  Heading,
  SegmentedControl,
  SegmentedControlItem,
  Text,
} from '@astryxdesign/core';
import {Ticket, Pencil} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

const parts = [
  {id: 'Roda', en: 'Wheel', x: 42, y: 119, issues: {id: ['Bocor', 'Goyang'], en: ['Flat', 'Wobble']}},
  {id: 'Rantai', en: 'Chain', x: 91, y: 129, issues: {id: ['Kendur', 'Macet'], en: ['Loose', 'Stuck']}},
  {id: 'Rem', en: 'Brakes', x: 142, y: 92, issues: {id: ['Berisik', 'Lemah'], en: ['Noisy', 'Weak']}},
];
function BookABikeRepairDemo({lang}: GalleryDemoProps) {
  const id = lang === 'id';
  const u = useId();
  const [s, set] = useDemoState(() => ({part: 0, symptom: '', ticket: false}));
  const part = parts[s.part];
  const color = (i: number) => (s.part === i ? 'var(--hot)' : 'var(--graphite)');
  const summary = part.issues[lang][Number(s.symptom)];
  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-spoke-card" padding={0}>
        <div className="mh-demo-spoke-art">
          <svg viewBox="0 0 200 208" aria-hidden="true">
            <defs>
              <pattern id={u} width="9" height="9" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r=".8" fill="var(--graphite)" opacity=".26" />
              </pattern>
              <linearGradient id={u + 'frame'} x2="0" y2="1">
                <stop stopColor="#48b0a5" />
                <stop offset="1" stopColor="#146568" />
              </linearGradient>
            </defs>
            <rect width="200" height="208" fill={`url(#${u})`} />
            <ellipse cx="100" cy="155" rx="90" ry="5" fill="#805b49" opacity=".18" />
            {[42, 159].map((x, k) => (
              <g key={x} transform={`translate(${x} 119)`}>
                <circle r="34" stroke={k ? 'var(--graphite)' : color(0)} strokeWidth="5" fill="none" />
                <circle r="30" stroke="var(--graphite)" opacity=".65" fill="none" />
                {Array.from({length: 10}, (_, i) => (
                  <path
                    key={i}
                    d="M0-30V30"
                    transform={`rotate(${i * 18})`}
                    stroke="var(--graphite)"
                    opacity=".52"
                    strokeWidth=".8"
                  />
                ))}
                <circle r="5" fill="#d8ae77" stroke="var(--graphite)" strokeWidth="2" />
              </g>
            ))}
            <g strokeLinejoin="round" strokeLinecap="round" fill="none">
              <path
                d="M42 119L73 76H136L91 124 42 119M69 64L91 124M130 60L159 119"
                stroke={`url(#${u}frame)`}
                strokeWidth="5"
              />
              <path d="M42 118L73 75H135M131 61L158 118" stroke="#94e1cf" strokeWidth="1.4" />
              <path
                d="M60 63L77 62M130 61L128 54H146Q157 58 149 66H142"
                stroke="var(--graphite)"
                strokeWidth="4"
              />
              <path d="M58 61Q68 57 79 62" stroke="#ad6640" strokeWidth="6" />
              <path
                d="M148 65Q156 86 142 92M146 65Q60 47 55 89"
                stroke="var(--graphite)"
                strokeWidth="1.3"
              />
              <path d="M135 91L143 87 150 95" stroke={color(2)} strokeWidth="4" />
              <path
                d="M42 113L91 113A11 11 0 1 1 89 135L42 125A6 6 0 1 1 42 113Z"
                stroke={color(1)}
                strokeWidth="3"
              />
              <circle cx="91" cy="124" r="8" stroke={color(1)} strokeWidth="2" />
              <path d="M91 124L99 137h9" stroke="var(--graphite)" strokeWidth="3" />
              {parts.map((p, i) => (
                <g key={p.en}>
                  <path
                    d={['M42 119V44', 'M91 129V170', 'M142 92L162 73V44'][i]}
                    stroke={color(i)}
                    strokeWidth="1.4"
                    strokeDasharray="3 3"
                  />
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={s.part === i ? 8 : 5}
                    fill="var(--paper)"
                    stroke={color(i)}
                    strokeWidth="2.5"
                  />
                  <circle cx={p.x} cy={p.y} r="2.5" fill={color(i)} />
                </g>
              ))}
            </g>
          </svg>
          <span className="mh-demo-spoke-rim" data-gallery-loop="rim" aria-hidden="true" />
          {parts.map((p, i) => (
            <div
              key={p.en}
              className="mh-demo-spoke-pin"
              style={{left: [6, 55, 125][i], top: i === 1 ? 165 : 3}}
            >
              <ClickableCard
                padding={0}
                className="mh-demo-spoke-tile"
                variant="transparent"
                label={p[lang]}
                onClick={() => {
                  if (i !== s.part) set({part: i, symptom: '', ticket: false});
                }}
              >
                <span className="mh-demo-spoke-tag" data-chosen={i === s.part}>
                  {p[lang]}
                </span>
              </ClickableCard>
            </div>
          ))}
        </div>
        <div className="mh-demo-spoke-panel">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {id ? 'Bengkel' : 'Bike shop'}
          </Heading>
          <div className="mh-demo-stack-tight" aria-live="polite">
            <Text size="xsm" color="secondary">
              {s.ticket ? (id ? 'Tiket servis' : 'Service ticket') : id ? 'Komponen' : 'Part'}
            </Text>
            <Text size="lg" weight="bold">
              {s.ticket ? 'B–024' : part[lang]}
            </Text>
          </div>
          {s.ticket ? (
            <div className="mh-demo-stack-tight">
              <Text size="sm">
                {part[lang]} · {summary}
              </Text>
              <div>
                <Badge variant="success" label={id ? 'Tiket siap' : 'Ticket ready'} />
              </div>
            </div>
          ) : (
            <div className="mh-demo-stack-tight">
              <Text size="sm">{id ? 'Keluhan' : 'Symptom'}</Text>
              <SegmentedControl
                size="sm"
                label={id ? 'Keluhan' : 'Symptom'}
                value={s.symptom}
                onChange={(symptom) => set({...s, symptom})}
              >
                {part.issues[lang].map((v, i) => (
                  <SegmentedControlItem key={i} label={v} value={String(i)} />
                ))}
              </SegmentedControl>
            </div>
          )}
          <Button
            size="sm"
            variant={s.ticket ? 'secondary' : 'primary'}
            isDisabled={!s.symptom}
            label={s.ticket ? (id ? 'Ubah tiket' : 'Edit ticket') : id ? 'Buat tiket' : 'Create ticket'}
            icon={s.ticket ? <Pencil size={14} /> : <Ticket size={14} />}
            onClick={() => set({...s, ticket: !s.ticket})}
          />
        </div>
      </DemoCard>
    </div>
  );
}

export const bookABikeRepair: GalleryDemoDefinition = {
  id: 'book-a-bike-repair',
  collection: 'forms',
  title: {id: 'Pesan servis sepeda', en: 'Book a bike repair'},
  subtitle: {
    id: 'Pilih komponen dan keluhan untuk membuat tiket',
    en: 'Pick a part and symptom for a repair ticket',
  },
  idea: {
    id: 'Buat tiket servis sepeda dengan diagram komponen dan daftar keluhan yang sesuai.',
    en: 'Create a bicycle repair ticket with illustrated hotspots and symptoms specific to each part.',
  },
  components: ['card', 'heading', 'clickable-card', 'segmented-control', 'text', 'badge', 'button'],
  loops: [
    {
      target: 'rim',
      duration: 4800,
      easing: 'linear',
      keyframes: [{transform: 'rotate(0deg)'}, {transform: 'rotate(360deg)'}],
    },
  ],
  Demo: BookABikeRepairDemo,
};
