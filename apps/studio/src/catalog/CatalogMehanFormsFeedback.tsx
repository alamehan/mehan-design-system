import React, {useState} from 'react';
import {HStack, Stack, TextInput, useToast} from '@astryxdesign/core';
import {
  ChoiceTiles,
  DigitEntry,
  ErrorSummary,
  ImageWell,
  InlineConfirm,
  InlineMessage,
  MaterialGem,
  MehanEmptyState,
  Rating,
  VisualTile,
} from '@mehan/astryx';
import type {SpecimenDefinition} from './SpecimenCard';

const DEMO_ART_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="120" viewBox="0 0 240 120"><rect width="240" height="120" rx="14" fill="#fce7f3"/><circle cx="84" cy="60" r="28" fill="#d42a5f"/><rect x="128" y="42" width="76" height="14" rx="7" fill="#9d174d"/><rect x="128" y="64" width="52" height="12" rx="6" fill="#f472b6"/></svg>`,
  );

export function useCatalogMehanFormsFeedback(): SpecimenDefinition[] {
  const showToast = useToast();
  const [otp, setOtp] = useState('482');
  const [score, setScore] = useState(4.5);
  const [artwork, setArtwork] = useState<string | null>(DEMO_ART_SVG);
  const [emailVal, setEmailVal] = useState('raihan@');
  const [choiceLayout, setChoiceLayout] = useState('split');
  const [choiceFinish, setChoiceFinish] = useState('porcelain');

  return [
    {
      id: 'inline-confirm',
      name: 'InlineConfirm',
      category: 'Action',
      pkg: 'mehan',
      summaryEn:
        'Quick two-step inline delete confirmation that focuses Cancel first and closes on Escape.',
      summaryId:
        'Konfirmasi hapus dua langkah langsung di baris yang otomatis memfokuskan Batal lebih dulu.',
      code: `<InlineConfirm triggerLabel="Remove webhook" confirmLabel="Remove" prompt="Remove endpoint?" onConfirm={removeWebhook} />`,
      render: () => (
        <InlineConfirm
          triggerLabel="Remove webhook"
          confirmLabel="Remove"
          cancelLabel="Cancel"
          prompt="Remove endpoint?"
          onConfirm={() =>
            showToast({type: 'info', body: 'Webhook endpoint removed.'})
          }
        />
      ),
    },
    {
      id: 'error-summary',
      name: 'ErrorSummary',
      category: 'Feedback & Status',
      pkg: 'mehan',
      span: 'wide',
      summaryEn:
        'Clear summary box at the top of a form with clickable links that jump straight to each field needing attention.',
      summaryId:
        'Kotak ringkasan di atas formulir berisi tautan yang langsung melompat ke kolom yang perlu diperbaiki.',
      code: `<ErrorSummary errors={[{fieldId: 'work-email', fieldLabel: 'Work email', message: 'Enter a valid email, like name@company.com.'}]} />`,
      render: () => (
        <Stack gap={2} style={{maxWidth: 460}}>
          <ErrorSummary
            errors={[
              {
                fieldId: 'spec-work-email',
                fieldLabel: 'Work email',
                message: 'Enter a valid email address, like name@company.com.',
              },
            ]}
          />
          <TextInput
            id="spec-work-email"
            label="Work email"
            placeholder="e.g., nadia@company.com"
            size="sm"
            value={emailVal}
            onChange={setEmailVal}
            status={{
              type: 'error',
              message: 'Enter a valid email address, like name@company.com.',
            }}
          />
        </Stack>
      ),
    },
    {
      id: 'choice-tiles',
      name: 'ChoiceTiles, VisualTile & MaterialGem',
      category: 'Form Controls',
      pkg: 'mehan',
      span: 'wide',
      summaryEn:
        'Calm monochrome-to-primary WAI-ARIA radiogroup tiles where unselected options stay quiet neutral and only the chosen option lights up in brand accent.',
      summaryId:
        'Kartu pilihan visual WAI-ARIA radiogroup yang tenang saat belum dipilih dan baru menyala dengan aksen merek saat aktif terpilih.',
      code: `<ChoiceTiles\n  label="Workspace layout"\n  value={layout}\n  onChange={setLayout}\n  columns={3}\n  options={[{value: 'split', label: 'Split view', visual: <VisualTile preset="split" />}]}\n/>`,
      render: () => (
        <Stack gap={2} style={{width: '100%'}}>
          <ChoiceTiles
            label="Workspace layout"
            value={choiceLayout}
            onChange={setChoiceLayout}
            columns={3}
            density="compact"
            options={[
              {
                value: 'split',
                label: 'Split workbench',
                description: 'Rail + stage',
                visual: <VisualTile preset="split" />,
              },
              {
                value: 'canvas',
                label: 'Canvas stage',
                description: 'Live viewport',
                visual: <VisualTile preset="canvas" />,
              },
              {
                value: 'grid',
                label: 'Card matrix',
                description: 'Gallery grid',
                visual: <VisualTile preset="grid" />,
              },
            ]}
          />
          <ChoiceTiles
            label="Surface finish"
            value={choiceFinish}
            onChange={setChoiceFinish}
            columns={3}
            density="compact"
            options={[
              {
                value: 'porcelain',
                label: 'Porcelain gloss',
                visual: <MaterialGem color="#2563eb" finish="gloss" size="sm" />,
              },
              {
                value: 'stone',
                label: 'Sandstone matte',
                visual: <MaterialGem color="#0d9488" finish="matte" size="sm" />,
              },
              {
                value: 'obsidian',
                label: 'Titanium metallic',
                visual: <MaterialGem color="#475569" finish="metallic" size="sm" />,
              },
            ]}
          />
        </Stack>
      ),
    },
    {
      id: 'empty-scene',
      name: 'EmptyScene & MehanEmptyState',
      category: 'Content',
      pkg: 'mehan',
      span: 'wide',
      summaryEn:
        'Two-tier floating 2.5D empty state (hero scene vs. compact rail tray) with zero dashed box outlines and a strict <= 2-control SplitButton action bar.',
      summaryId:
        'Tampilan kosong 2.5D melayang dua tingkat (panggung utama & bilah ringkas) tanpa garis putus-putus dan maksimal 2 tombol aksi teratas.',
      code: `<MehanEmptyState\n  scene="workbench"\n  title="No active workflows yet"\n  description="Create a workflow or load a sample dataset."\n  primaryAction={{label: 'Create workflow', onAction: create}}\n  secondaryAction={{label: 'Load sample', onAction: loadDefault, items: [{id: 'q4', label: 'Load Q4 sample'}]}}\n/>`,
      render: () => (
        <MehanEmptyState
          scene="workbench"
          title="No active workflows yet"
          description="Create your first workflow or load a starter sample to inspect live telemetry."
          primaryAction={{
            label: 'Create workflow',
            onAction: () =>
              showToast({type: 'info', body: 'Created starter workflow.'}),
          }}
          secondaryAction={{
            label: 'Load sample',
            onAction: () =>
              showToast({type: 'info', body: 'Loaded default sample.'}),
            onSelectItem: id =>
              showToast({type: 'info', body: `Loaded sample: ${id}`}),
            items: [
              {id: 'edge-telemetry', label: 'Load edge telemetry sample'},
              {id: 'release-pipeline', label: 'Load release pipeline sample'},
            ],
          }}
        />
      ),
    },
    {
      id: 'inline-message',
      name: 'InlineMessage',
      category: 'Feedback & Status',
      pkg: 'mehan',
      summaryEn:
        'Compact helper or status line beneath an input pairing a clear icon with readable status text.',
      summaryId:
        'Baris pesan status ringkas di bawah kolom input dengan ikon dan warna teks yang jelas terbaca.',
      code: `<InlineMessage status="success" message="DNS records verified across all edge regions." />`,
      render: () => (
        <Stack gap={1.5}>
          <InlineMessage
            status="success"
            message="DNS records verified across all edge regions."
          />
          <InlineMessage
            status="warning"
            message="API token expires in 3 days — rotate before Friday."
          />
          <InlineMessage
            status="error"
            isLive={false}
            message="Use 8 or more characters with at least one number."
          />
        </Stack>
      ),
    },
    {
      id: 'digit-entry',
      name: 'DigitEntry',
      category: 'Form Controls',
      pkg: 'mehan',
      summaryEn:
        'Paste-ready 6-digit OTP / PIN verification cells with SMS one-time-code autofill and smart Backspace step-back.',
      summaryId:
        'Kolom verifikasi OTP / PIN 6 digit siap tempel (paste) otomatis dengan isi ulang SMS dan navigasi Backspace cerdas.',
      code: `<DigitEntry value={code} onChange={setCode} hasSeparatorAfter={3} onComplete={verifyCode} />`,
      render: () => (
        <DigitEntry
          label="Two-factor code"
          value={otp}
          onChange={setOtp}
          hasSeparatorAfter={3}
          onComplete={done =>
            showToast({type: 'info', body: `Verified code ${done}`})
          }
        />
      ),
    },
    {
      id: 'rating',
      name: 'Rating',
      category: 'Form Controls',
      pkg: 'mehan',
      summaryEn:
        'Interactive half-star and read-only star score control with live pointer preview and slider keyboard support.',
      summaryId:
        'Kontrol penilaian bintang interaktif (termasuk setengah bintang) dan mode baca-saja bernavigasi tombol panah.',
      code: `<Rating label="Craft score" value={score} onChange={setScore} allowHalf hasValueReadout />`,
      render: () => (
        <HStack gap={4} wrap="wrap" vAlign="center">
          <Rating
            label="Craft score"
            value={score}
            onChange={setScore}
            allowHalf
            hasValueReadout
          />
          <Rating
            label="Aggregate score"
            value={5}
            isReadOnly
            size="sm"
          />
        </HStack>
      ),
    },
    {
      id: 'image-well',
      name: 'ImageWell',
      category: 'Form Controls',
      pkg: 'mehan',
      summaryEn:
        'Recessed media dropzone supporting browse, drag-and-drop, and clipboard Ctrl+V paste with checkerboard preview.',
      summaryId:
        'Area unggah gambar cekung yang mendukung telusur file, seret-lepas, dan tempel Ctrl+V berlatar papan catur.',
      code: `<ImageWell label="Brand emblem" value={img} onSelectFile={(_, url) => setImg(url)} onClear={() => setImg(null)} />`,
      render: () => (
        <ImageWell
          label="Brand emblem"
          value={artwork}
          onSelectFile={(_file, url) => setArtwork(url)}
          onClear={() => setArtwork(null)}
        />
      ),
    },
  ];
}
