import React, {useId} from 'react';
import {Badge, RadioList, RadioListItem, Slider, Text} from '@astryxdesign/core';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

type ViewpointId = 'market' | 'hotel' | 'tower';

interface SunsetState {
  viewpoint: ViewpointId;
  /** Position in the evening, 0 (17:40) to 100 (18:40). */
  time: number;
}

/** Fictional rooftops: `x`/`y` place the pin, `horizon` is where buildings block the sun. */
const VIEWPOINTS: Record<ViewpointId, {x: number; y: number; horizon: number; label: {id: string; en: string}}> = {
  market: {x: 214, y: 236, horizon: 176, label: {id: 'Pasar', en: 'Market'}},
  hotel: {x: 150, y: 206, horizon: 206, label: {id: 'Hotel Kenari', en: 'Kenari Hotel'}},
  tower: {x: 70, y: 150, horizon: 238, label: {id: 'Menara', en: 'Lookout'}},
};

const START_MINUTES = 17 * 60 + 40;

const sunY = (time: number) => 104 + time * 1.42;
const sunX = (time: number) => 96 + time * 0.9;
const clock = (time: number) => {
  const minutes = START_MINUTES + Math.round(time * 0.6);
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;
};
/** Last moment the sun clears this viewpoint's skyline. */
const lastVisible = (horizon: number) => Math.min(100, Math.max(0, (horizon - 14 - 104) / 1.42));

function SunsetScene({time, viewpoint}: {time: number; viewpoint: ViewpointId}) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg className="mh-demo-art" viewBox="0 0 440 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="oklch(0.56 0.11 285)" />
          <stop offset="55%" stopColor="oklch(0.78 0.13 40)" />
          <stop offset="100%" stopColor="oklch(0.9 0.09 85)" />
        </linearGradient>
        <radialGradient id={`${uid}-glow`}>
          <stop offset="0%" stopColor="oklch(0.96 0.08 90)" stopOpacity="0.9" />
          <stop offset="100%" stopColor="oklch(0.96 0.08 90)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="440" height="300" fill={`url(#${uid}-sky)`} />
      <circle cx={sunX(time)} cy={sunY(time)} r="46" fill={`url(#${uid}-glow)`} />
      <circle cx={sunX(time)} cy={sunY(time)} r="17" fill="oklch(0.95 0.1 92)" />
      {/* Far skyline */}
      <path
        d="M0 214 H26 V188 H48 V200 H66 V170 H90 V196 H112 V184 H132 V204 H160 V178 H186 V198 H214 V190 H240 V300 H0 Z"
        fill="oklch(0.6 0.08 320)"
        opacity="0.7"
      />
      {/* Near skyline with the three rooftops */}
      <path
        d="M0 300 V244 H40 V150 H62 V140 H78 V150 H100 V230 H124 V206 H178 V248 H196 V236 H236 V300 Z"
        fill="oklch(0.38 0.07 310)"
      />
      <rect x="0" y="262" width="440" height="38" fill="oklch(0.3 0.06 300)" />
      {(Object.keys(VIEWPOINTS) as ViewpointId[]).map(id => {
        const v = VIEWPOINTS[id];
        const isActive = id === viewpoint;
        return (
          <g key={id}>
            <circle
              cx={v.x}
              cy={v.y - 8}
              r={isActive ? 7 : 5}
              style={{fill: isActive ? 'var(--color-accent)' : 'oklch(0.96 0.02 80)'}}
            />
            <path d={`M${v.x - 3} ${v.y - 4} L${v.x} ${v.y} L${v.x + 3} ${v.y - 4} Z`} style={{fill: isActive ? 'var(--color-accent)' : 'oklch(0.96 0.02 80)'}} />
          </g>
        );
      })}
      {/* Birds */}
      <path d="M300 66 q6 -6 12 0 q6 -6 12 0" fill="none" stroke="oklch(0.35 0.05 300)" strokeWidth="2" strokeLinecap="round" />
      <path d="M332 84 q4 -4 8 0 q4 -4 8 0" fill="none" stroke="oklch(0.35 0.05 300)" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function SunsetViewpointsDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<SunsetState>(() => ({viewpoint: 'hotel', time: 30}));
  const view = VIEWPOINTS[state.viewpoint];
  const until = lastVisible(view.horizon);
  const isVisible = state.time <= until;

  return (
    <div className="mh-demo">
      <SunsetScene time={state.time} viewpoint={state.viewpoint} />
      <span className="mh-demo-sunset-cloud" data-gallery-loop="cloud" aria-hidden="true" />
      <div className="mh-demo-panel mh-demo-sunset-panel">
        <div className="mh-demo-stack-tight">
          <Text weight="bold">{isId ? 'Bingkai senja' : 'Frame the sunset'}</Text>
          <Text size="xsm" color="secondary">
            {isId ? `Terlihat sampai ${clock(until)}` : `Visible until ${clock(until)}`}
          </Text>
        </div>
        <RadioList
          label={isId ? 'Titik pandang' : 'Viewpoint'}
          isLabelHidden
          size="sm"
          value={state.viewpoint}
          onChange={value => setState(s => ({...s, viewpoint: value as ViewpointId}))}
        >
          {(Object.keys(VIEWPOINTS) as ViewpointId[]).map(id => (
            <RadioListItem key={id} value={id} label={VIEWPOINTS[id].label[lang]} />
          ))}
        </RadioList>
        <div className="mh-demo-row mh-demo-between">
          <Text size="sm" weight="semibold" hasTabularNumbers>
            {clock(state.time)}
          </Text>
          <Badge
            variant={isVisible ? 'success' : 'warning'}
            label={isVisible ? (isId ? 'Matahari tampak' : 'Sun in view') : isId ? 'Terhalang' : 'Blocked'}
          />
        </div>
        <Slider
          label={isId ? 'Waktu sore' : 'Evening time'}
          isLabelHidden
          min={0}
          max={100}
          valueDisplay="none"
          formatValue={clock}
          value={state.time}
          onChange={(time: number) => setState(s => ({...s, time}))}
        />
      </div>
    </div>
  );
}

export const sunsetViewpoints: GalleryDemoDefinition = {
  id: 'sunset-viewpoints',
  collection: 'travel',
  title: {id: 'Bingkai senja', en: 'Sunset viewpoints'},
  subtitle: {id: 'Atap terbaik untuk matahari terbenam', en: 'The best rooftop for the sunset'},
  idea: {
    id: 'Panduan kota yang menunjukkan dari atap mana matahari terbenam masih terlihat pada jam tertentu',
    en: 'A city guide that shows from which rooftop the sunset is still visible at a given time',
  },
  components: ['radio-list', 'slider', 'badge', 'card'],
  loops: [
    {
      target: 'cloud',
      duration: 9000,
      easing: 'ease-in-out',
      keyframes: [
        {transform: 'translate3d(0, 0, 0)'},
        {transform: 'translate3d(28px, 0, 0)'},
        {transform: 'translate3d(0, 0, 0)'},
      ],
    },
  ],
  Demo: SunsetViewpointsDemo,
};
