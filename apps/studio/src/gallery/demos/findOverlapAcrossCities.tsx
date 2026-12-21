import React from 'react';
import {Heading, Badge, Text, Slider, Button, Divider} from '@astryxdesign/core';
import {Cloud} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

// All samples use 8 July 2026 in Jakarta. London observes BST on this date.
const offsets = [0, 2, -6];

function FindOverlapAcrossCitiesDemo({lang}: GalleryDemoProps) {
  const id = lang === 'id';
  const [hour, set] = useDemoState(() => 13);
  const clock = (t: number) => String((t + 24) % 24).padStart(2, '0') + (id ? '.00' : ':00');
  const cities = ['Jakarta', 'Tokyo', 'London'];
  const inside = (t: number) => t >= 9 && t < 18;
  const first = Math.max(...offsets.map((d) => 9 - d));
  const end = Math.min(...offsets.map((d) => 18 - d));
  const common = hour >= first && hour < end;

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard padding={0} className="mh-demo-sheet mh-demo-meridian-card">
        <div className="mh-demo-row mh-demo-between">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {id ? 'Jam bersama' : 'Shared hours'}
          </Heading>
          <Badge variant={common ? 'success' : 'neutral'} label={id ? '8 Jul 2026' : 'Jul 8, 2026'} />
        </div>
        <div className="mh-demo-meridian-zones">
          {cities.map((city, i) => {
            const local = hour + offsets[i];
            return (
              <div className="mh-demo-meridian-row" key={city}>
                <Text size="sm" weight="semibold">
                  {city}
                </Text>
                <div className="mh-demo-meridian-clock" aria-hidden="true">
                  {Array.from({length: 24}, (_, j) => {
                    const t = (j + offsets[i] + 24) % 24;
                    return (
                      <i key={j} data-tone={inside(t) ? 'work' : t < 6 || t >= 19 ? 'night' : 'sun'} />
                    );
                  })}
                  {i === 0 && (
                    <span className="mh-demo-meridian-cloud" data-gallery-loop="haze">
                      <Cloud size={16} fill="white" />
                    </span>
                  )}
                </div>
                <div className="mh-demo-meridian-local">
                  <Text size="sm" weight="semibold" hasTabularNumbers>
                    {clock(local)}
                  </Text>
                  <Text size="xsm" color="secondary">
                    {local < 0 ? '−1' : local >= 24 ? '+1' : ''}
                  </Text>
                </div>
              </div>
            );
          })}
          <div className="mh-demo-meridian-cursor" style={{left: 78 + (hour + 0.5) * 9.5}} />
        </div>
        <div className="mh-demo-row mh-demo-between">
          <Text size="xsm" color="secondary">
            {id ? 'Jam kerja' : 'Workday'} · {clock(9)}–{clock(18)}
          </Text>
          <Text size="xsm" color="secondary">
            {id ? '±1 hari' : '±1 day'}
          </Text>
        </div>
        <Divider variant="subtle" />
        <Slider
          valueDisplay="text"
          label={id ? 'Waktu Jakarta' : 'Jakarta time'}
          min={0}
          max={23}
          step={1}
          value={hour}
          formatValue={clock}
          onChange={(n: number) => set(n)}
        />
        <div className="mh-demo-row mh-demo-between">
          <div className="mh-demo-stack-tight" aria-live="polite">
            <Text size="sm" weight="semibold">
              {common
                ? id
                  ? 'Semua tersedia'
                  : 'All available'
                : id
                  ? 'Jam kerja bersama'
                  : 'Shared window'}
            </Text>
            <Text size="xsm" color="secondary">
              {clock(first)}–{clock(end)} WIB
            </Text>
          </div>
          <Button
            size="sm"
            label={
              common
                ? id
                  ? 'Coba tengah malam'
                  : 'Try midnight'
                : (id ? 'Pilih ' : 'Use ') + clock(first)
            }
            variant={common ? 'secondary' : 'primary'}
            onClick={() => set(common ? 0 : first)}
          />
        </div>
      </DemoCard>
    </div>
  );
}

export const findOverlapAcrossCities: GalleryDemoDefinition = {
  id: 'find-overlap-across-cities',
  collection: 'work',
  title: {id: 'Cari waktu rapat lintas kota', en: 'Find overlap across cities'},
  subtitle: {id: 'Bandingkan jam kerja di tiga kota', en: 'Compare working hours in three cities'},
  idea: {
    id: 'Bandingkan waktu lokal dan pergantian hari di tiga kota untuk menemukan satu jam kerja bersama.',
    en: 'Compare three local clocks and day changes to find a shared hour for a meeting on a fixed date.',
  },
  components: ['card', 'heading', 'badge', 'text', 'slider', 'button', 'divider'],
  loops: [
    {
      target: 'haze',
      duration: 5400,
      keyframes: [
        {transform: 'translateX(-6px)'},
        {transform: 'translateX(7px)'},
        {transform: 'translateX(-6px)'},
      ],
    },
  ],
  Demo: FindOverlapAcrossCitiesDemo,
};
