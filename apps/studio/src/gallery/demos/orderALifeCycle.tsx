import React, {useId} from 'react';
import {Badge, Button, ClickableCard, Heading, Step, Stepper} from '@astryxdesign/core';
import {InlineMessage} from '@mehan/astryx';
import {Check, Shuffle} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

type StageId = 'seed' | 'sprout' | 'flower' | 'fruit';

const CORRECT_ORDER: readonly StageId[] = ['seed', 'sprout', 'flower', 'fruit'];

const STAGES: Readonly<Record<StageId, {label: {id: string; en: string}; hint: {id: string; en: string}}>> = {
  seed: {label: {id: 'Biji', en: 'Seed'}, hint: {id: 'Biji ditanam dulu', en: 'Seed comes first'}},
  sprout: {label: {id: 'Kecambah', en: 'Sprout'}, hint: {id: 'Kecambah tumbuh setelah biji', en: 'Sprout follows seed'}},
  flower: {label: {id: 'Bunga', en: 'Flower'}, hint: {id: 'Bunga mekar sebelum berbuah', en: 'Flower blooms before fruit'}},
  fruit: {label: {id: 'Buah', en: 'Fruit'}, hint: {id: 'Buah muncul paling akhir', en: 'Fruit comes last'}},
};

/** Returns index of the first slot that differs from the botanical cycle, or -1 if solved. */
export function firstMismatch(order: readonly StageId[]): number {
  return order.findIndex((id, i) => id !== CORRECT_ORDER[i]);
}

function StageIllustration({stage}: {stage: StageId}) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg className="mh-demo-cycle-art" viewBox="0 0 72 68" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop className="mh-demo-cycle-sky-1" />
          <stop offset="1" className="mh-demo-cycle-sky-2" />
        </linearGradient>
        <linearGradient id={`${uid}-pot`} x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="#c45f39" />
          <stop offset="0.45" stopColor="#e58759" />
          <stop offset="1" stopColor="#9c4226" />
        </linearGradient>
      </defs>
      <rect width="72" height="68" rx="8" fill={`url(#${uid}-sky)`} />
      <path d="M0 0 H24 L8 68 H0 Z M32 0 H40 L24 68 H16 Z" fill="#fffdf0" fillOpacity="0.22" />
      <circle cx="56" cy="14" r="10" className="mh-demo-cycle-sun" fillOpacity="0.45" />
      {/* Terracotta greenhouse soil rim */}
      <rect x="0" y="50" width="72" height="18" className="mh-demo-cycle-soil" />
      <path d="M0 49 Q20 45 36 49 T72 47 V68 H0 Z" fill="#6b442a" />
      <path d="M0 51 Q18 48 36 51 T72 50" fill="none" stroke="#966543" strokeWidth="1.4" />
      <circle cx="14" cy="59" r="1.4" fill="#4f311d" />
      <circle cx="58" cy="58" r="1.2" fill="#8d5d3b" />
      <circle cx="24" cy="63" r="1" fill="#8d5d3b" />
      {stage === 'seed' && (
        <g>
          <path d="M16 49 H56 L51 66 H21 Z" fill={`url(#${uid}-pot)`} />
          <rect x="13" y="47" width="46" height="5" rx="2" fill="#e58759" stroke="#8a3820" strokeWidth="0.8" />
          <ellipse cx="36" cy="48" rx="21" ry="3.2" fill="#4a2e1b" />
          <ellipse cx="36" cy="43" rx="9" ry="6.2" fill="#d9a156" stroke="#78481b" strokeWidth="1.1" transform="rotate(-14 36 43)" />
          <path d="M31 41 Q36 39 40 44" fill="none" stroke="#fff3c7" strokeWidth="1.2" strokeLinecap="round" opacity="0.75" />
          <path d="M36 48 Q38 54 33 58 M34 49 Q31 53 28 55" fill="none" stroke="#f5deb3" strokeWidth="1.3" strokeLinecap="round" />
        </g>
      )}
      {stage === 'sprout' && (
        <g>
          <ellipse cx="36" cy="50" rx="10" ry="2.6" fill="#432717" fillOpacity="0.65" />
          <path d="M36 50 Q34 36 36 27" fill="none" stroke="#276749" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M36 36 Q19 33 16 19 Q31 19 36 36" fill="#38a169" stroke="#1e4e38" strokeWidth="0.9" />
          <path d="M34 34 Q24 29 20 22" fill="none" stroke="#9ae6b4" strokeWidth="1" strokeLinecap="round" />
          <path d="M36 32 Q52 29 56 16 Q41 17 36 32" fill="#68d391" stroke="#1e4e38" strokeWidth="0.9" />
          <path d="M38 30 Q47 26 51 19" fill="none" stroke="#c6f6d5" strokeWidth="1" strokeLinecap="round" />
          <circle cx="24" cy="23" r="2.2" fill="#e6fffa" opacity="0.9" />
        </g>
      )}
      {stage === 'flower' && (
        <g>
          <ellipse cx="36" cy="50" rx="9" ry="2.4" fill="#432717" fillOpacity="0.65" />
          <path d="M36 50 Q38 38 36 26" fill="none" stroke="#276749" strokeWidth="3" strokeLinecap="round" />
          <path d="M36 44 Q22 42 20 33 Q31 33 36 44" fill="#38a169" />
          {[36, 108, 180, 252, 324].map(deg => (
            <ellipse key={deg} cx="36" cy="17" rx="5.4" ry="8.4" fill="#ed64a6" fillOpacity="0.55" transform={`rotate(${deg} 36 25)`} />
          ))}
          {[0, 72, 144, 216, 288].map(deg => (
            <ellipse key={deg} cx="36" cy="16" rx="6" ry="9" fill={deg % 144 === 0 ? '#fbb6ce' : '#fc8181'} stroke="#9b2c2c" strokeOpacity="0.2" strokeWidth="0.6" transform={`rotate(${deg} 36 25)`} />
          ))}
          <circle cx="36" cy="25" r="5.6" fill="#ecc94b" stroke="#b7791f" strokeWidth="0.9" />
          <circle cx="34.5" cy="23.5" r="1.4" fill="#fffbeb" />
        </g>
      )}
      {stage === 'fruit' && (
        <g>
          <ellipse cx="36" cy="50" rx="13" ry="3" fill="#432717" fillOpacity="0.7" />
          <path d="M36 49 Q35 35 36 20" fill="none" stroke="#276749" strokeWidth="3" strokeLinecap="round" />
          <path d="M36 21 Q46 13 54 16 Q47 24 36 21" fill="#48bb78" stroke="#1e4e38" strokeWidth="0.7" />
          <circle cx="36" cy="34" r="14" fill="#c53030" />
          <circle cx="35" cy="33" r="13.2" fill="#e53e3e" />
          <path d="M36 20 L31 24 L36 22 L41 24 Z" fill="#276749" />
          <path d="M27 29 A8 8 0 0 1 34 24" fill="none" stroke="#fff5f5" strokeWidth="2.4" strokeLinecap="round" opacity="0.78" />
        </g>
      )}
    </svg>
  );
}

interface CycleState {
  order: readonly StageId[];
  picked: number | null;
  checked: boolean;
}

const START_ORDER: readonly StageId[] = ['seed', 'flower', 'sprout', 'fruit'];

function OrderALifeCycleDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<CycleState>(() => ({
    order: START_ORDER,
    picked: null,
    checked: false,
  }));

  const mismatch = firstMismatch(state.order);
  const solved = mismatch === -1;
  const activeStep = solved ? 4 : mismatch;

  const pick = (index: number) => {
    setState(s => {
      if (s.picked === null) return {...s, picked: index};
      if (s.picked === index) return {...s, picked: null};
      const next = [...s.order];
      [next[s.picked], next[index]] = [next[index], next[s.picked]];
      return {order: next, picked: null, checked: false};
    });
  };

  const message =
    state.checked && solved
      ? isId
        ? 'Urutan tepat: biji sampai buah.'
        : 'Cycle complete: seed to fruit.'
      : state.checked && mismatch >= 0
        ? isId
          ? `Slot ${mismatch + 1}: ${STAGES[CORRECT_ORDER[mismatch]].hint.id}.`
          : `Slot ${mismatch + 1}: ${STAGES[CORRECT_ORDER[mismatch]].hint.en}.`
        : state.picked !== null
          ? isId
            ? 'Pilih kartu kedua untuk menukar.'
            : 'Pick a second card to swap.'
          : isId
            ? 'Ketuk dua kartu untuk menukar.'
            : 'Tap two cards to swap them.';

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-cycle" padding={0}>
        <div className="mh-demo-row mh-demo-between">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {isId ? 'Daur tanaman' : 'Plant cycle'}
          </Heading>
          <Badge
            variant={state.checked && solved ? 'success' : state.checked ? 'warning' : 'neutral'}
            label={state.checked && solved ? (isId ? 'Selesai' : 'Complete') : `${state.order.filter((id, i) => id === CORRECT_ORDER[i]).length}/4`}
          />
        </div>
        <div className="mh-demo-cycle-stepper">
          <Stepper
            density="compact"
            indicatorPosition="on-track"
            activeStep={activeStep}
            label={isId ? 'Tahap pertumbuhan' : 'Growth stages'}
            horizontalOptions={{minimumStepWidth: 56, collapsedVariant: 'withLabel'}}
          >
            {CORRECT_ORDER.map((id, i) => (
              <Step
                key={id}
                step={i}
                label={STAGES[id].label[lang]}
                status={state.checked ? (state.order[i] === id ? 'success' : i === mismatch ? 'warning' : undefined) : undefined}
              />
            ))}
          </Stepper>
        </div>
        <div className="mh-demo-cycle-grid" role="group" aria-label={isId ? 'Kartu urutan' : 'Stage cards'}>
          {state.order.map((stage, i) => {
            const isPicked = state.picked === i;
            const isWrong = state.checked && i === mismatch;
            return (
              <span key={`${stage}-${i}`} className={`mh-demo-cycle-wrap${isPicked ? ' is-picked' : ''}${isWrong ? ' is-wrong' : ''}`}>
                <ClickableCard
                  padding={0}
                  variant="default"
                  label={`${i + 1}. ${STAGES[stage].label[lang]}`}
                  className="mh-demo-cycle-card"
                  onClick={() => pick(i)}
                >
                  <StageIllustration stage={stage} />
                  <span className="mh-demo-cycle-name">{STAGES[stage].label[lang]}</span>
                </ClickableCard>
                {stage === 'sprout' && <span className="mh-demo-cycle-leaf" data-gallery-loop="sprout" aria-hidden="true" />}
              </span>
            );
          })}
        </div>
        <div className="mh-demo-row mh-demo-between mh-demo-cycle-foot">
          <InlineMessage
            status={state.checked && solved ? 'success' : state.checked ? 'warning' : 'info'}
            message={message}
          />
          {state.checked && solved ? (
            <Button
              variant="secondary"
              size="sm"
              label={isId ? 'Acak lagi' : 'Shuffle'}
              icon={<Shuffle size={14} />}
              onClick={() => setState({order: START_ORDER, picked: null, checked: false})}
            />
          ) : (
            <Button
              variant="primary"
              size="sm"
              label={isId ? 'Periksa' : 'Check'}
              icon={<Check size={14} />}
              onClick={() => setState(s => ({...s, checked: true, picked: null}))}
            />
          )}
        </div>
      </DemoCard>
    </div>
  );
}

export const orderALifeCycle: GalleryDemoDefinition = {
  id: 'order-a-life-cycle',
  collection: 'play',
  title: {id: 'Daur hidup', en: 'Life cycle'},
  subtitle: {id: 'Susun tahap tumbuh tanaman', en: 'Order plant growth stages'},
  idea: {
    id: 'Permainan belajar menyusun urutan kartu daur hidup tanaman dari biji, kecambah, bunga sampai buah',
    en: 'A learning game for ordering plant life cycle cards from seed and sprout to flower and fruit',
  },
  components: ['stepper', 'clickable-card', 'inline-message', 'badge', 'button', 'card'],
  loops: [
    {
      target: 'sprout',
      duration: 3400,
      easing: 'ease-in-out',
      keyframes: [{transform: 'translateY(0)'}, {transform: 'translateY(-3px)'}, {transform: 'translateY(0)'}],
    },
  ],
  Demo: OrderALifeCycleDemo,
};
