import React, {useId} from 'react';
import {Badge, Button, ClickableCard, Divider, Heading, Text} from '@astryxdesign/core';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

// Index gives last week's position. Each rank appears exactly once.
const albums = [
  {title: 'Sora', rank: 3, hue: '#da7150'},
  {title: 'Pagi', rank: 5, hue: '#9d72c7'},
  {title: 'Rona', rank: 2, hue: '#278a84'},
  {title: 'Luma', rank: 1, hue: '#437ddd'},
  {title: 'Kabut', rank: 4, hue: '#c08a22'},
];

function TrackAChartClimbDemo({lang}: GalleryDemoProps) {
  const id = lang === 'id';
  const u = useId();
  const [index, select] = useDemoState(() => -1);
  const chosen = albums[index];
  const delta = chosen ? index + 1 - chosen.rank : 0;
  const crossed = chosen
    ? albums.filter((other, j) =>
        delta > 0 ? j < index && other.rank > chosen.rank : j > index && other.rank < chosen.rank,
      )
    : [];
  const label = delta > 0 ? (id ? 'Menyalip' : 'Passed') : id ? 'Disalip' : 'Passed by';
  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard padding={0} className="mh-demo-sheet mh-demo-climb-chart">
        <div className="mh-demo-row mh-demo-between">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {id ? 'Tangga album' : 'Album chart'}
          </Heading>
          {chosen ? (
            <Button
              size="sm"
              variant="ghost"
              label={id ? 'Lihat semua' : 'Show all'}
              onClick={() => select(-1)}
            />
          ) : (
            <Badge variant="neutral" label={id ? '5 besar' : 'Top 5'} />
          )}
        </div>
        <div className="mh-demo-row mh-demo-between">
          <Text size="xsm" color="secondary">
            {id ? 'Pekan lalu' : 'Last week'}
          </Text>
          <Text size="xsm" color="secondary">
            {id ? 'Pekan ini' : 'This week'}
          </Text>
        </div>
        <div className="mh-demo-climb-plot">
          <svg className="mh-demo-climb-lines" viewBox="0 0 376 150" aria-hidden="true">
            <defs>
              {albums.map((a, i) => (
                <linearGradient id={u + i} key={i}>
                  <stop stopColor={a.hue} stopOpacity=".72" />
                  <stop offset="1" stopColor={a.hue} />
                </linearGradient>
              ))}
            </defs>
            {albums.map((a, i) => (
              <path
                key={i}
                d={`M104 ${15 + 30 * i}H343`}
                stroke="var(--color-border)"
                strokeDasharray="2 4"
              />
            ))}
            {albums
              .map((a, i) => ({a, i}))
              .sort((a, b) => Number(a.i === index) - Number(b.i === index))
              .map(({a, i}) => {
                const y = 15 + i * 30,
                  end = 15 + (a.rank - 1) * 30;
                const d = `M114 ${y}C194 ${y} 254 ${end} 336 ${end}`;
                return (
                  <g key={i} opacity={chosen && i !== index ? 0.14 : 1}>
                    <path d={d} stroke="var(--color-background-surface)" strokeWidth="8" fill="none" />
                    <path
                      d={d}
                      stroke={`url(#${u}${i})`}
                      strokeWidth={index === i ? 5 : 3.5}
                      fill="none"
                    />
                    <circle cx="114" cy={y} r="4.5" fill={a.hue} />
                    <circle cx="336" cy={end} r="6" fill={a.hue} />
                    <circle cx="336" cy={end} r="2.5" fill="var(--color-background-surface)" />
                  </g>
                );
              })}
          </svg>
          {albums.map((a, i) => (
            <React.Fragment key={a.title}>
              <ClickableCard
                className="mh-demo-climb-tile"
                variant="transparent"
                padding={0}
                label={a.title}
                onClick={() => select(index === i ? -1 : i)}
              >
                <span className="mh-demo-climb-row" data-on={i === index}>
                  <Text size="sm" color="secondary" hasTabularNumbers>
                    {i + 1}
                  </Text>
                  <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
                    <rect width="22" height="22" rx="4" fill={a.hue} />
                    <circle cx={7 + i * 2} cy="8" r="5" fill="#ffdda3" />
                    <path d={`M1 15Q${6 + i * 3} 6 21 14V19H1Z`} fill="#202344" opacity=".75" />
                    <path d="M3 17H16" stroke="white" />
                  </svg>
                  <Text size="sm" weight={i === index ? 'bold' : 'semibold'}>
                    {a.title}
                  </Text>
                </span>
              </ClickableCard>
              <span className="mh-demo-climb-rank" style={{top: 30 * (a.rank - 1)}}>
                <Text size="sm" weight={i === index ? 'bold' : 'semibold'}>
                  {a.rank}
                </Text>
              </span>
            </React.Fragment>
          ))}
          <span className="mh-demo-climb-ring" data-gallery-loop="pulse" aria-hidden="true" />
        </div>
        <Divider variant="subtle" />
        <div className="mh-demo-row mh-demo-climb-summary" aria-live="polite">
          {chosen ? (
            <>
              <Badge
                variant={delta > 0 ? 'success' : 'neutral'}
                label={`${chosen.title} ${delta > 0 ? '↑' : '↓'}${Math.abs(delta)}`}
              />
              <Text size="sm">
                {label} {crossed.map((a) => a.title).join(', ')}
              </Text>
            </>
          ) : (
            <Text size="sm" color="secondary">
              {id ? 'Pilih album untuk melacak posisinya.' : 'Pick an album to trace its rank.'}
            </Text>
          )}
        </div>
      </DemoCard>
    </div>
  );
}

export const trackAChartClimb: GalleryDemoDefinition = {
  id: 'track-a-chart-climb',
  collection: 'insights',
  title: {id: 'Lacak peringkat album', en: 'Track a chart climb'},
  subtitle: {
    id: 'Pilih album untuk melihat perubahan peringkatnya',
    en: 'Pick an album to see who moved past whom',
  },
  idea: {
    id: 'Buat tangga album mingguan dengan garis peringkat interaktif dan daftar album yang disalip.',
    en: 'Build a weekly album chart with interactive rank lines and a list of albums overtaken.',
  },
  components: ['card', 'heading', 'clickable-card', 'badge', 'text', 'button', 'divider'],
  loops: [
    {
      target: 'pulse',
      duration: 3400,
      keyframes: [
        {transform: 'scale(.6)', opacity: 0},
        {transform: 'scale(1)', opacity: 0.75, offset: 0.2},
        {transform: 'scale(1.7)', opacity: 0, offset: 0.7},
        {transform: 'scale(.6)', opacity: 0},
      ],
    },
  ],
  Demo: TrackAChartClimbDemo,
};
