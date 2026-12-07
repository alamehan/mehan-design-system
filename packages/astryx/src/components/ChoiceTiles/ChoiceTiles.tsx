'use client';

import React, {useId, useRef} from 'react';

export interface ChoiceTileOption {
  /** Unique option value */
  value: string;
  /** Concise sentence-case option label */
  label: string;
  /** Optional 1-line supporting caption */
  description?: string;
  /** Optional compact metadata pill (e.g. 'Default', '2 panes') */
  badge?: string;
  /** Optional monochrome `VisualTile`, `MaterialGem`, or icon graphic */
  visual?: React.ReactNode;
  /** Disable this individual tile */
  isDisabled?: boolean;
}

export interface ChoiceTilesProps {
  /** Accessible group label (rendered visibly unless `isLabelHidden` is true) */
  label: string;
  /** Visually hide the group label while preserving `aria-label` on the radiogroup. @default false */
  isLabelHidden?: boolean;
  /** Currently selected option value */
  value: string;
  /** Selection change callback */
  onChange: (nextValue: string) => void;
  /** Options rendered as calm monochrome-to-primary radio tiles */
  options: readonly ChoiceTileOption[];
  /** Grid column count (`1..4` or `'auto'`). @default 2 */
  columns?: 1 | 2 | 3 | 4 | 'auto';
  /** Tile padding rhythm. @default 'standard' */
  density?: 'standard' | 'compact';
  /** Disable the entire group. @default false */
  isDisabled?: boolean;
  className?: string;
}

export function ChoiceTiles({
  label,
  isLabelHidden = false,
  value,
  onChange,
  options,
  columns = 2,
  density = 'standard',
  isDisabled = false,
  className,
}: ChoiceTilesProps) {
  const labelId = useId();
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const enabledIndices = options
    .map((opt, idx) => (!isDisabled && !opt.isDisabled ? idx : -1))
    .filter(idx => idx !== -1);

  const selectedIndex = options.findIndex(opt => opt.value === value);
  const tabTargetIndex =
    selectedIndex !== -1 && !options[selectedIndex]?.isDisabled
      ? selectedIndex
      : (enabledIndices[0] ?? 0);

  const moveFocus = (nextIdx: number) => {
    const opt = options[nextIdx];
    if (!opt || opt.isDisabled || isDisabled) return;
    onChange(opt.value);
    itemRefs.current[nextIdx]?.focus();
  };

  return (
    <div
      className={['mehan-choice-field', className].filter(Boolean).join(' ')}
      data-disabled={isDisabled ? 'true' : undefined}
    >
      {!isLabelHidden && (
        <span id={labelId} className="mehan-choice-group-label">
          {label}
        </span>
      )}
      <div
        role="radiogroup"
        aria-labelledby={isLabelHidden ? undefined : labelId}
        aria-label={isLabelHidden ? label : undefined}
        className="mehan-choice-tiles"
        data-columns={String(columns)}
        data-density={density}
      >
        {options.map((opt, idx) => {
          const isSelected = opt.value === value;
          const tileDisabled = isDisabled || Boolean(opt.isDisabled);
          return (
            <button
              key={opt.value}
              ref={el => {
                itemRefs.current[idx] = el;
              }}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={tileDisabled}
              tabIndex={tileDisabled ? -1 : idx === tabTargetIndex ? 0 : -1}
              data-selected={isSelected ? 'true' : undefined}
              className="mehan-choice-tile"
              onClick={() => {
                if (!tileDisabled) onChange(opt.value);
              }}
              onKeyDown={e => {
                if (enabledIndices.length === 0) return;
                const pos = enabledIndices.indexOf(idx);
                if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                  e.preventDefault();
                  const next = enabledIndices[(pos + 1) % enabledIndices.length];
                  moveFocus(next);
                } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                  e.preventDefault();
                  const prev =
                    enabledIndices[
                      (pos - 1 + enabledIndices.length) % enabledIndices.length
                    ];
                  moveFocus(prev);
                } else if (e.key === 'Home') {
                  e.preventDefault();
                  moveFocus(enabledIndices[0]);
                } else if (e.key === 'End') {
                  e.preventDefault();
                  moveFocus(enabledIndices[enabledIndices.length - 1]);
                }
              }}
            >
              {opt.visual && (
                <span className="mehan-choice-visual" aria-hidden="true">
                  {opt.visual}
                </span>
              )}
              <span className="mehan-choice-body">
                <span className="mehan-choice-head">
                  <span className="mehan-choice-title">{opt.label}</span>
                  {opt.badge && (
                    <span className="mehan-choice-badge">{opt.badge}</span>
                  )}
                </span>
                {opt.description && (
                  <span className="mehan-choice-desc">{opt.description}</span>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export type VisualTilePreset = 'split' | 'grid' | 'stack' | 'canvas' | 'cards';

export interface VisualTileProps {
  /** Built-in calm schematic geometry (`88×44` `currentColor`) */
  preset?: VisualTilePreset;
  /** Custom `<svg>` paths/shapes rendered inside `viewBox="0 0 88 44"` */
  children?: React.ReactNode;
  className?: string;
}

/**
 * Calm `88×44` `currentColor` schematic preview for `ChoiceTiles`.
 * Renders neutral secondary strokes at rest and automatically inherits brand
 * accent color when its parent tile becomes selected.
 */
export function VisualTile({
  preset = 'split',
  children,
  className,
}: VisualTileProps) {
  let inner = children;
  if (!inner) {
    switch (preset) {
      case 'grid':
        inner = (
          <>
            <rect x="8" y="7" width="33" height="13" rx="3.5" fill="currentColor" opacity="0.18" stroke="currentColor" strokeWidth="1.4" />
            <rect x="47" y="7" width="33" height="13" rx="3.5" fill="currentColor" opacity="0.12" stroke="currentColor" strokeWidth="1.4" />
            <rect x="8" y="24" width="33" height="13" rx="3.5" fill="currentColor" opacity="0.12" stroke="currentColor" strokeWidth="1.4" />
            <rect x="47" y="24" width="33" height="13" rx="3.5" fill="currentColor" opacity="0.26" stroke="currentColor" strokeWidth="1.4" />
          </>
        );
        break;
      case 'stack':
        inner = (
          <>
            <rect x="10" y="8" width="68" height="8" rx="3" fill="currentColor" opacity="0.24" />
            <rect x="10" y="20" width="68" height="7" rx="3" fill="currentColor" opacity="0.14" />
            <rect x="10" y="30" width="46" height="7" rx="3" fill="currentColor" opacity="0.14" />
          </>
        );
        break;
      case 'canvas':
        inner = (
          <>
            <rect x="8" y="6" width="50" height="32" rx="5" fill="currentColor" opacity="0.12" stroke="currentColor" strokeWidth="1.4" />
            <circle cx="33" cy="22" r="7" fill="currentColor" opacity="0.28" stroke="currentColor" strokeWidth="1.4" />
            <rect x="63" y="6" width="17" height="32" rx="4" fill="currentColor" opacity="0.2" />
          </>
        );
        break;
      case 'cards':
        inner = (
          <>
            <rect x="8" y="9" width="22" height="26" rx="4" fill="currentColor" opacity="0.16" stroke="currentColor" strokeWidth="1.3" />
            <rect x="33" y="9" width="22" height="26" rx="4" fill="currentColor" opacity="0.26" stroke="currentColor" strokeWidth="1.3" />
            <rect x="58" y="9" width="22" height="26" rx="4" fill="currentColor" opacity="0.14" stroke="currentColor" strokeWidth="1.3" />
          </>
        );
        break;
      case 'split':
      default:
        inner = (
          <>
            <rect x="8" y="7" width="22" height="30" rx="4" fill="currentColor" opacity="0.22" stroke="currentColor" strokeWidth="1.4" />
            <rect x="35" y="7" width="45" height="30" rx="4" fill="currentColor" opacity="0.11" stroke="currentColor" strokeWidth="1.4" />
          </>
        );
        break;
    }
  }

  return (
    <svg
      viewBox="0 0 88 44"
      width="88"
      height="44"
      aria-hidden="true"
      className={['mehan-visual-tile', className].filter(Boolean).join(' ')}
    >
      {inner}
    </svg>
  );
}

export interface MaterialGemProps {
  /** Valid CSS color painted onto the 3D sphere */
  color: string;
  /** Surface specular treatment. @default 'gloss' */
  finish?: 'gloss' | 'matte' | 'metallic';
  /** Sphere diameter (`18px` | `22px` | `28px`). @default 'md' */
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Tactile 3D specular material sphere (`22px` default) for finish, mood, or
 * palette selection inside `ChoiceTiles` without noisy rainbow strips.
 */
export function MaterialGem({
  color,
  finish = 'gloss',
  size = 'md',
  className,
}: MaterialGemProps) {
  return (
    <span
      aria-hidden="true"
      className={['mehan-material-gem', className].filter(Boolean).join(' ')}
      data-finish={finish}
      data-size={size}
      style={{'--mehan-gem-color': color} as React.CSSProperties}
    />
  );
}
