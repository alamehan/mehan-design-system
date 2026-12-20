import React, {useId} from 'react';
import {Badge, Button, Heading, Text} from '@astryxdesign/core';
import {ColorSwatch} from '@mehan/astryx';
import {Contrast} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

/** WCAG AA for body text. */
const AA = 4.5;

/** The pair being checked is the content of this demo, so its colors are literal. */
const TEXT_COLORS: ReadonlyArray<{color: string; label: {id: string; en: string}}> = [
  {color: '#94a3b8', label: {id: 'Abu', en: 'Slate'}},
  {color: '#f2705e', label: {id: 'Koral', en: 'Coral'}},
  {color: '#1a9e8f', label: {id: 'Hijau laut', en: 'Teal'}},
  {color: '#1e293b', label: {id: 'Tinta', en: 'Ink'}},
];

const BACKGROUNDS: ReadonlyArray<{color: string; label: {id: string; en: string}}> = [
  {color: '#ffffff', label: {id: 'Kertas', en: 'Paper'}},
  {color: '#f5ecd7', label: {id: 'Pasir', en: 'Sand'}},
  {color: '#1c2433', label: {id: 'Malam', en: 'Night'}},
];

const channels = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));

function luminance(hex: string) {
  const [r, g, b] = channels(hex).map(v => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** The WCAG contrast ratio of two colors, from 1 to 21. */
export function contrastRatio(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** The same hue, mixed toward black or white in small steps until it passes AA on the background. */
export function strongerShade(text: string, background: string) {
  const toward = luminance(background) > 0.4 ? 0 : 255;
  const from = channels(text);
  for (let step = 1; step <= 20; step++) {
    const mixed = from.map(v => Math.round(v + ((toward - v) * step) / 20));
    const hex = `#${mixed.map(v => v.toString(16).padStart(2, '0')).join('')}`;
    if (contrastRatio(hex, background) >= AA) return hex;
  }
  return toward ? '#ffffff' : '#000000';
}

interface PairState {
  text: number;
  background: number;
  /** A stronger shade of the chosen text color, once offered and taken. */
  shade: string | null;
}

/** The sign stays outside the lighting layer so its pixels match the measured pair. */
function FlowerShop({isId, text, background}: {isId: boolean; text: string; background: string}) {
  const glass = useId();
  const canvas = useId();
  const pot = useId();
  const bloom = useId();
  const hours = isId ? 'Buka 08.00' : 'Open at 08:00';
  const shop = isId ? 'Toko Lili' : 'Lily Florist';
  return (
    <div className="mh-demo-contrast-shop" role="img" aria-label={`${shop}, ${hours}`}>
      <svg viewBox="0 0 178 248" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id={glass} x2=".2" y2="1">
            <stop stopColor="#163245" />
            <stop offset=".68" stopColor="#549894" />
            <stop offset="1" stopColor="#254532" />
          </linearGradient>
          <linearGradient id={canvas} x2="0" y2="1">
            <stop stopColor="#733023" stopOpacity=".2" />
            <stop offset=".55" stopColor="#ffeca3" stopOpacity=".22" />
            <stop offset=".72" stopColor="#ffffff" stopOpacity=".08" />
            <stop offset=".78" stopColor="#410924" stopOpacity=".32" />
            <stop offset="1" stopColor="#653023" stopOpacity=".13" />
          </linearGradient>
          <linearGradient id={pot}>
            <stop stopColor="#bb5737" />
            <stop offset=".26" stopColor="#ff9a60" />
            <stop offset=".85" stopColor="#ba4a32" />
            <stop offset="1" stopColor="#7e302a" />
          </linearGradient>
          <g id={bloom}>
            {[0, 60, 120, 180, 240, 300].map(deg => (
              <ellipse key={deg} transform={`rotate(${deg})`} cy="-6" rx="4.2" ry="6.2" />
            ))}
            <circle r="4" fill="#ffc344" />
            <circle cx="-1" cy="-1" r="2" fill="#ffe789" />
          </g>
        </defs>
        <rect width="178" height="248" fill="#ffcc8f" />
        <path d="M6 20h166v186H6z" fill={`url(#${glass})`} stroke="#214438" strokeWidth="9" />
        <path d="M11 124 94 41h38L11 162M11 173 142 42h8L11 181M79 203l88-88v20l-68 68" fill="#c3f7ee" opacity=".2" />
        <path d="M89 45v152M10 149h158" stroke="#23433b" strokeWidth="7" />
        <path d="M0 198h178v50H0" fill="#e49e64" />
        <path d="M0 205h178v8H0" fill="#924837" />
        <path d="M0 212h178v40H0" fill="#225349" />
        <path d="M0 219h178" stroke="#608369" strokeWidth="2" />
        <path d="M0 28h178v30L0 80" fill="#071622" opacity=".34" />
        {Array.from({length: 9}, (_, i) => (
          <g key={i} transform={`translate(${i * 20 - 1} 0)`}>
            <path d="M0 0h20v42a10 10 0 0 1-20 0Z" fill={i % 2 ? '#fff4cb' : '#ec5248'} />
            <path d="M0 0h20v42a10 10 0 0 1-20 0Z" fill={`url(#${canvas})`} />
          </g>
        ))}
        {[[27, 204, 1], [148, 204, 1.25], [91, 235, 1.18]].map(([x, y, scale], i) => (
          <g key={x} transform={`translate(${x} ${y}) scale(${scale})`}>
            <ellipse cy="2" rx="29" ry="4" fill="#251230" opacity=".32" />
            <path d="M0-22Q-35-28-37-56q26 3 31 20-10-21 2-38 14 15 8 34 12-26 36-20Q30-26 0-22" fill="#214e39" />
            <path d="M0-17q-32-6-41-25 31-1 43 18 3-19 34-23Q29-26 0-17" fill="#78a93f" />
            <path d="M0-24l-16-30m16 30 18-29M0-24v-34" stroke="#a6b752" strokeWidth="2" />
            {[-18, 15, -3].map((dx, j) => (
              <use key={dx} href={`#${bloom}`} x={dx} y={[-51, -45, -59][j]} fill={['#ff6b6a', '#fff3c7', '#f88aab'][(i + j) % 3]} />
            ))}
            <path d="M-21-29h42L16 0h-32Z" fill={`url(#${pot})`} />
            <path d="M-19-19h38m-37 4h36" stroke="#ffcd95" strokeWidth="1.5" opacity=".76" />
            <path d="M-20-28h40" stroke="#813c2e" strokeWidth="5" />
            <rect x="-24" y="-35" width="48" height="8" rx="2" fill={`url(#${pot})`} />
          </g>
        ))}
      </svg>
      <div className="mh-demo-contrast-sign" data-gallery-loop="swing" aria-hidden="true">
        <svg viewBox="0 0 144 34">
          <path d="M17 34 72 2l55 32" fill="none" stroke="#e7b65a" strokeWidth="2" />
          <circle cx="72" cy="3" r="3" fill="#ffe6aa" />
        </svg>
        <div style={{background, color: text}}>
          <strong>{shop}</strong>
          {hours}
        </div>
      </div>
    </div>
  );
}

function CheckAColorPairDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<PairState>(() => ({text: 0, background: 0, shade: null}));
  const background = BACKGROUNDS[state.background].color;
  const text = state.shade ?? TEXT_COLORS[state.text].color;
  const ratio = contrastRatio(text, background);
  const passes = ratio >= AA;
  const ratioText = `${ratio.toFixed(1).replace('.', isId ? ',' : '.')} : 1`;

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-contrast" padding={0}>
        <FlowerShop isId={isId} text={text} background={background} />
        <div className="mh-demo-contrast-panel">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {isId ? 'Kontras' : 'Contrast'}
          </Heading>
          <div className="mh-demo-row mh-demo-between" aria-live="polite">
            <Text weight="bold" hasTabularNumbers>
              {ratioText}
            </Text>
            <Badge
              variant={passes ? 'success' : 'warning'}
              label={passes ? (isId ? 'Lolos AA' : 'Passes AA') : isId ? 'Gagal AA' : 'Fails AA'}
            />
          </div>
          <div className="mh-demo-contrast-pickers">
            <div className="mh-demo-contrast-group">
              <Text size="sm" color="secondary">
                {isId ? 'Teks' : 'Text'}
              </Text>
              <div className="mh-demo-row mh-demo-contrast-swatches" role="group" aria-label={isId ? 'Warna teks' : 'Text color'}>
                {TEXT_COLORS.map((c, i) => (
                  <ColorSwatch
                    key={c.color}
                    color={state.text === i ? text : c.color}
                    label={state.text === i && state.shade ? `${c.label[lang]} ${text}` : c.label[lang]}
                    size="sm"
                    isSelected={state.text === i}
                    onSelect={() => setState(s => ({...s, text: i, shade: null}))}
                  />
                ))}
              </div>
            </div>
            <div className="mh-demo-contrast-group">
              <Text size="sm" color="secondary">
                {isId ? 'Latar' : 'Background'}
              </Text>
              <div className="mh-demo-row mh-demo-contrast-swatches" role="group" aria-label={isId ? 'Warna latar' : 'Background color'}>
                {BACKGROUNDS.map((c, i) => (
                  <ColorSwatch
                    key={c.color}
                    color={c.color}
                    label={c.label[lang]}
                    size="sm"
                    isSelected={state.background === i}
                    onSelect={() => setState(s => ({...s, background: i, shade: null}))}
                  />
                ))}
              </div>
            </div>
          </div>
          <Button
            variant={state.shade ? 'secondary' : 'primary'}
            size="sm"
            width="100%"
            label={state.shade
              ? isId ? 'Pulihkan warna' : 'Restore color'
              : isId ? 'Perkuat kontras' : 'Boost contrast'}
            icon={<Contrast size={14} />}
            isDisabled={passes && !state.shade}
            onClick={() => setState(s => ({...s, shade: s.shade ? null : strongerShade(text, background)}))}
          />
        </div>
      </DemoCard>
    </div>
  );
}

export const checkAColorPair: GalleryDemoDefinition = {
  id: 'check-a-color-pair',
  collection: 'dev',
  title: {id: 'Cek kontras', en: 'Contrast check'},
  subtitle: {id: 'Pastikan teks mudah dibaca', en: 'Make sure text stays readable'},
  idea: {
    id: 'Alat desain yang menghitung kontras warna teks dan latar lalu menyarankan warna yang lolos standar WCAG',
    en: 'A design tool that measures text and background contrast and suggests a color that passes WCAG',
  },
  components: ['color-swatch', 'badge', 'button', 'card'],
  loops: [
    {
      target: 'swing',
      duration: 5300,
      easing: 'ease-in-out',
      keyframes: [
        {transform: 'rotate(-1.8deg)'},
        {transform: 'rotate(1.8deg)'},
        {transform: 'rotate(-1.8deg)'},
      ],
    },
  ],
  Demo: CheckAColorPairDemo,
};
