import React from 'react';
import {Badge, Heading, List, ListItem, Text} from '@astryxdesign/core';
import {ActivityRing} from '@mehan/astryx';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';
import type {StudioLang} from '../../studioState';

/** Spent and budget per category this month, in each language's currency. */
const CATEGORIES: ReadonlyArray<{
  id: string;
  label: {id: string; en: string};
  color: string;
  spent: {id: number; en: number};
  budget: {id: number; en: number};
}> = [
  {id: 'home', label: {id: 'Rumah', en: 'Home'}, color: 'var(--color-data-categorical-blue)', spent: {id: 8400000, en: 840}, budget: {id: 10000000, en: 1000}},
  {id: 'dining', label: {id: 'Makan', en: 'Dining'}, color: 'var(--color-data-categorical-teal)', spent: {id: 4550000, en: 455}, budget: {id: 5000000, en: 500}},
  {id: 'travel', label: {id: 'Jalan-jalan', en: 'Travel'}, color: 'var(--color-data-categorical-orange)', spent: {id: 3150000, en: 315}, budget: {id: 6000000, en: 600}},
];

function formatMoney(value: number, lang: StudioLang, isCompact = false): string {
  return lang === 'id'
    ? new Intl.NumberFormat('id-ID', {style: 'currency', currency: 'IDR', maximumFractionDigits: isCompact ? 1 : 0, notation: isCompact ? 'compact' : 'standard'}).format(value)
    : new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD', maximumFractionDigits: 0}).format(value);
}

function InspectSpendingDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [selected, setSelected] = useDemoState<string | null>(() => null);
  const category = CATEGORIES.find(c => c.id === selected);
  const total = CATEGORIES.reduce((sum, c) => sum + c.spent[lang], 0);
  const budget = CATEGORIES.reduce((sum, c) => sum + c.budget[lang], 0);

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-budget">
        <div className="mh-demo-row mh-demo-between">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {isId ? 'Pengeluaran' : 'Spending'}
          </Heading>
          <Badge variant="neutral" label={isId ? 'Desember' : 'December'} />
        </div>
        <div className="mh-demo-budget-body">
          <div className="mh-demo-budget-ring" data-gallery-loop="ring">
            <ActivityRing
              size={132}
              hasLegend={false}
              label={isId ? 'Pemakaian anggaran per kategori' : 'Budget used by category'}
              rings={CATEGORIES.map(c => ({
                id: c.id,
                label: c.label[lang],
                value: c.spent[lang],
                max: c.budget[lang],
                color: !category || category.id === c.id ? c.color : `color-mix(in oklab, ${c.color} 28%, transparent)`,
              }))}
            />
          </div>
          <div className="mh-demo-budget-side">
            <div className="mh-demo-budget-sum" aria-live="polite">
              <b>{formatMoney(category ? category.spent[lang] : total, lang)}</b>
              <Text size="sm" color="secondary">
                {category
                  ? isId
                    ? `${category.label.id} · ${Math.round((category.spent.id / category.budget.id) * 100)}% anggaran`
                    : `${category.label.en} · ${Math.round((category.spent.en / category.budget.en) * 100)}% of budget`
                  : isId
                    ? `dari anggaran ${formatMoney(budget, lang, true)}`
                    : `of a ${formatMoney(budget, lang, true)} budget`}
              </Text>
            </div>
          <List density="compact">
            {CATEGORIES.map(c => (
              <ListItem
                key={c.id}
                isSelected={c.id === selected}
                onClick={() => setSelected(current => (current === c.id ? null : c.id))}
                startContent={<span className="mh-demo-budget-dot" style={{background: c.color}} aria-hidden="true" />}
                label={c.label[lang]}
                endContent={
                  <Text size="sm" weight="bold" hasTabularNumbers>
                    {formatMoney(c.spent[lang], lang, true)}
                  </Text>
                }
              />
            ))}
          </List>
          </div>
        </div>
      </DemoCard>
    </div>
  );
}

export const inspectSpending: GalleryDemoDefinition = {
  id: 'inspect-spending',
  collection: 'insights',
  title: {id: 'Pengeluaran bulanan', en: 'Monthly spending'},
  subtitle: {id: 'Anggaran per kategori', en: 'Budget by category'},
  idea: {
    id: 'Ringkasan pengeluaran bulanan dengan cincin anggaran per kategori yang bisa dipilih untuk melihat rinciannya',
    en: 'A monthly spending summary with a budget ring per category that can be selected to see its share',
  },
  components: ['activity-ring', 'list', 'badge', 'card'],
  loops: [
    {
      target: 'ring',
      duration: 3400,
      easing: 'ease-in-out',
      keyframes: [{transform: 'scale(1)'}, {transform: 'scale(1.025)'}, {transform: 'scale(1)'}],
    },
  ],
  Demo: InspectSpendingDemo,
};
