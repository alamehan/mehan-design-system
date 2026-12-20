import React, {useId} from 'react';
import {Button, Heading, SegmentedControl, SegmentedControlItem, Text} from '@astryxdesign/core';
import {ColorSwatch} from '@mehan/astryx';
import {Check, ShoppingBag} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

type View = 'side' | 'heel';

/** Colorways of the fictional shoe (illustration colors, not kit tokens). */
const COLORWAYS: ReadonlyArray<{
  label: {id: string; en: string};
  upper: string;
  accent: string;
  sole: string;
  lace: string;
}> = [
  {label: {id: 'Jeruk', en: 'Citrus'}, upper: '#f5f2ea', accent: '#efb227', sole: '#f4ecda', lace: '#e19a12'},
  {label: {id: 'Laguna', en: 'Lagoon'}, upper: '#e6f0f3', accent: '#2e8c9a', sole: '#ecdcc0', lace: '#1f5f69'},
  {label: {id: 'Bara', en: 'Ember'}, upper: '#2d2d35', accent: '#e05a3d', sole: '#f1ede4', lace: '#f1ede4'},
];

type Colorway = (typeof COLORWAYS)[number];

/** The upper, heel on the left and toe on the right: heel counter, padded collar and a rounded toe box. */
const UPPER =
  'M40 136Q32 104 40 80Q46 66 58 70Q74 84 96 84Q118 82 130 64L168 56Q214 84 262 110Q306 108 344 118Q374 126 376 138Z';
/** Eyelets along the eyestay, from the collar to the toe. */
const EYELETS: ReadonlyArray<readonly [number, number]> = [
  [140, 70],
  [164, 77],
  [188, 85],
  [210, 92],
  [230, 101],
];

/** The plinth the shoe stands on. */
function Plinth({c}: {c: Colorway}) {
  const top = `sneaker-plinth-${useId().replace(/:/g, '')}`;
  return (
    <svg className="mh-demo-sneaker-plinth" viewBox="22 26 366 164" aria-hidden="true">
      <defs>
        <linearGradient id={top} x1="0" x2="1">
          <stop stopColor={c.accent} />
          <stop offset=".45" stopColor={c.sole} />
          <stop offset="1" stopColor={c.accent} />
        </linearGradient>
      </defs>
      <ellipse cx="210" cy="176" rx="174" ry="12" fill="#36182c" opacity=".18" />
      <path d="M42 166Q42 182 200 184Q358 182 358 166V160H42Z" fill={c.accent} />
      <path d="M42 166Q42 182 200 184Q358 182 358 166V160H42Z" fill="#2d1822" opacity=".32" />
      <ellipse cx="200" cy="160" rx="158" ry="14" fill={`url(#${top})`} />
      <ellipse cx="200" cy="160" rx="132" ry="9" fill="#fff4cc" opacity=".55" />
    </svg>
  );
}

/** The shoe from its outer side, heel on the left and toe on the right. */
function SideView({c}: {c: Colorway}) {
  const k = useId().replace(/:/g, '');
  const mesh = `sneaker-mesh-${k}`;
  const shade = `sneaker-shade-${k}`;
  const foam = `sneaker-foam-${k}`;
  return (
    <svg viewBox="22 26 366 164" aria-hidden="true">
      <defs>
        <pattern id={mesh} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
          <ellipse cx="2.5" cy="2.5" rx="1" ry="1.5" fill="#121129" opacity=".24" />
          <path d="M0 0H5" stroke="#fff" strokeOpacity=".38" />
        </pattern>
        <linearGradient id={shade} x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#fff" stopOpacity=".38" />
          <stop offset=".55" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".16" />
        </linearGradient>
        <linearGradient id={foam} x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#fff" stopOpacity=".3" />
          <stop offset="1" stopColor="#000" stopOpacity=".12" />
        </linearGradient>
      </defs>
      <ellipse cx="204" cy="158" rx="160" ry="7" fill="#000" opacity=".18" />
      {/* Upper: heel counter, padded collar, tongue, vamp and a rounded toe box. */}
      <path d={UPPER} fill={c.upper} stroke="#000" strokeOpacity=".12" strokeWidth="1.2" />
      <path d={UPPER} fill={`url(#${mesh})`} />
      <path d="M54 82Q70 92 98 90Q118 86 132 70L128 62Q112 78 94 80Q72 81 58 72Z" fill="#2b2b33" />
      <path d="M126 64Q128 36 150 32Q164 32 166 44L168 58Q150 50 136 66Z" fill={c.upper} />
      <path d="M130 62Q134 42 150 38Q160 38 162 46" fill="none" stroke="#000" strokeOpacity=".12" strokeWidth="1.5" />
      {/* Overlays in the accent color: heel counter, midfoot saddle and toe cap. */}
      <path d="M42 136Q34 104 42 82Q48 72 58 72Q62 92 76 104Q92 116 96 138Z" fill={c.accent} />
      <path d="M150 136Q156 108 182 92Q196 84 210 90L236 106Q214 112 206 136Z" fill={c.accent} />
      <path d="M300 118Q330 112 356 122Q372 128 374 140L306 140Q312 128 300 118Z" fill={c.accent} opacity=".85" />
      <path d="M42 136Q34 104 42 82M150 136Q156 108 182 92Q196 84 210 90L236 106M300 118Q330 112 356 122" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="1" strokeDasharray="3 3" transform="translate(4 2)" />
      <path d="M57 78Q60 96 75 108T91 133M204 134Q209 116 227 107M310 121Q317 127 312 136" fill="none" stroke="#5d3726" strokeOpacity=".42" strokeWidth="1.4" strokeDasharray="3 2" />
      <path d="M97 131L108 105 123 96 114 117 138 103 131 120 111 132Z" fill={c.accent} />
      <path d={UPPER} fill={`url(#${shade})`} />
      <path d="M43 128Q188 135 294 134T373 133L375 140Q164 151 42 136Z" fill="#271e33" opacity=".23" />
      {/* Eyestay with eyelets, then the laces crossing it. */}
      <path d="M134 66Q196 80 248 104L240 114Q190 92 128 76Z" fill={c.accent} />
      {EYELETS.map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="3.7" fill="#493a32" stroke="#000" strokeOpacity=".25" />
      ))}
      {EYELETS.slice(0, -1).map(([x, y], i) => (
        <path
          key={x}
          d={`M${x} ${y}Q${x + 8} ${y - 4} ${x + 10} ${y - 13}M${EYELETS[i + 1][0]} ${EYELETS[i + 1][1]}Q${x + 14} ${y - 2} ${x + 6} ${y - 11}`}
          stroke={c.lace}
          strokeWidth="3.4"
          strokeLinecap="round"
          fill="none"
        />
      ))}
      <path d="M140 70Q128 58 136 52Q146 50 142 64M140 70Q154 58 160 64Q160 72 144 72" fill="none" stroke={c.lace} strokeWidth="3.4" strokeLinecap="round" />
      {/* Midsole foam, thicker at the heel, and a treaded outsole with toe spring. */}
      <path d="M38 134Q120 140 214 142Q300 144 374 136Q382 140 380 148Q376 154 364 156L60 158Q40 158 38 148Z" fill={c.sole} />
      <path d="M38 134Q120 140 214 142Q300 144 374 136Q382 140 380 148Q376 154 364 156L60 158Q40 158 38 148Z" fill={`url(#${foam})`} />
      <path d="M42 136Q183 147 281 143L374 138" fill="none" stroke="#fff" strokeWidth="2" opacity=".72" />
      <path d="M48 140L92 143 86 151 54 149Z" fill={c.accent} opacity=".72" />
      <path d="M56 146Q150 150 250 149Q320 148 366 144" fill="none" stroke="#000" strokeOpacity=".14" strokeWidth="1.6" />
      <path d="M46 156L364 155Q376 154 380 148L382 152Q380 160 366 162L60 163Q44 163 42 158Z" fill="#2b2b30" />
      {Array.from({length: 22}, (_, i) => (
        <path key={i} d={`M${64 + i * 14} 158v4`} stroke="#fff" strokeOpacity=".18" strokeWidth="2" />
      ))}
      <path d="M42 80Q36 70 44 66Q52 66 52 76" fill="none" stroke={c.accent} strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}

/** The loose lace end, drawn alone so it can sway from its knot. */
function LaceTip({c}: {c: Colorway}) {
  return (
    <svg viewBox="22 26 366 164" aria-hidden="true">
      <path d="M142 70Q134 84 138 100" fill="none" stroke={c.lace} strokeWidth="3.2" strokeLinecap="round" />
      <path d="M138 100L137 109" stroke="#2b2b30" strokeWidth="3.8" strokeLinecap="round" />
    </svg>
  );
}

/** The shoe from behind: collar opening, heel counter, pull tab and a flared sole. */
function HeelView({c}: {c: Colorway}) {
  const shade = `sneaker-heel-${useId().replace(/:/g, '')}`;
  return (
    <svg viewBox="22 26 366 164" aria-hidden="true">
      <defs>
        <linearGradient id={shade} x1="0" x2="1">
          <stop stopColor="#000" stopOpacity=".14" />
          <stop offset=".35" stopColor="#fff" stopOpacity=".3" />
          <stop offset=".7" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".18" />
        </linearGradient>
      </defs>
      <ellipse cx="200" cy="158" rx="62" ry="6" fill="#000" opacity=".18" />
      <path d="M166 140Q156 96 162 62Q166 44 200 42Q234 44 238 62Q244 96 234 140Z" fill={c.upper} />
      <path d="M170 64Q178 52 200 51Q222 52 230 64Q222 72 200 72Q178 72 170 64Z" fill="#2b2b33" />
      <path d="M172 64Q182 58 200 58Q218 58 228 64Q216 68 200 68Q184 68 172 64Z" fill="#45454f" />
      <path d="M164 140Q158 112 166 98Q200 116 234 98Q242 112 236 140Z" fill={c.accent} />
      <path d="M166 98Q200 116 234 98" fill="none" stroke="#fff" strokeOpacity=".55" strokeDasharray="3 3" transform="translate(0 4)" />
      <rect x="191" y="34" width="18" height="34" rx="6" fill={c.accent} />
      <rect x="196" y="40" width="8" height="12" rx="3" fill="#fff" opacity=".75" />
      <path d="M174 77L180 136M226 77L220 136" stroke="#352621" strokeDasharray="3 2" strokeOpacity=".5" />
      <path d="M191 101L196 88 204 83 199 94 212 87 208 96 198 102Z" fill={c.accent} />
      <path d="M166 140Q156 96 162 62Q166 44 200 42Q234 44 238 62Q244 96 234 140Z" fill={`url(#${shade})`} />
      <path d="M154 138H246Q256 138 256 148Q254 156 244 157H156Q146 156 144 148Q144 138 154 138Z" fill={c.sole} />
      <path d="M152 156H248Q256 156 256 160Q254 164 246 164H154Q146 164 144 160Q144 156 152 156Z" fill="#2b2b30" />
      <path d="M153 161H247" stroke="#a3a3af" strokeWidth="4" strokeDasharray="2 9" opacity=".6" />
      <path d="M158 140H243" stroke="#fff" strokeOpacity=".78" strokeWidth="2" />
      <path d="M150 148H250" stroke="#000" strokeOpacity=".14" strokeWidth="1.6" />
    </svg>
  );
}

interface SneakerState {
  colorway: number;
  view: View;
  inBag: boolean;
}

function SneakerDesignerDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<SneakerState>(() => ({colorway: 0, view: 'side', inBag: false}));
  const c = COLORWAYS[state.colorway];
  const viewLabel = state.view === 'side' ? (isId ? 'tampak samping' : 'side view') : isId ? 'tampak tumit' : 'heel view';

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-sneaker">
        <div className="mh-demo-row mh-demo-between">
          <div className="mh-demo-stack-tight">
            <Heading level={2} accessibilityLevel={3} weight="bold">
              Trail Runner 02
            </Heading>
            <Text size="sm" color="secondary">
              {isId ? 'Rancang sendiri · Rp 1.290.000' : 'Made to order · $129'}
            </Text>
          </div>
          <SegmentedControl
            label={isId ? 'Tampilan' : 'View'}
            size="sm"
            value={state.view}
            onChange={value => setState(s => ({...s, view: value as View}))}
          >
            <SegmentedControlItem value="side" label={isId ? 'Samping' : 'Side'} />
            <SegmentedControlItem value="heel" label={isId ? 'Tumit' : 'Heel'} />
          </SegmentedControl>
        </div>
        <div
          className="mh-demo-sneaker-stage"
          role="img"
          aria-label={`Trail Runner 02, ${c.label[lang]}, ${viewLabel}`}
        >
          <Plinth c={c} />
          {state.view === 'side' ? <SideView c={c} /> : <HeelView c={c} />}
          {state.view === 'side' && (
            <span className="mh-demo-sneaker-tip" data-gallery-loop="lace-tip">
              <LaceTip c={c} />
            </span>
          )}
        </div>
        <div className="mh-demo-row mh-demo-between">
          <div className="mh-demo-row mh-demo-sneaker-colors" role="group" aria-label={isId ? 'Warna' : 'Colorway'}>
            {COLORWAYS.map((way, i) => (
              <ColorSwatch
                key={way.accent}
                color={way.accent}
                label={way.label[lang]}
                size="sm"
                isSelected={state.colorway === i}
                onSelect={() => setState(s => ({...s, colorway: i, inBag: false}))}
              />
            ))}
            <Text size="sm" weight="bold">
              {c.label[lang]}
            </Text>
          </div>
          <Button
            variant={state.inBag ? 'secondary' : 'primary'}
            size="sm"
            label={state.inBag ? (isId ? 'Ada di tas' : 'In your bag') : isId ? 'Tambah ke tas' : 'Add to bag'}
            icon={state.inBag ? <Check size={14} /> : <ShoppingBag size={14} />}
            onClick={() => setState(s => ({...s, inBag: !s.inBag}))}
          />
        </div>
      </DemoCard>
    </div>
  );
}

export const sneakerDesigner: GalleryDemoDefinition = {
  id: 'sneaker-designer',
  collection: 'commerce',
  title: {id: 'Rancang sepatu', en: 'Sneaker studio'},
  subtitle: {id: 'Pilih warna, lihat dari dua sisi', en: 'Pick a colorway, see two views'},
  idea: {
    id: 'Toko sepatu yang memungkinkan pembeli merancang warna sepatunya dan melihatnya dari samping dan belakang',
    en: 'A sneaker shop where buyers design a colorway and see the shoe from the side and the heel',
  },
  components: ['segmented-control', 'color-swatch', 'button', 'card'],
  loops: [
    {
      target: 'lace-tip',
      duration: 3600,
      easing: 'ease-in-out',
      keyframes: [{transform: 'rotate(0deg)'}, {transform: 'rotate(9deg)'}, {transform: 'rotate(0deg)'}],
    },
  ],
  Demo: SneakerDesignerDemo,
};
