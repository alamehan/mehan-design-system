import React from 'react';
import {Button, Heading, MetadataList, MetadataListItem, Text, ToggleButton} from '@astryxdesign/core';
import {Armchair, Plane, PlaneTakeoff} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

const SEATS = ['12A', '12B', '12C', '12D', '12E', '12F'] as const;
/** Seats already taken on this sample flight. */
const TAKEN = new Set([2, 4]);

/** Tapping a free seat takes it and returns to the pass; the current seat closes the picker unchanged. */
interface SeatState {
  seat: number;
  isPicking: boolean;
}

function ChangeABoardingSeatDemo({mode, lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<SeatState>(() => ({seat: 0, isPicking: false}));
  const isPicking = mode === 'live' && state.isPicking;

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-pass" padding={0}>
        <div className="mh-demo-pass-carrier">
          <span className="mh-demo-pass-brand">
            <PlaneTakeoff size={20} aria-hidden="true" />
            Skylane
          </span>
          <span>LA 312</span>
        </div>
        <div className="mh-demo-pass-ticket">
          <div className="mh-demo-pass-flight">
            <div>
              <Heading level={2} accessibilityLevel={3} type="display-3" weight="bold">
                CGK
              </Heading>
              <Text size="sm" color="secondary">
                Jakarta
              </Text>
            </div>
            <div className="mh-demo-pass-route" aria-hidden="true">
              <span className="mh-demo-pass-plane" data-gallery-loop="plane">
                <Plane size={22} />
              </span>
            </div>
            <div className="mh-demo-pass-to">
              <Heading level={2} accessibilityLevel={3} type="display-3" weight="bold">
                DPS
              </Heading>
              <Text size="sm" color="secondary">
                Denpasar
              </Text>
            </div>
          </div>
          <MetadataList columns={4} label={{position: 'top'}}>
            <MetadataListItem label={isId ? 'Tanggal' : 'Date'}>{isId ? '21 Des' : '21 Dec'}</MetadataListItem>
            <MetadataListItem label={isId ? 'Berangkat' : 'Departs'}>{isId ? '08.15' : '08:15'}</MetadataListItem>
            <MetadataListItem label="Gate">A7</MetadataListItem>
            <MetadataListItem label={isId ? 'Kursi' : 'Seat'}>{SEATS[state.seat]}</MetadataListItem>
          </MetadataList>
        </div>
        {isPicking ? (
          <div className="mh-demo-pass-seats" role="group" aria-label={isId ? 'Pilih kursi' : 'Choose a seat'}>
            {SEATS.map((seat, i) => (
              <ToggleButton
                key={seat}
                size="sm"
                label={seat}
                isPressed={state.seat === i}
                isDisabled={TAKEN.has(i)}
                onPressedChange={() => setState(s => ({...s, seat: i, isPicking: false}))}
              />
            ))}
          </div>
        ) : (
          <div className="mh-demo-pass-seat">
            <span className="mh-demo-pass-barcode" aria-hidden="true" />
            <Button
              variant="secondary"
              size="sm"
              label={isId ? 'Ganti kursi' : 'Change seat'}
              icon={<Armchair size={14} />}
              onClick={() => setState(s => ({...s, isPicking: true}))}
            />
          </div>
        )}
      </DemoCard>
    </div>
  );
}

export const changeABoardingSeat: GalleryDemoDefinition = {
  id: 'change-a-boarding-seat',
  collection: 'lifestyle',
  title: {id: 'Boarding pass', en: 'Boarding pass'},
  subtitle: {id: 'Ganti kursi penerbangan', en: 'Change a flight seat'},
  idea: {
    id: 'Aplikasi maskapai dengan boarding pass digital dan pilihan kursi yang masih kosong',
    en: 'An airline app with a digital boarding pass and a choice of free seats',
  },
  components: ['toggle-button', 'metadata-list', 'button', 'card'],
  loops: [
    {
      target: 'plane',
      duration: 4400,
      easing: 'ease-in-out',
      keyframes: [{transform: 'translateX(-6px)'}, {transform: 'translateX(6px)'}, {transform: 'translateX(-6px)'}],
    },
  ],
  Demo: ChangeABoardingSeatDemo,
};
