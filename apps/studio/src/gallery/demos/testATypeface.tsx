import React from 'react';
import {Badge, Heading, SegmentedControl, SegmentedControlItem, Slider, Text, TextInput} from '@astryxdesign/core';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

type Face = 'serif' | 'sans' | 'mono';

/** Every face is already on the device: a system serif and the kit's own sans and mono. Nothing is downloaded. */
const FACES: Record<Face, {family: string; name: {id: string; en: string}; weights: [number, number]; width: number}> = {
  serif: {family: "ui-serif, Georgia, 'Times New Roman', serif", name: {id: 'Serif sistem', en: 'System serif'}, weights: [300, 800], width: 0.6},
  sans: {family: 'var(--font-family-heading, sans-serif)', name: {id: 'Sans kit', en: 'Kit sans'}, weights: [300, 800], width: 0.6},
  mono: {family: 'var(--font-family-code, ui-monospace, monospace)', name: {id: 'Mono kit', en: 'Kit mono'}, weights: [400, 700], width: 0.62},
};

const SPECIMEN_WIDTH = 330;
const MAX_LENGTH = 14;

interface TypeState {
  face: Face;
  weight: number;
  tracking: number;
  text: string;
}

function TestATypefaceDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<TypeState>(() => ({face: 'serif', weight: 650, tracking: -4, text: 'Forma'}));
  const face = FACES[state.face];
  const sample = state.text.trim() || 'Forma';
  // Fit the line to the specimen box: wider text and looser tracking get a smaller size.
  const fontSize = Math.min(64, SPECIMEN_WIDTH / Math.max(3.6, sample.length * (face.width + Math.max(0, state.tracking) / 100) + 0.5));

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-type">
        <div className="mh-demo-row mh-demo-between">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {isId ? 'Uji huruf' : 'Type tester'}
          </Heading>
          <Badge variant="neutral" label={face.name[lang]} />
        </div>
        <div className="mh-demo-type-specimen">
          <span
            style={{
              fontFamily: face.family,
              fontWeight: state.weight,
              letterSpacing: `${state.tracking / 100}em`,
              fontSize,
            }}
          >
            {sample}
          </span>
          <i className="mh-demo-type-caret" data-gallery-loop="caret" aria-hidden="true" />
        </div>
        <div className="mh-demo-row mh-demo-type-row">
          <TextInput
            label={isId ? 'Teks contoh' : 'Sample text'}
            isLabelHidden
            size="sm"
            placeholder="Forma"
            value={state.text}
            onChange={text => setState(s => ({...s, text: text.slice(0, MAX_LENGTH)}))}
          />
          <SegmentedControl
            label={isId ? 'Jenis huruf' : 'Typeface'}
            size="sm"
            value={state.face}
            onChange={value => {
              const next = value as Face;
              const [min, max] = FACES[next].weights;
              setState(s => ({...s, face: next, weight: Math.min(max, Math.max(min, s.weight))}));
            }}
          >
            <SegmentedControlItem value="serif" label="Serif" />
            <SegmentedControlItem value="sans" label="Sans" />
            <SegmentedControlItem value="mono" label="Mono" />
          </SegmentedControl>
        </div>
        <div className="mh-demo-type-sliders">
          <div className="mh-demo-row mh-demo-type-slider">
            <Text size="sm" color="secondary">
              {isId ? 'Tebal' : 'Weight'}
            </Text>
            <Slider
              label={isId ? 'Ketebalan' : 'Weight'}
              isLabelHidden
              min={face.weights[0]}
              max={face.weights[1]}
              step={50}
              valueDisplay="none"
              value={state.weight}
              onChange={(weight: number) => setState(s => ({...s, weight}))}
            />
          </div>
          <div className="mh-demo-row mh-demo-type-slider">
            <Text size="sm" color="secondary">
              {isId ? 'Spasi' : 'Spacing'}
            </Text>
            <Slider
              label={isId ? 'Spasi huruf' : 'Letter spacing'}
              isLabelHidden
              min={-8}
              max={14}
              valueDisplay="none"
              value={state.tracking}
              onChange={(tracking: number) => setState(s => ({...s, tracking}))}
            />
          </div>
        </div>
      </DemoCard>
    </div>
  );
}

export const testATypeface: GalleryDemoDefinition = {
  id: 'test-a-typeface',
  collection: 'creative',
  title: {id: 'Uji huruf', en: 'Type tester'},
  subtitle: {id: 'Kata sendiri, tiga jenis huruf', en: 'Your words in three faces'},
  idea: {
    id: 'Penguji jenis huruf untuk mencoba kata sendiri dengan tiga jenis huruf, ketebalan dan spasi',
    en: 'A typeface tester for trying your own words in three faces with weight and letter spacing',
  },
  components: ['text-input', 'segmented-control', 'slider', 'badge', 'card'],
  loops: [
    {
      target: 'caret',
      duration: 1200,
      easing: 'steps(1, end)',
      keyframes: [{opacity: 1, offset: 0}, {opacity: 0, offset: 0.5}, {opacity: 1, offset: 1}],
    },
  ],
  Demo: TestATypefaceDemo,
};
