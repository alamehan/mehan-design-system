import React from 'react';
import {Heading, Button, Text, TextInput, StatusDot} from '@astryxdesign/core';
import {Pencil, History} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

function RehearseAFailedSaveDemo({lang}: GalleryDemoProps) {
  const id = lang === 'id';
  const stages = id ? ['Draf', 'Gagal', 'Tersimpan'] : ['Draft', 'Failed', 'Saved'];
  const [s, set] = useDemoState(() => ({
    text: '',
    saved: '',
    stage: 0,
    events: [0],
    history: false,
    edited: false,
  }));
  const draft = s.edited ? s.text : id ? 'Kirim agenda rapat' : 'Send meeting agenda';
  const advance = (stage: number) =>
    set({
      ...s,
      stage,
      events: [...s.events, stage].slice(-6),
      text: draft,
      edited: true,
      saved: stage === 2 ? draft : s.saved,
    });
  const edit = (text: string) =>
    set({
      ...s,
      text,
      edited: true,
      stage: s.stage === 2 ? 0 : s.stage,
      events: s.stage === 2 ? [...s.events, 0].slice(-6) : s.events,
    });

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard padding={0} className="mh-demo-sheet mh-demo-retry-card">
        <div className="mh-demo-row mh-demo-between">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {id ? 'Simpan lokal' : 'Local save'}
          </Heading>
          <Button
            size="sm"
            variant="ghost"
            icon={s.history ? <Pencil size={14} /> : <History size={14} />}
            label={s.history ? (id ? 'Editor' : 'Editor') : id ? 'Riwayat' : 'History'}
            onClick={() => set({...s, history: !s.history})}
          />
        </div>
        <div className="mh-demo-retry-graph">
          {stages.map((label, i) => (
            <React.Fragment key={i}>
              {i !== 0 && (
                <span className="mh-demo-retry-edge">
                  <i data-gallery-loop="dots" style={{opacity: Math.max(1, s.stage) === i ? 1 : 0.24}} />
                </span>
              )}
              <div className="mh-demo-retry-state" data-active={s.stage === i}>
                {label}
              </div>
            </React.Fragment>
          ))}
        </div>
        {s.history ? (
          <div className="mh-demo-retry-history">
            <Text size="xsm" color="secondary">
              {id ? 'Riwayat terbaru' : 'Recent transitions'}
            </Text>
            <Text size="sm" weight="semibold">
              {s.events.map((n) => stages[n]).join(' → ')}
            </Text>
            <div className="mh-demo-retry-saved">
              <Text size="xsm" color="secondary">
                {id ? 'Versi tersimpan' : 'Last saved'}
              </Text>
              <Text size="sm">{s.saved || (id ? 'Belum ada' : 'None yet')}</Text>
            </div>
          </div>
        ) : (
          <>
            <TextInput
              label={id ? 'Catatan' : 'Note'}
              placeholder={id ? 'Misalnya, cek agenda' : 'For example, review agenda'}
              size="sm"
              value={draft}
              onChange={edit}
            />
            <div className="mh-demo-row mh-demo-between">
              <div className="mh-demo-row" aria-live="polite">
                <StatusDot
                  label={stages[s.stage]}
                  variant={s.stage === 1 ? 'warning' : s.stage === 2 ? 'success' : 'neutral'}
                />
                <Text size="sm">
                  {s.stage === 1
                    ? id
                      ? 'Gagal. Draf tetap ada.'
                      : 'Failed. Draft kept.'
                    : s.stage === 2
                      ? id
                        ? 'Tersimpan lokal.'
                        : 'Saved locally.'
                      : id
                        ? 'Simulasi gagal simpan'
                        : 'Simulated save error'}
                </Text>
              </div>
              <Button
                size="sm"
                variant={s.stage === 2 ? 'secondary' : 'primary'}
                label={
                  s.stage === 1
                    ? id
                      ? 'Coba lagi'
                      : 'Retry'
                    : s.stage === 2
                      ? id
                        ? 'Tersimpan'
                        : 'Saved'
                      : id
                        ? 'Simpan draf'
                        : 'Save draft'
                }
                isDisabled={!draft.trim() || s.stage === 2}
                onClick={() => advance(s.stage + 1)}
              />
            </div>
          </>
        )}
      </DemoCard>
    </div>
  );
}

export const rehearseAFailedSave: GalleryDemoDefinition = {
  id: 'rehearse-a-failed-save',
  collection: 'dev',
  title: {id: 'Latih pemulihan draf', en: 'Rehearse a failed save'},
  subtitle: {id: 'Coba lagi tanpa kehilangan tulisan', en: 'Retry without losing the draft'},
  idea: {
    id: 'Simulasikan kegagalan simpan lokal dengan draf yang tetap utuh, percobaan ulang, dan riwayat status.',
    en: 'Simulate a failed local save with a preserved draft, successful retry and transition history.',
  },
  components: ['card', 'heading', 'button', 'text', 'text-input', 'status-dot'],
  loops: [
    {
      target: 'dots',
      duration: 1100,
      easing: 'linear',
      keyframes: [{transform: 'translateX(0px)'}, {transform: 'translateX(12px)'}],
    },
  ],
  Demo: RehearseAFailedSaveDemo,
};
