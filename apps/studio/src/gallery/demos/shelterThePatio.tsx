import React, {useId} from 'react';
import {
  Heading,
  SegmentedControl,
  SegmentedControlItem,
  Slider,
  StatusDot,
  Text,
} from '@astryxdesign/core';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

const winds = [4, 15, 42];
function ShelterThePatioDemo({lang}: GalleryDemoProps) {
  const id = lang === 'id',
    u = useId();
  const [s, set] = useDemoState(() => ({weather: '0', preferred: 75}));
  const speed = winds[Number(s.weather)];
  const gust = s.weather === '2';
  const extension = gust ? 0 : s.preferred;
  const depth = extension / 100;
  const edgeY = 9 + 38 * depth;
  const edgeX = 53 - 32 * depth;
  const stripe = (258 + 64 * depth) / 12;
  const detail = gust
    ? id
      ? 'Angin kencang, kanopi ditutup.'
      : 'High wind closed the awning.'
    : id
      ? `Kanopi terbuka ${extension}%`
      : `Awning open ${extension}%`;
  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard padding={0} className="mh-demo-sheet mh-demo-loggia-view">
        <div className="mh-demo-loggia-scene" data-storm={gust}>
          <svg viewBox="0 0 440 150" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id={u + 'sky'} x2="0" y2="1">
                <stop stopColor="var(--zenith)" />
                <stop offset=".7" stopColor="var(--skyline)" />
              </linearGradient>
              <linearGradient id={u + 'floor'} x2=".4" y2="1">
                <stop stopColor="#b65542" />
                <stop offset="1" stopColor="#e79b6c" />
              </linearGradient>
              <linearGradient id={u + 'shade'} x2="0" y2="1">
                <stop stopColor="#63232e" stopOpacity=".44" />
                <stop offset=".43" stopColor="#fff2c5" stopOpacity=".07" />
                <stop offset="1" stopColor="#c44c28" stopOpacity=".23" />
              </linearGradient>
              <g id={u + 'plant'}>
                {[-61, -32, 3, 34, 65].map((a, i) => (
                  <path
                    key={i}
                    transform={`rotate(${a})`}
                    d="M0 0Q-11-17 1-31Q12-13 0 0"
                    fill={i % 2 ? '#41866c' : '#1b594b'}
                    stroke="#91b474"
                    strokeWidth=".8"
                  />
                ))}
                <path d="M-14 0H14L10 18H-10Z" fill="#f4c273" stroke="#894936" />
                <rect x="-16" y="-2" width="32" height="5" rx="2" fill="#ffe4a6" />
              </g>
            </defs>
            <rect width="440" height="150" fill={`url(#${u}sky)`} />
            <circle cx="359" cy="30" r="17" fill="var(--sun)" opacity={gust ? 0.25 : 1} />
            <path d="M0 80Q120 2 245 71Q318 30 440 61V122H0Z" fill="var(--ridge)" />
            {Array.from({length: 16}, (_, i) => (
              <g key={i} transform={`translate(${i * 30 - 9} ${70 + ((i * 19) % 21)})`}>
                <rect width="29" height="31" fill={i % 3 ? 'var(--stone)' : 'var(--roof)'} />
                <path d="M-3 1L13-10 31 1Z" fill="var(--roof)" />
                <path d="M5 8h5m7 0h6M5 17h5m7 0h6" stroke="var(--window)" strokeWidth="5" />
              </g>
            ))}
            <path d="M0 103H440V150H0Z" fill={`url(#${u}floor)`} />
            <g stroke="#ffcea0" opacity=".52">
              {[109, 119, 133, 149].map((v) => (
                <path key={v} d={`M0 ${v}H440`} />
              ))}
              {Array.from({length: 16}, (_, i) => (
                <path key={i} d={`M${i * 32} 103L${i * 52 - 153} 150`} />
              ))}
            </g>
            <g stroke="#473f41">
              {Array.from({length: 24}, (_, i) => (
                <path key={i} d={`M${i * 19} 73v30`} strokeWidth="2" />
              ))}
              <path d="M0 72H440M0 101H440" strokeWidth="4" />
            </g>
            <path
              d={`M0 104H283L${259 + depth * 88} ${104 + depth * 57}H0Z`}
              fill="#3b283b"
              opacity=".38"
            />
            <ellipse cx="185" cy="131" rx="95" ry="8" fill="#512e38" opacity=".25" />
            {[-1, 1].map((d) => (
              <g transform={`translate(${184 + d * 62} 102) scale(${d} 1)`} key={d}>
                <path d="M-17 26L13-15M14 27L-13 0H11" stroke="#543d38" strokeWidth="4" fill="none" />
                <path
                  d="M-17-1H10L14-22"
                  stroke="#fbdfa6"
                  strokeWidth="7"
                  strokeLinejoin="round"
                  fill="none"
                />
                <path d="M12-5L14-18" stroke="#d16340" strokeWidth="6" />
              </g>
            ))}
            <path d="M184 99V129M168 132H200" stroke="#55342c" strokeWidth="5" strokeLinecap="round" />
            <ellipse cx="184" cy="96" rx="35" ry="7" fill="#633d2f" />
            <ellipse cx="184" cy="93" rx="35" ry="7" fill="#ffda96" />
            <path d="M169 81h11v12h-11Z" fill="#fff8db" />
            <circle cx="180" cy="87" r="4" stroke="#fff8db" strokeWidth="2" fill="none" />
            <use href={'#' + u + 'plant'} transform="translate(198 85) scale(.43)" />
            <use href={'#' + u + 'plant'} transform="translate(49 108) scale(1.45)" />
            <use href={'#' + u + 'plant'} transform="translate(345 108)" />
            <path d="M398 9V100" stroke="#4b4a51" strokeWidth="3" />
            <circle cx="398" cy="10" r="3.5" fill="#843831" />
            <g transform={`translate(398 19) rotate(${gust ? 1 : s.weather === '1' ? -22 : -57})`}>
              <path d="M0 -8L-36 -4V4L0 8Z" fill="#fff7d5" />
              <path d="M-5 -7V7M-17 -6V6M-30 -4V4" stroke="#d35536" strokeWidth="6" />
            </g>
            {Array.from({length: 12}, (_, i) => {
              const a = 53 + i * 21.5,
                b = edgeX + i * stripe;
              return (
                <g key={i} fill={i % 2 ? '#ffeac0' : '#cf573b'}>
                  <path d={`M${a} 3h21.7L${b + stripe + 0.4} ${edgeY}H${b}Z`} />
                  <path d={`M${b} ${edgeY}h${stripe}v5q${-stripe / 2} 10 ${-stripe} 0Z`} />
                </g>
              );
            })}
            <path d={`M53 3H311L${364 - edgeX} ${edgeY}H${edgeX}Z`} fill={`url(#${u}shade)`} />
            <path d="M51 3H313" stroke="#753727" strokeWidth="6" strokeLinecap="round" />
          </svg>
          <span className="mh-demo-loggia-basket" data-gallery-loop="swing" aria-hidden="true">
            <svg viewBox="0 0 50 78">
              <path d="M8 47L25 0 41 47" stroke="#653d2d" strokeWidth="1.5" fill="none" />
              <path d="M8 45H42Q40 68 25 68T8 45" fill="#b75a35" />
              <path d="M6 46H44M12 55H38" stroke="#f1b274" strokeWidth="4" />
              {[-1, 1].map((d) => (
                <g transform={`translate(25 43) scale(${d} 1)`} key={d}>
                  <path d="M0 0Q20-15 21 23Q8 22 12 6Q3 5 0 0" fill="#2d7254" />
                  <path d="M0 0Q-5-20 11-21Q15-8 0 0" fill="#679458" />
                </g>
              ))}
            </svg>
          </span>
        </div>
        <div className="mh-demo-loggia-controls">
          <div className="mh-demo-row mh-demo-between">
            <Heading level={2} accessibilityLevel={3} weight="bold">
              {id ? 'Kanopi' : 'Awning'}
            </Heading>
            <SegmentedControl
              size="sm"
              label={id ? 'Angin' : 'Wind'}
              value={s.weather}
              onChange={(weather) => set({...s, weather})}
            >
              <SegmentedControlItem value="0" label={id ? 'Tenang' : 'Calm'} />
              <SegmentedControlItem value="1" label={id ? 'Sepoi' : 'Breeze'} />
              <SegmentedControlItem value="2" label={id ? 'Kencang' : 'Gusts'} />
            </SegmentedControl>
          </div>
          <Slider
            label={id ? 'Bukaan pilihan' : 'Preferred opening'}
            min={0}
            max={100}
            step={5}
            valueDisplay="text"
            formatValue={(v) => v + '%'}
            value={s.preferred}
            onChange={(preferred: number) => set({...s, preferred})}
          />
          <div className="mh-demo-row" aria-live="polite">
            <StatusDot variant={gust ? 'warning' : 'success'} label={id ? 'Angin' : 'Wind'} />
            <Text size="sm" hasTabularNumbers>
              {speed} {id ? 'km/jam' : 'km/h'} · {detail}
            </Text>
          </div>
        </div>
      </DemoCard>
    </div>
  );
}

export const shelterThePatio: GalleryDemoDefinition = {
  id: 'shelter-the-patio',
  collection: 'home',
  title: {id: 'Lindungi teras', en: 'Shelter the patio'},
  subtitle: {
    id: 'Atur bukaan kanopi dan simulasikan angin kencang',
    en: 'Set the awning and simulate strong winds',
  },
  idea: {
    id: 'Buat simulasi kanopi otomatis yang menyimpan pilihan bukaan dan menutup saat angin kencang.',
    en: 'Simulate a retractable awning that remembers its preferred extension during high winds.',
  },
  components: ['card', 'heading', 'segmented-control', 'slider', 'status-dot', 'text'],
  loops: [
    {
      target: 'swing',
      duration: 4100,
      keyframes: [
        {transform: 'rotate(-3deg)'},
        {transform: 'rotate(4deg)'},
        {transform: 'rotate(-3deg)'},
      ],
    },
  ],
  Demo: ShelterThePatioDemo,
};
