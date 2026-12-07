'use client';

import React, {useId, useMemo} from 'react';
import {Button} from '@astryxdesign/core';
import {
  compileEmptyScene,
  renderEmptyScenePreset,
  type EmptyScenePresetId,
} from '@mehan/dna';
import {SplitButton, type SplitButtonItem} from '../SplitButton/SplitButton';

export interface EmptySceneProps {
  /** Built-in domain-neutral floating 2.5D vignette preset. @default 'workbench' */
  preset?: EmptyScenePresetId;
  /** Optional custom 2.5D `<svg viewBox="0 0 480 240">` validated via `SG1–SG7` */
  svg?: string;
  /** Rendered vignette width (`sm: 168px`, `md: 224px`, `lg: 268px`). @default 'md' */
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Pure floating 2.5D empty-state vignette (`viewBox="0 0 480 240"`).
 * Binds strictly to live `--mehan-scene-*` tokens with zero stage baseplates,
 * zero `<pattern>` wallpapers, and automatic reduced-motion / open-modal pause.
 */
export function EmptyScene({
  preset = 'workbench',
  svg,
  size = 'md',
  className,
}: EmptySceneProps) {
  const uid = useId();
  const markup = useMemo(() => {
    if (svg) {
      return compileEmptyScene(svg, uid);
    }
    return renderEmptyScenePreset(preset, uid);
  }, [preset, svg, uid]);

  return (
    <div
      className={['mehan-empty-scene', className].filter(Boolean).join(' ')}
      data-size={size}
      aria-hidden="true"
      dangerouslySetInnerHTML={{__html: markup}}
    />
  );
}

export interface EmptyStatePrimaryAction {
  /** Verb-first primary action label (1–4 words, e.g. 'Create project') */
  label: string;
  /** Optional leading icon */
  icon?: React.ReactNode;
  /** Primary click callback */
  onAction: () => void;
  /** Optional overflow format/template items turning the CTA into a primary `SplitButton` */
  items?: readonly SplitButtonItem[];
  /** Callback when an overflow menu item is chosen */
  onSelectItem?: (itemId: string) => void;
}

export interface EmptyStateSecondaryAction {
  /** Concise secondary action label (e.g. 'Load sample') */
  label: string;
  /** Secondary click callback */
  onAction: () => void;
  /**
   * Optional related presets/samples rendered inside a single `SplitButton variant="secondary"`
   * so empty states never exceed 2 top-level action controls.
   */
  items?: readonly SplitButtonItem[];
  /** Callback when a secondary dropdown preset/sample is chosen */
  onSelectItem?: (itemId: string) => void;
}

export interface MehanEmptyStateProps {
  /** Concise sentence-case headline (2–6 words) */
  title: string;
  /** Single calm sentence explaining what appears here and how to begin */
  description?: string;
  /**
   * Empty-state tier:
   * - `'hero'`: spacious center-stage empty state with floating 2.5D `EmptyScene`.
   * - `'compact'`: calm borderless inline tray for sidebars, popovers, or filter drawers.
   * @default 'hero'
   */
  tier?: 'hero' | 'compact';
  /** Built-in 2.5D floating scene preset when `tier="hero"`. @default 'workbench' */
  scene?: EmptyScenePresetId;
  /** Optional custom `SG1–SG7`-validated 2.5D `<svg>` string when `tier="hero"` */
  customSceneSvg?: string;
  /** Optional compact icon rendered when `tier="compact"` */
  icon?: React.ReactNode;
  /** Primary verb-first CTA */
  primaryAction?: EmptyStatePrimaryAction;
  /** Optional second control (button or `SplitButton variant="secondary"` for multiple samples) */
  secondaryAction?: EmptyStateSecondaryAction;
  /** Optional custom action cluster (keep to `<= 2` top-level controls) */
  actions?: React.ReactNode;
  className?: string;
}

/**
 * Two-tier Mehan Empty State (`hero` floating 2.5D vignette vs. `compact` calm tray)
 * enforcing zero dashed non-dropzone borders and the `<= 2`-control `SplitButton` action bar law.
 */
export function MehanEmptyState({
  title,
  description,
  tier = 'hero',
  scene = 'workbench',
  customSceneSvg,
  icon,
  primaryAction,
  secondaryAction,
  actions,
  className,
}: MehanEmptyStateProps) {
  const isCompact = tier === 'compact';
  const btnSize = isCompact ? 'sm' : 'md';

  const hasStructuredActions = Boolean(primaryAction || secondaryAction);

  return (
    <div
      className={['mehan-empty-state', className].filter(Boolean).join(' ')}
      data-tier={tier}
    >
      {!isCompact ? (
        <EmptyScene
          preset={scene}
          svg={customSceneSvg}
          size="md"
        />
      ) : icon ? (
        <span className="mehan-empty-compact-icon" aria-hidden="true">
          {icon}
        </span>
      ) : null}

      <div className="mehan-empty-copy">
        <h3 className="mehan-empty-title">{title}</h3>
        {description && <p className="mehan-empty-desc">{description}</p>}
      </div>

      {(hasStructuredActions || actions) && (
        <div className="mehan-empty-actions">
          {primaryAction &&
            (primaryAction.items && primaryAction.items.length > 0 ? (
              <SplitButton
                variant="primary"
                size={btnSize}
                label={primaryAction.label}
                onAction={primaryAction.onAction}
                items={primaryAction.items}
                onSelectItem={primaryAction.onSelectItem}
              />
            ) : (
              <Button
                variant="primary"
                size={btnSize}
                label={primaryAction.label}
                icon={primaryAction.icon}
                onClick={primaryAction.onAction}
              />
            ))}

          {secondaryAction &&
            (secondaryAction.items && secondaryAction.items.length > 0 ? (
              <SplitButton
                variant="secondary"
                size={btnSize}
                label={secondaryAction.label}
                onAction={secondaryAction.onAction}
                items={secondaryAction.items}
                onSelectItem={secondaryAction.onSelectItem}
              />
            ) : (
              <Button
                variant="secondary"
                size={btnSize}
                label={secondaryAction.label}
                onClick={secondaryAction.onAction}
              />
            ))}

          {!hasStructuredActions && actions}
        </div>
      )}
    </div>
  );
}
