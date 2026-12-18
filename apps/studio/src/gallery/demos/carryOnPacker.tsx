import React from 'react';
import {Button, IconButton, Text} from '@astryxdesign/core';
import {InlineMessage} from '@mehan/astryx';
import {BookOpen, Camera, Droplets, Footprints, RotateCw, Shirt, Undo2, type LucideIcon} from 'lucide-react';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

const COLS = 6;
const ROWS = 4;
/** Size of one packing cell in the illustration, in CSS pixels. */
const CELL = 30;

type ItemId = 'jacket' | 'shoes' | 'camera' | 'toiletry' | 'book';

interface Item {
  id: ItemId;
  x: number;
  y: number;
  w: number;
  h: number;
  canRotate: boolean;
  icon: LucideIcon;
  /** Fabric and object colours of the illustration, not interface colours. */
  fill: string;
  label: {id: string; en: string};
}

const ITEMS: readonly Item[] = [
  {id: 'jacket', x: 0, y: 0, w: 3, h: 2, canRotate: true, icon: Shirt, fill: 'oklch(0.82 0.07 250)', label: {id: 'Jaket', en: 'Jacket'}},
  {id: 'shoes', x: 0, y: 2, w: 2, h: 2, canRotate: false, icon: Footprints, fill: 'oklch(0.84 0.07 35)', label: {id: 'Sepatu', en: 'Shoes'}},
  {id: 'camera', x: 3, y: 0, w: 2, h: 1, canRotate: true, icon: Camera, fill: 'oklch(0.8 0.03 260)', label: {id: 'Kamera', en: 'Camera'}},
  {id: 'toiletry', x: 3, y: 2, w: 2, h: 2, canRotate: false, icon: Droplets, fill: 'oklch(0.86 0.07 165)', label: {id: 'Perlengkapan mandi', en: 'Toiletries'}},
  {id: 'book', x: 5, y: 0, w: 1, h: 3, canRotate: true, icon: BookOpen, fill: 'oklch(0.87 0.09 88)', label: {id: 'Buku', en: 'Book'}},
];

interface PackState {
  rotated: Record<ItemId, boolean>;
  /** The item rotated last, for one-step undo. */
  last: ItemId | null;
}

function footprint(item: Item, rotated: boolean) {
  return rotated ? {w: item.h, h: item.w} : {w: item.w, h: item.h};
}

type Problem = {kind: 'outside'; item: Item} | {kind: 'overlap'; item: Item; other: Item} | null;

/** The first packing problem, or `null` when everything fits. */
function findProblem(rotated: Record<ItemId, boolean>): {problem: Problem; clashing: Set<ItemId>} {
  const owner = new Map<string, Item>();
  const clashing = new Set<ItemId>();
  let problem: Problem = null;
  for (const item of ITEMS) {
    const {w, h} = footprint(item, rotated[item.id]);
    for (let dx = 0; dx < w; dx += 1) {
      for (let dy = 0; dy < h; dy += 1) {
        const cx = item.x + dx;
        const cy = item.y + dy;
        if (cx >= COLS || cy >= ROWS) {
          clashing.add(item.id);
          problem ??= {kind: 'outside', item};
          continue;
        }
        const key = `${cx}:${cy}`;
        const other = owner.get(key);
        if (other && other.id !== item.id) {
          clashing.add(item.id).add(other.id);
          problem ??= {kind: 'overlap', item, other};
        } else {
          owner.set(key, item);
        }
      }
    }
  }
  return {problem, clashing};
}

function Suitcase() {
  return (
    <svg viewBox="0 0 220 168" aria-hidden="true">
      <rect x="66" y="2" width="88" height="20" rx="10" fill="none" stroke="oklch(0.38 0.04 262)" strokeWidth="6" />
      <rect x="4" y="16" width="212" height="148" rx="18" fill="oklch(0.38 0.04 262)" />
      <rect x="12" y="24" width="196" height="132" rx="12" fill="oklch(0.93 0.02 85)" />
      <path d="M12 52 H208 M12 128 H208" stroke="oklch(0.86 0.03 85)" strokeWidth="1" strokeDasharray="3 4" />
    </svg>
  );
}

function CarryOnPackerDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<PackState>(() => ({
    rotated: {jacket: false, shoes: false, camera: false, toiletry: false, book: true},
    last: null,
  }));
  const {problem, clashing} = findProblem(state.rotated);
  const message =
    problem === null
      ? isId
        ? 'Semua barang muat di koper.'
        : 'Everything fits in the case.'
      : problem.kind === 'outside'
        ? isId
          ? `${problem.item.label.id} keluar dari koper.`
          : `The ${problem.item.label.en.toLowerCase()} sticks out of the case.`
        : isId
          ? `${problem.item.label.id} menabrak ${problem.other.label.id.toLowerCase()}.`
          : `The ${problem.item.label.en.toLowerCase()} overlaps the ${problem.other.label.en.toLowerCase()}.`;

  return (
    <div className="mh-demo">
      <div className="mh-demo-panel mh-demo-carry">
        <div className="mh-demo-carry-art">
          <Suitcase />
          <span className="mh-demo-carry-strap" data-gallery-loop="strap" aria-hidden="true" />
          <div className="mh-demo-carry-grid" aria-hidden="true">
            {ITEMS.map(item => {
              const {w, h} = footprint(item, state.rotated[item.id]);
              const Icon = item.icon;
              return (
                <span
                  key={item.id}
                  className={`mh-demo-carry-item${clashing.has(item.id) ? ' is-clashing' : ''}`}
                  style={{
                    left: item.x * CELL,
                    top: item.y * CELL,
                    width: w * CELL - 4,
                    height: h * CELL - 4,
                    background: item.fill,
                  }}
                >
                  <Icon size={16} />
                </span>
              );
            })}
          </div>
        </div>
        <div className="mh-demo-carry-side">
          <Text size="lg" weight="bold">
            {isId ? 'Koper kabin' : 'Carry-on'}
          </Text>
          <ul className="mh-demo-carry-list">
            {ITEMS.filter(item => item.canRotate).map(item => (
              <li key={item.id} className="mh-demo-carry-row">
                <Text size="sm">{item.label[lang]}</Text>
                <IconButton
                  variant="ghost"
                  size="sm"
                  label={isId ? `Putar ${item.label.id.toLowerCase()}` : `Rotate the ${item.label.en.toLowerCase()}`}
                  icon={<RotateCw size={14} />}
                  onClick={() =>
                    setState(s => ({
                      rotated: {...s.rotated, [item.id]: !s.rotated[item.id]},
                      last: item.id,
                    }))
                  }
                />
              </li>
            ))}
          </ul>
          <InlineMessage status={problem === null ? 'success' : 'warning'} message={message} />
          <Button
            variant="ghost"
            size="sm"
            label={isId ? 'Urungkan' : 'Undo'}
            icon={<Undo2 size={14} />}
            isDisabled={state.last === null}
            onClick={() =>
              setState(s =>
                s.last === null
                  ? s
                  : {rotated: {...s.rotated, [s.last]: !s.rotated[s.last]}, last: null},
              )
            }
          />
        </div>
      </div>
    </div>
  );
}

export const carryOnPacker: GalleryDemoDefinition = {
  id: 'carry-on-packer',
  collection: 'travel',
  title: {id: 'Atur koper', en: 'Carry-on packer'},
  subtitle: {id: 'Putar barang sampai muat', en: 'Rotate items until they fit'},
  idea: {
    id: 'Aplikasi perjalanan untuk menata barang di koper kabin dan memberi tahu bila ada yang tidak muat',
    en: 'A travel app for arranging items in a carry-on case that warns when something does not fit',
  },
  components: ['icon-button', 'inline-message', 'button', 'card'],
  loops: [
    {
      target: 'strap',
      duration: 4200,
      easing: 'ease-in-out',
      keyframes: [{transform: 'rotate(0deg)'}, {transform: 'rotate(3deg)'}, {transform: 'rotate(0deg)'}],
    },
  ],
  Demo: CarryOnPackerDemo,
};
