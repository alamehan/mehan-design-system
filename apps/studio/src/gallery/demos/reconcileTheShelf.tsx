import React, {useId} from 'react';
import {Badge, Button, ClickableCard, Heading, Text, VisuallyHidden} from '@astryxdesign/core';
import {Undo2, PackageOpen} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

const manifest = ['A1', 'A2', 'B1', 'B2', 'C1'];
const cartons = ['A2', 'B2', 'D1', 'A1', 'B1', 'C1'];
type Scan = {codes: string[]; aside: boolean};

function ReconcileTheShelfDemo({lang}: GalleryDemoProps) {
  const id = lang === 'id';
  const u = useId();
  const [log, record] = useDemoState<Scan[]>(() => [{codes: [], aside: false}]);
  const {codes, aside} = log[log.length - 1];
  const count = codes.length - Number(aside);
  const extra = codes.find((c) => !manifest.includes(c));
  const missing = manifest.filter((c) => !codes.includes(c));
  const complete = !missing.length && aside;
  const scan = (code: string) => {
    if (!codes.includes(code)) record([...log, {codes: [...codes, code], aside}]);
  };
  const message = complete
    ? id
      ? 'Stok sesuai'
      : 'Stock matched'
    : extra && !aside
      ? id
        ? 'D1 di luar daftar'
        : 'D1 off list'
      : !missing.length
        ? id
          ? 'Cek sisa kardus'
          : 'Check last box'
        : id
          ? 'Ketuk kardus'
          : 'Tap a carton';
  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-stocktake-card" padding={0}>
        <div className="mh-demo-row mh-demo-between">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {id ? 'Rak 04' : 'Shelf 04'}
          </Heading>
          <span aria-live="polite">
            <Badge
              variant={complete ? 'success' : extra && !aside ? 'warning' : 'neutral'}
              label={message}
            />
          </span>
          <Button
            label={id ? 'Urungkan' : 'Undo'}
            size="sm"
            variant="ghost"
            icon={<Undo2 size={14} />}
            isDisabled={log.length === 1}
            onClick={() => record(log.slice(0, -1))}
          />
        </div>
        <div className="mh-demo-stocktake-shelf">
          <div className="mh-demo-stocktake-boxes">
            {cartons.map((code, i) => {
              const read = codes.includes(code);
              const stray = read && !manifest.includes(code);
              if (stray && aside)
                return (
                  <div className="mh-demo-stocktake-vacant" key={code}>
                    <PackageOpen size={19} />
                    <Text size="xsm">D1</Text>
                  </div>
                );
              return (
                <ClickableCard
                  key={code}
                  padding={0}
                  variant="transparent"
                  className="mh-demo-stocktake-tile"
                  label={`${read ? (id ? 'Terpindai' : 'Scanned') : id ? 'Pindai' : 'Scan'} ${code}`}
                  isDisabled={read}
                  onClick={() => scan(code)}
                >
                  <svg viewBox="0 0 84 51" aria-hidden="true">
                    <defs>
                      <linearGradient id={u + code} x2=".15" y2="1">
                        <stop stopColor={i % 2 ? '#efbb76' : '#f6d39e'} />
                        <stop offset="1" stopColor={i % 2 ? '#bd753e' : '#d29351'} />
                      </linearGradient>
                    </defs>
                    <path d="M1 6L10 1H83L75 6Z" fill="#f8daac" />
                    <path d="M74 6L83 1V45L74 50Z" fill="#86512e" />
                    <rect x="1" y="6" width="73" height="44" rx="1.4" fill={`url(#${u}${code})`} />
                    <path
                      d="M32 6L41 1H53L44 6V18L41 16 38 18 35 16 32 18Z"
                      fill="#926039"
                      opacity=".63"
                    />
                    <path d="M2 7H73M75 7V48" fill="none" stroke="#fff0c4" opacity=".66" />
                    <rect x="8" y="21" width="50" height="22" rx="2" fill="#fff7db" />
                    <text x="12" y="36" fontSize="12" fontWeight="800" fill="#3f3029">
                      {code}
                    </text>
                    {[1, 3, 6, 8, 12, 15, 17, 20].map((x) => (
                      <path
                        d={`M${32 + x} 25v14`}
                        stroke="#493b2d"
                        strokeWidth={x % 3 ? 1 : 2}
                        key={x}
                      />
                    ))}
                    <path
                      d="M63 42v-8l-2 2m2-2 2 2m4 6v-8l-2 2m2-2 2 2"
                      stroke="#673521"
                      strokeWidth="1.3"
                      fill="none"
                    />
                    {read && (
                      <g transform="translate(62 15)">
                        <circle r="10" fill={stray ? '#a03225' : '#0c6754'} stroke="#fff2c8" />
                        <path
                          d={stray ? 'M0 -5v6M0 4v.5' : 'M-5 0l3 3 6-7'}
                          stroke="white"
                          strokeWidth="2.2"
                          fill="none"
                          strokeLinecap="round"
                        />
                      </g>
                    )}
                  </svg>
                </ClickableCard>
              );
            })}
            <i
              className="mh-demo-stocktake-line"
              hidden={complete}
              data-gallery-loop="beam"
              aria-hidden="true"
            />
          </div>
        </div>
        <div className="mh-demo-row mh-demo-between" aria-live="polite">
          <Text size="sm" weight="semibold" hasTabularNumbers>
            {id ? 'Daftar' : 'Expected'} {manifest.length} · {id ? 'Terhitung' : 'Counted'} {count}
          </Text>
          {extra && !aside ? (
            <Button
              size="sm"
              label={id ? 'Pisahkan D1' : 'Set D1 aside'}
              variant="primary"
              onClick={() => record([...log, {codes, aside: true}])}
            />
          ) : (
            <Text size="xsm" color="secondary">
              {aside ? (id ? 'D1 dipisahkan' : 'D1 set aside') : 'A1–A2 · B1–B2 · C1'}
            </Text>
          )}
          <VisuallyHidden>
            {id ? 'Belum dipindai' : 'Unscanned'} {cartons.filter((c) => !codes.includes(c)).join(', ')}
          </VisuallyHidden>
        </div>
      </DemoCard>
    </div>
  );
}

export const reconcileTheShelf: GalleryDemoDefinition = {
  id: 'reconcile-the-shelf',
  collection: 'commerce',
  title: {id: 'Cocokkan stok rak', en: 'Reconcile the shelf'},
  subtitle: {
    id: 'Pindai kardus dan pisahkan kiriman yang nyasar',
    en: 'Scan cartons and set aside a stray delivery',
  },
  idea: {
    id: 'Buat alat stok opname yang membandingkan hasil pindai dengan daftar pengiriman dan bisa membatalkan pemindaian.',
    en: 'Create a stock counter that compares reversible carton scans with a delivery list.',
  },
  components: ['card', 'heading', 'badge', 'button', 'clickable-card', 'text', 'visually-hidden'],
  loops: [
    {
      target: 'beam',
      duration: 3300,
      keyframes: [
        {transform: 'translateY(0)', opacity: 0.2},
        {transform: 'translateY(11px)', opacity: 1},
        {transform: 'translateY(0)', opacity: 0.2},
      ],
    },
  ],
  Demo: ReconcileTheShelfDemo,
};
