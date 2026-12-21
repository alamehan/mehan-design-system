import React, {useId} from 'react';
import {
  Button,
  Divider,
  Heading,
  SegmentedControl,
  SegmentedControlItem,
  Slider,
  Text,
} from '@astryxdesign/core';
import {RotateCcw} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

const lengths = {short: 138, classic: 157, long: 175};
type Hem = keyof typeof lengths;
const sleevePath = (y: number) => `M-47 39Q-61 40 -65 69L-80 ${y}l24 4L-34 73Z`;
const bodyPath = (y: number) =>
  `M-17 24L-50 39Q-39 83 -40 108L-45 ${y - 4}Q-17 ${y + 4} -7 ${y - 1}L0 ${y - 9}Q6 ${y + 3} 17 ${y}L45 ${y - 4}L40 108Q39 83 50 39L17 24Z`;

function TailorAJacketDemo({lang}: GalleryDemoProps) {
  const u = useId();
  const id = lang === 'id';
  const [s, set] = useDemoState<{sleeve: number; hem: Hem}>(() => ({sleeve: 57, hem: 'classic'}));
  const y = 151 + (s.sleeve - 60) * 3;
  const hem = lengths[s.hem];
  const changed = y !== 151 || hem !== 157;
  const old = id ? 'Pola awal' : 'Original';
  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-atelier-card" padding={0}>
        <div className="mh-demo-atelier-pattern">
          <svg viewBox="0 0 180 210" aria-hidden="true">
            <defs>
              <linearGradient id={u + '-twill'} x2=".88" y2="1">
                <stop stopColor="#76afa6" />
                <stop offset=".53" stopColor="#327372" />
                <stop offset="1" stopColor="#1e494d" />
              </linearGradient>
              <linearGradient id={u + '-silk'}>
                <stop stopColor="#3c7d7d" />
                <stop offset="1" stopColor="#9ac0ad" />
              </linearGradient>
              <pattern id={u + '-grid'} width="10" height="10" patternUnits="userSpaceOnUse">
                <path d="M0 10V0H10" stroke="var(--grid)" strokeWidth=".7" fill="none" />
              </pattern>
              <pattern id={u + '-grain'} width="3" height="3" patternUnits="userSpaceOnUse">
                <path d="M0 3L3 0" stroke="#e9ffeb" strokeWidth=".6" opacity=".3" />
              </pattern>
            </defs>
            <rect width="180" height="210" rx="11" fill="var(--sheet)" />
            <rect width="180" height="210" rx="11" fill={`url(#${u}-grid)`} />
            <g transform="translate(90 2)" strokeLinejoin="round">
              <path
                d="M-5 12C-6 3 7 3 6 11Q6 14 0 17V23M-49 42L0 21 49 42"
                stroke="#aa7945"
                strokeWidth="2.5"
                fill="none"
              />
              <g stroke="#1b4449" strokeWidth="1.4" fill={`url(#${u}-twill)`}>
                {[1, -1].map((side) => (
                  <g key={side} transform={`scale(${side} 1)`}>
                    <path d={sleevePath(y)} />
                    <path
                      d={`M-77 ${y - 6}l21 4M-62 69L-74 ${y - 10}`}
                      stroke="#b9d4c6"
                      strokeDasharray="2 2"
                      fill="none"
                      strokeWidth=".9"
                    />
                    {[12, 18, 24].map((a) => (
                      <circle cx={-73 + a * 0.16} cy={y - a} r="1.8" key={a} fill="#ebba67" />
                    ))}
                  </g>
                ))}
                <path d={bodyPath(hem)} />
                <path d={bodyPath(hem)} fill={`url(#${u}-grain)`} />
                <path d="M-17 24L0 92 17 24Q0 17 -17 24" fill="#143f46" />
                <path d="M-12 28L0 77 12 28Q0 32 -12 28" fill="#fcf4d7" />
                {[-1, 1].map((side) => (
                  <g key={side} transform={`scale(${side} 1)`}>
                    <path d="M-13 20L-28 36 -19 42 -32 46 0 96Z" fill={`url(#${u}-silk)`} />
                    <path
                      d="M-14 26L-23 35 -16 44 -27 47 -3 89M-23 79L-19 108 -23 129M-41 46Q-26 77 -33 102L-38 129"
                      fill="none"
                      stroke="#c1dece"
                      strokeDasharray="2 2"
                      strokeWidth=".9"
                    />
                    <path d="M-37 114L-13 111 -12 119 -36 122Z" fill="#427b77" />
                  </g>
                ))}
                <path d="M23 68l14-3 1 5-14 3Z" fill="#c3e0c7" />
                <path
                  d={`M0 95V${hem - 10}M-39 ${hem - 9}Q-7 ${hem} -4 ${hem - 12}M4 ${hem - 12}Q7 ${hem} 39 ${hem - 9}`}
                  stroke="#cfdfbc"
                  fill="none"
                  strokeDasharray="2 2"
                  strokeWidth=".9"
                />
                {[99, 116].map((c) => (
                  <circle key={c} cx="3" cy={c} r="3.3" fill="#e5b56b" />
                ))}
              </g>
              {changed && (
                <g stroke="var(--ghost)" strokeWidth="1.65" strokeDasharray="4 3" fill="none">
                  {hem !== 157 && <path d={bodyPath(157)} />}
                  {y !== 151 &&
                    [1, -1].map((side) => (
                      <path key={side} transform={`scale(${side} 1)`} d={sleevePath(151)} />
                    ))}
                </g>
              )}
              <path d="M-85 41V151M-88 41H-81M-88 151H-81" stroke="var(--ghost)" />
            </g>
            <path
              d="M142 108C194 100 180 149 151 162Q120 179 106 189"
              stroke="#8c551e"
              fill="none"
              strokeWidth="14"
            />
            <path
              d="M142 108C194 100 180 149 151 162Q120 179 106 189"
              stroke="#ffcf6a"
              fill="none"
              strokeWidth="12"
            />
            <path
              d="M142 108C194 100 180 149 151 162Q120 179 106 189"
              stroke="#71451f"
              strokeDasharray="1 4"
              fill="none"
              strokeWidth="6"
            />
          </svg>
          <span className="mh-demo-atelier-tape" data-gallery-loop="tape" aria-hidden="true">
            <svg viewBox="0 0 90 25">
              <path d="M87 7Q64 25 5 10" fill="none" stroke="#875426" strokeWidth="14" />
              <path d="M87 7Q64 25 5 10" fill="none" stroke="#ffcf6a" strokeWidth="12" />
              <path
                d="M87 7Q64 25 5 10"
                fill="none"
                stroke="#824421"
                strokeWidth="6"
                strokeDasharray="1 4"
              />
              <path d="M8 4L5 16" stroke="#886236" strokeWidth="6" />
            </svg>
          </span>
        </div>
        <div className="mh-demo-atelier-panel">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {id ? 'Pola jas' : 'Jacket cut'}
          </Heading>
          <Slider
            label={id ? 'Lengan' : 'Sleeve'}
            min={54}
            max={66}
            step={1}
            valueDisplay="text"
            formatValue={(v) => `${v} cm`}
            value={s.sleeve}
            onChange={(sleeve: number) => set({...s, sleeve})}
          />
          <SegmentedControl
            label={id ? 'Kelim' : 'Hem'}
            size="sm"
            value={s.hem}
            onChange={(v) => set({...s, hem: v as Hem})}
          >
            <SegmentedControlItem value="short" label={id ? 'Pendek' : 'Short'} />
            <SegmentedControlItem value="classic" label={id ? 'Pas' : 'Mid'} />
            <SegmentedControlItem value="long" label={id ? 'Panjang' : 'Long'} />
          </SegmentedControl>
          <Divider variant="subtle" />
          <div className="mh-demo-row" aria-live="polite">
            <i className="mh-demo-atelier-key" />
            <Text size="xsm">{old} · 60 cm</Text>
          </div>
          <Button
            size="sm"
            variant="secondary"
            icon={<RotateCcw size={14} />}
            label={id ? 'Pulihkan pola' : 'Restore pattern'}
            isDisabled={!changed}
            onClick={() => set({hem: 'classic', sleeve: 60})}
          />
        </div>
      </DemoCard>
    </div>
  );
}

export const tailorAJacket: GalleryDemoDefinition = {
  id: 'tailor-a-jacket',
  collection: 'commerce',
  title: {id: 'Sesuaikan jas', en: 'Tailor a jacket'},
  subtitle: {
    id: 'Bandingkan ukuran baru dengan pola awal',
    en: 'Compare your cut with the original pattern',
  },
  idea: {
    id: 'Buat pratinjau pola jas yang menyesuaikan panjang lengan dan kelim sambil mempertahankan garis pola awal.',
    en: 'Make a jacket pattern editor that adjusts sleeves and hems over the original outline.',
  },
  components: ['card', 'heading', 'button', 'text', 'slider', 'segmented-control', 'divider'],
  loops: [
    {
      target: 'tape',
      duration: 3900,
      keyframes: [
        {transform: 'rotate(0deg)'},
        {transform: 'rotate(-9deg)'},
        {transform: 'rotate(0deg)'},
      ],
    },
  ],
  Demo: TailorAJacketDemo,
};
