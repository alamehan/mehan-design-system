import React, {useLayoutEffect, useMemo, useRef, useState} from 'react';
import {
  Button,
  Dialog,
  DialogHeader,
  IconButton,
  Layout,
  LayoutContent,
  LayoutFooter,
  Popover,
  Text,
  Token,
} from '@astryxdesign/core';
import {CopyButton} from '@mehan/astryx';
import {ChevronLeft, ChevronRight, Download, Layers, RotateCcw, Sparkles} from 'lucide-react';
import type {StudioCopy} from '../i18n';
import type {StudioLang} from '../studioState';
import {specimenLabel} from './registry';
import {DemoRuntimeProvider} from './runtime';
import type {GalleryDemo} from './types';

export type DemoCloseReason = 'dismiss' | 'specimen';

export interface DemoDialogProps {
  demo: GalleryDemo | null;
  index: number;
  total: number;
  lang: StudioLang;
  mode: 'light' | 'dark';
  copy: StudioCopy['gallery'];
  resetToken: number;
  onClose: (reason: DemoCloseReason) => void;
  onStep: (delta: 1 | -1) => void;
  onReset: () => void;
  onOpenSpecimen: (specimenId: string) => void;
  onDownloadKit: () => void;
  buildPrompt: (appIdea: string) => string;
}

/** The live, interactive version of a demo, with its components and an AI hand-off. */
export function DemoDialog({
  demo,
  index,
  total,
  lang,
  mode,
  copy,
  resetToken,
  onClose,
  onStep,
  onReset,
  onOpenSpecimen,
  onDownloadKit,
  buildPrompt,
}: DemoDialogProps) {
  const prompt = useMemo(
    () => (demo ? buildPrompt(demo.idea[lang]) : ''),
    [buildPrompt, demo, lang],
  );

  // The live canvas keeps its 440 × 300 design size and scales down only when the dialog is narrower.
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [fit, setFit] = useState(1);
  const isOpen = demo !== null;
  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!isOpen || !el) return;
    let frame = 0;
    const read = () => {
      frame = 0;
      const style = getComputedStyle(el);
      const inner = el.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      setFit(Math.min(1, Math.max(0.5, inner / 440)));
    };
    read();
    const ro = new ResizeObserver(() => {
      if (!frame) frame = requestAnimationFrame(read);
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [isOpen]);

  const handleOpenChange = (open: boolean) => {
    if (!open) onClose('dismiss');
  };

  const stageStyle = demo ? {background: demo.scenery[mode]} : undefined;

  const Demo = demo?.Demo;

  return (
    <Dialog
      isOpen={demo !== null}
      onOpenChange={handleOpenChange}
      width={600}
      maxHeight="88dvh"
      purpose="info"
    >
      {demo && Demo ? (
        <Layout
          header={
            <DialogHeader
              hasDivider
              title={demo.title[lang]}
              subtitle={`${demo.subtitle[lang]} · ${copy.interactiveDemo}`}
              onOpenChange={handleOpenChange}
            />
          }
          content={
            <LayoutContent>
              <div
                ref={stageRef}
                className="mh-gallery-stage"
                data-demo-id={demo.id}
                data-frame={demo.frame}
                style={stageStyle}
              >
                <div
                  className="mh-gallery-stage-fit"
                  style={{width: 440 * fit, height: 300 * fit}}
                >
                <div
                  className="mh-gallery-stage-inner"
                  style={fit < 1 ? {transform: `scale(${fit})`} : undefined}
                >
                  <DemoRuntimeProvider
                    key={`${demo.id}:${resetToken}`}
                    demoId={demo.id}
                    mode="live"
                  >
                    <Demo mode="live" lang={lang} />
                  </DemoRuntimeProvider>
                </div>
                </div>
              </div>
            </LayoutContent>
          }
          footer={
            <LayoutFooter hasDivider>
              <div className="mh-gallery-dialog-foot">
                <div className="mh-gallery-dialog-tools">
                  <Popover
                    placement="above"
                    alignment="start"
                    width={300}
                    label={copy.componentsUsed}
                    content={
                      <div className="mh-gallery-ai">
                        <Text weight="semibold">{copy.componentsUsed}</Text>
                        <Text size="sm" color="secondary">{copy.openSpecimen}</Text>
                        <div className="mh-gallery-tokens" role="list" aria-label={copy.componentsUsed}>
                          {demo.components.map(id => (
                            <span key={id} role="listitem">
                              <Token
                                size="sm"
                                label={specimenLabel(id)}
                                onClick={() => {
                                  onClose('specimen');
                                  onOpenSpecimen(id);
                                }}
                              />
                            </span>
                          ))}
                        </div>
                      </div>
                    }
                  >
                    <Button
                      variant="ghost"
                      size="sm"
                      label={`${copy.components} · ${demo.components.length}`}
                      icon={<Layers size={14} />}
                    />
                  </Popover>
                  <IconButton
                    variant="ghost"
                    size="sm"
                    label={copy.reset}
                    icon={<RotateCcw size={14} />}
                    onClick={onReset}
                  />
                </div>
                <div className="mh-gallery-dialog-actions">
                  <div className="mh-gallery-pager" role="group" aria-label={copy.pagerLabel}>
                    <IconButton
                      variant="ghost"
                      size="sm"
                      label={copy.previous}
                      icon={<ChevronLeft size={16} />}
                      onClick={() => onStep(-1)}
                    />
                    <span className="mh-gallery-counter" aria-live="polite">
                      {index + 1} / {total}
                    </span>
                    <IconButton
                      variant="ghost"
                      size="sm"
                      label={copy.next}
                      icon={<ChevronRight size={16} />}
                      onClick={() => onStep(1)}
                    />
                  </div>
                  <Popover
                    placement="above"
                    alignment="end"
                    width={320}
                    label={copy.aiTitle}
                    content={
                      <div className="mh-gallery-ai">
                        <Text weight="semibold">{copy.aiTitle}</Text>
                        <ol className="mh-gallery-ai-steps">
                          <li>
                            <Text color="secondary">{copy.aiStep1}</Text>
                            <Button
                              variant="secondary"
                              size="sm"
                              label={copy.downloadKit}
                              icon={<Download size={14} />}
                              onClick={onDownloadKit}
                            />
                          </li>
                          <li>
                            <Text color="secondary">{copy.aiStep2}</Text>
                            <CopyButton
                              value={prompt}
                              label={copy.copyPrompt}
                              copiedLabel={copy.promptCopied}
                              variant="secondary"
                              size="sm"
                            />
                          </li>
                        </ol>
                        <Text size="xsm" color="secondary">
                          {copy.aiArtNote}
                        </Text>
                      </div>
                    }
                  >
                    <Button
                      variant="primary"
                      size="sm"
                      label={copy.buildWithAi}
                      icon={<Sparkles size={14} />}
                    />
                  </Popover>
                </div>
              </div>
            </LayoutFooter>
          }
        />
      ) : null}
    </Dialog>
  );
}
