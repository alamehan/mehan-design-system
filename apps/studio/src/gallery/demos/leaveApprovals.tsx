import React from 'react';
import {Avatar, Button, Heading, Text} from '@astryxdesign/core';
import {Check, CircleCheck, Layers, Undo2} from 'lucide-react';
import {CityScape} from '../art';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

/** A fictional team: the company, the manager and the request are made up. */
const TEAM = [
  {id: 'Karyawan', en: 'Employees', value: 248},
  {id: 'Hadir', en: 'Present', value: 226},
  {id: 'Cuti', en: 'On leave', value: 10},
] as const;

function LeaveApprovalsDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [isApproved, setApproved] = useDemoState<boolean>(() => false);

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-hr" padding={0}>
        <div className="mh-demo-hr-banner">
          <CityScape />
          <div className="mh-demo-row mh-demo-hr-brand">
            <Layers size={15} aria-hidden="true" />
            <Text size="sm" weight="bold">
              Crewline
            </Text>
          </div>
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {isId ? 'Halo, Nadia!' : 'Hello, Nadia!'}
          </Heading>
          <Text size="sm" color="secondary">
            {isId ? 'Tim kamu hari ini' : 'Your team today'}
          </Text>
        </div>
        <dl className="mh-demo-hr-summary">
          {TEAM.map(stat => (
            <div key={stat.en}>
              <dt>
                <Text size="xsm" color="secondary">
                  {stat[lang]}
                </Text>
              </dt>
              <dd>
                <Text size="xl" weight="bold" hasTabularNumbers>
                  {stat.value}
                </Text>
              </dd>
            </div>
          ))}
        </dl>
        <div className="mh-demo-row mh-demo-hr-review" aria-live="polite">
          {isApproved ? (
            <>
              <span className="mh-demo-icon-chip mh-demo-hr-done" aria-hidden="true">
                <CircleCheck size={18} />
              </span>
              <div className="mh-demo-hr-meta">
                <Text size="sm" weight="semibold">
                  {isId ? 'Semua beres' : 'All caught up'}
                </Text>
                <Text size="xsm" color="secondary">
                  {isId ? 'Cuti Andi sudah disetujui.' : 'Andi’s leave is approved.'}
                </Text>
              </div>
              <Button
                variant="ghost"
                size="sm"
                label={isId ? 'Urungkan' : 'Undo'}
                icon={<Undo2 size={14} />}
                onClick={() => setApproved(false)}
              />
            </>
          ) : (
            <>
              <Avatar name="Andi Saputra" size={36} />
              <div className="mh-demo-hr-meta">
                <Text size="sm" weight="semibold">
                  Andi Saputra
                </Text>
                <Text size="xsm" color="secondary">
                  {isId ? 'Cuti tahunan · 2 hari' : 'Annual leave · 2 days'}
                </Text>
              </div>
              <Button
                variant="primary"
                size="sm"
                label={isId ? 'Setujui' : 'Approve'}
                icon={<Check size={14} />}
                onClick={() => setApproved(true)}
              />
            </>
          )}
        </div>
      </DemoCard>
    </div>
  );
}

export const leaveApprovals: GalleryDemoDefinition = {
  id: 'leave-approvals',
  collection: 'work',
  title: {id: 'Persetujuan cuti', en: 'Leave approvals'},
  subtitle: {id: 'Beranda manajer HR', en: 'HR manager home'},
  idea: {
    id: 'Aplikasi HR yang menyapa manajer, merangkum kehadiran tim, dan menyetujui permintaan cuti',
    en: 'An HR app that greets the manager, sums up team attendance and approves leave requests',
  },
  components: ['avatar', 'button', 'card'],
  loops: [
    {
      target: 'clouds',
      duration: 13000,
      keyframes: [
        {transform: 'translate3d(0, 0, 0)'},
        {transform: 'translate3d(18px, 0, 0)'},
        {transform: 'translate3d(0, 0, 0)'},
      ],
    },
  ],
  Demo: LeaveApprovalsDemo,
};
