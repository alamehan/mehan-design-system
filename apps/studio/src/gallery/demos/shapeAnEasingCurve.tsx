import React, {useRef} from 'react';
import {Code, IconButton, SegmentedControl, SegmentedControlItem, Slider, Text} from '@astryxdesign/core';
import {Theme} from '@astryxdesign/core/theme';
import {Play} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState, useGalleryEnvironment} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

type Handle = 'x1' | 'y1' | 'x2' | 'y2';
type Curve = Record<Handle, number>;
type Preset = 'linear' | 'smooth' | 'quick' | 'custom';

const PRESETS: Record<Exclude<Preset, 'custom'>, Curve> = {
  linear: {x1: 24, y1: 24, x2: 76, y2: 76},
  smooth: {x1: 42, y1: 0, x2: 20, y2: 100},
  quick: {x1: 10, y1: 85, x2: 20, y2: 100},
};

const HANDLES: ReadonlyArray<{id: Handle; label: string}> = [
  {id: 'x1', label: 'X₁'},
  {id: 'y1', label: 'Y₁'},
  {id: 'x2', label: 'X₂'},
  {id: 'y2', label: 'Y₂'},
];

/** Plot geometry in SVG units: the curve runs from (LEFT, BOTTOM) to (RIGHT, TOP). */
const LEFT = 15;
const RIGHT = 345;
const TOP = 12;
const BOTTOM = 104;
const VIEW_HEIGHT = 116;
const VIEW_WIDTH = 360;
const toX = (v: number) => LEFT + (v / 100) * (RIGHT - LEFT);
const toY = (v: number) => BOTTOM - (v / 100) * (BOTTOM - TOP);

const bezier = (c: Curve) => `cubic-bezier(${[c.x1, c.y1, c.x2, c.y2].map(n => n / 100).join(', ')})`;
const clamp = (n: number) => Math.round(Math.min(100, Math.max(0, n)));

interface CurveState {
  preset: Preset;
  curve: Curve;
}

function ShapeAnEasingCurveDemo({mode, lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const {theme} = useGalleryEnvironment();
  const [state, setState] = useDemoState<CurveState>(() => ({preset: 'smooth', curve: PRESETS.smooth}));
  const plotRef = useRef<SVGSVGElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);
  const {curve} = state;

  const setHandle = (id: Handle, value: number) =>
    setState(s => ({preset: 'custom', curve: {...s.curve, [id]: clamp(value)}}));

  // Dragging a handle is a shortcut; the four sliders reach every value from the keyboard.
  const drag = (point: 1 | 2) => (event: React.PointerEvent<SVGCircleElement>) => {
    const svg = plotRef.current;
    if (mode !== 'live' || !svg) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const move = (e: PointerEvent) => {
      const box = svg.getBoundingClientRect();
      const x = (((e.clientX - box.left) / box.width) * VIEW_WIDTH - LEFT) / (RIGHT - LEFT);
      const y = (BOTTOM - ((e.clientY - box.top) / box.height) * VIEW_HEIGHT) / (BOTTOM - TOP);
      setState(s => ({preset: 'custom', curve: {...s.curve, [`x${point}`]: clamp(x * 100), [`y${point}`]: clamp(y * 100)}}));
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  const play = () => {
    dotRef.current?.animate([{transform: 'translateX(0)'}, {transform: 'translateX(100%)'}], {duration: 1000, easing: bezier(curve), fill: 'forwards'});
  };

  const a = {x: toX(curve.x1), y: toY(curve.y1)};
  const b = {x: toX(curve.x2), y: toY(curve.y2)};

  return (
    <Theme theme={theme} mode="dark">
      <div className="mh-demo mh-demo-center">
        <DemoCard className="mh-demo-sheet mh-demo-curve">
          <div className="mh-demo-row mh-demo-between">
            <SegmentedControl
              label={isId ? 'Kurva siap pakai' : 'Preset curve'}
              size="sm"
              value={state.preset}
              onChange={value => {
                const preset = value as Preset;
                if (preset !== 'custom') setState({preset, curve: PRESETS[preset]});
              }}
            >
              <SegmentedControlItem value="linear" label={isId ? 'Linear' : 'Linear'} />
              <SegmentedControlItem value="smooth" label={isId ? 'Halus' : 'Smooth'} />
              <SegmentedControlItem value="quick" label={isId ? 'Cepat' : 'Quick'} />
              <SegmentedControlItem value="custom" label={isId ? 'Kustom' : 'Custom'} isDisabled={state.preset !== 'custom'} />
            </SegmentedControl>
            <IconButton size="sm" variant="primary" label={isId ? 'Putar kurva' : 'Play curve'} icon={<Play size={16} />} onClick={play} />
          </div>
          <div className="mh-demo-curve-plot">
            <svg ref={plotRef} viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`} role="img" aria-label={bezier(curve)}>
              <path d={`M${LEFT} ${BOTTOM}L${a.x} ${a.y}M${RIGHT} ${TOP}L${b.x} ${b.y}`} className="mh-demo-curve-arm" />
              <path d={`M${LEFT} ${BOTTOM}C${a.x} ${a.y} ${b.x} ${b.y} ${RIGHT} ${TOP}`} className="mh-demo-curve-line" />
              <circle cx={LEFT} cy={BOTTOM} r="4" className="mh-demo-curve-end" />
              <circle cx={RIGHT} cy={TOP} r="4" className="mh-demo-curve-end" />
              <circle cx={a.x} cy={a.y} r="7" className="mh-demo-curve-handle" onPointerDown={drag(1)} />
              <circle cx={b.x} cy={b.y} r="7" className="mh-demo-curve-handle" onPointerDown={drag(2)} />
            </svg>
          </div>
          <div className="mh-demo-row mh-demo-curve-out">
            <Code>{bezier(curve)}</Code>
            <div className="mh-demo-curve-runway" aria-hidden="true">
              <span ref={dotRef}>
                <i data-gallery-loop="dot" />
              </span>
            </div>
          </div>
          <div className="mh-demo-curve-sliders">
            {HANDLES.map(h => (
              <div key={h.id} className="mh-demo-row mh-demo-curve-slider">
                <Text size="sm" weight="bold">
                  {h.label}
                </Text>
                <Slider
                  label={isId ? `Titik ${h.label}` : `Handle ${h.label}`}
                  isLabelHidden
                  min={0}
                  max={100}
                  valueDisplay="none"
                  value={curve[h.id]}
                  onChange={(value: number) => setHandle(h.id, value)}
                />
              </div>
            ))}
          </div>
        </DemoCard>
      </div>
    </Theme>
  );
}

export const shapeAnEasingCurve: GalleryDemoDefinition = {
  id: 'shape-an-easing-curve',
  collection: 'creative',
  title: {id: 'Kurva gerak', en: 'Easing curve'},
  subtitle: {id: 'Atur titik, putar hasilnya', en: 'Shape it, then play it'},
  idea: {
    id: 'Editor kurva easing dengan dua titik kendali yang bisa digeser, nilai CSS-nya dan pratinjau gerak',
    en: 'An easing curve editor with two draggable handles, its CSS value and a motion preview',
  },
  components: ['slider', 'segmented-control', 'icon-button', 'code', 'card'],
  loops: [
    {
      target: 'dot',
      duration: 3200,
      easing: 'cubic-bezier(0.42, 0, 0.2, 1)',
      keyframes: [{transform: 'translateX(0)'}, {transform: 'translateX(80px)'}, {transform: 'translateX(0)'}],
    },
  ],
  Demo: ShapeAnEasingCurveDemo,
};
