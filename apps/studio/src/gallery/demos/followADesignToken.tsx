import React, {useId} from 'react';
import {Badge, Button, Heading, Switch, Token} from '@astryxdesign/core';
import {ColorSwatch} from '@mehan/astryx';
import {ArrowRight} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

type Primitive = 'teal-700' | 'violet-700' | 'rose-700';

/** Primitive colors the alias can point at. They are this demo's content, so they are literal. */
const PRIMITIVES: ReadonlyArray<{id: Primitive; color: string; token: 'teal' | 'purple' | 'pink'}> = [
  {id: 'teal-700', color: '#0f766e', token: 'teal'},
  {id: 'violet-700', color: '#6d28d9', token: 'purple'},
  {id: 'rose-700', color: '#be123c', token: 'pink'},
];

/** What reads the alias in the preview, and what does not. */
export const INHERITS = {button: true, switch: true, badge: false} as const;

interface TokenState {
  primitive: Primitive;
  frozen: Primitive | null;
  saved: boolean;
}

/** Alternate panels share the accent. A single wash shades both fabrics from the left. */
function Balloon({color}: {color: string}) {
  const silk = useId();
  return (
    <svg viewBox="0 0 100 124" aria-hidden="true">
      <defs>
        <radialGradient id={silk} cx=".22" cy=".33" r=".79">
          <stop stopColor="#fff5be" stopOpacity=".48" />
          <stop offset=".46" stopColor="#fff3c4" stopOpacity="0" />
          <stop offset=".83" stopColor="#352447" stopOpacity=".35" />
          <stop offset="1" stopColor="#120f30" stopOpacity=".7" />
        </radialGradient>
      </defs>
      <path d="M40 94l6 21h8l6-21m-14 3 2 18h4l2-18" fill="none" stroke="#604338" />
      <path d="M44 113h12l-1 9H45z" fill="#89462a" />
      <path d="M44 114h6v7h-5z" fill="#da8844" />
      <path d="M43 113h14M45 117h10" stroke="#4e2c23" strokeWidth="1.5" />
      <path d="M50 111q-7-7 0-16 7 9 0 16" fill="#ffb436" />
      <path d="M50 110q-3-6 0-9 3 3 0 9" fill="#fffcd9" />
      <path d="M4 43C4-11 96-11 96 43c0 27-31 42-36 55H40C35 85 4 70 4 43" fill={color} />
      {[-1, 1].map(sign => (
        <g key={sign} transform={`translate(50 0) scale(${sign} 1)`}>
          <path d="M3 3C14 6 15 27 15 43c0 22-9 43-11 55h4c3-15 26-31 26-55C34 19 21 4 3 3" fill="#fff2d2" />
          <path d="M2 3Q25 8 25 43Q25 63 6 98M15 5Q41 14 41 43Q41 62 22 81" fill="none" stroke="#432937" opacity=".16" />
        </g>
      ))}
      <path d="M5 52Q50 63 95 52M7 58Q50 69 93 58" fill="none" stroke="#f6ae4a" strokeWidth="2" />
      <path d="M4 43C4-11 96-11 96 43c0 27-31 42-36 55H40C35 85 4 70 4 43" fill={`url(#${silk})`} />
      <path d="M40 96h20l-2 5H42z" fill="#47273a" />
      <path d="M40 96h20" stroke="#fcb452" strokeWidth="2" />
    </svg>
  );
}

function DiengValley({color}: {color: string}) {
  const sky = useId();
  const sun = useId();
  const hills = useId();
  return (
    <div className="mh-demo-token-valley" aria-hidden="true">
      <svg viewBox="0 0 388 138" preserveAspectRatio="none">
        <defs>
          <linearGradient id={sky} x2="0" y2="1">
            <stop stopColor="var(--sky-top)" />
            <stop offset=".62" stopColor="var(--sky-rim)" />
            <stop offset="1" stopColor="#ff966b" />
          </linearGradient>
          <radialGradient id={sun}>
            <stop stopColor="#fffac6" />
            <stop offset="1" stopColor="#ffbc67" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={hills} x2=".2" y2="1">
            <stop stopColor="#925275" />
            <stop offset="1" stopColor="#ffc3a0" />
          </linearGradient>
        </defs>
        <rect width="388" height="138" fill={`url(#${sky})`} />
        <circle cx="193" cy="83" r="84" fill={`url(#${sun})`} />
        <circle cx="193" cy="83" r="21" fill="#fffbd7" />
        <path d="M131 49h66q-4-4-16-4-13-13-23-2-12-2-27 6M311 37h90V18q-19-8-38 9-22-5-52 10M54 78h89q-24-6-38-4-19-6-51 4" fill="#fff9ed" opacity=".53" />
        <path transform="translate(16 -13)" d="M149 32q4-1 7 3 1-4 6-5m9 9q3-1 5 2 1-3 4-3m-42 5q3-1 4 2 1-3 4-4" stroke="#744962" fill="none" strokeLinecap="round" />
        <g className="mh-demo-token-hills">
          <path d="M0 94l52-18 34 12 21-5 41 12 21-8 27 6 42-15 14 3 75-25 20 8 41-18v92H0" fill="#e79485" />
          <path d="M0 72l31 7 22 11 37 4 40 10 85-8 48-15 15 4 56-11 34-12 20 3v73H0" fill={`url(#${hills})`} />
          <path d="M58 112q100-12 154-12l84-10q-44 11-85 15l-77 9z" fill="#ffe1b8" opacity=".78" />
          <path d="M0 87q85 5 125 27 58 13 145 9l118-36v51H0" fill="#695070" />
          <path d="M8 96q39 3 66 14m-48-8q45 9 59 17m-19-4 43 9m244-29q-68 20-102 20m65-7q-31 9-86 13" stroke="#ffc99e" strokeWidth="1.5" opacity=".56" fill="none" />
          <path d="M0 110q85 13 140 12c133-1 129-25 248-41v57H0" fill="#383858" />
          {[[115, 124], [122, 126], [134, 125], [157, 127], [244, 121], [254, 118]].map(([x, y]) => (
            <g key={x} transform={`translate(${x} ${y})`}>
              <path d="M-3 0v-4l3-2 3 2v4" fill="#201f39" />
              <path d="M-2-3h1m2 0h1" stroke="#ffcc87" strokeWidth="1.6" />
            </g>
          ))}
          <path d="M0 108q107 32 182 29 116-7 206-35v36H0" fill="#202841" />
          {[4, 13, 24, 32, 46, 51, 65, 81, 88, 104, 283, 305, 327, 337, 349, 364, 378, 387].map((x, i) => (
            <path key={x} transform={`translate(${x} ${140 - Math.abs(x - 188) * .15}) scale(${.35 + ((i * 7) % 10) / 12})`}
              d="M0-25l-6 13h3l-6 10h4l-6 9h22L5-2h4l-6-10h3Z" fill="#202841" />
          ))}
        </g>
      </svg>
      <span className="mh-demo-token-far" data-gallery-loop="drift"><Balloon color="#de542d" /></span>
      <span className="mh-demo-token-balloon" data-gallery-loop="rise"><Balloon color={color} /></span>
    </div>
  );
}

function FollowADesignTokenDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<TokenState>(() => ({primitive: 'teal-700', frozen: null, saved: false}));
  const primitive = PRIMITIVES.find(p => p.id === state.primitive)!;
  const silk = PRIMITIVES.find(p => p.id === state.frozen) ?? primitive;
  // Only the preview reads the reassigned alias; the gallery's own accent stays as it is.
  // The kit paints primary fills from the accent and its gradient, so both are scoped here.
  const scope = {
    '--color-accent': primitive.color,
    '--color-on-accent': '#ffffff',
    '--mehan-primary-grad': `linear-gradient(180deg, color-mix(in oklab, ${primitive.color} 82%, #fff) 0%, ${primitive.color} 45%, color-mix(in oklab, ${primitive.color} 82%, #000) 100%)`,
    '--mehan-primary-grad-hover': `linear-gradient(180deg, color-mix(in oklab, ${primitive.color} 74%, #fff) 0%, ${primitive.color} 50%, color-mix(in oklab, ${primitive.color} 88%, #000) 100%)`,
    '--mehan-shadow-primary': `0 1px 0 color-mix(in oklab, ${primitive.color} 70%, #000), 0 4px 10px -3px color-mix(in oklab, ${primitive.color} 55%, transparent)`,
  } as React.CSSProperties;

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-token" padding={0}>
        <div className="mh-demo-token-cover">
          <DiengValley color={silk.color} />
          <Badge variant={state.saved ? 'success' : 'neutral'} label={state.saved ? (isId ? 'Tersimpan' : 'Saved') : isId ? 'Draf' : 'Draft'} />
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {isId ? 'Langit Dieng' : 'Dieng skies'}
          </Heading>
        </div>
        <div className="mh-demo-token-panel">
          <div className="mh-demo-row mh-demo-between" role="group" aria-label={isId ? 'Rantai token' : 'Token chain'} aria-live="polite">
            <Token label={primitive.id} size="sm" color={primitive.token} />
            <ArrowRight size={16} aria-hidden="true" />
            <Token label="accent" size="sm" />
            <ArrowRight size={16} aria-hidden="true" />
            <Token label="button.fill" size="sm" />
          </div>
          <div className="mh-demo-row mh-demo-between" style={scope}>
            <div className="mh-demo-row mh-demo-token-swatches" role="radiogroup" aria-label={isId ? 'Warna aksen' : 'Accent color'}>
              {PRIMITIVES.map(p => (
                <ColorSwatch
                  key={p.id}
                  color={p.color}
                  label={p.id}
                  size="sm"
                  isSelected={state.primitive === p.id}
                  onSelect={() => setState(s => ({...s, primitive: p.id, saved: s.saved && p.id === s.primitive}))}
                />
              ))}
            </div>
            <Switch
              label={isId ? 'Sinkron' : 'Sync art'}
              value={state.frozen === null}
              onChange={on => setState(s => ({...s, frozen: on ? null : s.primitive, saved: false}))}
            />
            <Button
              variant="primary"
              size="sm"
              label={isId ? 'Simpan warna' : 'Save color'}
              onClick={() => setState(s => ({...s, saved: true}))}
            />
          </div>
        </div>
      </DemoCard>
    </div>
  );
}

export const followADesignToken: GalleryDemoDefinition = {
  id: 'follow-a-design-token',
  collection: 'dev',
  title: {id: 'Ikuti token', en: 'Follow a token'},
  subtitle: {id: 'Dari warna dasar sampai tombol', en: 'From a base color to a button'},
  idea: {
    id: 'Penjelajah token desain yang menelusuri warna dari nilai dasar lewat alias sampai komponen yang memakainya',
    en: 'A design token explorer that traces a color from its base value through an alias to the components that use it',
  },
  components: ['token', 'color-swatch', 'button', 'switch', 'badge', 'card'],
  loops: [
    {
      target: 'rise',
      duration: 6200,
      easing: 'ease-in-out',
      keyframes: [{transform: 'translateY(0)'}, {transform: 'translateY(-5px)'}, {transform: 'translateY(0)'}],
    },
    {
      target: 'drift',
      duration: 9800,
      easing: 'ease-in-out',
      keyframes: [{transform: 'translate(0,0)'}, {transform: 'translate(8px,4px)'}, {transform: 'translate(0,0)'}],
    },
  ],
  Demo: FollowADesignTokenDemo,
};
