import React from 'react';
import {Badge, Button, Heading, List, ListItem, Text} from '@astryxdesign/core';
import {ArrowLeft, ChevronRight, FileText, HardDrive, Image, Music2, type LucideIcon} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

const CAPACITY = 100;

/** Each category takes a data color from the kit's categorical palette. */
/** A file name; a name that reads differently in Indonesian carries both. */
type FileName = string | {id: string; en: string};

const fileName = (file: FileName, lang: GalleryDemoProps['lang']) => (typeof file === 'string' ? file : file[lang]);

const BUCKETS: ReadonlyArray<{
  icon: LucideIcon;
  label: {id: string; en: string};
  color: string;
  files: ReadonlyArray<readonly [FileName, number]>;
}> = [
  {
    icon: Image,
    label: {id: 'Foto', en: 'Photos'},
    color: 'var(--color-data-categorical-blue)',
    files: [['Lembang.jpg', 17], ['Jakarta.jpg', 15], ['Bali.jpg', 10]],
  },
  {
    icon: FileText,
    label: {id: 'Dokumen', en: 'Documents'},
    color: 'var(--color-data-categorical-purple)',
    files: [
      [{id: 'Riset.pdf', en: 'Research.pdf'}, 10],
      ['Proposal.pdf', 7],
      [{id: 'Panduan.pdf', en: 'Guide.pdf'}, 4],
    ],
  },
  {
    icon: Music2,
    label: {id: 'Audio', en: 'Audio'},
    color: 'var(--color-data-categorical-orange)',
    files: [
      [{id: 'Hujan.wav', en: 'Rain.wav'}, 4],
      [{id: 'Pagi.wav', en: 'Morning.wav'}, 3],
      [{id: 'Ombak.wav', en: 'Waves.wav'}, 2],
    ],
  },
];

const size = (files: ReadonlyArray<readonly [FileName, number]>) => files.reduce((sum, [, gb]) => sum + gb, 0);
const USED = BUCKETS.reduce((sum, b) => sum + size(b.files), 0);

interface StorageState {
  bucket: number | null;
}

/**
 * Stacked usage bar: one segment per category, or, inside a category, one
 * shade of its color per file.
 */
function UsageBar({
  parts,
  total,
  label,
  isShaded,
}: {
  parts: ReadonlyArray<{gb: number; color: string}>;
  total: number;
  label: string;
  isShaded: boolean;
}) {
  return (
    <span className="mh-demo-usage" role="img" aria-label={label}>
      {parts.map((part, i) => (
        <span
          key={i}
          style={{width: `${(part.gb / total) * 100}%`, background: part.color, opacity: isShaded ? 1 - i * 0.25 : 1}}
        />
      ))}
      <i className="mh-demo-usage-sheen" data-gallery-loop="drive" aria-hidden="true" />
    </span>
  );
}

function ReviewCloudStorageDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<StorageState>(() => ({bucket: null}));
  const bucket = state.bucket === null ? null : BUCKETS[state.bucket];

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-storage">
        <div className="mh-demo-row mh-demo-between">
          <span className="mh-demo-row mh-demo-storage-title">
            {bucket ? <bucket.icon size={20} aria-hidden="true" /> : <HardDrive size={20} aria-hidden="true" />}
            <Heading level={2} accessibilityLevel={3} weight="bold">
              {bucket ? bucket.label[lang] : isId ? 'Penyimpanan' : 'Storage'}
            </Heading>
          </span>
          {bucket ? (
            <Button
              variant="ghost"
              size="sm"
              label={isId ? 'Kembali' : 'Go back'}
              icon={<ArrowLeft size={14} />}
              onClick={() => setState({bucket: null})}
            />
          ) : (
            <Badge variant="neutral" label={`${CAPACITY} GB`} />
          )}
        </div>
        <div className="mh-demo-stack-tight">
          <Text color="secondary">
            <span className="mh-demo-storage-count">{`${bucket ? size(bucket.files) : USED} GB`}</span>
            {bucket ? (isId ? ' di 3 berkas' : ' in 3 files') : isId ? ' terpakai' : ' used'}
          </Text>
          {bucket ? (
            <UsageBar
              label={isId ? 'Pemakaian per berkas' : 'Space by file'}
              total={size(bucket.files)}
              isShaded
              parts={bucket.files.map(([, gb]) => ({gb, color: bucket.color}))}
            />
          ) : (
            <UsageBar
              label={isId ? `${USED} dari ${CAPACITY} GB terpakai` : `${USED} of ${CAPACITY} GB used`}
              total={CAPACITY}
              isShaded={false}
              parts={BUCKETS.map(b => ({gb: size(b.files), color: b.color}))}
            />
          )}
        </div>
        <List density="compact">
          {bucket
            ? bucket.files.map(([file, gb]) => (
                <ListItem
                  key={fileName(file, 'en')}
                  label={fileName(file, lang)}
                  startContent={<bucket.icon size={17} aria-hidden="true" />}
                  endContent={
                    <Text size="sm" color="secondary" hasTabularNumbers>
                      {`${gb} GB`}
                    </Text>
                  }
                />
              ))
            : BUCKETS.map((b, i) => (
                <ListItem
                  key={b.label.en}
                  label={b.label[lang]}
                  startContent={
                    <span className="mh-demo-storage-icon" style={{color: b.color}}>
                      <b.icon size={17} aria-hidden="true" />
                    </span>
                  }
                  endContent={
                    <span className="mh-demo-row mh-demo-storage-size">
                      <Text size="sm" color="secondary" hasTabularNumbers>
                        {`${size(b.files)} GB`}
                      </Text>
                      <ChevronRight size={15} aria-hidden="true" />
                    </span>
                  }
                  onClick={() => setState({bucket: i})}
                />
              ))}
        </List>
      </DemoCard>
    </div>
  );
}

export const reviewCloudStorage: GalleryDemoDefinition = {
  id: 'review-cloud-storage',
  collection: 'work',
  title: {id: 'Penyimpanan awan', en: 'Cloud storage'},
  subtitle: {id: 'Apa yang memakan ruang', en: 'What takes up space'},
  idea: {
    id: 'Halaman penyimpanan awan yang menunjukkan kategori dan berkas mana yang paling banyak memakai ruang',
    en: 'A cloud storage page that shows which categories and files take up the most space',
  },
  components: ['list', 'badge', 'button', 'card'],
  loops: [
    {
      target: 'drive',
      duration: 3600,
      easing: 'ease-in-out',
      keyframes: [{opacity: 0.55}, {opacity: 1}, {opacity: 0.55}],
    },
  ],
  Demo: ReviewCloudStorageDemo,
};
