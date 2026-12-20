import React, {useId} from 'react';
import {Button, Heading, SegmentedControl, SegmentedControlItem, Text} from '@astryxdesign/core';
import {PrecisionSlider, PropertyRow} from '@mehan/astryx';
import {Scale} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';
import type {StudioLang} from '../../studioState';

type Jar = 'small' | 'large';

/** What each empty jar weighs on the scale, in grams. */
const JAR_GRAMS: Record<Jar, number> = {small: 180, large: 320};

/** The dial reads 0 to 1000 g across 240 degrees. */
const DIAL_MAX = 1000;

/** Price per 100 g of granola, in each language's smallest currency unit (rupiah, cents). */
const PRICE_PER_100G: Record<StudioLang, number> = {id: 4500, en: 90};

interface RefillState {
  jar: Jar;
  tared: boolean;
  scoop: number;
}

/** What the scale shows: the jar counts until the scale is tared. */
export function scaleReading(state: RefillState) {
  return state.scoop + (state.tared ? 0 : JAR_GRAMS[state.jar]);
}

/** The price of the granola alone, in the smallest currency unit. */
export function refillPrice(grams: number, lang: StudioLang) {
  return Math.round((grams * PRICE_PER_100G[lang]) / 100);
}

function formatPrice(minor: number, lang: StudioLang) {
  return lang === 'id'
    ? new Intl.NumberFormat('id-ID', {style: 'currency', currency: 'IDR', maximumFractionDigits: 0}).format(minor)
    : new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD'}).format(minor / 100);
}

const DIAL = {x: 66, y: 150, r: 36};

function ShopScale({jar, scoop}: {jar: Jar; scoop: number}) {
  const k = useId().replace(/:/g, '');
  const body = `refill-body-${k}`;
  const glass = `refill-glass-${k}`;
  const isLarge = jar === 'large';
  // The jar stands on the pan; a large jar is wider and taller.
  const w = isLarge ? 64 : 50;
  const h = isLarge ? 70 : 56;
  const left = 66 - w / 2;
  const top = 98 - h;
  const fill = Math.min(h - 12, (scoop / 400) * (h - 12));
  return (
    <svg className="mh-demo-refill-art" viewBox="0 0 132 220" aria-hidden="true">
      <defs>
        <linearGradient id={body} x1="0" x2="1">
          <stop className="mh-demo-refill-body-1" />
          <stop offset=".55" className="mh-demo-refill-body-2" />
          <stop offset="1" className="mh-demo-refill-body-3" />
        </linearGradient>
        <linearGradient id={glass} x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".55" />
          <stop offset=".35" stopColor="#fff" stopOpacity=".12" />
          <stop offset="1" stopColor="#fff" stopOpacity=".3" />
        </linearGradient>
      </defs>
      <ellipse cx="66" cy="206" rx="56" ry="7" className="mh-demo-refill-shadow" />
      {/* Body of the scale with its round dial. */}
      <path d="M22 118 Q24 110 34 110 H98 Q108 110 110 118 L118 196 Q119 204 110 204 H22 Q13 204 14 196 Z" fill={`url(#${body})`} />
      <path d="M26 116 H106" stroke="#fff" strokeOpacity=".45" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx={DIAL.x} cy={DIAL.y} r={DIAL.r + 4} className="mh-demo-refill-bezel" />
      <circle cx={DIAL.x} cy={DIAL.y} r={DIAL.r} className="mh-demo-refill-face" />
      {Array.from({length: 21}, (_, i) => {
        const a = -120 + i * 12;
        const major = i % 5 === 0;
        return (
          <line
            key={i}
            x1={DIAL.x}
            y1={DIAL.y - DIAL.r + 3}
            x2={DIAL.x}
            y2={DIAL.y - DIAL.r + (major ? 10 : 7)}
            className="mh-demo-refill-tick"
            strokeWidth={major ? 1.6 : 0.8}
            transform={`rotate(${a} ${DIAL.x} ${DIAL.y})`}
          />
        );
      })}
      {[0, 500, 1000].map(g => {
        const a = ((-120 + (g / DIAL_MAX) * 240) * Math.PI) / 180;
        return (
          <text key={g} x={DIAL.x + Math.sin(a) * 20} y={DIAL.y - Math.cos(a) * 20 + 3} textAnchor="middle" className="mh-demo-refill-number">
            {g}
          </text>
        );
      })}
      <text x={DIAL.x} y={DIAL.y + 22} textAnchor="middle" className="mh-demo-refill-unit">
        g
      </text>
      {/* The pan on its stem. */}
      <rect x="61" y="100" width="10" height="12" rx="2" className="mh-demo-refill-stem" />
      <ellipse cx="66" cy="101" rx="52" ry="6" className="mh-demo-refill-pan" />
      <ellipse cx="66" cy="99.5" rx="50" ry="4.4" className="mh-demo-refill-pan-top" />
      {/* The jar: glass, granola, a cork lid and a kraft label. */}
      <g>
        <rect x={left} y={top} width={w} height={h} rx="9" className="mh-demo-refill-glass" />
        {fill > 0 && (
          <path
            d={`M${left + 3} ${top + h - 3 - fill + 3} q${w / 4 - 1.5} -4 ${w / 2 - 3} 0 t${w / 2 - 3} 0 V${top + h - 9} q0 6 -6 6 H${left + 9} q-6 0 -6 -6 Z`}
            className="mh-demo-refill-granola"
          />
        )}
        {fill > 6 &&
          Array.from({length: Math.round(fill / 3)}, (_, i) => (
            <circle
              key={i}
              cx={left + 7 + ((i * 17) % (w - 14))}
              cy={top + h - 6 - ((i * 7) % Math.max(fill - 4, 1))}
              r={i % 3 === 0 ? 1.6 : 1.1}
              className={i % 2 ? 'mh-demo-refill-oat' : 'mh-demo-refill-nut'}
            />
          ))}
        <rect x={left} y={top} width={w} height={h} rx="9" fill={`url(#${glass})`} />
        <rect x={left + 5} y={top + 8} width="4" height={h - 20} rx="2" fill="#fff" opacity=".55" />
        <rect x={left + 4} y={top - 9} width={w - 8} height="11" rx="3" className="mh-demo-refill-lid" />
        <rect x={left + 4} y={top - 9} width={w - 8} height="3" rx="1.5" fill="#fff" opacity=".35" />
        <rect x={left + w / 2 - 15} y={top + h / 2 - 8} width="30" height="15" rx="2" className="mh-demo-refill-label" />
        <path d={`M${left + w / 2 - 10} ${top + h / 2 - 2} H${left + w / 2 + 10} M${left + w / 2 - 7} ${top + h / 2 + 2.5} H${left + w / 2 + 7}`} className="mh-demo-refill-label-ink" />
      </g>
    </svg>
  );
}

function WeighARefillDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<RefillState>(() => ({jar: 'small', tared: false, scoop: 0}));
  const reading = scaleReading(state);
  const angle = -120 + (Math.min(reading, DIAL_MAX) / DIAL_MAX) * 240;
  const pending = isId ? 'Tara dulu' : 'Tare first';

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-refill">
        <div className="mh-demo-refill-scale">
          <ShopScale jar={state.jar} scoop={state.scoop} />
          <span className="mh-demo-refill-needle" style={{transform: `rotate(${angle}deg)`}} aria-hidden="true">
            <span data-gallery-loop="needle">
              <i />
            </span>
          </span>
        </div>
        <div className="mh-demo-refill-side">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {isId ? 'Timbang isi ulang' : 'Weigh a refill'}
          </Heading>
          <div className="mh-demo-row mh-demo-between">
            <SegmentedControl
              label={isId ? 'Toples' : 'Jar'}
              size="sm"
              value={state.jar}
              onChange={jar => setState({jar: jar as Jar, tared: false, scoop: 0})}
            >
              <SegmentedControlItem value="small" label={isId ? 'Kecil' : 'Small'} />
              <SegmentedControlItem value="large" label={isId ? 'Besar' : 'Large'} />
            </SegmentedControl>
            <Button
              variant={state.tared ? 'secondary' : 'primary'}
              size="sm"
              label={isId ? 'Tara' : 'Tare'}
              icon={<Scale size={14} />}
              isDisabled={state.tared}
              onClick={() => setState(s => ({...s, tared: true}))}
            />
          </div>
          <PrecisionSlider
            label={isId ? 'Takaran' : 'Scoop'}
            value={state.scoop}
            min={0}
            max={400}
            step={10}
            stops={[100, 200, 300]}
            unit=" g"
            isDisabled={!state.tared}
            onChange={scoop => setState(s => ({...s, scoop}))}
          />
          <div className="mh-demo-refill-rows">
            <PropertyRow label={isId ? 'Timbangan' : 'Scale reads'} labelWidth={84}>
              <Text size="sm" weight="bold">{`${reading} g`}</Text>
            </PropertyRow>
            <PropertyRow label={isId ? 'Bersih' : 'Net'} labelWidth={84}>
              <Text size="sm" weight="bold" color={state.tared ? undefined : 'secondary'}>
                {state.tared ? `${state.scoop} g` : pending}
              </Text>
            </PropertyRow>
            <PropertyRow label={isId ? 'Bayar' : 'To pay'} labelWidth={84}>
              <Text size="sm" weight="bold" color={state.tared ? undefined : 'secondary'}>
                {state.tared ? formatPrice(refillPrice(state.scoop, lang), lang) : '—'}
              </Text>
            </PropertyRow>
          </div>
        </div>
      </DemoCard>
    </div>
  );
}

export const weighARefill: GalleryDemoDefinition = {
  id: 'weigh-a-refill',
  collection: 'commerce',
  title: {id: 'Timbang isi ulang', en: 'Weigh a refill'},
  subtitle: {id: 'Tara toples, bayar isinya saja', en: 'Tare the jar, pay for what is inside'},
  idea: {
    id: 'Timbangan toko isi ulang yang memisahkan berat toples, berat bersih dan harga',
    en: 'A refill shop scale that separates the jar, the net weight and the price',
  },
  components: ['precision-slider', 'property-row', 'segmented-control', 'button', 'card'],
  loops: [
    {
      target: 'needle',
      duration: 2600,
      easing: 'ease-in-out',
      keyframes: [{transform: 'rotate(0deg)'}, {transform: 'rotate(1.4deg)'}, {transform: 'rotate(-0.6deg)'}, {transform: 'rotate(0deg)'}],
    },
  ],
  Demo: WeighARefillDemo,
};
