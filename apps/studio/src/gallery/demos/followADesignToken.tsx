import React from 'react';
import {Badge, Button, Heading, Switch, Text, Token} from '@astryxdesign/core';
import {ColorSwatch} from '@mehan/astryx';
import {Check} from 'lucide-react';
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
  sync: boolean;
}

function FollowADesignTokenDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<TokenState>(() => ({primitive: 'teal-700', sync: true}));
  const primitive = PRIMITIVES.find(p => p.id === state.primitive)!;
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
      <DemoCard className="mh-demo-sheet mh-demo-token">
        <div className="mh-demo-row mh-demo-between">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {isId ? 'Ikuti token' : 'Follow a token'}
          </Heading>
          <div className="mh-demo-row mh-demo-token-swatches" role="radiogroup" aria-label={isId ? 'accent menunjuk ke' : 'accent points at'}>
            {PRIMITIVES.map(p => (
              <ColorSwatch
                key={p.id}
                color={p.color}
                label={p.id}
                size="sm"
                isSelected={state.primitive === p.id}
                onSelect={() => setState(s => ({...s, primitive: p.id}))}
              />
            ))}
          </div>
        </div>
        <div className="mh-demo-token-chain" aria-label={isId ? `Rantai token: ${primitive.id}, accent, button` : `Token chain: ${primitive.id}, accent, button`}>
          <Token
            label={primitive.id}
            size="sm"
            color={primitive.token}
            icon={<span className="mh-demo-token-dot" style={{background: primitive.color}} aria-hidden="true" />}
          />
          <span className="mh-demo-token-link" aria-hidden="true">
            <span className="mh-demo-token-glint" data-gallery-loop="glint" />
          </span>
          <Token label="accent" size="sm" />
          <span className="mh-demo-token-link" aria-hidden="true" />
          <Token label="button.fill" size="sm" />
        </div>
        <div className="mh-demo-token-preview" style={scope}>
          <span className="mh-demo-token-item is-linked">
            <Button variant="primary" size="sm" label={isId ? 'Simpan' : 'Save'} icon={<Check size={14} />} />
          </span>
          <span className="mh-demo-token-item is-linked">
            <Switch label={isId ? 'Sinkron' : 'Sync'} value={state.sync} onChange={isOn => setState(s => ({...s, sync: isOn}))} />
          </span>
          <span className="mh-demo-token-item">
            <Badge variant="neutral" label={isId ? 'Draf' : 'Draft'} />
          </span>
        </div>
        <Text size="sm" color="secondary">
          {isId ? 'Garis putus: ikut accent. Badge tetap.' : 'Dashed: follows accent. The badge stays.'}
        </Text>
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
      target: 'glint',
      duration: 2400,
      easing: 'linear',
      keyframes: [{transform: 'translateX(-10px)'}, {transform: 'translateX(28px)'}],
    },
  ],
  Demo: FollowADesignTokenDemo,
};
