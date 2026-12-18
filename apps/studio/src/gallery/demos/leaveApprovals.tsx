import React from 'react';
import {Avatar, Badge, Button, IconButton, Text} from '@astryxdesign/core';
import {MehanEmptyState} from '@mehan/astryx';
import {CalendarCheck, Check, X} from 'lucide-react';
import {useDemoState} from '../runtime';
import {pastelScenery} from '../scenery';
import type {GalleryDemo, GalleryDemoProps} from '../types';

interface LeaveRequest {
  id: string;
  name: string;
  days: number;
  kind: {id: string; en: string};
  dates: {id: string; en: string};
}

/** Fictional people and dates. */
const REQUESTS: readonly LeaveRequest[] = [
  {
    id: 'r1',
    name: 'Dimas Pratama',
    days: 3,
    kind: {id: 'Cuti tahunan', en: 'Annual leave'},
    dates: {id: '12–14 Mar', en: 'Mar 12–14'},
  },
  {
    id: 'r2',
    name: 'Maya Chen',
    days: 1,
    kind: {id: 'Izin sakit', en: 'Sick leave'},
    dates: {id: '15 Mar', en: 'Mar 15'},
  },
  {
    id: 'r3',
    name: 'Leo Hartono',
    days: 5,
    kind: {id: 'Cuti tahunan', en: 'Annual leave'},
    dates: {id: '18–22 Mar', en: 'Mar 18–22'},
  },
];

interface LeaveState {
  decided: Record<string, 'approved' | 'declined'>;
}

function LeaveApprovalsDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<LeaveState>(() => ({decided: {}}));
  const pending = REQUESTS.filter(r => !state.decided[r.id]);

  const decide = (id: string, verdict: 'approved' | 'declined') =>
    setState(s => ({decided: {...s.decided, [id]: verdict}}));

  return (
    <div className="mh-demo">
      <div className="mh-demo-panel mh-demo-leave">
        <div className="mh-demo-row mh-demo-between mh-demo-leave-head">
          <div className="mh-demo-row">
            <span className="mh-demo-icon-chip" aria-hidden="true">
              <CalendarCheck size={16} />
            </span>
            <div className="mh-demo-stack-tight">
              <Text size="xsm" color="secondary">Crewline</Text>
              <Text size="lg" weight="bold">
                {isId ? 'Permintaan cuti' : 'Leave requests'}
              </Text>
            </div>
          </div>
          {pending.length > 0 ? (
            <span data-gallery-loop="new" className="mh-demo-inline-block">
              <Badge
                variant="info"
                label={isId ? `${pending.length} menunggu` : `${pending.length} waiting`}
              />
            </span>
          ) : null}
        </div>
        {pending.length === 0 ? (
          <div className="mh-demo-leave-empty">
            <MehanEmptyState
              tier="compact"
              scene="vault"
              title={isId ? 'Semua beres' : 'All caught up'}
              description={isId ? 'Tidak ada permintaan yang menunggu.' : 'No requests are waiting.'}
            />
          </div>
        ) : (
          <ul className="mh-demo-leave-items">
            {pending.map(r => (
              <li key={r.id} className="mh-demo-leave-item">
                <Avatar name={r.name} size={32} />
                <div className="mh-demo-leave-meta">
                  <Text size="sm" weight="semibold" maxLines={1}>
                    {r.name}
                  </Text>
                  <Text size="xsm" color="secondary" maxLines={1}>
                    {`${r.kind[lang]} · ${r.dates[lang]}`}
                  </Text>
                </div>
                <IconButton
                  variant="ghost"
                  size="sm"
                  label={isId ? `Tolak ${r.name}` : `Decline ${r.name}`}
                  icon={<X size={14} />}
                  onClick={() => decide(r.id, 'declined')}
                />
                <Button
                  variant="primary"
                  size="sm"
                  label={isId ? 'Setujui' : 'Approve'}
                  icon={<Check size={14} />}
                  onClick={() => decide(r.id, 'approved')}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export const leaveApprovals: GalleryDemo = {
  id: 'leave-approvals',
  collection: 'work',
  title: {id: 'Persetujuan cuti', en: 'Leave approvals'},
  subtitle: {id: 'Kotak masuk manajer HR', en: 'HR manager inbox'},
  idea: {
    id: 'Aplikasi HR untuk menyetujui atau menolak permintaan cuti karyawan',
    en: 'An HR app for approving or declining employee leave requests',
  },
  components: ['avatar', 'badge', 'button', 'icon-button', 'empty-scene'],
  scenery: pastelScenery(-110),
  loops: [
    {
      target: 'new',
      duration: 2600,
      keyframes: [{opacity: 1}, {opacity: 0.55}, {opacity: 1}],
    },
  ],
  Demo: LeaveApprovalsDemo,
};
