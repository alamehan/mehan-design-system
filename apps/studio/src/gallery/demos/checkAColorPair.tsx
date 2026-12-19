import React from 'react';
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
      <DemoCard className="mh-demo-sheet mh-demo-contrast">
        <div className="mh-demo-row mh-demo-between">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {isId ? 'Cek kontras' : 'Contrast check'}
          </Heading>
          <div className="mh-demo-row">
            <Text weight="bold" hasTabularNumbers>
              {ratioText}
            </Text>
            <Badge
              variant={passes ? 'success' : 'warning'}
              label={passes ? (isId ? 'Lolos AA' : 'Passes AA') : isId ? 'Gagal AA' : 'Fails AA'}
            />
          </div>
        </div>
        <div className="mh-demo-contrast-body">
          <div className="mh-demo-contrast-specimen">
            <span className="mh-demo-contrast-ring" data-gallery-loop="focus" aria-hidden="true" />
            <div
              className="mh-demo-contrast-sample"
              style={{background, color: text}}
              role="img"
              aria-label={isId ? `Contoh teks, kontras ${ratioText}` : `Text sample, contrast ${ratioText}`}
            >
              <span className="mh-demo-contrast-glyph" aria-hidden="true">
                Aa
              </span>
              <span aria-hidden="true">{isId ? 'Baca baris ini' : 'Read this line'}</span>
            </div>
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
                    color={c.color}
                    label={c.label[lang]}
                    size="sm"
                    isSelected={state.shade === null && state.text === i}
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
        </div>
        <Button
          variant="primary"
          size="sm"
          width="100%"
          label={isId ? 'Pakai warna lebih kuat' : 'Use a stronger shade'}
          icon={<Contrast size={14} />}
          isDisabled={passes}
          onClick={() => setState(s => ({...s, shade: strongerShade(text, background)}))}
        />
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
      target: 'focus',
      duration: 3400,
      easing: 'ease-in-out',
      keyframes: [
        {transform: 'scale(1)', opacity: 0.55},
        {transform: 'scale(1.035)', opacity: 1},
        {transform: 'scale(1)', opacity: 0.55},
      ],
    },
  ],
  Demo: CheckAColorPairDemo,
};
