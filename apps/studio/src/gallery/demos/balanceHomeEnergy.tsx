import React from 'react';
import {Badge, Heading, Switch, Text} from '@astryxdesign/core';
import {Gauge} from '@mehan/astryx';
import {CarFront, Fan, Sun, WashingMachine, type LucideIcon} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

/** Solar output right now, and what always-on devices draw, in kilowatts. */
const SOLAR = 1.6;
const BASE_LOAD = 0.4;

const LOADS: ReadonlyArray<{icon: LucideIcon; label: {id: string; en: string}; kw: number}> = [
  {icon: Fan, label: {id: 'Pendingin', en: 'Cooling'}, kw: 1.8},
  {icon: WashingMachine, label: {id: 'Mesin cuci', en: 'Laundry'}, kw: 0.7},
  {icon: CarFront, label: {id: 'Pengisi mobil', en: 'EV charger'}, kw: 3.5},
];

function BalanceHomeEnergyDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [on, setOn] = useDemoState<readonly boolean[]>(() => [true, false, false]);
  const demand = LOADS.reduce((sum, load, i) => sum + (on[i] ? load.kw : 0), BASE_LOAD);
  const covered = Math.min(100, Math.round((SOLAR / demand) * 100));
  const gap = Math.abs(demand - SOLAR);
  const kw = (n: number) => `${new Intl.NumberFormat(isId ? 'id-ID' : 'en-US', {minimumFractionDigits: 1, maximumFractionDigits: 1}).format(n)} kW`;

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-energy">
        <div className="mh-demo-row mh-demo-between">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {isId ? 'Energi saat ini' : 'Energy now'}
          </Heading>
          <Badge
            variant="success"
            icon={
              <span className="mh-demo-energy-sun" data-gallery-loop="sun">
                <Sun size={12} />
              </span>
            }
            label={isId ? `Surya ${kw(SOLAR)}` : `Solar ${kw(SOLAR)}`}
          />
        </div>
        <div className="mh-demo-energy-summary">
          <Gauge size="sm" value={covered} tone={covered === 100 ? 'success' : 'warning'} label={isId ? 'Dari surya' : 'From solar'} />
          <div className="mh-demo-energy-total">
            <span className="mh-demo-energy-value">{kw(demand)}</span>
            <Text size="sm" color="secondary">
              {demand > SOLAR
                ? isId
                  ? `Dari jaringan listrik · ${kw(gap)}`
                  : `From the grid · ${kw(gap)}`
                : isId
                  ? `Surplus surya · ${kw(gap)}`
                  : `Solar surplus · ${kw(gap)}`}
            </Text>
            <Text size="sm" color="secondary">
              {isId ? `Termasuk ${kw(BASE_LOAD)} perangkat siaga` : `Includes ${kw(BASE_LOAD)} always on`}
            </Text>
          </div>
        </div>
        <div className="mh-demo-energy-loads">
          {LOADS.map((load, i) => {
            const Icon = load.icon;
            return (
              <div key={load.label.en} className="mh-demo-row mh-demo-energy-load">
                <Icon size={17} aria-hidden="true" />
                <Text size="sm" weight="bold">
                  {load.label[lang]}
                </Text>
                <Text size="sm" color="secondary" hasTabularNumbers>
                  {on[i] ? kw(load.kw) : isId ? 'Mati' : 'Off'}
                </Text>
                <Switch label={load.label[lang]} isLabelHidden value={on[i]} onChange={value => setOn(list => list.map((v, k) => (k === i ? value : v)))} />
              </div>
            );
          })}
        </div>
      </DemoCard>
    </div>
  );
}

export const balanceHomeEnergy: GalleryDemoDefinition = {
  id: 'balance-home-energy',
  collection: 'home',
  title: {id: 'Energi rumah', en: 'Home energy'},
  subtitle: {id: 'Surya dan jaringan listrik', en: 'Solar and the grid'},
  idea: {
    id: 'Pantauan energi rumah yang menunjukkan berapa banyak kebutuhan listrik ditutup panel surya saat perangkat dinyalakan',
    en: 'A home energy view that shows how much of the demand solar covers as appliances switch on and off',
  },
  components: ['switch', 'gauge', 'badge', 'card'],
  loops: [
    {
      target: 'sun',
      duration: 8000,
      easing: 'linear',
      keyframes: [{transform: 'rotate(0deg)'}, {transform: 'rotate(180deg)'}, {transform: 'rotate(360deg)'}],
    },
  ],
  Demo: BalanceHomeEnergyDemo,
};
