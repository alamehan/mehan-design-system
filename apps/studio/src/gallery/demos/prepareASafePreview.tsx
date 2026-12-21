import React from 'react';
import {Heading, Badge, Text, CheckboxInput, Divider, IconButton, Button} from '@astryxdesign/core';
import {Mail, Undo2} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

function PrepareASafePreviewDemo({lang}: GalleryDemoProps) {
  const id = lang === 'id';
  const [s, set] = useDemoState(() => ({marked: [0], preview: false}));
  const fields = id ? ['Penerima', 'Alamat', 'Pengirim'] : ['Recipient', 'Address', 'Sender'];
  const values = ['Tara Nila', id ? 'Jl. Awan 27' : '27 Cloud Lane', 'Raka Banyu'];
  const toggle = (i: number) =>
    set({
      marked: s.marked.includes(i) ? s.marked.filter((j) => i !== j) : [...s.marked, i],
      preview: false,
    });

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard padding={0} className="mh-demo-sheet mh-demo-masking-card">
        <div className="mh-demo-masking-art">
          <div className="mh-demo-masking-sheet">
            <div className="mh-demo-masking-head">
              <Mail size={16} /> {id ? 'PENGIRIMAN' : 'DELIVERY'}
            </div>
            {fields.map((key, i) => (
              <div key={key} className="mh-demo-masking-entry">
                <span>{key}</span>
                {s.preview && s.marked.includes(i) ? (
                  <em>{id ? 'Dihapus' : 'Omitted'}</em>
                ) : (
                  <strong data-covered={s.marked.includes(i)}>
                    {values[i]}
                    {s.marked.includes(i) && <i data-gallery-loop="edge" />}
                  </strong>
                )}
              </div>
            ))}
          </div>
        </div>
        <div className="mh-demo-masking-panel">
          <div className="mh-demo-row mh-demo-between">
            <Heading level={2} accessibilityLevel={3} weight="bold">
              {'Memo'}
            </Heading>
            <Badge variant="neutral" label={id ? 'Contoh' : 'Sample'} />
          </div>
          {s.preview ? (
            <div className="mh-demo-stack-tight" aria-live="polite">
              <Text weight="semibold">{id ? 'Pratinjau' : 'Preview'}</Text>
              <Text size="sm">
                {s.marked.length +
                  (id ? ' kolom dihapus.' : ' fields omitted.').replace(
                    'fields',
                    s.marked.length === 1 ? 'field' : 'fields',
                  )}
              </Text>
              <Text size="xsm" color="secondary">
                {id ? 'Hanya di perangkat ini.' : 'Only on this device.'}
              </Text>
            </div>
          ) : (
            <>
              <Text size="xsm" color="secondary">
                {id ? 'Sembunyikan' : 'Hide these fields'}
              </Text>
              {fields.map((label, i) => (
                <CheckboxInput
                  key={i}
                  label={label}
                  value={s.marked.includes(i)}
                  onChange={() => toggle(i)}
                />
              ))}
            </>
          )}
          <Divider variant="subtle" />
          <div className="mh-demo-row mh-demo-between">
            <IconButton
              size="sm"
              variant="secondary"
              label={id ? 'Urungkan' : 'Undo'}
              icon={<Undo2 size={14} />}
              isDisabled={!s.marked.length}
              onClick={() => set({marked: s.marked.slice(0, -1), preview: false})}
            />
            <Button
              size="sm"
              variant={s.preview ? 'secondary' : 'primary'}
              label={s.preview ? (id ? 'Edit' : 'Edit') : id ? 'Pratinjau' : 'Preview'}
              onClick={() => set({...s, preview: !s.preview})}
            />
          </div>
        </div>
      </DemoCard>
    </div>
  );
}

export const prepareASafePreview: GalleryDemoDefinition = {
  id: 'prepare-a-safe-preview',
  collection: 'work',
  title: {id: 'Siapkan pratinjau aman', en: 'Prepare a safe preview'},
  subtitle: {id: 'Sembunyikan data dalam memo contoh', en: 'Hide personal details in a sample memo'},
  idea: {
    id: 'Buat pratinjau lokal yang menghapus isi kolom terpilih dari memo fiktif dan mendukung pembatalan tanda.',
    en: 'Build a local preview that omits marked details from a fictional memo and lets the author undo a mark.',
  },
  components: ['card', 'heading', 'badge', 'text', 'checkbox-input', 'divider', 'icon-button', 'button'],
  loops: [
    {
      target: 'edge',
      duration: 3600,
      keyframes: [
        {transform: 'rotate(0deg)'},
        {transform: 'rotate(-16deg)'},
        {transform: 'rotate(0deg)'},
      ],
    },
  ],
  Demo: PrepareASafePreviewDemo,
};
