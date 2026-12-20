import React, {useId} from 'react';
import {Badge, Heading, SegmentedControl, SegmentedControlItem, Text, Token} from '@astryxdesign/core';
import {ChoiceTiles} from '@mehan/astryx';
import {Footprints} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

type Destination = 'harbor' | 'park';
type Preference = 'fastest' | 'fewest' | 'stepFree';
type Segment = 'a1' | 'a2' | 'link' | 'b2' | 'b3' | 'walkPark' | 'walkHarbor';

/** A seaside line from the market to the park and the ferry landing. */
const STATIONS = {
  market: {x: 41, y: 71},
  junctionA: {x: 137, y: 71},
  junctionB: {x: 171, y: 71},
  east: {x: 254, y: 91},
  park: {x: 231, y: 44},
  harbor: {x: 320, y: 70},
} as const;

const SEGMENTS: Record<Segment, {path: string; kind: 'a' | 'b' | 'walk'}> = {
  a1: {path: 'M41 71H137', kind: 'a'},
  a2: {path: 'M137 71Q144 91 166 91H254', kind: 'a'},
  link: {path: 'M137 71H171', kind: 'walk'},
  b2: {path: 'M171 71Q185 44 207 44H231', kind: 'b'},
  b3: {path: 'M231 44H261Q276 44 288 58T320 70', kind: 'b'},
  walkPark: {path: 'M254 91L231 44', kind: 'walk'},
  walkHarbor: {path: 'M254 91L320 70', kind: 'walk'},
};

interface Route {
  minutes: number;
  transfers: number;
  stairs: boolean;
  segments: readonly Segment[];
}

/** Every route starts at the market station; the three preferences can agree. */
export const ROUTES: Record<Destination, Record<Preference, Route>> = {
  harbor: {
    fastest: {minutes: 16, transfers: 1, stairs: true, segments: ['a1', 'link', 'b2', 'b3']},
    fewest: {minutes: 21, transfers: 0, stairs: true, segments: ['a1', 'a2', 'walkHarbor']},
    stepFree: {minutes: 20, transfers: 1, stairs: false, segments: ['a1', 'link', 'b2', 'b3']},
  },
  park: {
    fastest: {minutes: 11, transfers: 1, stairs: true, segments: ['a1', 'link', 'b2']},
    fewest: {minutes: 17, transfers: 0, stairs: false, segments: ['a1', 'a2', 'walkPark']},
    stepFree: {minutes: 17, transfers: 0, stairs: false, segments: ['a1', 'a2', 'walkPark']},
  },
};

const NAMES = {
  market: {id: 'Pasar', en: 'Market'},
  harbor: {id: 'Dermaga', en: 'Harbor'},
  park: {id: 'Taman', en: 'Park'},
} as const;

/** The lines a route rides, in order, with a walk where it has one. */
export function rides(route: Route) {
  const legs: Array<'a' | 'b' | 'walk'> = [];
  for (const id of route.segments) {
    const kind = id === 'link' ? null : SEGMENTS[id].kind;
    if (kind && legs[legs.length - 1] !== kind) legs.push(kind);
  }
  return legs;
}

interface MetroState {
  destination: Destination;
  preference: Preference;
}

function Waterfront() {
  const id = useId().replace(/:/g, '');
  return (
    <g className="mh-demo-metro-city">
      <defs>
        <linearGradient id={`${id}-water`} x2=".8" y2="1">
          <stop stopColor="#99f3d9" /><stop offset="1" stopColor="#298fc1" />
        </linearGradient>
        <linearGradient id={`${id}-land`} x2="1" y2=".65">
          <stop stopColor="#fff1c2" /><stop offset="1" stopColor="#edcb94" />
        </linearGradient>
        <g id={`${id}-tree`}>
          <ellipse cx="4" cy="4" rx="8" ry="5" fill="#14684a" opacity=".36" />
          <circle r="7" fill="#288456" /><circle cx="-2" cy="-2" r="5.4" fill="#70bf58" />
          <circle cx="-3" cy="-4" r="2.5" fill="#b5db6c" />
        </g>
      </defs>
      <rect width="388" height="120" fill={`url(#${id}-water)`} />
      {Array.from({length: 22}, (_, i) => (
        <path key={i} d={`M${303 + i * 31 % 86} ${4 + i * 23 % 111}h${5 + i % 7}`} stroke="#f1ffdf" strokeWidth="1.6" opacity=".62" />
      ))}
      <path d="M0 0H303Q286 32 307 58Q311 79 275 104L270 120H0Z" fill={`url(#${id}-land)`} stroke="#fffbdf" strokeWidth="5" />
      <path d="M286 70H333M330 57V85" stroke="#995030" strokeWidth="10" />
      <path d="M286 68H333M330 55V83" stroke="#e59051" strokeWidth="8" />
      <path d="M0 71H180L205 120M70 0V120M15 6H173M115 0V120M0 91H275M176 0L132 115" fill="none" stroke="#fff8dd" strokeWidth="7" />
      <path d="M180 -3H268L274 30L255 66H196L170 49Z" fill="#91d266" />
      <path d="M177 38L231 12L250 57" stroke="#e0ea9c" strokeWidth="5" fill="none" />
      {[[4, 54, 19, 30], [32, 51, 20, 28], [80, 54, 23, 37], [122, 42, 19, 32], [148, 25, 13, 22],
        [272, 26, 15, 23], [6, 116, 29, 24], [45, 122, 17, 26], [78, 115, 20, 30], [123, 121, 19, 22]].map(([x,y,w,h], i) => (
        <g key={x} transform={`translate(${x} ${y - h})`}>
          <path d={`M0 0L9 7H${w+9}V${h+7}H9L0 ${h}Z`} fill="#8e6049" opacity=".28" />
          <rect width={w} height={h} fill={i % 2 ? '#ce7548' : '#5183a7'} />
          <rect width={w - 5} height={h} fill={i % 2 ? '#ffb967' : '#9dc9dd'} />
          {[9,16,23].filter(v=>v<h).map(v=><path key={v} d={`M2 ${v}H${w-7}`} className="mh-demo-metro-windows" strokeWidth="3" strokeDasharray="3 2" />)}
          <rect width={w} height="6" fill="#fff9e7" />
          {i < 2 && <path d={`M-2 ${h-4}H${w+2}`} stroke="#d4333f" strokeWidth="9" strokeDasharray="4 3" />}
        </g>
      ))}
      {[[11,79],[64,58],[100,82],[144,44],[170,38],[180,20],[192,9],[253,13],[258,26],[203,58],[281,47],[274,57],[220,105],[235,108],[114,94],[40,105]].map(([x,y]) => (
        <use key={x} x={x} y={y} href={`#${id}-tree`} />
      ))}
      <g transform="translate(366 82) rotate(16)">
        <ellipse cy="6" rx="16" ry="5" fill="#197591" />
        <path d="M-17 0H16L10 8H-10Z" fill="#fff1c8" />
        <path d="M-14 -2H0V-24Z" fill="#fff" /><path d="M2 -17V-2H13Z" fill="#ff6644" />
      </g>
    </g>
  );
}

function TransitMap({destination, route, lang}: {destination: Destination; route: Route; lang: 'id' | 'en'}) {
  const on = new Set(route.segments);
  const end = STATIONS[destination];
  return (
    <svg className="mh-demo-metro-art" viewBox="0 0 388 120" preserveAspectRatio="none" aria-hidden="true">
      <Waterfront />
      {(Object.keys(SEGMENTS) as Segment[]).map(id => {
        const seg = SEGMENTS[id];
        return (
          <g key={id} opacity={on.has(id) ? 1 : .48}>
            <path d={seg.path} fill="none" stroke="#fffcef" strokeWidth="10" />
            <path d={seg.path} className={`mh-demo-metro-seg is-${seg.kind}`} />
          </g>
        );
      })}
      {Object.entries(STATIONS).map(([key, p]) => (
        <circle key={key} cx={p.x} cy={p.y} r={key === 'market' || key === destination ? 6 : 4} fill="white" stroke="#122435" strokeWidth="3" />
      ))}
      <circle cx={end.x} cy={end.y} r="11" stroke="#142a46" strokeWidth="2" fill="none" />
      <g fontSize="11" fontWeight="800" fill="white" textAnchor="middle">
        <circle cx="113" cy="71" r="9" fill="#005b51" />
        <text x="113" y="75">A</text>
        {on.has('b2') && (
          <>
            <circle cx="202" cy="44" r="9" fill="#9d3708" />
            <text x="202" y="48">B</text>
          </>
        )}
      </g>
      {on.has('link') && (
        <g transform="translate(154 51)">
          <path d="M-12 -12H12V11H4L0 17L-4 11H-12Z" fill={route.stairs ? '#8b3712' : '#075748'} />
          <path d={route.stairs ? 'M-8 6H-3V1H2V-4H8' : 'M-5 6V-6M-9 -2L-5 -6L-1 -2M5 -6V6M1 2L5 6L9 2'} stroke="white" strokeWidth="2" fill="none" />
        </g>
      )}
      {(['market', 'park', 'harbor'] as const).map(key => (
        <g key={key} transform={`translate(${STATIONS[key].x} ${STATIONS[key].y - 24})`}>
          <rect x="-30" y="-10" width="60" height="20" rx="6" fill={key === destination ? '#142a46' : '#fffcf4'} />
          <text textAnchor="middle" y="4" fill={key === destination ? 'white' : '#142a46'} fontSize="12" fontWeight="800">{NAMES[key][lang]}</text>
        </g>
      ))}
    </svg>
  );
}

function ChooseAMetroTransferDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<MetroState>(() => ({destination: 'harbor', preference: 'fastest'}));
  const routes = ROUTES[state.destination];
  const route = routes[state.preference];
  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-metro" padding={0}>
        <div className="mh-demo-metro-map">
          <TransitMap destination={state.destination} route={route} lang={lang} />
          <span className="mh-demo-metro-track" aria-hidden="true">
            <span className="mh-demo-metro-train" data-gallery-loop="train" />
          </span>
        </div>
        <div className="mh-demo-row mh-demo-between">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {isId ? `Dari ${NAMES.market.id}` : `From ${NAMES.market.en}`}
          </Heading>
          <SegmentedControl
            label={isId ? 'Tujuan' : 'Destination'}
            size="sm"
            value={state.destination}
            onChange={value => setState(s => ({...s, destination: value as Destination}))}
          >
            <SegmentedControlItem value="harbor" label={NAMES.harbor[lang]} />
            <SegmentedControlItem value="park" label={NAMES.park[lang]} />
          </SegmentedControl>
        </div>
        <ChoiceTiles
          label={isId ? 'Rute' : 'Route'}
          isLabelHidden
          columns={3}
          density="compact"
          value={state.preference}
          onChange={value => setState(s => ({...s, preference: value as Preference}))}
          options={[
            {value: 'fastest', label: isId ? 'Cepat' : 'Fastest'},
            {value: 'fewest', label: isId ? 'Langsung' : 'Direct'},
            {value: 'stepFree', label: isId ? 'Tanpa tangga' : 'Step-free'},
          ]}
        />
        <div className="mh-demo-row mh-demo-metro-summary" aria-live="polite">
          <Text size="lg" weight="bold" className="mh-demo-metro-minutes">{`${route.minutes} ${isId ? 'mnt' : 'min'}`}</Text>
          {rides(route).map(leg =>
            leg === 'walk' ? (
              <Token key={leg} size="sm" color="gray" icon={<Footprints size={12} aria-hidden="true" />} label={isId ? 'Jalan' : 'Walk'} />
            ) : (
              <Token key={leg} size="sm" color={leg === 'a' ? 'teal' : 'orange'} label={leg.toUpperCase()} />
            ),
          )}
          <Badge
            variant={route.stairs ? 'warning' : 'success'}
            label={route.stairs ? (isId ? 'Tangga' : 'Stairs') : isId ? 'Tanpa tangga' : 'Step-free'}
          />
        </div>
      </DemoCard>
    </div>
  );
}

export const chooseAMetroTransfer: GalleryDemoDefinition = {
  id: 'choose-a-metro-transfer',
  collection: 'travel',
  title: {id: 'Rute metro', en: 'Metro route'},
  subtitle: {id: 'Tercepat, sedikit transit atau tanpa tangga', en: 'Fastest, fewest changes or step-free'},
  idea: {
    id: 'Peta metro fiktif yang membandingkan rute tercepat, paling sedikit transit dan tanpa tangga',
    en: 'A fictional metro map comparing the fastest, fewest-change and step-free routes',
  },
  components: ['choice-tiles', 'segmented-control', 'token', 'badge', 'card'],
  loops: [
    {
      target: 'train',
      duration: 2600,
      easing: 'linear',
      keyframes: [{transform: 'translateX(-24px)'}, {transform: 'translateX(58px)'}],
    },
  ],
  Demo: ChooseAMetroTransferDemo,
};
