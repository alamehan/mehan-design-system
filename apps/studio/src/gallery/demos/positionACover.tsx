import React from 'react';
import {Badge, Button, Heading, SegmentedControl, SegmentedControlItem, Slider, Text} from '@astryxdesign/core';
import {AnchorMatrix, type AnchorPosition} from '@mehan/astryx';
import {Check, PencilLine} from 'lucide-react';
import cabin from '../assets/cabin.webp';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

type Ratio = 'square' | 'classic' | 'wide';

const RATIOS: Record<Ratio, string> = {square: '1 / 1', classic: '4 / 3', wide: '16 / 9'};

/** Where each focal point pins the zoom, as a transform origin. */
const ORIGINS: Record<AnchorPosition, string> = {
  'top-start': '0% 0%',
  'top-center': '50% 0%',
  'top-end': '100% 0%',
  'middle-start': '0% 50%',
  center: '50% 50%',
  'middle-end': '100% 50%',
  'bottom-start': '0% 100%',
  'bottom-center': '50% 100%',
  'bottom-end': '100% 100%',
};

interface CoverState {
  ratio: Ratio;
  anchor: AnchorPosition;
  zoom: number;
  isApplied: boolean;
}

function CoverPhoto({ratio, anchor, zoom, hasGrid}: {ratio: Ratio; anchor: AnchorPosition; zoom: number; hasGrid: boolean}) {
  return (
    <span className="mh-demo-cover-photo" style={{aspectRatio: RATIOS[ratio]}}>
      <span
        className="mh-demo-cover-image"
        style={{
          backgroundImage: `url(${cabin})`,
          transform: `scale(${zoom / 100})`,
          transformOrigin: ORIGINS[anchor],
        }}
      />
      {hasGrid && <span className="mh-demo-cover-grid" data-gallery-loop="grid" aria-hidden="true" />}
    </span>
  );
}

function PositionACoverDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<CoverState>(() => ({
    ratio: 'classic',
    anchor: 'middle-start',
    zoom: 132,
    isApplied: false,
  }));

  if (state.isApplied) {
    return (
      <div className="mh-demo mh-demo-center">
        <DemoCard className="mh-demo-sheet mh-demo-cover">
          <div className="mh-demo-row mh-demo-between">
            <Heading level={2} accessibilityLevel={3} weight="bold">
              {isId ? 'Sampulmu' : 'Your cover'}
            </Heading>
            <Badge variant="success" icon={<Check size={13} />} label={isId ? 'Diterapkan' : 'Applied'} />
          </div>
          <div className="mh-demo-cover-applied">
            <CoverPhoto ratio={state.ratio} anchor={state.anchor} zoom={state.zoom} hasGrid={false} />
          </div>
          <Button
            variant="secondary"
            size="sm"
            width="100%"
            label={isId ? 'Ubah sampul' : 'Edit cover'}
            icon={<PencilLine size={14} />}
            onClick={() => setState(s => ({...s, isApplied: false}))}
          />
        </DemoCard>
      </div>
    );
  }

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-cover">
        <div className="mh-demo-row mh-demo-between">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {isId ? 'Foto sampul' : 'Cover photo'}
          </Heading>
          <SegmentedControl
            label={isId ? 'Rasio' : 'Aspect ratio'}
            size="sm"
            value={state.ratio}
            onChange={value => setState(s => ({...s, ratio: value as Ratio}))}
          >
            <SegmentedControlItem value="square" label="1:1" />
            <SegmentedControlItem value="classic" label="4:3" />
            <SegmentedControlItem value="wide" label="16:9" />
          </SegmentedControl>
        </div>
        <div className="mh-demo-cover-body">
          <div className="mh-demo-cover-well">
            <CoverPhoto ratio={state.ratio} anchor={state.anchor} zoom={state.zoom} hasGrid />
          </div>
          <div className="mh-demo-cover-anchor">
            <Text size="sm" weight="bold" aria-hidden="true">
              {isId ? 'Titik fokus' : 'Focal point'}
            </Text>
            <AnchorMatrix
              label={isId ? 'Titik fokus' : 'Focal point'}
              hasReadout={false}
              value={state.anchor}
              onChange={anchor => setState(s => ({...s, anchor}))}
            />
          </div>
        </div>
        <div className="mh-demo-row mh-demo-cover-bar">
          <Slider
            label={isId ? 'Zoom' : 'Zoom'}
            isLabelHidden
            min={100}
            max={180}
            valueDisplay="text"
            formatValue={value => `${value}%`}
            value={state.zoom}
            onChange={(zoom: number) => setState(s => ({...s, zoom}))}
          />
          <Button
            variant="primary"
            size="sm"
            label={isId ? 'Terapkan' : 'Apply cover'}
            onClick={() => setState(s => ({...s, isApplied: true}))}
          />
        </div>
      </DemoCard>
    </div>
  );
}

export const positionACover: GalleryDemoDefinition = {
  id: 'position-a-cover',
  collection: 'forms',
  title: {id: 'Foto sampul', en: 'Cover photo'},
  subtitle: {id: 'Atur rasio dan titik fokus', en: 'Set the ratio and focal point'},
  idea: {
    id: 'Editor foto sampul dengan pilihan rasio, titik fokus, dan zoom sebelum foto dipakai',
    en: 'A cover photo editor with a ratio, focal point and zoom to set before the photo is used',
  },
  components: ['anchor-matrix', 'slider', 'segmented-control', 'button', 'card'],
  loops: [
    {
      target: 'grid',
      duration: 3800,
      easing: 'ease-in-out',
      keyframes: [{opacity: 0.45}, {opacity: 1}, {opacity: 0.45}],
    },
  ],
  Demo: PositionACoverDemo,
};
