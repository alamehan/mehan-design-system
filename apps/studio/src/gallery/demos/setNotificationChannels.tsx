import React from 'react';
import {Badge, Heading, List, ListItem, Switch} from '@astryxdesign/core';
import {BellRing, Mail, MessageSquare, Smartphone, type LucideIcon} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

const CHANNELS: ReadonlyArray<{icon: LucideIcon; label: {id: string; en: string}; detail: {id: string; en: string}}> = [
  {icon: Mail, label: {id: 'Email', en: 'Email'}, detail: {id: 'Ringkasan mingguan', en: 'Weekly digest'}},
  {icon: Smartphone, label: {id: 'Notifikasi push', en: 'Push notifications'}, detail: {id: 'Pesan dan aktivitas tim', en: 'Messages and team activity'}},
  {icon: MessageSquare, label: {id: 'SMS', en: 'Text messages'}, detail: {id: 'Info akun', en: 'Account updates'}},
];

function SetNotificationChannelsDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [enabled, setEnabled] = useDemoState<readonly boolean[]>(() => [true, true, false]);
  const count = enabled.filter(Boolean).length;

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-alerts">
        <div className="mh-demo-row mh-demo-between">
          <div className="mh-demo-row">
            <span className="mh-demo-alerts-bell" aria-hidden="true">
              <span data-gallery-loop="bell">
                <BellRing size={20} />
              </span>
            </span>
            <Heading level={2} accessibilityLevel={3} weight="bold">
              {isId ? 'Notifikasi' : 'Notifications'}
            </Heading>
          </div>
          <Badge variant={count ? 'info' : 'neutral'} label={isId ? `${count} aktif` : `${count} enabled`} />
        </div>
        <List hasDividers density="compact">
          {CHANNELS.map((channel, i) => {
            const Icon = channel.icon;
            return (
              <ListItem
                key={channel.label.en}
                startContent={<Icon size={20} aria-hidden="true" />}
                label={channel.label[lang]}
                description={channel.detail[lang]}
                endContent={
                  <Switch
                    label={channel.label[lang]}
                    isLabelHidden
                    value={enabled[i]}
                    onChange={isOn => setEnabled(list => list.map((value, k) => (k === i ? isOn : value)))}
                  />
                }
              />
            );
          })}
        </List>
      </DemoCard>
    </div>
  );
}

export const setNotificationChannels: GalleryDemoDefinition = {
  id: 'set-notification-channels',
  collection: 'work',
  title: {id: 'Saluran notifikasi', en: 'Notification channels'},
  subtitle: {id: 'Pilih ke mana pemberitahuan dikirim', en: 'Choose where alerts go'},
  idea: {
    id: 'Pengaturan notifikasi dengan sakelar untuk email, push dan SMS serta jumlah saluran yang aktif',
    en: 'Notification settings with switches for email, push and text messages and a count of the channels that are on',
  },
  components: ['switch', 'list', 'badge', 'heading', 'card'],
  loops: [
    {
      target: 'bell',
      duration: 3600,
      easing: 'ease-in-out',
      keyframes: [
        {transform: 'rotate(0deg)', offset: 0},
        {transform: 'rotate(12deg)', offset: 0.08},
        {transform: 'rotate(-10deg)', offset: 0.16},
        {transform: 'rotate(6deg)', offset: 0.24},
        {transform: 'rotate(0deg)', offset: 0.32},
        {transform: 'rotate(0deg)', offset: 1},
      ],
    },
  ],
  Demo: SetNotificationChannelsDemo,
};
