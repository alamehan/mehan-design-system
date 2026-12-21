import React, {useId} from 'react';
import {Badge, Button, Citation, ClickableCard, Collapsible, Heading, ProgressBar, Text} from '@astryxdesign/core';
import {Brush, RotateCcw} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

const PATCH_COUNT = 6;
const START_CLEARED = [false, true, false, false, true, false] as const;

/** Closed tapered logarithmic spiral shell polygon for an ammonite fossil. */
function ammoniteShellPath(cx: number, cy: number): string {
  const outer: string[] = [];
  const inner: string[] = [];
  for (let i = 0; i <= 140; i++) {
    const t = i * 0.145;
    const rOut = 2.6 * Math.exp(t * 0.168);
    const rIn = rOut * 0.62;
    const ox = cx + Math.cos(t) * rOut;
    const oy = cy + Math.sin(t) * rOut;
    const ix = cx + Math.cos(t) * rIn;
    const iy = cy + Math.sin(t) * rIn;
    outer.push(`${i === 0 ? 'M' : 'L'}${ox.toFixed(1)} ${oy.toFixed(1)}`);
    inner.unshift(`L${ix.toFixed(1)} ${iy.toFixed(1)}`);
  }
  return `${outer.join(' ')} ${inner.join(' ')} Z`;
}

function FossilSlab() {
  const uid = useId().replace(/:/g, '');
  const shell = ammoniteShellPath(91, 95);
  const septa = Array.from({length: 34}, (_, i) => {
    const t = 1.6 + i * 0.56;
    const rOut = 2.6 * Math.exp(t * 0.168);
    const rIn = rOut * 0.56;
    const x0 = 91 + Math.cos(t - 0.18) * rIn;
    const y0 = 95 + Math.sin(t - 0.18) * rIn;
    const x1 = 91 + Math.cos(t + 0.08) * (rOut * 1.04);
    const y1 = 95 + Math.sin(t + 0.08) * (rOut * 1.04);
    const mx = 91 + Math.cos(t + 0.12) * ((rIn + rOut) * 0.54);
    const my = 95 + Math.sin(t + 0.12) * ((rIn + rOut) * 0.54);
    return `M${x0.toFixed(1)} ${y0.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  });

  return (
    <svg className="mh-demo-fossil-slab" viewBox="0 0 186 194" aria-hidden="true">
      <defs>
        <clipPath id={`${uid}-shell-clip`}>
          <path d={shell} />
        </clipPath>
        <linearGradient id={`${uid}-rock`} x1="0" y1="0" x2="1" y2="1">
          <stop className="mh-demo-fossil-rock-1" />
          <stop offset="1" className="mh-demo-fossil-rock-2" />
        </linearGradient>
        <radialGradient id={`${uid}-shell`} cx="0.36" cy="0.34" r="0.72">
          <stop stopColor="#fff7dc" />
          <stop offset="0.48" stopColor="#d9a562" />
          <stop offset="0.88" stopColor="#8c5a2c" />
          <stop offset="1" stopColor="#5e3a1c" />
        </radialGradient>
        <radialGradient id={`${uid}-pit`} cx="0.5" cy="0.5" r="0.55">
          <stop stopColor="#4f3117" stopOpacity="0.42" />
          <stop offset="0.82" stopColor="#4f3117" stopOpacity="0.16" />
          <stop offset="1" stopColor="#4f3117" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* Layered sedimentary sandstone rock */}
      <rect width="186" height="194" rx="12" fill={`url(#${uid}-rock)`} />
      <path d="M0 32 Q58 20 120 34 T186 26 M0 78 Q50 68 110 82 T186 72 M0 128 Q66 120 128 134 T186 124 M0 166 Q60 158 134 170 T186 162" fill="none" stroke="#7d5027" strokeOpacity="0.22" strokeWidth="2" />
      <circle cx="93" cy="96" r="78" fill={`url(#${uid}-pit)`} />
      {/* Carved logarithmic ammonite shell */}
      <path d={shell} fill="#462b14" fillOpacity="0.38" transform="translate(2 3)" />
      <path d={shell} fill={`url(#${uid}-shell)`} stroke="#5d3b1e" strokeWidth="1.2" />
      <g clipPath={`url(#${uid}-shell-clip)`}>
        {septa.map((d, i) => (
          <path key={i} d={d} fill="none" stroke="#533319" strokeWidth="1.8" strokeOpacity="0.58" strokeLinecap="round" />
        ))}
        {septa.map((d, i) => (
          <path key={`h-${i}`} d={d} fill="none" stroke="#fff5d6" strokeWidth="0.9" strokeOpacity="0.32" strokeLinecap="round" transform="translate(-0.9 -0.9)" />
        ))}
      </g>
      <circle cx="91" cy="95" r="4.5" fill="#fff2ce" fillOpacity="0.82" stroke="#7c5229" strokeWidth="0.8" />
      {/* Tiny mineral flecks and excavation brush handle tucked at bottom-left */}
      {[[22, 24], [160, 26], [156, 162], [142, 52], [38, 146]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={1.5 + (i % 2)} fill="#fff6da" fillOpacity="0.45" />
      ))}
    </svg>
  );
}

interface FossilState {
  cleared: readonly boolean[];
  infoOpen: boolean;
}

function RevealAFossilDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<FossilState>(() => ({
    cleared: [...START_CLEARED],
    infoOpen: false,
  }));

  const clearedCount = state.cleared.filter(Boolean).length;
  const isDone = clearedCount === PATCH_COUNT;

  const brushPatch = (index: number) =>
    setState(s => {
      const next = s.cleared.map((v, i) => (i === index ? true : v));
      const all = next.every(Boolean);
      return {cleared: next, infoOpen: all ? true : s.infoOpen};
    });

  const brushAll = () => setState({cleared: Array.from({length: PATCH_COUNT}, () => true), infoOpen: true});
  const resetSlab = () => setState({cleared: [...START_CLEARED], infoOpen: false});

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-fossil" padding={0}>
        <div className="mh-demo-fossil-tray" role="group" aria-label={isId ? 'Bercak pasir fosil' : 'Fossil sand patches'}>
          <FossilSlab />
          <div className="mh-demo-fossil-grid">
            {state.cleared.map((open, i) => (
              <span key={i} className={`mh-demo-fossil-cell${open ? ' is-clear' : ''}`}>
                <ClickableCard
                  padding={0}
                  variant="transparent"
                  isDisabled={open}
                  label={isId ? `Sapu petak ${i + 1}` : `Brush patch ${i + 1}`}
                  className="mh-demo-fossil-patch"
                  onClick={() => brushPatch(i)}
                >
                  <span className="mh-demo-fossil-sand" aria-hidden="true" />
                </ClickableCard>
              </span>
            ))}
          </div>
          <span className="mh-demo-fossil-dust" data-gallery-loop="sand" aria-hidden="true" />
        </div>
        <div className="mh-demo-fossil-side">
          <div className="mh-demo-row mh-demo-between mh-demo-fossil-head">
            <Heading level={2} accessibilityLevel={3} weight="bold">
              {isId ? 'Fosil' : 'Fossil'}
            </Heading>
            <span className="mh-demo-fossil-badge">
              <Badge variant={isDone ? 'success' : 'neutral'} label={`${clearedCount}/${PATCH_COUNT}`} />
            </span>
          </div>
          <ProgressBar
            label={isId ? 'Kemajuan penggalian' : 'Excavation progress'}
            isLabelHidden
            value={clearedCount}
            max={PATCH_COUNT}
          />
          <div className="mh-demo-fossil-note">
            <Collapsible
              isOpen={state.infoOpen}
              onOpenChange={open => setState(s => ({...s, infoOpen: open}))}
              trigger={
                <Text size="xsm" weight="bold">
                  {isId ? 'Kartu spesimen' : 'Specimen card'}
                </Text>
              }
            >
              <div className="mh-demo-fossil-card">
                <Text size="xsm" color="secondary">
                  {isId ? 'Kerang spiral, ±145 jt thn.' : 'Spiral shell, ~145M yrs.'}
                </Text>
                <Citation
                  number={1}
                  variant="label"
                  source={{title: isId ? 'Panduan Fosil' : 'Field guide'}}
                />
              </div>
            </Collapsible>
          </div>
          <Button
            variant={isDone ? 'secondary' : 'primary'}
            size="sm"
            width="100%"
            label={isDone ? (isId ? 'Tutup pasir' : 'Re-cover') : isId ? 'Sapu semua' : 'Brush all'}
            icon={isDone ? <RotateCcw size={14} /> : <Brush size={14} />}
            onClick={isDone ? resetSlab : brushAll}
          />
        </div>
      </DemoCard>
    </div>
  );
}

export const revealAFossil: GalleryDemoDefinition = {
  id: 'reveal-a-fossil',
  collection: 'play',
  title: {id: 'Singkap fosil', en: 'Reveal a fossil'},
  subtitle: {id: 'Sapu pasir untuk membuka spesimen', en: 'Brush sand to uncover the specimen'},
  idea: {
    id: 'Permainan penggalian fosil amonit di batu pasir yang membuka kartu spesimen saat selesai disapu',
    en: 'A sandstone fossil dig game where brushing away sand reveals an ammonite specimen card',
  },
  components: ['collapsible', 'citation', 'progress-bar', 'clickable-card', 'badge', 'button', 'card'],
  loops: [
    {
      target: 'sand',
      duration: 4600,
      easing: 'ease-in-out',
      keyframes: [
        {transform: 'translate(0, 0)', opacity: 0.35},
        {transform: 'translate(4px, -3px)', opacity: 0.85},
        {transform: 'translate(0, 0)', opacity: 0.35},
      ],
    },
  ],
  Demo: RevealAFossilDemo,
};
