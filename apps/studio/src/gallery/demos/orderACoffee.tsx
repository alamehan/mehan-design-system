import React from 'react';
import {Button, Heading, SegmentedControl, SegmentedControlItem, Text} from '@astryxdesign/core';
import {ChoiceTiles} from '@mehan/astryx';
import {ShoppingBag, Undo2} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';
import type {StudioLang} from '../../studioState';

type Drink = 'flat' | 'latte' | 'mocha';
type Size = 'small' | 'regular' | 'large';

const DRINKS: ReadonlyArray<{
  id: Drink;
  label: {id: string; en: string};
  recipe: {id: string; en: string};
  price: {id: number; en: number};
}> = [
  {
    id: 'flat',
    label: {id: 'Flat white', en: 'Flat white'},
    recipe: {id: 'Espresso ganda dengan lapisan tipis susu.', en: 'Double espresso with a thin layer of steamed milk.'},
    price: {id: 32000, en: 3.5},
  },
  {
    id: 'latte',
    label: {id: 'Latte', en: 'Latte'},
    recipe: {id: 'Espresso, susu hangat, dan sedikit busa.', en: 'Espresso, steamed milk and a cap of foam.'},
    price: {id: 38000, en: 4.25},
  },
  {
    id: 'mocha',
    label: {id: 'Mocha', en: 'Mocha'},
    recipe: {id: 'Cokelat, espresso, dan susu di bawah busa tebal.', en: 'Chocolate, espresso and milk under a thick layer of foam.'},
    price: {id: 42000, en: 4.75},
  },
];

const SIZES: ReadonlyArray<{id: Size; label: {id: string; en: string}; extra: {id: number; en: number}}> = [
  {id: 'small', label: {id: 'Kecil', en: 'Small'}, extra: {id: 0, en: 0}},
  {id: 'regular', label: {id: 'Sedang', en: 'Regular'}, extra: {id: 5000, en: 0.5}},
  {id: 'large', label: {id: 'Besar', en: 'Large'}, extra: {id: 9000, en: 1}},
];

interface CoffeeState {
  drink: Drink;
  size: Size;
  inBag: boolean;
}

function formatPrice(value: number, lang: StudioLang): string {
  return lang === 'id'
    ? new Intl.NumberFormat('id-ID', {style: 'currency', currency: 'IDR', maximumFractionDigits: 0}).format(value)
    : new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD'}).format(value);
}

/** A glass cup whose stripes show the drink's layers (illustration colours). */
function Cup({drink}: {drink: Drink}) {
  return (
    <span className={`mh-demo-cup mh-demo-cup-${drink}`} aria-hidden="true">
      <span />
    </span>
  );
}

function OrderACoffeeDemo({mode, lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<CoffeeState>(() => ({drink: 'latte', size: 'regular', inBag: false}));
  const drink = DRINKS.find(d => d.id === state.drink) ?? DRINKS[1];
  const size = SIZES.find(s => s.id === state.size) ?? SIZES[1];
  const price = formatPrice(drink.price[lang] + size.extra[lang], lang);

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-coffee">
        {state.inBag ? (
          <div className="mh-demo-coffee-bag">
            <ShoppingBag size={32} />
            <Heading level={2} accessibilityLevel={3} weight="bold">
              {isId ? 'Masuk ke tas' : 'Added to your bag'}
            </Heading>
            <Text color="secondary">
              {`${size.label[lang]} ${drink.label[lang].toLowerCase()} · ${price}`}
            </Text>
            <Button
              variant="secondary"
              size="sm"
              label={isId ? 'Ubah pesanan' : 'Edit order'}
              icon={<Undo2 size={14} />}
              onClick={() => setState(s => ({...s, inBag: false}))}
            />
          </div>
        ) : (
          <>
            <div className="mh-demo-row mh-demo-between">
              <Heading level={2} accessibilityLevel={3} weight="bold">
                {isId ? 'Racik kopimu' : 'Build your coffee'}
              </Heading>
              <Text size="lg" weight="bold" hasTabularNumbers>
                {price}
              </Text>
            </div>
            <ChoiceTiles
              className="mh-demo-coffee-tiles"
              label={isId ? 'Resep kopi' : 'Coffee recipe'}
              isLabelHidden
              columns={3}
              density="compact"
              value={state.drink}
              onChange={value => setState(s => ({...s, drink: value as Drink}))}
              options={DRINKS.map(d => ({
                value: d.id,
                label: d.label[lang],
                visual: (
                  <span
                    className="mh-demo-cup-slot"
                    data-gallery-loop={d.id === state.drink ? 'foam' : undefined}
                  >
                    <Cup drink={d.id} />
                  </span>
                ),
              }))}
            />
            {mode === 'live' && (
              <Text size="xsm" color="secondary">
                {drink.recipe[lang]}
              </Text>
            )}
            <div className="mh-demo-row mh-demo-between">
              <SegmentedControl
                label={isId ? 'Ukuran' : 'Size'}
                size="sm"
                value={state.size}
                onChange={value => setState(s => ({...s, size: value as Size}))}
              >
                {SIZES.map(s => (
                  <SegmentedControlItem key={s.id} value={s.id} label={s.label[lang]} />
                ))}
              </SegmentedControl>
              <Button
                variant="primary"
                size="sm"
                label={isId ? 'Tambah' : 'Add to bag'}
                onClick={() => setState(s => ({...s, inBag: true}))}
              />
            </div>
          </>
        )}
      </DemoCard>
    </div>
  );
}

export const orderACoffee: GalleryDemoDefinition = {
  id: 'order-a-coffee',
  collection: 'forms',
  title: {id: 'Racik kopi', en: 'Coffee order'},
  subtitle: {id: 'Pilih minuman dan ukuran', en: 'Pick a drink and a size'},
  idea: {
    id: 'Aplikasi pesan kopi untuk memilih minuman dan ukuran dengan harga yang langsung berubah',
    en: 'A coffee ordering app for choosing a drink and a size with a price that updates at once',
  },
  components: ['choice-tiles', 'segmented-control', 'button', 'card'],
  loops: [
    {
      target: 'foam',
      duration: 3600,
      easing: 'ease-in-out',
      keyframes: [{transform: 'translateY(0)'}, {transform: 'translateY(-2px)'}, {transform: 'translateY(0)'}],
    },
  ],
  Demo: OrderACoffeeDemo,
};
