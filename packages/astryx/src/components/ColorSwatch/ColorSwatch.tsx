'use client';

import React from 'react';

export interface ColorSwatchProps {
  /** Valid CSS color value (e.g. '#d42a5f') */
  color: string;
  /** Accessible label for screen readers and optional visible caption */
  label?: string;
  /** Whether this swatch is currently selected */
  isSelected?: boolean;
  /** Render the rainbow conic custom-color trigger visual */
  isRainbow?: boolean;
  /** Size variant */
  size?: 'sm' | 'md' | 'lg';
  /** Shape variant */
  shape?: 'circle' | 'rounded';
  /** Render a visible calm label beside (`'inline'` / `true`) or below (`'stack'`) the swatch */
  showLabel?: boolean | 'inline' | 'stack';
  /** Disable interaction */
  isDisabled?: boolean;
  /** Click callback */
  onSelect?: (color: string) => void;
}

export function ColorSwatch({
  color,
  label,
  isSelected = false,
  isRainbow = false,
  size = 'md',
  shape = 'circle',
  showLabel = false,
  isDisabled = false,
  onSelect,
}: ColorSwatchProps) {
  if (!showLabel) {
    return (
      <button
        type="button"
        className="mehan-swatch"
        data-size={size}
        data-shape={shape}
        data-selected={isSelected ? 'true' : undefined}
        data-rainbow={isRainbow ? 'true' : undefined}
        aria-label={label ?? `Select color ${color}`}
        aria-pressed={onSelect ? isSelected : undefined}
        disabled={isDisabled}
        onClick={onSelect ? () => onSelect(color) : undefined}
        style={isRainbow ? undefined : {backgroundColor: color}}
      />
    );
  }

  const layoutMode = showLabel === 'stack' ? 'stack' : 'inline';
  const textLabel = label ?? color;

  return (
    <button
      type="button"
      className="mehan-swatch-choice"
      data-label-layout={layoutMode}
      data-selected={isSelected ? 'true' : undefined}
      aria-label={textLabel}
      aria-pressed={onSelect ? isSelected : undefined}
      disabled={isDisabled}
      onClick={onSelect ? () => onSelect(color) : undefined}
    >
      <span
        className="mehan-swatch"
        data-size={size}
        data-shape={shape}
        data-selected={isSelected ? 'true' : undefined}
        data-rainbow={isRainbow ? 'true' : undefined}
        aria-hidden="true"
        style={isRainbow ? undefined : {backgroundColor: color}}
      />
      <span className="mehan-swatch-caption">{textLabel}</span>
    </button>
  );
}
