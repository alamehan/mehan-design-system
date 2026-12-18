import React from 'react';
import {Button, Heading, IconButton, Text, ToggleButton} from '@astryxdesign/core';
import {Rating} from '@mehan/astryx';
import {CalendarDays, Heart, MapPin, Minus, Plus, TreePine, X} from 'lucide-react';
import cabin from '../assets/cabin.webp';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';
import type {StudioLang} from '../../studioState';

const MIN_GUESTS = 1;
const MAX_GUESTS = 6;
/** Nightly rate for two guests, and the charge for each extra guest. */
const BASE_RATE = {id: 2_450_000, en: 165};
const EXTRA_GUEST = {id: 375_000, en: 25};
const DATES = [21, 23, 26] as const;

interface StayState {
  guests: number;
  isSaved: boolean;
  isChoosingDate: boolean;
  date: number | null;
}

function formatRate(guests: number, lang: StudioLang): string {
  const value = BASE_RATE[lang] + Math.max(guests - 2, 0) * EXTRA_GUEST[lang];
  return lang === 'id'
    ? new Intl.NumberFormat('id-ID', {style: 'currency', currency: 'IDR', maximumFractionDigits: 0}).format(value)
    : new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD', maximumFractionDigits: 0}).format(value);
}

function BookACabinDemo({mode, lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const rating = (v: number) => new Intl.NumberFormat(isId ? 'id-ID' : 'en-US', {minimumFractionDigits: 1}).format(v);
  const [state, setState] = useDemoState<StayState>(() => ({
    guests: 2,
    isSaved: false,
    isChoosingDate: false,
    date: null,
  }));
  const isChoosingDate = mode === 'live' && state.isChoosingDate;
  const guestLabel = isId ? `${state.guests} tamu` : `${state.guests} ${state.guests === 1 ? 'guest' : 'guests'}`;

  return (
    <div className={`mh-demo mh-demo-stay${isChoosingDate ? ' is-choosing' : ''}`}>
      <div className="mh-demo-stay-cover" style={{backgroundImage: `url(${cabin})`}}>
        <span className="mh-demo-stay-brand">
          <TreePine size={18} aria-hidden="true" />
          Pine House
        </span>
        <ToggleButton
          size="sm"
          isIconOnly
          label={state.isSaved ? (isId ? 'Hapus dari favorit' : 'Remove from favorites') : isId ? 'Simpan ke favorit' : 'Save to favorites'}
          icon={<Heart size={16} />}
          pressedIcon={<Heart size={16} fill="currentColor" />}
          isPressed={state.isSaved}
          onPressedChange={isSaved => setState(s => ({...s, isSaved}))}
        />
        <span className="mh-demo-stay-light" data-gallery-loop="light" aria-hidden="true" />
      </div>
      <div className="mh-demo-stay-sheet">
        <div className="mh-demo-row mh-demo-between">
          <div className="mh-demo-stack-tight">
            <Heading level={2} accessibilityLevel={3} weight="bold">
              {isId ? 'Kabin Lembang' : 'Lembang Cabin'}
            </Heading>
            <span className="mh-demo-row mh-demo-stay-place">
              <MapPin size={13} aria-hidden="true" />
              <Text size="sm" color="secondary">
                {isId ? 'Bandung, Jawa Barat' : 'Bandung, West Java'}
              </Text>
            </span>
          </div>
          <Rating
            label={isId ? 'Ulasan tamu' : 'Guest rating'}
            value={4.9}
            allowHalf
            isReadOnly
            size="sm"
            hasValueReadout
            formatValue={rating}
            formatValueText={(v: number, max: number) => (isId ? `${rating(v)} dari ${max}` : `${rating(v)} out of ${max}`)}
          />
        </div>
        {isChoosingDate ? (
          <div className="mh-demo-stay-dates">
            <div className="mh-demo-row">
              {DATES.map((day, i) => (
                <ToggleButton
                  key={day}
                  size="sm"
                  label={isId ? `${day}–${day + 1} Des` : `${day}–${day + 1} Dec`}
                  isPressed={state.date === i}
                  onPressedChange={isPressed => setState(s => ({...s, date: isPressed ? i : null}))}
                />
              ))}
              <IconButton
                variant="ghost"
                size="sm"
                label={isId ? 'Tutup tanggal' : 'Hide dates'}
                icon={<X size={15} />}
                onClick={() => setState(s => ({...s, isChoosingDate: false}))}
              />
            </div>
            <Text size="sm" color="secondary">
              {state.date === null
                ? isId
                  ? 'Pilih tanggal untuk melihat harga.'
                  : 'Choose a date to see your price.'
                : isId
                  ? `1 malam untuk ${guestLabel} · ${formatRate(state.guests, lang)}`
                  : `1 night for ${guestLabel} · ${formatRate(state.guests, lang)}`}
            </Text>
          </div>
        ) : (
          <div className="mh-demo-row mh-demo-stay-book">
            <div className="mh-demo-stay-counter">
              <IconButton
                variant="ghost"
                size="sm"
                label={isId ? 'Kurangi tamu' : 'Remove guest'}
                icon={<Minus size={15} />}
                isDisabled={state.guests <= MIN_GUESTS}
                onClick={() => setState(s => ({...s, guests: Math.max(MIN_GUESTS, s.guests - 1)}))}
              />
              <Text weight="bold" hasTabularNumbers>
                {guestLabel}
              </Text>
              <IconButton
                variant="ghost"
                size="sm"
                label={isId ? 'Tambah tamu' : 'Add guest'}
                icon={<Plus size={15} />}
                isDisabled={state.guests >= MAX_GUESTS}
                onClick={() => setState(s => ({...s, guests: Math.min(MAX_GUESTS, s.guests + 1)}))}
              />
            </div>
            <Button
              variant="primary"
              size="sm"
              label={isId ? 'Cek tanggal' : 'Check dates'}
              icon={<CalendarDays size={14} />}
              onClick={() => setState(s => ({...s, isChoosingDate: true}))}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export const bookACabin: GalleryDemoDefinition = {
  id: 'book-a-cabin',
  collection: 'lifestyle',
  title: {id: 'Sewa kabin', en: 'Cabin booking'},
  subtitle: {id: 'Atur tamu dan tanggal', en: 'Set guests and dates'},
  idea: {
    id: 'Aplikasi penyewaan kabin dengan jumlah tamu, pilihan tanggal, dan harga per malam',
    en: 'A cabin rental app with a guest count, date choice and nightly rate',
  },
  components: ['toggle-button', 'rating', 'icon-button', 'button', 'heading'],
  loops: [
    {
      target: 'light',
      duration: 6000,
      easing: 'ease-in-out',
      keyframes: [{opacity: 0.35}, {opacity: 0.7}, {opacity: 0.35}],
    },
  ],
  Demo: BookACabinDemo,
};
