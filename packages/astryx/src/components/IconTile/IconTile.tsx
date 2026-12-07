'use client';

import React, {useId, useMemo} from 'react';
import {scopeSceneSvg} from '@mehan/dna';

export type IconTileSize = 'sm' | 'md' | 'lg' | 'xl';
export type IconTileTone =
  | 'accent'
  | 'surface'
  | 'neutral'
  | 'success'
  | 'warning'
  | 'danger';
export type IconTileMotion = 'still' | 'hover' | 'loop';

export interface IconTileProps {
  /** Optional custom 2.5D `<svg>` string (scoped automatically so gradient IDs never collide) */
  svg?: string;
  /** Optional React SVG or icon element when not supplying raw `svg` markup */
  children?: React.ReactNode;
  /** Accessible label when standalone (omit when decorative beside a visible title) */
  label?: string;
  /** Tile size (`sm: 32px` topbar, `md: 40px` card, `lg: 52px` feature, `xl: 64px` hero). @default 'md' */
  size?: IconTileSize;
  /** Tactile surface tone. @default 'accent' */
  tone?: IconTileTone;
  /**
   * Kinetic discipline:
   * - `'still'`: completely static
   * - `'hover'`: calm at rest, plays on hover/focus (default for `sm` 32px topbar emblems)
   * - `'loop'`: gentle ambient loop on `>= 40px` hero/showcase tiles (pauses under open modals & reduced-motion)
   */
  motion?: IconTileMotion;
  className?: string;
}

/**
 * Tactile 2.5D rounded product/feature emblem (`IconTile`) replacing generic
 * single-letter monogram boxes with layered tactile depth and calm motion hygiene.
 */
export function IconTile({
  svg,
  children,
  label,
  size = 'md',
  tone = 'accent',
  motion,
  className,
}: IconTileProps) {
  const uid = useId();
  const effectiveMotion: IconTileMotion =
    motion ?? (size === 'sm' ? 'hover' : 'still');

  const scopedSvg = useMemo(
    () => (svg ? scopeSceneSvg(svg, `ico-${uid}`) : null),
    [svg, uid],
  );

  return (
    <span
      role={label ? 'img' : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      className={['mehan-icon-tile', className].filter(Boolean).join(' ')}
      data-size={size}
      data-tone={tone}
      data-motion={effectiveMotion}
      dangerouslySetInnerHTML={scopedSvg ? {__html: scopedSvg} : undefined}
    >
      {scopedSvg ? null : children}
    </span>
  );
}
