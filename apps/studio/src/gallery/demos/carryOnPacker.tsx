import React, {useId} from 'react';
import {Button, Heading, IconButton, Text} from '@astryxdesign/core';
import {InlineMessage} from '@mehan/astryx';
import {RotateCw, Undo2} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

/** The case holds a 6 × 4 grid of cells. */
const COLS = 6;
const ROWS = 4;
const CELL = 26;

type Movable = 'jacket' | 'camera';

interface Item {
  id: string;
  name: {id: string; en: string};
  x: number;
  y: number;
  w: number;
  h: number;
  /** Illustration colors of the packed object. */
  fill: string;
  edge: string;
}

const FIXED: readonly Item[] = [
  {id: 'sweater', name: {id: 'Sweter', en: 'Sweater'}, x: 0, y: 0, w: 2, h: 2, fill: '#79b6fa', edge: '#234b83'},
  {id: 'shoes', name: {id: 'Sepatu', en: 'Shoes'}, x: 4, y: 0, w: 2, h: 2, fill: '#fff1cc', edge: '#985229'},
  {id: 'kit', name: {id: 'Tas mandi', en: 'Wash bag'}, x: 4, y: 2, w: 2, h: 2, fill: '#52c4ad', edge: '#125754'},
  {id: 'book', name: {id: 'Buku', en: 'Book'}, x: 0, y: 3, w: 2, h: 1, fill: '#e3b8c8', edge: '#b9809a'},
];

/** Each movable item, lying flat (`w` × `h`) or turned (`h` × `w`) from the same corner. */
const MOVABLE: Record<Movable, Omit<Item, 'id'>> = {
  jacket: {name: {id: 'Jaket', en: 'Jacket'}, x: 2, y: 0, w: 3, h: 2, fill: '#ff9d32', edge: '#ab4519'},
  camera: {name: {id: 'Tas kamera', en: 'Camera case'}, x: 0, y: 2, w: 2, h: 1, fill: '#a19acb', edge: '#534882'},
};

interface PackState {
  turned: Readonly<Record<Movable, boolean>>;
  /** The arrangement before the last turn, for a one-step undo. */
  previous: Readonly<Record<Movable, boolean>> | null;
}

function placed(id: Movable, turned: boolean): Item {
  const m = MOVABLE[id];
  return {...m, id, w: turned ? m.h : m.w, h: turned ? m.w : m.h};
}

function overlaps(a: Item, b: Item) {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

/** The packed case, and which pairs of items share a cell or stick out. */
export function packCase(turned: Readonly<Record<Movable, boolean>>) {
  const items = [...FIXED, placed('jacket', turned.jacket), placed('camera', turned.camera)];
  const clashes: Array<[Item, Item]> = [];
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) if (overlaps(items[i], items[j])) clashes.push([items[i], items[j]]);
  }
  const outside = items.filter(it => it.x + it.w > COLS || it.y + it.h > ROWS);
  const used = items.reduce((sum, it) => sum + it.w * it.h, 0);
  return {items, clashes, outside, free: COLS * ROWS - used};
}

/** One packed object drawn lying flat in its own w × h box, before any turn. */
function Thing({id, w, h, fill, edge}: {id: string; w: number; h: number; fill: string; edge: string}) {
  const line = {stroke: edge, strokeWidth: 1.4, strokeLinecap: 'round' as const, fill: 'none'};
  switch (id) {
    case 'sweater':
      return (
        <g>
          <rect x="3" y="3" width={w - 6} height={h - 6} rx="7" fill={fill} />
          <path d={`M${w / 2 - 9} 3Q${w / 2} 13 ${w / 2 + 9} 3`} fill={edge} opacity=".55" />
          <path d="M5 18H45M5 24H45M5 30H45" stroke="#e2f9ff" strokeWidth="3" />
          <path d="M5 14Q9 10 11 29L6 41M45 14Q40 10 39 29L44 41" {...line} />
          {Array.from({length: 7}, (_, i) => (
            <path key={i} d={`M${9 + i * ((w - 18) / 6)} ${h - 11}V${h - 5}`} {...line} opacity=".6" />
          ))}
        </g>
      );
    case 'shoes':
      return (
        <g>
          {[0, 1].map(i => (
            <g key={i} transform={`translate(${6 + i * (w / 2 - 3)} 4)`}>
              <path d={`M${w / 4 - 4} 0Q${w / 2 - 6} 2 ${w / 2 - 7} ${h * 0.4}Q${w / 2 - 6} ${h - 10} ${w / 4 - 4} ${h - 8}Q2 ${h - 10} 1 ${h * 0.4}Q2 2 ${w / 4 - 4} 0Z`} fill={fill} stroke={edge} strokeWidth="1.2" />
              <ellipse cx="9" cy="33" rx="5.5" ry="8" fill="#593e42" />
              <path d="M3 7Q10 2 16 8M5 12L15 24M14 12L4 24" stroke="#dd7d36" fill="none" />
              <path d={`M${w / 4 - 10} ${h * 0.28}h12M${w / 4 - 10} ${h * 0.38}h12M${w / 4 - 10} ${h * 0.48}h12`} {...line} />
            </g>
          ))}
        </g>
      );
    case 'kit':
      return (
        <g>
          <path d={`M5 12Q5 4 14 4H${w - 14}Q${w - 5} 4 ${w - 5} 12V${h - 9}Q${w - 5} ${h - 4} ${w - 12} ${h - 4}H12Q5 ${h - 4} 5 ${h - 9}Z`} fill={fill} />
          <path d={`M8 13H${w - 8}`} stroke={edge} strokeWidth="2.4" strokeDasharray="1.6 1.6" />
          <rect x={w - 18} y="10" width="8" height="9" rx="2" fill={edge} />
          <rect x="12" y="22" width="26" height="15" rx="4" fill="#137465" />
          <path d="M20 29H30M25 24V34" stroke="white" strokeWidth="3" />
        </g>
      );
    case 'book':
      return (
        <g>
          <rect x="3" y="3" width={w - 6} height={h - 6} rx="3" fill={fill} />
          <rect x="3" y="3" width="8" height={h - 6} rx="2" fill={edge} opacity=".7" />
          <path d="M15 8H39M15 12H32" stroke="#953554" strokeWidth="1.7" />
          <path d="M35 15V24L38 22L41 24V15Z" fill="#a12e33" />
        </g>
      );
    case 'jacket':
      return (
        <g>
          <rect x="3" y="3" width={w - 6} height={h - 6} rx="8" fill={fill} />
          <path d="M5 14H71M5 24H71M5 34H71M5 43H71" stroke={edge} opacity=".62" strokeWidth="1.7" />
          <path d="M6 11L15 6L27 26L15 41L5 36L13 25ZM70 11L61 6L49 26L61 41L71 36L63 25Z" fill="#ffb743" stroke={edge} />
          <path d={`M${w / 2 - 14} 3L${w / 2} 18L${w / 2 + 14} 3Z`} fill={edge} opacity=".6" />
          <path d={`M${w / 2} 18V${h - 4}`} stroke={edge} strokeWidth="2" strokeDasharray="2 1.5" />
          <path d="M22 39L30 32M54 39L46 32" {...line} />
        </g>
      );
    default:
      return (
        <g>
          <rect x="3" y="3" width={w - 6} height={h - 6} rx="7" fill={fill} />
          <circle cx="32" cy="12" r="8" fill="#1d2140" stroke="#e7e7ff" />
          <circle cx="32" cy="12" r="5.5" fill="#3a4c77" />
          <circle cx="32" cy="12" r="3.5" fill="#192644" />
          <circle cx="30" cy="10" r="1.8" fill="#8ee2ed" />
          <rect x="9" y="8" width="10" height="5" rx="2" fill={edge} />
        </g>
      );
  }
}

/** Wood grain, pool reflections and the shadow of a palm above the open case. */
function Deck({id}: {id: string}) {
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-water`} x2="1" y2=".4">
          <stop stopColor="#10678a" /><stop offset="1" stopColor="#62eed8" />
        </linearGradient>
        <pattern id={`${id}-boards`} patternUnits="userSpaceOnUse" width="80" height="22">
          <rect width="80" height="22" fill="#e0975a" />
          <path d="M0 1H80M0 6Q28 8 49 6T80 7" fill="none" stroke="#fbc887" strokeWidth="2" />
          <path d="M0 21H80M0 15Q40 17 80 15" stroke="#8f4e32" opacity=".74" />
        </pattern>
        <linearGradient id={`${id}-sun`} x2="1" y2=".5">
          <stop stopColor="#fff8b3" stopOpacity=".65" /><stop offset="1" stopColor="#703424" stopOpacity=".4" />
        </linearGradient>
      </defs>
      <rect x="-32" y="-38" width="220" height="174" fill={`url(#${id}-water)`} />
      <path d="M-30 -26Q-11 -14 9 -28T52 -32M-31 -6Q-8 -18 9 -4M-24 -39Q-28 -9 -10 14M-1 -35Q23 -12 67 -31" stroke="#dbfffa" strokeWidth="2" opacity=".6" fill="none" />
      <g transform="rotate(-19)">
        <rect x="-92" y="-5" width="320" height="230" fill={`url(#${id}-boards)`} stroke="#ffde99" strokeWidth="5" />
        <rect x="-92" y="-5" width="320" height="230" fill={`url(#${id}-sun)`} />
      </g>
      <path d="M93 -37Q146 -28 176 51Q178 16 148 -9Q174 5 192 41V14Q172 -12 145 -17Q173 -17 190 0V-19L153 -30L190 -26V-39Z" fill="#52482a" opacity=".36" />
    </g>
  );
}

function Suitcase({items, clashes}: {items: readonly Item[]; clashes: readonly [Item, Item][]}) {
  const id = useId().replace(/:/g, '');
  const w = COLS * CELL;
  const h = ROWS * CELL;
  return (
    <svg viewBox="-32 -38 220 174" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-shell`} x2=".6" y2="1">
          <stop stopColor="#4cb6b3" /><stop offset=".5" stopColor="#1f707d" /><stop offset="1" stopColor="#10394a" />
        </linearGradient>
        <linearGradient id={`${id}-fabric`} x2=".25" y2="1">
          <stop stopColor="#fff" stopOpacity=".35" />
          <stop offset=".46" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#290f21" stopOpacity=".28" />
        </linearGradient>
        <pattern id={`${id}-lining`} width={CELL} height={CELL} patternUnits="userSpaceOnUse">
          <rect width={CELL} height={CELL} fill="#223c54" stroke="#507281" strokeWidth="1.2" />
          <path d="M0 0L26 26M0 26L26 0" stroke="#416374" strokeWidth=".6" />
        </pattern>
        <pattern id={`${id}-warning`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
          <rect width="7" height="7" fill="#ffdcc3" fillOpacity=".5" />
          <path d="M1 0V7" stroke="#da3417" strokeWidth="3" />
        </pattern>
      </defs>
      <Deck id={id} />
      <g className="mh-demo-case-shadow">
        <rect x="54" y="-26" width="48" height="20" rx="7" fill="none" stroke="#173645" strokeWidth="6" />
        <path d="M63 -26H93" stroke="#b56134" strokeWidth="8" strokeLinecap="round" />
        <rect x="-14" y="-10" width={w + 28} height={h + 29} rx="16" fill="#102637" />
        <rect x="-14" y="-14" width={w + 28} height={h + 28} rx="16" fill={`url(#${id}-shell)`} stroke="#92e0ce" />
        <rect x="-6" y="-6" width={w + 12} height={h + 12} rx="9" fill={`url(#${id}-lining)`} stroke="#132837" strokeWidth="3" />
        <rect x="-9" y="-9" width={w + 18} height={h + 18} rx="12" fill="none" stroke="#ffe0a0" strokeDasharray="2 2" strokeWidth="1.5" />
        {[[-13, -13], [w + 1, -13], [-13, h + 1], [w + 1, h + 1]].map(([x, y]) => (
          <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
            <rect width="12" height="12" rx="4" fill="#a6532b" stroke="#ffbd71" />
            <circle cx="6" cy="6" r="2" fill="#ffe7a9" />
          </g>
        ))}
      </g>
      {items.map(it => {
        const box = MOVABLE[it.id as Movable] ?? it;
        const turned = it.w !== box.w;
        const X = it.x * CELL + 1;
        const Y = it.y * CELL + 1;
        const W = it.w * CELL - 2;
        const H = it.h * CELL - 2;
        const local = turned ? {w: H, h: W} : {w: W, h: H};
        return (
          <g key={it.id}>
            <g className="mh-demo-case-item" transform={turned ? `translate(${X + W} ${Y}) rotate(90)` : `translate(${X} ${Y})`}>
              <Thing id={it.id} w={local.w} h={local.h} fill={it.fill} edge={it.edge} />
              <rect x="3" y="3" rx="6" width={local.w - 6} height={local.h - 6} fill={`url(#${id}-fabric)`} />
            </g>
          </g>
        );
      })}
      {/* Mark only occupied cells shared by two items, even if both rotations conflict. */}
      {clashes.map(([a, b]) => {
        const x = Math.max(a.x, b.x);
        const y = Math.max(a.y, b.y);
        const width = (Math.min(a.x + a.w, b.x + b.w) - x) * CELL;
        const height = (Math.min(a.y + a.h, b.y + b.h) - y) * CELL;
        return (
          <g key={b.id} transform={`translate(${x * CELL} ${y * CELL})`}>
            <rect x="1" y="1" width={width - 2} height={height - 2} rx="5" fill={`url(#${id}-warning)`} stroke="#ac2708" strokeWidth="2" />
            <circle cx={width / 2} cy={height / 2} r="9" fill="#ac2708" stroke="#fff6cf" strokeWidth="1.5" />
            <path d={`M${width / 2} ${height / 2 - 4}v5m0 3v.2`} stroke="white" strokeLinecap="round" strokeWidth="2.4" />
          </g>
        );
      })}
      <g transform="translate(-30 124)">
        {[-6, 18, 39, 65, 78].map((angle, i) => (
          <g key={angle} transform={`rotate(${angle}) scale(${1 - (i % 2) * .24})`}>
            <path d="M0 0Q-15 -24 1 -44Q14 -19 0 0" fill={i % 2 ? '#6ea335' : '#217650'} />
            <path d="M0 0L1 -38" stroke="#b7d960" />
          </g>
        ))}
      </g>
    </svg>
  );
}

function CarryOnPackerDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<PackState>(() => ({turned: {jacket: false, camera: false}, previous: null}));
  const {items, clashes, free} = packCase(state.turned);
  const [first] = clashes;

  const turn = (id: Movable) =>
    setState(s => ({turned: {...s.turned, [id]: !s.turned[id]}, previous: s.turned}));
  const undo = () => setState(s => (s.previous ? {turned: s.previous, previous: null} : s));

  const message = first
    ? isId
      ? `${first[1].name.id} menimpa ${first[0].name.id.toLowerCase()}`
      : `${first[1].name.en} overlaps the ${first[0].name.en.toLowerCase()}`
    : isId
      ? `Semua muat, ${free} petak kosong`
      : `Everything fits, ${free} cells free`;

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-pack" padding={0}>
        <div className="mh-demo-pack-body">
          <div className="mh-demo-pack-art" role="img" aria-label={isId ? 'Koper kabin yang terbuka' : 'An open carry-on case'}>
            <Suitcase items={items} clashes={clashes} />
            <span className="mh-demo-pack-strap" data-gallery-loop="strap" aria-hidden="true">
              <svg viewBox="0 0 20 56">
                <path d="M8 1Q22 2 10 22Q-1 9 8 1" stroke="#502810" fill="none" strokeWidth="2" />
                <path d="M1 25L7 17H13L19 25V54H1Z" fill="#ffd661" stroke="#99421b" />
                <circle cx="10" cy="23" r="2" fill="#523425" />
                <path d="M5 32H15M5 36H15M5 44H15M5 48H15" stroke="#472917" strokeWidth="2" />
              </svg>
            </span>
          </div>
          <div className="mh-demo-pack-side">
            <div className="mh-demo-stack-tight">
              <Heading level={2} accessibilityLevel={3} weight="bold">
                {isId ? 'Koper kabin' : 'Carry-on'}
              </Heading>
              <Text size="sm" color="secondary">
                {isId ? 'Putar agar muat' : 'Turn items to fit'}
              </Text>
            </div>
            {(['jacket', 'camera'] as const).map(id => (
              <div key={id} className="mh-demo-row mh-demo-between">
                <Text size="sm">{MOVABLE[id].name[lang]}</Text>
                <IconButton
                  size="sm"
                  variant="secondary"
                  label={isId ? `Putar ${MOVABLE[id].name.id.toLowerCase()}` : `Rotate ${MOVABLE[id].name.en.toLowerCase()}`}
                  icon={<RotateCw size={16} />}
                  onClick={() => turn(id)}
                />
              </div>
            ))}
          </div>
        </div>
        <div className="mh-demo-row mh-demo-between mh-demo-pack-footer">
          <InlineMessage status={first ? 'warning' : 'success'} message={message} />
          <Button
            variant="secondary"
            size="sm"
            label={isId ? 'Urungkan' : 'Undo'}
            icon={<Undo2 size={14} />}
            isDisabled={!state.previous}
            onClick={undo}
          />
        </div>
      </DemoCard>
    </div>
  );
}

export const carryOnPacker: GalleryDemoDefinition = {
  id: 'carry-on-packer',
  collection: 'travel',
  title: {id: 'Kemas koper', en: 'Pack a carry-on'},
  subtitle: {id: 'Putar barang sampai semua muat', en: 'Turn items until everything fits'},
  idea: {
    id: 'Aplikasi pengemasan koper yang menandai barang bertumpuk dan membantu semuanya muat',
    en: 'A packing app that flags overlapping items and helps everything fit in a carry-on',
  },
  components: ['icon-button', 'inline-message', 'button', 'card'],
  loops: [
    {
      target: 'strap',
      duration: 5200,
      easing: 'ease-in-out',
      keyframes: [{transform: 'rotate(0deg)'}, {transform: 'rotate(-5deg)'}, {transform: 'rotate(0deg)'}],
    },
  ],
  Demo: CarryOnPackerDemo,
};
