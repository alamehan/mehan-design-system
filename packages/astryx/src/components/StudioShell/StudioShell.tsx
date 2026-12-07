'use client';

import React, {useEffect, useRef, useState} from 'react';
import {Drawer, DrawerHeader, IconButton, Section} from '@astryxdesign/core';
import {
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
} from 'lucide-react';
import {useMehanShortcuts} from '../../hooks/shortcuts';
import {useMehanViewport} from '../../hooks/viewport';

export interface PanelToggleButtonProps {
  /** Panel edge controlled by this toggle. @default 'start' */
  side?: 'start' | 'end';
  /** Whether the controlled panel is currently open */
  isOpen: boolean;
  /** Accessible button label (e.g. 'Toggle explorer panel') */
  label: string;
  /** Click callback */
  onToggle: () => void;
  /** Button size. @default 'sm' */
  size?: 'sm' | 'md';
}

/**
 * Strictly neutral chrome rail toggle (`variant="ghost"`) so sidebar/inspector
 * toggles never visually compete with primary or secondary task actions.
 */
export function PanelToggleButton({
  side = 'start',
  isOpen,
  label,
  onToggle,
  size = 'sm',
}: PanelToggleButtonProps) {
  const icon =
    side === 'start' ? (
      isOpen ? (
        <PanelLeftClose size={15} />
      ) : (
        <PanelLeftOpen size={15} />
      )
    ) : isOpen ? (
      <PanelRightClose size={15} />
    ) : (
      <PanelRightOpen size={15} />
    );

  return (
    <IconButton
      variant="ghost"
      size={size}
      label={label}
      icon={icon}
      onClick={onToggle}
    />
  );
}

export interface StudioShellPaneConfig {
  /** Accessible heading for the rail or inspector */
  title: string;
  /** Scrollable pane body content */
  content: React.ReactNode;
  /** Inline width in px on desktop viewports. @default 264 (start) / 304 (end) */
  width?: number;
  /** Controlled open state */
  isOpen?: boolean;
  /** Default open state when uncontrolled. @default true */
  defaultIsOpen?: boolean;
  /** Open state change callback */
  onOpenChange?: (isOpen: boolean) => void;
}

export interface StudioShellProps {
  /** Main canvas or task stage (owns its own internal scroll or pan/zoom) */
  children: React.ReactNode;
  /** Single-row top application/studio bar (`<= 52px` desktop) */
  topbar?: React.ReactNode;
  /** Optional collapsible left explorer/layers rail (`Mod+\`) */
  startRail?: StudioShellPaneConfig;
  /** Optional collapsible right properties/inspector rail (morphs into `Drawer` on `<768px`) */
  endInspector?: StudioShellPaneConfig;
  /** Optional slim bottom status/transport strip */
  statusBar?: React.ReactNode;
  /**
   * Desktop viewport lock height (`'100dvh'` for full-page studios, or a bounded
   * pixel height such as `320` for embedded previews). Automatically releases to
   * `'auto'` on `<768px` mobile width, `<=559px` height (`200%` zoom), and print.
   * @default '100dvh'
   */
  height?: number | string;
  /**
   * Center stage padding strategy: `'padded'` applies comfortable `16px` breathing room
   * for regular content (while auto-collapsing to `0` if a single `<CanvasStage>` child is
   * mounted), whereas `'flush'` forces edge-to-edge `0px` stage bleed.
   * @default 'padded'
   */
  stagePadding?: 'padded' | 'flush';
  /**
   * Automatically render neutral start/end `<PanelToggleButton>` controls in the studio topbar
   * whenever `startRail` or `endInspector` is configured. Set `false` only when placing custom
   * panel toggle controls inside `topbar`.
   * @default true
   */
  hasPanelToggles?: boolean;
  /** Enable `Mod+\` start-rail toggle and `Escape` inspector close. @default true */
  enableShortcuts?: boolean;
  /** Accessible landmark label. @default 'Studio workspace' */
  label?: string;
  className?: string;
}

/**
 * Zero-outer-scroll `100dvh` flex-chain application & creative studio shell
 * (`topbar -> [startRail | center stage | endInspector] -> statusBar`) with
 * unbroken `min-height: 0` scroll containment on desktop and automatic Law U2
 * scroll release at `<768px` width, `<=559px` height (`200%` zoom), and `@media print`.
 */
export function StudioShell({
  children,
  topbar,
  startRail,
  endInspector,
  statusBar,
  height = '100dvh',
  stagePadding = 'padded',
  hasPanelToggles = true,
  enableShortcuts = true,
  label = 'Studio workspace',
  className,
}: StudioShellProps) {
  const {isMobile, shouldReleasePaneScroll} = useMehanViewport();
  const [uncontrolledStartOpen, setUncontrolledStartOpen] = useState(
    startRail?.defaultIsOpen ?? true,
  );
  const [uncontrolledEndOpen, setUncontrolledEndOpen] = useState(
    endInspector?.defaultIsOpen ?? true,
  );
  const [mobileStartDrawerOpen, setMobileStartDrawerOpen] = useState(false);

  const endRef = useRef(endInspector);
  endRef.current = endInspector;

  const isStartOpen =
    startRail?.isOpen !== undefined ? startRail.isOpen : uncontrolledStartOpen;
  const isEndOpen =
    endInspector?.isOpen !== undefined
      ? endInspector.isOpen
      : uncontrolledEndOpen;

  const setStartOpen = (next: boolean) => {
    if (startRail?.isOpen === undefined) setUncontrolledStartOpen(next);
    startRail?.onOpenChange?.(next);
  };

  const setEndOpen = (next: boolean) => {
    if (endInspector?.isOpen === undefined) setUncontrolledEndOpen(next);
    endInspector?.onOpenChange?.(next);
  };

  useEffect(() => {
    if (isMobile && isEndOpen) {
      setEndOpen(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMobile]);

  useMehanShortcuts([
    {
      keys: 'mod+\\',
      label: `Toggle ${startRail?.title ?? 'explorer'} rail`,
      group: 'Studio',
      isDisabled: !enableShortcuts || !startRail,
      onPress: () => {
        if (isMobile) {
          setMobileStartDrawerOpen(prev => !prev);
        } else {
          setStartOpen(!isStartOpen);
        }
      },
    },
    {
      keys: 'escape',
      label: `Close ${endInspector?.title ?? 'inspector'}`,
      group: 'Studio',
      isDisabled: !enableShortcuts || !endInspector || !isEndOpen || isMobile,
      onPress: () => setEndOpen(false),
    },
  ]);

  const isLocked = !shouldReleasePaneScroll;
  const resolvedHeight = isLocked
    ? typeof height === 'number'
      ? `${height}px`
      : height
    : undefined;

  return (
    <section
      aria-label={label}
      className={['mehan-studio-shell', className].filter(Boolean).join(' ')}
      data-viewport-lock={isLocked ? 'locked' : 'released'}
      style={resolvedHeight ? {height: resolvedHeight} : undefined}
    >
      {(topbar || (hasPanelToggles && (startRail || endInspector))) && (
        <header className="mehan-studio-topbar">
          {hasPanelToggles && startRail && (
            <PanelToggleButton
              side="start"
              isOpen={isMobile ? mobileStartDrawerOpen : isStartOpen}
              label={
                isMobile
                  ? `Open ${startRail.title}`
                  : isStartOpen
                    ? `Hide ${startRail.title}`
                    : `Show ${startRail.title}`
              }
              onToggle={() => {
                if (isMobile) {
                  setMobileStartDrawerOpen(true);
                } else {
                  setStartOpen(!isStartOpen);
                }
              }}
            />
          )}
          <div className="mehan-studio-topbar-main">{topbar}</div>
          {hasPanelToggles && endInspector && (
            <PanelToggleButton
              side="end"
              isOpen={isEndOpen}
              label={
                isEndOpen
                  ? `Hide ${endInspector.title}`
                  : `Show ${endInspector.title}`
              }
              onToggle={() => setEndOpen(!isEndOpen)}
            />
          )}
        </header>
      )}

      <div className="mehan-studio-body">
        {!isMobile && startRail && isStartOpen && (
          <aside
            aria-label={startRail.title}
            className="mehan-studio-rail"
            data-side="start"
            style={{width: `${startRail.width ?? 264}px`}}
          >
            <div className="mehan-studio-pane-head">{startRail.title}</div>
            <div className="mehan-studio-pane-scroll">{startRail.content}</div>
          </aside>
        )}

        <div className="mehan-studio-stage" data-stage-padding={stagePadding}>
          {children}
        </div>

        {!isMobile && endInspector && isEndOpen && (
          <aside
            aria-label={endInspector.title}
            className="mehan-studio-rail"
            data-side="end"
            style={{width: `${endInspector.width ?? 304}px`}}
          >
            <div className="mehan-studio-pane-head">{endInspector.title}</div>
            <div className="mehan-studio-pane-scroll">
              {endInspector.content}
            </div>
          </aside>
        )}
      </div>

      {statusBar && (
        <footer className="mehan-studio-statusbar">{statusBar}</footer>
      )}

      {isMobile && startRail && (
        <Drawer
          isOpen={mobileStartDrawerOpen}
          onOpenChange={setMobileStartDrawerOpen}
          label={startRail.title}
        >
          <DrawerHeader
            title={startRail.title}
            onOpenChange={setMobileStartDrawerOpen}
            hasDivider
          />
          <Section padding={3}>
            <div
              onClick={e => {
                const target = e.target as HTMLElement | null;
                if (
                  target?.closest(
                    '[data-mehan-drawer-close], [data-close-drawer="true"]',
                  )
                ) {
                  setMobileStartDrawerOpen(false);
                }
              }}
            >
              {startRail.content}
            </div>
          </Section>
        </Drawer>
      )}

      {isMobile && endInspector && (
        <Drawer
          isOpen={isEndOpen}
          onOpenChange={setEndOpen}
          label={endInspector.title}
        >
          <DrawerHeader
            title={endInspector.title}
            onOpenChange={setEndOpen}
            hasDivider
          />
          <Section padding={3}>{endInspector.content}</Section>
        </Drawer>
      )}
    </section>
  );
}
