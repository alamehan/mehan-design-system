import React, {useId} from 'react';
import {Button, Heading, SegmentedControl, SegmentedControlItem, Text} from '@astryxdesign/core';
import {PrecisionSlider} from '@mehan/astryx';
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

/** Shelves behind the scale, with light falling in from the shop window. */
function Pantry({id}: {id: string}) {
  return (
    <g className="mh-demo-refill-pantry">
      <defs>
        <linearGradient id={`${id}-wall`} x2=".75" y2="1">
          <stop stopColor="#ffefb7" /><stop offset=".48" stopColor="#9bceaf" /><stop offset="1" stopColor="#35786b" />
        </linearGradient>
        <linearGradient id={`${id}-wood`} x2=".45" y2="1">
          <stop stopColor="#fff1b8" /><stop offset=".44" stopColor="#ffc073" /><stop offset="1" stopColor="#ce7638" />
        </linearGradient>
        <pattern id={`${id}-grain`} width="13" height="14" patternUnits="userSpaceOnUse">
          <ellipse cx="4" cy="3" rx="3" ry="1.6" fill="#ffdd8c" transform="rotate(32 4 3)" />
          <circle cx="10" cy="7" r="2.6" fill="#67251c" />
          <ellipse cx="4" cy="11" rx="3.2" ry="2" fill="#f7a23d" />
        </pattern>
      </defs>
      <rect x="-16" width="164" height="220" fill={`url(#${id}-wall)`} />
      <path d="M-16 31H148M-16 72H148M-16 113H148M-16 154H148M15 0V150M64 0V150M113 0V150" stroke="#fffde2" strokeOpacity=".52" strokeWidth="2" />
      {[-15, 17, 49, 81, 113].map((x, i) => (
        <g key={x} transform={`translate(${x} ${i % 2 ? -17 : -8})`}>
          <rect width="27" height="49" rx="4" fill="#e8fff3" />
          <rect x="2" y="5" width="23" height="42" rx="3" fill={['#70322b','#db862b','#857433','#9c3427','#dd942b'][i]} />
          <rect x="2" y="5" width="23" height="42" rx="3" fill={`url(#${id}-grain)`} />
          <path d="M6 6V38" stroke="#fff" strokeOpacity=".6" strokeWidth="3" />
          <rect x="6" y="22" width="15" height="14" rx="2" fill="#fff4c7" />
          <path d="M8 27H19M10 30H17" stroke="#8f5629" strokeWidth="1.5" />
          <path d="M6 48L11 55H17L22 48" fill="#3a4645" />
        </g>
      ))}
      <path d="M-12 47H145V58H-12Z" fill="#814826" />
      <path d="M-12 47H145" stroke="#ffcd81" strokeWidth="4" />
      <path d="M-16 0H38L-16 118ZM50 0H75L-16 167V140Z" fill="#fffddd" opacity=".26" />
      <rect x="-16" y="146" width="164" height="74" fill={`url(#${id}-wood)`} />
      <path d="M-16 177L146 157M-16 215L146 186M-16 218L146 190" stroke="#af612f" fill="none" opacity=".52" />
      <g transform="translate(126 130)">
        <path d="M0 0Q-18 -32 2 -65M0 0Q5 -43 33 -63" stroke="#285d35" fill="none" strokeWidth="3" />
        {[-65,-32,0,43,74].map((a, i) => (
          <g key={a} transform={`translate(${i * 4 - 6} ${-16 - (2 - Math.abs(i-2))*11}) rotate(${a})`}>
            <path d="M0 1Q-18 -14 1 -32Q16 -10 0 1" fill={i % 2 ? '#347832' : '#659631'} />
            <path d="M0 0V-27" stroke="#b7d94b" strokeWidth="1.3" />
          </g>
        ))}
        <path d="M-17 -9H20L15 22Q3 25 -12 22Z" fill="#fff2b4" />
        <path d="M-17 -6H20" stroke="#f7bc52" strokeWidth="6" />
      </g>
      <g transform="rotate(9 3 144)">
        <rect x="-23" y="89" width="42" height="67" rx="7" fill="#794937" />
        <rect x="-23" y="95" width="39" height="57" rx="7" fill={`url(#${id}-grain)`} />
        <path d="M-21 90H17" stroke="#996032" strokeWidth="10" />
        <path d="M-20 119H16" stroke="#ffebb0" strokeWidth="16" />
      </g>
      <ellipse cx="69" cy="207" rx="60" ry="8" fill="#79351d" opacity=".4" />
      <path d="M-12 159H7L21 220H-16Z" fill="#f3eac3" />
      <path d="M-4 163L8 220M1 163L13 220" stroke="#5da597" strokeWidth="3" />
    </g>
  );
}

function ShopScale({jar, scoop, tared}: RefillState) {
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
    <svg className="mh-demo-refill-art" viewBox="-12 0 156 220" aria-hidden="true">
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
      <Pantry id={k} />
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
          <text key={g} x={DIAL.x + Math.sin(a) * 17} y={DIAL.y - Math.cos(a) * 20 + 3} textAnchor="middle" className="mh-demo-refill-number">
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
          Array.from({length: Math.round(fill * 1.3)}, (_, i) => (
            <circle
              key={i}
              cx={left + 7 + ((i * 17) % (w - 14))}
              cy={top + h - 6 - ((i * 7 + i * i * .83) % Math.max(fill - 4, 1))}
              r={i % 3 === 0 ? 2.2 : 1.4}
              className={i % 2 ? 'mh-demo-refill-oat' : 'mh-demo-refill-nut'}
            />
          ))}
        <rect x={left} y={top} width={w} height={h} rx="9" fill={`url(#${glass})`} />
        <rect x={left + 5} y={top + 8} width="4" height={h - 20} rx="2" fill="#fff" opacity=".55" />
        <rect x={left + 4} y={top - 9} width={w - 8} height="11" rx="3" className="mh-demo-refill-lid" />
        <rect x={left + 4} y={top - 9} width={w - 8} height="3" rx="1.5" fill="#fff" opacity=".35" />
        <rect x={left + w / 2 - 15} y={top + h / 2 - 8} width="30" height="15" rx="2" className="mh-demo-refill-label" />
        <text x="66" y={top + h / 2 + 3} textAnchor="middle" fontWeight="800" fontSize="9" fill={tared ? '#006640' : '#692713'}>
          {tared ? scoop : JAR_GRAMS[jar]} g
        </text>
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
      <DemoCard className="mh-demo-sheet mh-demo-refill" padding={0}>
        <div className="mh-demo-refill-scale" role="img" aria-label={isId ? `Timbangan ${reading} g` : `Scale reads ${reading} g`}>
          <ShopScale {...state} />
          <span className="mh-demo-refill-needle" style={{transform: `rotate(${angle}deg)`}} aria-hidden="true">
            <span data-gallery-loop="needle">
              <i />
            </span>
          </span>
        </div>
        <div className="mh-demo-refill-side">
          <div className="mh-demo-row mh-demo-between">
            <Heading level={2} accessibilityLevel={3} weight="bold">
              Granola
            </Heading>
            <Text size="sm" color="secondary" hasTabularNumbers>
              {formatPrice(PRICE_PER_100G[lang], lang)}/100 g
            </Text>
          </div>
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
          <div className="mh-demo-refill-scoop">
            <PrecisionSlider
              label={isId ? 'Takaran' : 'Scoop'}
              layout="stacked"
              value={state.scoop}
              min={0}
              max={400}
              step={10}
              stops={[100, 200, 300]}
              unit=" g"
              isDisabled={!state.tared}
              onChange={scoop => setState(s => ({...s, scoop}))}
            />
          </div>
          <div className="mh-demo-refill-rows" aria-live="polite">
            <div className="mh-demo-row mh-demo-between">
              <Text size="sm" color="secondary">{isId ? 'Toples' : 'Jar'}</Text>
              <Text size="sm" hasTabularNumbers>{JAR_GRAMS[state.jar]} g</Text>
            </div>
            <div className="mh-demo-row mh-demo-between">
              <Text size="sm" color="secondary">{isId ? 'Bersih' : 'Net'}</Text>
              <Text size="sm" hasTabularNumbers>{state.tared ? `${reading} g` : pending}</Text>
            </div>
            <div className="mh-demo-row mh-demo-between">
              <Text weight="bold">{isId ? 'Bayar' : 'To pay'}</Text>
              <Text weight="bold" hasTabularNumbers>{state.tared ? formatPrice(refillPrice(state.scoop, lang), lang) : '—'}</Text>
            </div>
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
  components: ['precision-slider', 'segmented-control', 'button', 'card'],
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
