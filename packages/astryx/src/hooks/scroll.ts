'use client';

import {useEffect, type RefObject} from 'react';

export interface WheelEventLike {
  readonly deltaX: number;
  readonly deltaY: number;
  readonly shiftKey?: boolean;
  readonly ctrlKey?: boolean;
  readonly metaKey?: boolean;
}

/**
 * Evaluates whether a vertical wheel gesture on an inline scrollable container
 * has already reached its top or bottom boundary and should hand off cleanly to
 * the parent page scroll instead of latching or trapping the cursor (Law U4).
 *
 * Returns `true` when the container can still consume the scroll in the wheel
 * direction, or `false` when it is at the boundary (or not vertically scrollable).
 */
export function canConsumeVerticalWheel(
  event: WheelEventLike,
  container: Pick<HTMLElement, 'scrollTop' | 'scrollHeight' | 'clientHeight'>,
): boolean {
  if (event.ctrlKey || event.metaKey || event.shiftKey) return true;
  if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return true;

  const maxScroll = container.scrollHeight - container.clientHeight;
  if (maxScroll <= 1) return false;

  if (event.deltaY < 0 && container.scrollTop <= 0) {
    return false;
  }
  if (event.deltaY > 0 && container.scrollTop >= maxScroll - 1) {
    return false;
  }
  return true;
}

/**
 * Forwards boundary vertical wheel deltas onto the nearest scrollable ancestor
 * or `window` when an inline editor/table reaches its top or bottom edge.
 */
export function handleNestedWheel(
  event: WheelEvent,
  container: HTMLElement | null,
): boolean {
  if (!container) return false;
  if (canConsumeVerticalWheel(event, container)) return false;

  let parent: HTMLElement | null = container.parentElement;
  while (parent && parent !== document.body && parent !== document.documentElement) {
    const cs = window.getComputedStyle(parent);
    if (
      (cs.overflowY === 'auto' || cs.overflowY === 'scroll') &&
      parent.scrollHeight > parent.clientHeight + 1
    ) {
      parent.scrollBy({top: event.deltaY, behavior: 'auto'});
      return true;
    }
    parent = parent.parentElement;
  }

  window.scrollBy({top: event.deltaY, behavior: 'auto'});
  return true;
}

/**
 * Attaches zero-latch boundary wheel chaining to an inline scrollable container
 * so vertical page scrolling never gets trapped inside inline editors or code blocks.
 */
export function useNestedWheelChaining<T extends HTMLElement>(
  ref: RefObject<T | null>,
  enabled = true,
): void {
  useEffect(() => {
    if (!enabled) return;
    const node = ref.current;
    if (!node) return;

    const onWheel = (event: WheelEvent) => {
      handleNestedWheel(event, node);
    };

    node.addEventListener('wheel', onWheel, {passive: true});
    return () => {
      node.removeEventListener('wheel', onWheel);
    };
  }, [ref, enabled]);
}
