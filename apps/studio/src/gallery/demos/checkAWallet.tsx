import React from 'react';
import {Button, List, ListItem, Text, ToggleButton} from '@astryxdesign/core';
import {ArrowDownLeft, Coffee, Eye, EyeOff, Plus, ShoppingBag, type LucideIcon} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';
import type {StudioLang} from '../../studioState';

interface Entry {
  icon: LucideIcon;
  label: {id: string; en: string};
  when: {id: string; en: string};
  amount: {id: number; en: number};
}

/** The sample amount one tap adds. Nothing is charged; every entry is made up. */
const TOP_UP: Entry = {icon: ArrowDownLeft, label: {id: 'Isi saldo', en: 'Top-up'}, when: {id: 'Baru saja', en: 'Just now'}, amount: {id: 50000, en: 5}};

const HISTORY: readonly Entry[] = [
  {icon: Coffee, label: {id: 'Kedai Senja', en: 'Dusk Coffee'}, when: {id: 'Hari ini, 08.12', en: 'Today, 8:12 AM'}, amount: {id: -38000, en: -4}},
  {icon: ShoppingBag, label: {id: 'Pasar Pagi', en: 'Morning Market'}, when: {id: 'Kemarin', en: 'Yesterday'}, amount: {id: -126000, en: -13}},
];

const OPENING = {id: 2480000, en: 248};

function formatMoney(value: number, lang: StudioLang, isSigned = false): string {
  const text =
    lang === 'id'
      ? new Intl.NumberFormat('id-ID', {style: 'currency', currency: 'IDR', maximumFractionDigits: 0}).format(Math.abs(value))
      : new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD', maximumFractionDigits: 0}).format(Math.abs(value));
  if (!isSigned) return text;
  return `${value < 0 ? '−' : '+'}${text}`;
}

interface WalletState {
  isHidden: boolean;
  topUps: number;
}

function CheckAWalletDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<WalletState>(() => ({isHidden: false, topUps: 0}));
  const balance = OPENING[lang] + state.topUps * TOP_UP.amount[lang];
  const entries = [...Array.from({length: Math.min(state.topUps, 2)}, () => TOP_UP), ...HISTORY].slice(0, 2);

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-wallet">
        <div className="mh-demo-wallet-top">
          <div className="mh-demo-wallet-card" aria-hidden="true">
            <span className="mh-demo-wallet-chip" />
            <span className="mh-demo-wallet-glint" data-gallery-loop="glint" />
            <span className="mh-demo-wallet-number">•••• 0836</span>
          </div>
          <div className="mh-demo-wallet-balance">
            <div className="mh-demo-row mh-demo-between">
              <Text size="sm" color="secondary">
                {isId ? 'Saldo tersedia' : 'Available balance'}
              </Text>
              <ToggleButton
                size="sm"
                isIconOnly
                label={state.isHidden ? (isId ? 'Tampilkan saldo' : 'Show balance') : isId ? 'Sembunyikan saldo' : 'Hide balance'}
                icon={<EyeOff size={16} />}
                pressedIcon={<Eye size={16} />}
                isPressed={state.isHidden}
                onPressedChange={isHidden => setState(s => ({...s, isHidden}))}
              />
            </div>
            <Text size="lg" weight="bold" hasTabularNumbers>
              <span className="mh-demo-wallet-amount">{state.isHidden ? '••••••' : formatMoney(balance, lang)}</span>
            </Text>
            <Button
              variant="primary"
              size="sm"
              icon={<Plus size={14} />}
              label={isId ? `Tambah ${formatMoney(TOP_UP.amount.id, lang)}` : `Add ${formatMoney(TOP_UP.amount.en, lang)}`}
              onClick={() => setState(s => ({...s, topUps: s.topUps + 1}))}
            />
          </div>
        </div>
        <List density="compact" hasDividers>
          {entries.map((entry, i) => {
            const Icon = entry.icon;
            return (
              <ListItem
                key={`${entry.label.en}-${i}`}
                startContent={<Icon size={18} aria-hidden="true" />}
                label={entry.label[lang]}
                description={entry.when[lang]}
                endContent={
                  <Text size="sm" weight="bold" hasTabularNumbers>
                    {state.isHidden ? '•••' : formatMoney(entry.amount[lang], lang, true)}
                  </Text>
                }
              />
            );
          })}
        </List>
      </DemoCard>
    </div>
  );
}

export const checkAWallet: GalleryDemoDefinition = {
  id: 'check-a-wallet',
  collection: 'insights',
  title: {id: 'Dompet digital', en: 'Digital wallet'},
  subtitle: {id: 'Saldo dan transaksi terakhir', en: 'Balance and latest activity'},
  idea: {
    id: 'Dompet digital dengan saldo yang bisa disembunyikan, tombol isi saldo dan transaksi terakhir',
    en: 'A digital wallet with a balance that can be hidden, a top-up button and the latest transactions',
  },
  components: ['toggle-button', 'list', 'button', 'text', 'card'],
  loops: [
    {
      target: 'glint',
      duration: 4200,
      easing: 'ease-in-out',
      keyframes: [
        {transform: 'translateX(-120%) skewX(-18deg)', opacity: 0, offset: 0},
        {transform: 'translateX(-120%) skewX(-18deg)', opacity: 0, offset: 0.55},
        {transform: 'translateX(60%) skewX(-18deg)', opacity: 0.9, offset: 0.75},
        {transform: 'translateX(240%) skewX(-18deg)', opacity: 0, offset: 0.95},
        {transform: 'translateX(-120%) skewX(-18deg)', opacity: 0, offset: 1},
      ],
    },
  ],
  Demo: CheckAWalletDemo,
};
