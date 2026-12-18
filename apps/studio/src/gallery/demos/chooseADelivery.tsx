import React from 'react';
import {Badge, Button, Heading, Text} from '@astryxdesign/core';
import {ChoiceTiles} from '@mehan/astryx';
import {Check, Package, Plane, Truck, Undo2, type LucideIcon} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';
import type {StudioLang} from '../../studioState';

type Method = 'pickup' | 'standard' | 'express';

const METHODS: ReadonlyArray<{
  id: Method;
  icon: LucideIcon;
  label: {id: string; en: string};
  estimate: {id: string; en: string};
  cost: {id: number; en: number};
}> = [
  {id: 'pickup', icon: Package, label: {id: 'Ambil', en: 'Pickup'}, estimate: {id: 'Siap hari ini', en: 'Ready today'}, cost: {id: 0, en: 0}},
  {id: 'standard', icon: Truck, label: {id: 'Reguler', en: 'Standard'}, estimate: {id: 'Tiba 22 Des', en: 'Arrives Dec 22'}, cost: {id: 18000, en: 6}},
  {id: 'express', icon: Plane, label: {id: 'Kilat', en: 'Express'}, estimate: {id: 'Tiba 18 Des', en: 'Arrives Dec 18'}, cost: {id: 35000, en: 12}},
];

/** The basket subtotal before delivery. */
const SUBTOTAL = {id: 185000, en: 48};

interface DeliveryState {
  method: Method;
  isConfirmed: boolean;
}

function formatPrice(value: number, lang: StudioLang): string {
  return lang === 'id'
    ? new Intl.NumberFormat('id-ID', {style: 'currency', currency: 'IDR', maximumFractionDigits: 0}).format(value)
    : new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD', maximumFractionDigits: 0}).format(value);
}

function ChooseADeliveryDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<DeliveryState>(() => ({method: 'standard', isConfirmed: false}));
  const method = METHODS.find(m => m.id === state.method) ?? METHODS[1];
  const total = formatPrice(SUBTOTAL[lang] + method.cost[lang], lang);

  if (state.isConfirmed) {
    return (
      <div className="mh-demo mh-demo-center">
        <DemoCard className="mh-demo-sheet mh-demo-done">
          <Package size={36} aria-hidden="true" />
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {method.estimate[lang]}
          </Heading>
          <Text color="secondary">{`${method.label[lang]} · ${total}`}</Text>
          <Button
            variant="secondary"
            size="sm"
            label={isId ? 'Ubah pengiriman' : 'Change delivery'}
            icon={<Undo2 size={14} />}
            onClick={() => setState(s => ({...s, isConfirmed: false}))}
          />
        </DemoCard>
      </div>
    );
  }

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-ship">
        <div className="mh-demo-row mh-demo-between">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {isId ? 'Pengiriman' : 'Delivery method'}
          </Heading>
          <Badge variant="neutral" label={isId ? '1 barang' : '1 item'} />
        </div>
        <ChoiceTiles
          label={isId ? 'Metode pengiriman' : 'Delivery method'}
          isLabelHidden
          columns={3}
          density="compact"
          value={state.method}
          onChange={value => setState(s => ({...s, method: value as Method}))}
          options={METHODS.map(m => {
            const Icon = m.icon;
            return {
              value: m.id,
              label: m.label[lang],
              visual: (
                <span
                  className="mh-demo-ship-icon"
                  data-gallery-loop={m.id === state.method ? 'vehicle' : undefined}
                  aria-hidden="true"
                >
                  <Icon size={28} strokeWidth={1.6} />
                </span>
              ),
            };
          })}
        />
        <div className="mh-demo-row mh-demo-between mh-demo-ship-price">
          <Text size="sm" color="secondary">
            {method.estimate[lang]}
          </Text>
          <Text size="sm" weight="bold" hasTabularNumbers>
            {method.cost[lang] ? formatPrice(method.cost[lang], lang) : isId ? 'Gratis' : 'Free'}
          </Text>
        </div>
        <div className="mh-demo-row mh-demo-between">
          <Text weight="bold" hasTabularNumbers>
            {`Total ${total}`}
          </Text>
          <Button
            variant="primary"
            size="sm"
            label={isId ? 'Konfirmasi' : 'Confirm delivery'}
            icon={<Check size={14} />}
            onClick={() => setState(s => ({...s, isConfirmed: true}))}
          />
        </div>
      </DemoCard>
    </div>
  );
}

export const chooseADelivery: GalleryDemoDefinition = {
  id: 'choose-a-delivery',
  collection: 'forms',
  title: {id: 'Pilih pengiriman', en: 'Delivery choice'},
  subtitle: {id: 'Ongkir dan perkiraan tiba', en: 'Cost and arrival date'},
  idea: {
    id: 'Langkah checkout untuk memilih metode pengiriman dengan ongkir dan perkiraan tiba yang langsung terlihat',
    en: 'A checkout step for choosing a delivery method with its cost and arrival date shown at once',
  },
  components: ['choice-tiles', 'badge', 'button', 'card'],
  loops: [
    {
      target: 'vehicle',
      duration: 3200,
      easing: 'ease-in-out',
      keyframes: [{transform: 'translateX(0)'}, {transform: 'translateX(3px)'}, {transform: 'translateX(0)'}],
    },
  ],
  Demo: ChooseADeliveryDemo,
};
