import React, {useId} from 'react';
import {Button, Heading, ProgressBar, SegmentedControl, SegmentedControlItem, Text} from '@astryxdesign/core';
import {Droplets, Undo2} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

type Plant = 0 | 1 | 2;

const PLANTS: ReadonlyArray<{
  name: {id: string; en: string};
  short: {id: string; en: string};
  moisture: number;
  /** Leaf gradient (illustration colours), how many leaves and their shape. */
  leaf: readonly [string, string];
  count: number;
  scale: readonly [number, number];
}> = [
  {name: {id: 'Ficus karet', en: 'Rubber fig'}, short: {id: 'Ficus', en: 'Fig'}, moisture: 32, leaf: ['#60985b', '#0d5d46'], count: 8, scale: [1, 1]},
  {name: {id: 'Pohon giok', en: 'Jade plant'}, short: {id: 'Giok', en: 'Jade'}, moisture: 41, leaf: ['#81b591', '#235c61'], count: 11, scale: [0.7, 1]},
  {name: {id: 'Lidah mertua', en: 'Snake plant'}, short: {id: 'Lidah', en: 'Snake'}, moisture: 27, leaf: ['#a1b455', '#356230'], count: 7, scale: [0.5, 1.27]},
];

/** Watering lifts the reading by this many points. */
const WATER_BOOST = 35;

interface PlantState {
  plant: Plant;
  watered: readonly [boolean, boolean, boolean];
}

/** The pot, drawn on its own so only the foliage above it sways. */
function Pot() {
  const pot = `sprout-pot-${useId().replace(/:/g, '')}`;
  return (
    <svg viewBox="0 0 180 212" aria-hidden="true">
      <defs>
        <linearGradient id={pot}>
          <stop stopColor="#db7952" />
          <stop offset=".36" stopColor="#ffc891" />
          <stop offset=".7" stopColor="#dd794d" />
          <stop offset="1" stopColor="#ae472e" />
        </linearGradient>
      </defs>
      <ellipse cx="92" cy="197" rx="57" ry="9" fill="#163721" opacity=".14" />
      <path d="M46 136H134L123 190Q120 203 90 203Q60 203 57 190Z" fill={`url(#${pot})`} />
      <rect x="42" y="130" width="96" height="18" rx="6" fill={`url(#${pot})`} />
      <path stroke="#85331b" opacity=".4" strokeWidth="4" d="M49 149H131" />
    </svg>
  );
}

function Foliage({plant}: {plant: Plant}) {
  const blade = `sprout-blade-${useId().replace(/:/g, '')}`;
  const {leaf, count, scale} = PLANTS[plant];
  return (
    <svg viewBox="0 0 180 212" aria-hidden="true">
      <defs>
        <linearGradient id={blade} x1="0" x2="1" y2=".5">
          <stop stopColor={leaf[0]} />
          <stop offset="1" stopColor={leaf[1]} />
        </linearGradient>
      </defs>
      <path stroke="#49763e" strokeWidth="6" d="M90 145V62" />
      <path d="M90 85Q61 54 97 9Q116 54 90 85" fill={`url(#${blade})`} />
      {Array.from({length: count}, (_, i) => {
        const angle = (i % 2 ? -1 : 1) * (23 + ((i * 7) % 53));
        const y = 94 + i * 5.4;
        const length = 55 - i * 1.5;
        return (
          <g key={i} transform={`translate(90 ${y}) rotate(${angle}) scale(${scale[0]} ${scale[1]})`}>
            <path d={`M0 0Q-39 -31 0 -${length + 16}Q33 -19 0 0Z`} fill={`url(#${blade})`} />
            <path d={`M0 0Q-5 -30 0 -${length + 14}`} fill="none" stroke="#e1f098" opacity=".48" strokeWidth="2" />
          </g>
        );
      })}
    </svg>
  );
}

function WaterAHouseplantDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<PlantState>(() => ({plant: 0, watered: [false, false, false]}));
  const plant = PLANTS[state.plant];
  const isWatered = state.watered[state.plant];
  const moisture = plant.moisture + (isWatered ? WATER_BOOST : 0);

  const toggleWater = () =>
    setState(s => {
      const watered = [...s.watered] as [boolean, boolean, boolean];
      watered[s.plant] = !watered[s.plant];
      return {...s, watered};
    });

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-sprout">
        <div className="mh-demo-sprout-garden">
          <div className="mh-demo-sprout-art" role="img" aria-label={plant.name[lang]}>
            <span className="mh-demo-sprout-foliage" data-gallery-loop="leaves">
              <Foliage plant={state.plant} />
            </span>
            <Pot />
          </div>
          <div className="mh-demo-stack-tight">
            <Heading level={2} accessibilityLevel={3} weight="bold">
              {plant.name[lang]}
            </Heading>
            <div className="mh-demo-row mh-demo-between mh-demo-sprout-reading">
              <Text size="sm" color="secondary">
                {isId ? 'Kelembapan' : 'Moisture'}
              </Text>
              <Text size="sm" weight="bold" hasTabularNumbers>
                {`${moisture}%`}
              </Text>
            </div>
            <ProgressBar
              label={isId ? 'Kelembapan tanah' : 'Soil moisture'}
              isLabelHidden
              variant="success"
              value={moisture}
              max={100}
            />
            <div className="mh-demo-sprout-action">
              <Button
                variant={isWatered ? 'secondary' : 'primary'}
                size="sm"
                width="100%"
                label={
                  isWatered ? (isId ? 'Batalkan siram' : 'Undo watering') : isId ? 'Siram tanaman' : 'Water plant'
                }
                icon={isWatered ? <Undo2 size={14} /> : <Droplets size={14} />}
                onClick={toggleWater}
              />
            </div>
          </div>
        </div>
        <SegmentedControl
          label={isId ? 'Tanaman' : 'Plant'}
          size="sm"
          layout="fill"
          value={String(state.plant)}
          onChange={value => setState(s => ({...s, plant: Number(value) as Plant}))}
        >
          {PLANTS.map((p, i) => (
            <SegmentedControlItem key={i} value={String(i)} label={p.short[lang]} />
          ))}
        </SegmentedControl>
      </DemoCard>
    </div>
  );
}

export const waterAHouseplant: GalleryDemoDefinition = {
  id: 'water-a-houseplant',
  collection: 'home',
  title: {id: 'Rawat tanaman', en: 'Plant care'},
  subtitle: {id: 'Siram dan pantau kelembapan', en: 'Water and track moisture'},
  idea: {
    id: 'Aplikasi perawatan tanaman hias untuk mencatat penyiraman dan memantau kelembapan tanah',
    en: 'A houseplant care app for logging watering and tracking soil moisture',
  },
  components: ['segmented-control', 'progress-bar', 'button', 'card'],
  loops: [
    {
      target: 'leaves',
      duration: 4800,
      easing: 'ease-in-out',
      keyframes: [{transform: 'rotate(0deg)'}, {transform: 'rotate(1.6deg)'}, {transform: 'rotate(0deg)'}],
    },
  ],
  Demo: WaterAHouseplantDemo,
};
