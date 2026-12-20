import React from 'react';
import {Badge, Heading, SegmentedControl, SegmentedControlItem, Text, Token} from '@astryxdesign/core';
import {ChoiceTiles} from '@mehan/astryx';
import {ArrowRight, Footprints, Zap} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

type Destination = 'harbor' | 'park';
type Preference = 'fastest' | 'fewest' | 'stepFree';
type Segment = 'a1' | 'a2' | 'link' | 'b2' | 'b3' | 'walkPark' | 'walkHarbor';

/** A fictional network: stations on a 160 x 200 map. */
const STATIONS = {
  market: {x: 20, y: 56},
  junctionA: {x: 82, y: 76},
  east: {x: 146, y: 104},
  north: {x: 100, y: 18},
  junctionB: {x: 100, y: 86},
  park: {x: 86, y: 124},
  harbor: {x: 112, y: 176},
} as const;

const SEGMENTS: Record<Segment, {path: string; kind: 'a' | 'b' | 'walk'}> = {
  a1: {path: 'M20 56 Q52 60 82 76', kind: 'a'},
  a2: {path: 'M82 76 Q118 92 146 104', kind: 'a'},
  link: {path: 'M82 76 L100 86', kind: 'walk'},
  b2: {path: 'M100 86 Q96 108 86 124', kind: 'b'},
  b3: {path: 'M86 124 Q96 152 112 176', kind: 'b'},
  walkPark: {path: 'M146 104 Q118 122 86 124', kind: 'walk'},
  walkHarbor: {path: 'M146 104 Q138 148 112 176', kind: 'walk'},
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

function TransitMap({destination, route, lang}: {destination: Destination; route: Route; lang: 'id' | 'en'}) {
  const on = new Set(route.segments);
  const end = STATIONS[destination];
  return (
    <svg className="mh-demo-metro-art" viewBox="0 0 160 200" aria-hidden="true">
      <rect width="160" height="200" rx="14" className="mh-demo-metro-ground" />
      {/* City blocks, a park and the river with its harbor pier. */}
      {[
        [10, 10, 38, 26],
        [116, 26, 36, 38],
        [12, 80, 44, 34],
        [122, 118, 30, 14],
      ].map(([bx, by, bw, bh]) => (
        <rect key={`${bx}-${by}`} x={bx} y={by} width={bw} height={bh} rx="5" className="mh-demo-metro-block" />
      ))}
      <path d="M58 108 Q74 100 96 112 Q100 128 84 136 Q62 134 58 108Z" className="mh-demo-metro-park" />
      {[
        [68, 116],
        [76, 124],
        [88, 118],
      ].map(([tx, ty]) => (
        <circle key={`${tx}-${ty}`} cx={tx} cy={ty} r="3.4" className="mh-demo-metro-tree" />
      ))}
      <path d="M0 152 C40 140 80 162 120 148 S150 132 160 136" className="mh-demo-metro-river" />
      <path d="M118 184 h22 v6 h-22z" className="mh-demo-metro-pier" />
      {(Object.keys(SEGMENTS) as Segment[]).map(id => {
        const seg = SEGMENTS[id];
        return <path key={id} d={seg.path} className={`mh-demo-metro-seg is-${seg.kind}${on.has(id) ? ' is-on' : ''}`} />;
      })}
      {(['market', 'junctionA', 'east', 'north', 'junctionB', 'park', 'harbor'] as const).map(id => {
        const p = STATIONS[id];
        const isEnd = id === 'market' || id === destination;
        return <circle key={id} cx={p.x} cy={p.y} r={isEnd ? 5.2 : 3.6} className={`mh-demo-metro-stop${isEnd ? ' is-end' : ''}`} />;
      })}
      <circle cx={end.x} cy={end.y} r="9" className="mh-demo-metro-halo" />
      <text x="20" y="44" textAnchor="middle" className="mh-demo-metro-name">
        {NAMES.market[lang]}
      </text>
      <text x={destination === 'harbor' ? 82 : 60} y={destination === 'harbor' ? 190 : 148} textAnchor="middle" className="mh-demo-metro-name">
        {NAMES[destination][lang]}
      </text>
      <g className="mh-demo-metro-legend">
        <circle cx="124" cy="12" r="5" className="is-a" />
        <text x="124" y="14.6" textAnchor="middle">
          A
        </text>
        <circle cx="140" cy="12" r="5" className="is-b" />
        <text x="140" y="14.6" textAnchor="middle">
          B
        </text>
      </g>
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
      <DemoCard className="mh-demo-sheet mh-demo-metro">
        <div className="mh-demo-metro-map">
          <TransitMap destination={state.destination} route={routes[state.preference]} lang={lang} />
          <span className="mh-demo-metro-track" aria-hidden="true">
            <span className="mh-demo-metro-train" data-gallery-loop="train" />
          </span>
        </div>
        <div className="mh-demo-metro-side">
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
          <ChoiceTiles
            label={isId ? 'Rute' : 'Route'}
            isLabelHidden
            columns={3}
            density="compact"
            value={state.preference}
            onChange={value => setState(s => ({...s, preference: value as Preference}))}
            options={[
              {value: 'fastest', label: isId ? 'Cepat' : 'Fastest', visual: <Zap size={16} aria-hidden="true" />},
              {value: 'fewest', label: isId ? 'Langsung' : 'Direct', visual: <ArrowRight size={16} aria-hidden="true" />},
              {value: 'stepFree', label: isId ? 'Tanpa tangga' : 'Step-free', visual: <Footprints size={16} aria-hidden="true" />},
            ]}
          />
          <div className="mh-demo-row mh-demo-metro-summary">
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
      keyframes: [{transform: 'translateX(-10px)'}, {transform: 'translateX(70px)'}],
    },
  ],
  Demo: ChooseAMetroTransferDemo,
};
