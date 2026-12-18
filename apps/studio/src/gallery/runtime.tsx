import React, {createContext, useCallback, useContext, useState} from 'react';
import type {DefinedTheme} from '@astryxdesign/core/theme';

/** Live demo state survives closing and reopening the dialog for the page session. */
export type GalleryStateStore = Map<string, unknown>;

interface GalleryEnvironment {
  theme: DefinedTheme;
  store: GalleryStateStore;
}

interface DemoRuntime {
  demoId: string;
  mode: 'preview' | 'live';
}

const GalleryEnvironmentContext = createContext<GalleryEnvironment | null>(null);
const DemoRuntimeContext = createContext<DemoRuntime | null>(null);

export function GalleryEnvironmentProvider({
  theme,
  store,
  children,
}: GalleryEnvironment & {children: React.ReactNode}) {
  const value = React.useMemo(() => ({theme, store}), [theme, store]);
  return (
    <GalleryEnvironmentContext.Provider value={value}>
      {children}
    </GalleryEnvironmentContext.Provider>
  );
}

export function DemoRuntimeProvider({
  demoId,
  mode,
  children,
}: DemoRuntime & {children: React.ReactNode}) {
  const value = React.useMemo(() => ({demoId, mode}), [demoId, mode]);
  return <DemoRuntimeContext.Provider value={value}>{children}</DemoRuntimeContext.Provider>;
}

export function useGalleryEnvironment(): GalleryEnvironment {
  const env = useContext(GalleryEnvironmentContext);
  if (!env) throw new Error('Gallery demos must render inside GalleryEnvironmentProvider.');
  return env;
}

/**
 * The single state object of a demo. Previews always render `initial()`;
 * the live dialog keeps its latest value in the gallery store, so closing and
 * reopening a demo continues where the visitor left off. Call it once per demo.
 * `restore` adjusts a remembered value on reopen (for example, stop playback).
 */
export function useDemoState<S>(
  initial: () => S,
  restore?: (remembered: S) => S,
): [S, (update: S | ((prev: S) => S)) => void] {
  const runtime = useContext(DemoRuntimeContext);
  const env = useContext(GalleryEnvironmentContext);
  const isLive = runtime?.mode === 'live' && env !== null;
  const key = runtime?.demoId ?? '';

  const [state, setState] = useState<S>(() => {
    if (!isLive || !env!.store.has(key)) return initial();
    const remembered = env!.store.get(key) as S;
    return restore ? restore(remembered) : remembered;
  });

  const update = useCallback(
    (next: S | ((prev: S) => S)) => {
      setState(prev => {
        const value =
          typeof next === 'function' ? (next as (p: S) => S)(prev) : next;
        if (isLive) env!.store.set(key, value);
        return value;
      });
    },
    [env, isLive, key],
  );

  return [state, update];
}
