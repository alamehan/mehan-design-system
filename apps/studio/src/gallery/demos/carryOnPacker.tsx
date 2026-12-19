import React from 'react';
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
  {id: 'sweater', name: {id: 'Sweter', en: 'Sweater'}, x: 0, y: 0, w: 2, h: 2, fill: '#9fb7d6', edge: '#6d89b0'},
  {id: 'shoes', name: {id: 'Sepatu', en: 'Shoes'}, x: 4, y: 0, w: 2, h: 2, fill: '#c9a27c', edge: '#9a7550'},
  {id: 'kit', name: {id: 'Tas mandi', en: 'Wash bag'}, x: 4, y: 2, w: 2, h: 2, fill: '#9ccfb9', edge: '#5f9f86'},
  {id: 'book', name: {id: 'Buku', en: 'Book'}, x: 0, y: 3, w: 2, h: 1, fill: '#e3b8c8', edge: '#b9809a'},
];

/** Each movable item, lying flat (`w` × `h`) or turned (`h` × `w`) from the same corner. */
const MOVABLE: Record<Movable, Omit<Item, 'id'>> = {
  jacket: {name: {id: 'Jaket', en: 'Jacket'}, x: 2, y: 0, w: 3, h: 2, fill: '#e7a25c', edge: '#b9732f'},
  camera: {name: {id: 'Tas kamera', en: 'Camera case'}, x: 0, y: 2, w: 2, h: 1, fill: '#8f8aa8', edge: '#635e80'},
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
          <path d={`M3 ${h / 2}H${w - 3}`} {...line} opacity=".5" />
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
          <path d={`M12 ${h - 14}h${w / 3}`} {...line} opacity=".5" />
        </g>
      );
    case 'book':
      return (
        <g>
          <rect x="3" y="3" width={w - 6} height={h - 6} rx="3" fill={fill} />
          <rect x="3" y="3" width="8" height={h - 6} rx="2" fill={edge} opacity=".7" />
          <path d={`M17 ${h / 2 - 3}h${w / 2}M17 ${h / 2 + 3}h${w / 3}`} {...line} opacity=".7" />
        </g>
      );
    case 'jacket':
      return (
        <g>
          <rect x="3" y="3" width={w - 6} height={h - 6} rx="8" fill={fill} />
          <path d={`M${w / 2 - 14} 3L${w / 2} 18L${w / 2 + 14} 3Z`} fill={edge} opacity=".6" />
          <path d={`M${w / 2} 18V${h - 4}`} stroke={edge} strokeWidth="2" strokeDasharray="2 1.5" />
          <rect x="12" y={h - 20} width="16" height="10" rx="2.5" {...line} />
          <rect x={w - 28} y={h - 20} width="16" height="10" rx="2.5" {...line} />
        </g>
      );
    default:
      return (
        <g>
          <rect x="3" y="3" width={w - 6} height={h - 6} rx="7" fill={fill} />
          <circle cx={w * 0.66} cy={h / 2} r={h / 2 - 7} fill={edge} />
          <circle cx={w * 0.66} cy={h / 2} r={h / 2 - 11} fill="#2a2840" />
          <circle cx={w * 0.66 - 2} cy={h / 2 - 2} r="1.6" fill="#fff" opacity=".7" />
          <rect x="9" y="8" width="10" height="5" rx="2" fill={edge} />
        </g>
      );
  }
}

function Suitcase({items, clashing}: {items: readonly Item[]; clashing: ReadonlySet<string>}) {
  const w = COLS * CELL;
  const h = ROWS * CELL;
  return (
    <svg viewBox={`-15 -26 ${w + 30} ${h + 42}`} aria-hidden="true">
      <rect x={w / 2 - 24} y="-25" width="48" height="16" rx="7" className="mh-demo-case-handle" />
      <rect x="-14" y="-14" width={w + 28} height={h + 28} rx="16" className="mh-demo-case-shell" />
      {[
        [-14, -14],
        [w + 2, -14],
        [-14, h + 2],
        [w + 2, h + 2],
      ].map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="12" height="12" rx="5" className="mh-demo-case-corner" />
      ))}
      <rect x="-5" y="-5" width={w + 10} height={h + 10} rx="9" className="mh-demo-case-lining" />
      <rect x="-9" y="-9" width={w + 18} height={h + 18} rx="12" className="mh-demo-case-zip" />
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
            <g transform={turned ? `translate(${X + W} ${Y}) rotate(90)` : `translate(${X} ${Y})`}>
              <Thing id={it.id} w={local.w} h={local.h} fill={it.fill} edge={it.edge} />
            </g>
            {clashing.has(it.id) && (
              <rect x={X + 1} y={Y + 1} width={W - 2} height={H - 2} rx="7" fill="#d23c3c" fillOpacity=".12" stroke="#d23c3c" strokeWidth="2" strokeDasharray="4 3" />
            )}
          </g>
        );
      })}
      <path d={`M${w * 0.33} -5V${h + 5}M${w * 0.67} -5V${h + 5}`} className="mh-demo-case-strap" />
    </svg>
  );
}

function CarryOnPackerDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<PackState>(() => ({turned: {jacket: false, camera: false}, previous: null}));
  const {items, clashes, outside, free} = packCase(state.turned);
  const clashing = new Set([...clashes.flat(), ...outside].map(it => it.id));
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
      <DemoCard className="mh-demo-sheet mh-demo-pack">
        <div className="mh-demo-pack-body">
          <div className="mh-demo-pack-art" role="img" aria-label={isId ? 'Koper kabin yang terbuka' : 'An open carry-on case'}>
            <Suitcase items={items} clashing={clashing} />
            <span className="mh-demo-pack-strap" data-gallery-loop="strap" aria-hidden="true" />
          </div>
          <div className="mh-demo-pack-side">
            <div className="mh-demo-stack-tight">
              <Heading level={2} accessibilityLevel={3} weight="bold">
                {isId ? 'Koper kabin' : 'Carry-on'}
              </Heading>
              <Text size="sm" color="secondary">
                {isId ? 'Putar barang agar muat' : 'Turn items to fit'}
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
