'use client';

import React, {useId, useMemo} from 'react';
import {Button, Dialog} from '@astryxdesign/core';
import {
  inferModalVignetteKind,
  renderModalVignetteSvg,
  type ModalVignetteKind,
} from '@mehan/dna';

export interface ModalVignetteProps {
  /** Consequence category (`'reset' | 'replace' | 'restore' | 'delete'`). @default 'reset' */
  kind?: ModalVignetteKind;
  className?: string;
}

/**
 * Floating 2.5D consequence vignette (`viewBox="0 0 480 168"`) rendered at the
 * top of irreversible or state-replacing confirmation dialogs.
 */
export function ModalVignette({
  kind = 'reset',
  className,
}: ModalVignetteProps) {
  const uid = useId();
  const markup = useMemo(() => renderModalVignetteSvg(kind, uid), [kind, uid]);

  return (
    <div
      className={['mehan-modal-vignette', className].filter(Boolean).join(' ')}
      data-kind={kind}
      aria-hidden="true"
      dangerouslySetInnerHTML={{__html: markup}}
    />
  );
}

export interface ConfirmDialogProps {
  /** Whether the confirmation dialog is open */
  isOpen: boolean;
  /** Called when cancelled via `Cancel` button or `Escape` key */
  onOpenChange: (isOpen: boolean) => void;
  /** Specific consequence title (e.g. 'Delete API key?' or 'Overwrite current draft?') */
  title: string;
  /** Clear explanation of what will change and whether it can be undone */
  description: string;
  /** Verb-first action label naming the exact outcome (never 'Yes' or 'OK') */
  actionLabel: string;
  /** Cancel button label (receives initial focus). @default 'Cancel' */
  cancelLabel?: string;
  /** Action button emphasis. @default 'destructive' */
  actionVariant?: 'destructive' | 'primary';
  /** Optional explicit 2.5D vignette kind (auto-inferred from EN/ID verbs when omitted) */
  kind?: ModalVignetteKind;
  /** Show loading state on the action button. @default false */
  isActionLoading?: boolean;
  /** Render inline as `role="group"` for documentation specimen previews only. @default false */
  isInline?: boolean;
  /** Preferred dialog width in px. @default 420 */
  width?: number | string;
  /** Fired when the user confirms the primary/destructive action */
  onAction: () => void;
}

/**
 * Role-based consequence confirmation dialog (`role="alertdialog"`) composing
 * Meta Astryx `Dialog` (`purpose="form"`, backdrop-click disabled, `Escape` enabled)
 * with a top `2.5D` `ModalVignette`, zero `X` close button, and initial focus
 * pinned to `Cancel`.
 */
export function ConfirmDialog({
  isOpen,
  onOpenChange,
  title,
  description,
  actionLabel,
  cancelLabel = 'Cancel',
  actionVariant = 'destructive',
  kind,
  isActionLoading = false,
  isInline = false,
  width = 420,
  onAction,
}: ConfirmDialogProps) {
  const titleId = useId();
  const descId = useId();

  const resolvedKind =
    kind ??
    inferModalVignetteKind(
      `${title} ${actionLabel}`,
      actionVariant === 'destructive',
    );

  return (
    <Dialog
      isOpen={isOpen}
      isInline={isInline}
      onOpenChange={onOpenChange}
      purpose="form"
      padding={0}
      width={width}
      role={isInline ? 'group' : 'alertdialog'}
      data-inline={isInline ? 'true' : undefined}
      aria-labelledby={titleId}
      aria-describedby={descId}
    >
      <div className="mehan-confirm-dialog" data-kind={resolvedKind}>
        <ModalVignette kind={resolvedKind} />
        <div className="mehan-confirm-body">
          <h2 id={titleId} className="mehan-confirm-title">
            {title}
          </h2>
          <p id={descId} className="mehan-confirm-desc">
            {description}
          </p>
        </div>
        <div className="mehan-confirm-footer">
          <Button
            variant="ghost"
            data-autofocus=""
            label={cancelLabel}
            onClick={() => onOpenChange(false)}
          />
          <Button
            variant={actionVariant}
            isLoading={isActionLoading}
            label={actionLabel}
            onClick={onAction}
          />
        </div>
      </div>
    </Dialog>
  );
}
