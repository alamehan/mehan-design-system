import React, {useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {
  Badge,
  Button,
  Card,
  CodeBlock,
  Grid,
  HStack,
  Heading,
  IconButton,
  LayerProvider,
  SegmentedControl,
  SegmentedControlItem,
  Stack,
  Switch,
  Tab,
  TabList,
  Text,
  TextInput,
  useToast,
} from '@astryxdesign/core';
import {Theme, type DefinedTheme} from '@astryxdesign/core/theme';
import {
  ChoiceTiles,
  ConfirmDialog,
  ShortcutSheet,
  SplitButton,
  VisualTile,
  useHistoryStore,
  useMehanShortcuts,
} from '@mehan/astryx';
import {
  MEHAN_ATMOSPHERES,
  contrastRatio,
  createHistoryStore,
  exportW3cDesignTokens,
  generateOklchScale,
  resolveMehanDna,
  type HistoryUpdateOptions,
} from '@mehan/astryx/dna';
import {
  generateAiPrototypeKit,
  generateChatAiZipPrompt,
  generateOfflineAiPrototypeKit,
} from '@mehan/portable';
import {
  Check,
  Copy,
  Download,
  Heart,
  Info,
  Keyboard,
  Moon,
  MoreHorizontal,
  SlidersHorizontal,
  Sun,
  Terminal,
} from 'lucide-react';
import {ComponentsCatalogView} from './catalog/ComponentsCatalogView';
import {GalleryBand} from './gallery/GalleryBand';
import {STUDIO_COPY} from './i18n';
import {MaintainView} from './views/MaintainView';
import {MehanLogoMark, buildMehanFaviconDataUri} from './components/MehanLogoMark';
import {OverviewManifesto} from './views/OverviewManifesto';
import {StudioInfoDialog, type StudioInfoTab} from './components/StudioInfoDialog';
import {
  GITHUB_PORTABLE_TGZ,
  PORTABLE_KIT_ZIP_FILENAME,
  STUDIO_CDN_BASE_URL,
  STUDIO_MINOR_VERSION,
  STUDIO_RUNTIME_PREFIX,
  buildAgentSetupPrompt,
  buildPortableNpxCommand,
  buildReactInstallSnippet,
  copyText,
  downloadLivePortableKitZip,
  downloadTextFile,
  getBuiltInPresets,
  loadPersistedStudioState,
  resolveSeedDensity,
  savePersistedStudioState,
  type InstallCssMode,
  type NamedStudioPreset,
  type StudioLang,
} from './studioState';
import {TemplatesView} from './templates/TemplatesView';
import {DockedThemeEditor} from './theme-editor/DockedThemeEditor';
import {
  composeStudioTheme,
  exportCreateMehanThemeTs,
  extractThemeExportOverrides,
  type FullThemeEditorState,
} from './theme-editor/themeEditorModel';
import {UX_CHAPTER_COUNT, UxCopyView} from './views/UxCopyView';

interface StudioInnerProps {
  lang: StudioLang;
  setLang: (lang: StudioLang) => void;
  mode: 'light' | 'dark';
  setMode: React.Dispatch<React.SetStateAction<'light' | 'dark'>>;
  editorOpen: boolean;
  setEditorOpen: React.Dispatch<React.SetStateAction<boolean>>;
  themeState: FullThemeEditorState;
  setThemeState: (
    next:
      | FullThemeEditorState
      | ((prev: FullThemeEditorState) => FullThemeEditorState),
    options?: HistoryUpdateOptions,
  ) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  effectiveTokens: Record<string, string>;
  baseComponents: Record<string, unknown>;
  presets: NamedStudioPreset[];
  setPresets: React.Dispatch<React.SetStateAction<NamedStudioPreset[]>>;
  /** The composed live theme, for demos that render their own forced-mode Theme. */
  liveTheme: DefinedTheme;
}

function StudioInner({
  lang,
  setLang,
  mode,
  setMode,
  editorOpen,
  setEditorOpen,
  themeState,
  setThemeState,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  effectiveTokens,
  baseComponents,
  presets,
  setPresets,
  liveTheme,
}: StudioInnerProps) {
  const showToast = useToast();
  const copy = STUDIO_COPY[lang];
  const isId = lang === 'id';

  const [activeTab, setActiveTab] = useState<string>('overview');
  const [pendingSpecimen, setPendingSpecimen] = useState<string | null>(null);
  const clearPendingSpecimen = useCallback(() => setPendingSpecimen(null), []);
  const [quickstartTab, setQuickstartTab] = useState<string>('ai');
  const [qsFeedback, setQsFeedback] = useState<
    'zip-ai' | 'zip-html' | 'prompt' | 'npx' | 'react-agent' | 'react-cli' | null
  >(null);
  const [cssMode, setCssMode] = useState<InstallCssMode>('plain');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [infoTab, setInfoTab] = useState<StudioInfoTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileMenuWrapRef = useRef<HTMLDivElement | null>(null);
  const mobileMenuTriggerRef = useRef<HTMLButtonElement | null>(null);
  const catalogSearchRef = useRef<HTMLInputElement | null>(null);
  const didMountTabRef = useRef(false);
  const qsFeedbackTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (qsFeedbackTimerRef.current !== null) {
        window.clearTimeout(qsFeedbackTimerRef.current);
      }
    };
  }, []);

  const flashQsFeedback = (
    next:
      | 'zip-ai'
      | 'zip-html'
      | 'prompt'
      | 'npx'
      | 'react-agent'
      | 'react-cli',
  ) => {
    if (qsFeedbackTimerRef.current !== null) {
      window.clearTimeout(qsFeedbackTimerRef.current);
    }
    setQsFeedback(next);
    qsFeedbackTimerRef.current = window.setTimeout(() => {
      setQsFeedback(null);
      qsFeedbackTimerRef.current = null;
    }, 2400);
  };

  const handleQuickstartDoorChange = (nextDoor: string) => {
    if (qsFeedbackTimerRef.current !== null) {
      window.clearTimeout(qsFeedbackTimerRef.current);
      qsFeedbackTimerRef.current = null;
    }
    setQsFeedback(null);
    setQuickstartTab(nextDoor);
  };

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (
        mobileMenuWrapRef.current &&
        !mobileMenuWrapRef.current.contains(e.target as Node)
      ) {
        setMobileMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setMobileMenuOpen(false);
        mobileMenuTriggerRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown, true);
    };
  }, [mobileMenuOpen]);

  useLayoutEffect(() => {
    if (!didMountTabRef.current) {
      didMountTabRef.current = true;
      return;
    }
    window.scrollTo({top: 0, left: 0, behavior: 'instant'});
  }, [activeTab]);

  useMehanShortcuts([
    {
      keys: '?',
      label: isId ? 'Buka referensi pintasan keyboard' : 'Open keyboard shortcuts sheet',
      group: 'Studio',
      onPress: () => setShortcutsOpen(true),
    },
    {
      keys: '/',
      label: isId ? 'Cari komponen di katalog' : 'Focus component catalog search',
      group: 'Studio',
      onPress: () => {
        setActiveTab('components');
        requestAnimationFrame(() => catalogSearchRef.current?.focus());
      },
    },
    {
      keys: 'mod+.',
      label: isId ? 'Buka / tutup Theme Editor' : 'Toggle Docked Theme Editor',
      group: 'Studio',
      onPress: () => setEditorOpen(prev => !prev),
    },
    {
      keys: 'mod+z',
      label: isId ? 'Urungkan perubahan tema' : 'Undo theme change',
      group: 'History',
      onPress: () => onUndo(),
    },
    {
      keys: 'mod+shift+z',
      label: isId ? 'Ulangi perubahan tema' : 'Redo theme change',
      group: 'History',
      onPress: () => onRedo(),
    },
  ]);

  // Relatable Everyday Product Card State in Hero (Zero DevOps Jargon!)
  const [heroStage, setHeroStage] = useState<string>('design');
  const [heroProjectName, setHeroProjectName] = useState<string>(
    'Studio Kreatif Nusantara',
  );
  const [heroCalmMode, setHeroCalmMode] = useState<boolean>(true);

  const {seed} = themeState;

  const dna = useMemo(
    () =>
      resolveMehanDna({
        name: `mehan-${seed.atmosphere}`,
        ...seed,
        radiusBase: seed.radiusBase ?? undefined,
      }),
    [seed],
  );

  const atmosphereName = MEHAN_ATMOSPHERES[seed.atmosphere].name;
  const accentName = dna.accent.name;

  useEffect(() => {
    const iconLink = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (iconLink) {
      iconLink.href = buildMehanFaviconDataUri(
        dna.accent.accentLight,
        dna.accent.buttonLip,
      );
    }
  }, [dna.accent.accentLight, dna.accent.buttonLip]);

  const builtInPresets = useMemo(() => getBuiltInPresets(), []);

  const activePreset = useMemo(
    () =>
      builtInPresets.find(preset => {
        const pSeed = preset.state.seed;
        return (
          seed.atmosphere === pSeed.atmosphere &&
          seed.accent === pSeed.accent &&
          seed.headingFont === pSeed.headingFont &&
          seed.bodyFont === pSeed.bodyFont &&
          seed.sizeBase === pSeed.sizeBase &&
          seed.segmentedStyle === pSeed.segmentedStyle
        );
      }),
    [builtInPresets, seed],
  );

  const activeFontSummary =
    seed.headingFont === seed.bodyFont
      ? `${seed.headingFont} · ${seed.codeFont}`
      : `${seed.headingFont} + ${seed.bodyFont}`;

  const accentTextContrast = useMemo(() => {
    const S = mode === 'light' ? dna.atmosphere.light : dna.atmosphere.dark;
    const text = mode === 'light' ? dna.accent.textLight : dna.accent.textDark;
    return contrastRatio(text, S.surface).toFixed(2);
  }, [dna, mode]);

  const heroTiltDeg =
    heroStage === 'design' ? -4 : heroStage === 'ship' ? 4 : 0;

  const heroCushionGradient = useMemo(() => {
    const ramp = generateOklchScale(dna.accent.accentLight);
    return `linear-gradient(135deg, ${ramp[400]} 0%, ${dna.accent.accentLight} 52%, ${dna.accent.buttonLip} 100%)`;
  }, [dna.accent.accentLight, dna.accent.buttonLip]);

  const exportedThemeTs = useMemo(
    () => exportCreateMehanThemeTs(themeState, 'customMehan'),
    [themeState],
  );

  const activeDensity = resolveSeedDensity(seed);

  const aiKitOptions = useMemo(() => {
    const {tokens, components} = extractThemeExportOverrides(themeState);
    return {
      ...seed,
      density: activeDensity,
      radiusBase: seed.radiusBase ?? undefined,
      tokens,
      components,
      defaultMode: mode,
      cdnBaseUrl: STUDIO_CDN_BASE_URL,
      runtimePrefix: STUDIO_RUNTIME_PREFIX,
    };
  }, [themeState, seed, activeDensity, mode]);

  const aiKitMarkdown = useMemo(
    () => generateAiPrototypeKit(aiKitOptions),
    [aiKitOptions],
  );

  const chatAiPromptOptions = useMemo(
    () => ({
      ...seed,
      density: activeDensity,
      defaultMode: mode,
      radiusBase: seed.radiusBase ?? undefined,
      runtimePrefix: STUDIO_RUNTIME_PREFIX,
      cdnBaseUrl: STUDIO_CDN_BASE_URL,
      portableTarballUrl: GITHUB_PORTABLE_TGZ,
    }),
    [seed, activeDensity, mode],
  );

  const chatAiZipPrompt = useMemo(
    () => generateChatAiZipPrompt(chatAiPromptOptions),
    [chatAiPromptOptions],
  );

  const buildGalleryPrompt = useCallback(
    (appIdea: string) => generateChatAiZipPrompt({...chatAiPromptOptions, appIdea}),
    [chatAiPromptOptions],
  );

  const offlineAiKitMarkdown = useMemo(
    () =>
      generateOfflineAiPrototypeKit({
        ...seed,
        density: activeDensity,
        defaultMode: mode,
        radiusBase: seed.radiusBase ?? undefined,
      }),
    [seed, activeDensity, mode],
  );

  const portableNpxCmd = useMemo(
    () => buildPortableNpxCommand(seed),
    [seed],
  );

  const portableDoctorCmd = `npx -y -p "${GITHUB_PORTABLE_TGZ}" mehan doctor .`;

  const reactSnippets = useMemo(
    () => buildReactInstallSnippet(themeState, 'github', cssMode, lang),
    [themeState, cssMode, lang],
  );

  const overrideCount =
    Object.keys(themeState.tokenOverrides).length +
    themeState.customOverrides.length;

  const agentSetupPrompt = useMemo(
    () =>
      buildAgentSetupPrompt(themeState, 'github', cssMode, exportedThemeTs),
    [themeState, cssMode, exportedThemeTs],
  );

  const handleDownloadPortableKitZip = async (
    source: 'hero' | 'ai' | 'html' | 'gallery' = 'ai',
  ) => {
    await downloadLivePortableKitZip(themeState, mode);
    if (source === 'gallery') {
      showToast({type: 'info', body: copy.gallery.kitReadyToast});
      return;
    }
    if (source === 'ai') {
      flashQsFeedback('zip-ai');
      showToast({
        type: 'info',
        body: isId
          ? `${PORTABLE_KIT_ZIP_FILENAME} (${atmosphereName} · ${accentName}) terunduh — lanjut klik 2. Salin Prompt Chat AI lalu tempel bersama ZIP di chat AI.`
          : `Downloaded ${PORTABLE_KIT_ZIP_FILENAME} (${atmosphereName} · ${accentName}) — next click 2. Copy Chat AI Prompt and paste alongside the ZIP.`,
      });
      return;
    }
    if (source === 'html') {
      flashQsFeedback('zip-html');
      showToast({
        type: 'info',
        body: isId
          ? `${PORTABLE_KIT_ZIP_FILENAME} (${atmosphereName} · ${accentName}) diunduh — ekstrak folder mehan/ ke proyek web-mu.`
          : `Downloaded ${PORTABLE_KIT_ZIP_FILENAME} (${atmosphereName} · ${accentName}) — extract the mehan/ folder into your web project.`,
      });
      return;
    }
    showToast({
      type: 'info',
      body: isId
        ? `${PORTABLE_KIT_ZIP_FILENAME} (${atmosphereName} · ${accentName}) diunduh — salin prompt pendampingnya di kartu Quickstart (atau buka PROMPT-CHAT-AI.md).`
        : `Downloaded ${PORTABLE_KIT_ZIP_FILENAME} (${atmosphereName} · ${accentName}) — copy its companion prompt from Quickstart (or PROMPT-CHAT-AI.md inside).`,
    });
  };

  // Stable callbacks for the memoised gallery band.
  const downloadKitRef = useRef(handleDownloadPortableKitZip);
  downloadKitRef.current = handleDownloadPortableKitZip;
  const handleGalleryDownload = useCallback(() => {
    void downloadKitRef.current('gallery');
  }, []);

  const applyGalleryPreset = useCallback(
    (preset: NamedStudioPreset) => setThemeState(preset.state),
    [setThemeState],
  );

  const openGallerySpecimen = useCallback((specimenId: string) => {
    setPendingSpecimen(specimenId);
    setActiveTab('components');
  }, []);

  const aiSplitItems = useMemo(
    () => [
      {
        id: 'offline',
        label: copy.overview.cardAiOfflineBtn,
        description: copy.overview.cardAiOfflineDesc,
      },
      {
        id: 'react-cdn',
        label: copy.overview.cardAiRealBtn,
        description: copy.overview.cardAiRealDesc,
      },
    ],
    [
      copy.overview.cardAiOfflineBtn,
      copy.overview.cardAiOfflineDesc,
      copy.overview.cardAiRealBtn,
      copy.overview.cardAiRealDesc,
    ],
  );

  const htmlSplitItems = useMemo(
    () => [
      {
        id: 'doctor',
        label: copy.overview.cardHtmlDoctorBtn,
        description: copy.overview.cardHtmlDoctorDesc,
      },
      {
        id: 'w3c',
        label: copy.overview.cardHtmlW3cBtn,
        description: copy.overview.cardHtmlW3cDesc,
      },
    ],
    [
      copy.overview.cardHtmlDoctorBtn,
      copy.overview.cardHtmlDoctorDesc,
      copy.overview.cardHtmlW3cBtn,
      copy.overview.cardHtmlW3cDesc,
    ],
  );

  const handleCopyChatAiPrompt = async () => {
    const copied = await copyText(chatAiZipPrompt);
    if (!copied) {
      showToast({type: 'info', body: copy.overview.clipboardFallbackZip});
      return;
    }
    flashQsFeedback('prompt');
    showToast({
      type: 'info',
      body: isId
        ? `Prompt Chat AI (${atmosphereName} · ${accentName}) disalin — tempel bersama mehan-portable-kit.zip di ChatGPT / Gemini / Claude.`
        : `Copied Chat AI Prompt (${atmosphereName} · ${accentName}) — paste alongside mehan-portable-kit.zip in ChatGPT / Gemini / Claude.`,
    });
  };

  const handleCopyAiKit = async () => {
    const copied = await copyText(aiKitMarkdown);
    if (!copied) {
      showToast({type: 'info', body: copy.overview.clipboardFallbackManual});
      return;
    }
    showToast({
      type: 'info',
      body: isId
        ? `Kit React Browser mandiri (${atmosphereName} · ${accentName}) disalin — tempel langsung tanpa ZIP lalu isi idemu di baris akhir.`
        : `Copied standalone Browser React Kit (${atmosphereName} · ${accentName}) — paste alone (no ZIP) and describe your app at the bottom.`,
    });
  };

  const handleCopyOfflineAiKit = async () => {
    const copied = await copyText(offlineAiKitMarkdown);
    if (!copied) {
      showToast({type: 'info', body: copy.overview.clipboardFallbackManual});
      return;
    }
    showToast({
      type: 'info',
      body: isId
        ? `Prompt Chat AI mandiri (${atmosphereName} · ${accentName}) disalin — tempel 1 prompt ini saja (tanpa ZIP) lalu isi idemu di baris akhir.`
        : `Copied standalone Chat AI Prompt (${atmosphereName} · ${accentName}) — paste this single prompt alone (no ZIP) and describe your app at the bottom.`,
    });
  };

  const handleCopyPortableNpx = async () => {
    const copied = await copyText(portableNpxCmd);
    if (!copied) {
      showToast({type: 'info', body: copy.overview.clipboardFallbackCode});
      return;
    }
    flashQsFeedback('npx');
    showToast({
      type: 'info',
      body: isId
        ? 'Perintah npx Portable disalin.'
        : 'Copied zero-clone npx Portable command.',
    });
  };

  const handleCopyPortableDoctor = async () => {
    const copied = await copyText(portableDoctorCmd);
    if (!copied) {
      showToast({type: 'info', body: copy.overview.clipboardFallbackCode});
      return;
    }
    showToast({
      type: 'info',
      body: isId
        ? 'Perintah audit mehan doctor disalin.'
        : 'Copied mehan doctor compliance command.',
    });
  };

  const handleDownloadW3cTokens = () => {
    const w3c = exportW3cDesignTokens({
      name: `mehan-${seed.atmosphere}`,
      ...seed,
      density: activeDensity,
      radiusBase: seed.radiusBase ?? undefined,
    });
    downloadTextFile(
      `mehan-${seed.atmosphere}-tokens.w3c.json`,
      JSON.stringify(w3c, null, 2),
      'application/json',
    );
    showToast({
      type: 'info',
      body: isId
        ? `Token W3C (mehan-${seed.atmosphere}-tokens.w3c.json) diunduh.`
        : `Downloaded mehan-${seed.atmosphere}-tokens.w3c.json.`,
    });
  };

  const openCreatorModal = (targetTab: StudioInfoTab = 'overview') => {
    setInfoTab(targetTab);
    setInfoOpen(true);
  };

  return (
    <div className="studio-shell">
      {/* Calm, Uncluttered Sticky Top Bar with Hand-Crafted 2.5D Animated Emblem */}
      <header className="studio-topbar">
        <div className="studio-topbar-inner">
          <div className="studio-brand">
            <MehanLogoMark size={32} />
            <span className="studio-wordmark">Mehan Design System</span>
            <span className="studio-version-badge">
              <Badge variant="neutral" label={`v${STUDIO_MINOR_VERSION}`} />
            </span>
          </div>

          <nav className="studio-topnav" aria-label="Studio navigation">
            <TabList
              role="tablist"
              aria-label="Mehan Studio sections"
              value={activeTab}
              onChange={setActiveTab}
              overflow="auto"
            >
              <Tab value="overview" label={copy.nav.overview} />
              <Tab value="components" label={copy.nav.components} />
              <Tab value="templates" label={copy.nav.templates} />
              <Tab value="ux" label={copy.nav.uxCopy} />
              <Tab value="maintain" label={copy.nav.maintain} />
            </TabList>
          </nav>

          <div className="studio-actions-cluster studio-actions-desktop">
            <SegmentedControl
              label="Language"
              size="sm"
              value={lang}
              onChange={val => setLang(val as StudioLang)}
            >
              <SegmentedControlItem value="id" label="ID" />
              <SegmentedControlItem value="en" label="EN" />
            </SegmentedControl>

            <IconButton
              variant="ghost"
              size="sm"
              label={copy.nav.info}
              icon={<Info size={15} />}
              onClick={() => openCreatorModal('overview')}
            />

            <IconButton
              variant="ghost"
              size="sm"
              label={copy.nav.shortcuts}
              icon={<Keyboard size={15} />}
              onClick={() => setShortcutsOpen(true)}
            />

            <IconButton
              variant="secondary"
              size="sm"
              label={mode === 'light' ? copy.nav.dark : copy.nav.light}
              icon={mode === 'light' ? <Moon size={15} /> : <Sun size={15} />}
              onClick={() => setMode(prev => (prev === 'light' ? 'dark' : 'light'))}
            />

            <Button
              variant={editorOpen ? 'secondary' : 'primary'}
              size="sm"
              label={copy.nav.customize}
              icon={<SlidersHorizontal size={14} />}
              onClick={() => setEditorOpen(prev => !prev)}
            />
          </div>

          <div className="studio-actions-cluster studio-actions-mobile">
            <IconButton
              variant="secondary"
              size="sm"
              label={mode === 'light' ? copy.nav.dark : copy.nav.light}
              icon={mode === 'light' ? <Moon size={15} /> : <Sun size={15} />}
              onClick={() => setMode(prev => (prev === 'light' ? 'dark' : 'light'))}
            />

            <div className="studio-mobile-menu-wrap" ref={mobileMenuWrapRef}>
              <IconButton
                ref={mobileMenuTriggerRef}
                variant={mobileMenuOpen ? 'secondary' : 'ghost'}
                size="sm"
                label={isId ? 'Opsi Studio lainnya' : 'More Studio options'}
                icon={<MoreHorizontal size={16} />}
                aria-haspopup="menu"
                aria-expanded={mobileMenuOpen}
                onClick={() => setMobileMenuOpen(prev => !prev)}
              />

              {mobileMenuOpen && (
                <div
                  className="studio-mobile-menu-popover"
                  role="menu"
                  aria-label={isId ? 'Opsi Studio lainnya' : 'More Studio options'}
                  onKeyDown={e => {
                    const items = Array.from(
                      e.currentTarget.querySelectorAll<HTMLButtonElement>(
                        '[role="menuitem"]',
                      ),
                    );
                    const idx = items.indexOf(
                      document.activeElement as HTMLButtonElement,
                    );
                    if (e.key === 'ArrowDown') {
                      e.preventDefault();
                      items[(idx + 1) % items.length]?.focus();
                    } else if (e.key === 'ArrowUp') {
                      e.preventDefault();
                      items[(idx - 1 + items.length) % items.length]?.focus();
                    } else if (e.key === 'Home') {
                      e.preventDefault();
                      items[0]?.focus();
                    } else if (e.key === 'End') {
                      e.preventDefault();
                      items[items.length - 1]?.focus();
                    }
                  }}
                >
                  <button
                    type="button"
                    role="menuitem"
                    className="studio-mobile-menu-item"
                    data-mehan-custom="studio-mobile-menu-item"
                    onClick={() => {
                      setLang(isId ? 'en' : 'id');
                      setMobileMenuOpen(false);
                    }}
                  >
                    {isId
                      ? 'Switch to English (EN)'
                      : 'Ganti ke Bahasa Indonesia (ID)'}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="studio-mobile-menu-item"
                    data-mehan-custom="studio-mobile-menu-item"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      openCreatorModal('overview');
                    }}
                  >
                    {copy.nav.info}
                  </button>
                  <div className="studio-mobile-menu-divider" role="separator" />
                  <button
                    type="button"
                    role="menuitem"
                    className="studio-mobile-menu-item"
                    data-mehan-custom="studio-mobile-menu-item"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      openCreatorModal('about');
                    }}
                  >
                    {isId
                      ? 'Tentang Pembuat (@alamehan)'
                      : 'About Creator (@alamehan)'}
                  </button>
                </div>
              )}
            </div>

            <Button
              variant={editorOpen ? 'secondary' : 'primary'}
              size="sm"
              label={isId ? 'Tema' : 'Theme'}
              icon={<SlidersHorizontal size={14} />}
              onClick={() => setEditorOpen(prev => !prev)}
            />
          </div>
        </div>
      </header>

      {/* Split-Pane Workspace: Main Content + Non-Modal Docked Theme Editor */}
      <div className={`studio-workspace ${editorOpen ? 'has-docked-editor' : ''}`}>
        <main className="studio-main">
          {activeTab === 'overview' && (
            <GalleryBand
              lang={lang}
              mode={mode}
              copy={copy.gallery}
              theme={liveTheme}
              presets={builtInPresets}
              activePresetId={activePreset?.id}
              onApplyPreset={applyGalleryPreset}
              onDownloadKit={handleGalleryDownload}
              buildPrompt={buildGalleryPrompt}
              onOpenSpecimen={openGallerySpecimen}
            />
          )}
          {activeTab === 'overview' && (
            <div className="mh-overview-column">
              <Stack gap={6}>
                {/* Beat 1: Calm Editorial Playground + 4x3 Tactile Mood Switcher */}
                <section className="studio-hero">
                  <Stack gap={4}>
                    <Grid
                      columns={{minWidth: 320, max: 2, repeat: 'fit'}}
                      gap={6}
                      align="center"
                    >
                      <Stack gap={3}>
                        <HStack gap={2} vAlign="center" wrap="wrap">
                          <Badge variant="info" label={copy.overview.eyebrow} />
                          <Badge
                            variant="success"
                            label={
                              isId
                                ? `Kontras Aman · ${accentTextContrast}:1`
                                : `WCAG AA · ${accentTextContrast}:1`
                            }
                          />
                        </HStack>
                        <Heading level={1}>{copy.overview.heroTitle}</Heading>
                        <Text color="secondary">{copy.overview.heroDesc}</Text>
                        <HStack gap={2} wrap="wrap" vAlign="center">
                          <Button
                            variant="primary"
                            label={copy.overview.ctaExploreComponents}
                            onClick={() => setActiveTab('components')}
                          />
                          <Button
                            variant="secondary"
                            label={copy.overview.ctaCopyAiKit}
                            icon={<Download size={15} />}
                            onClick={() => void handleDownloadPortableKitZip('hero')}
                          />
                        </HStack>

                        <div>
                          <button
                            type="button"
                            className="mh-author-pill"
                            onClick={() => openCreatorModal('about')}
                          >
                            <Heart size={12} aria-hidden="true" />
                            <span>
                              {isId
                                ? 'Oleh Raihan Allaam (@alamehan) · Cerita, arsitektur & profil'
                                : 'By Raihan Allaam (@alamehan) · Story, architecture & credits'}
                            </span>
                          </button>
                        </div>
                      </Stack>

                      {/* Compact Live 3D Product Studio Stage (Reactive to Active Theme & Stage Tab) */}
                      <div className="mh-hero-stage">
                        <div className="mh-hero-stage-hud">
                          <span className="mh-hero-stage-pill">
                            <i aria-hidden="true" />
                            {isId ? 'Panggung 3D Interaktif' : 'Live 3D Stage'}
                          </span>
                          <span className="mh-hero-stage-meta">
                            {atmosphereName} · {heroTiltDeg > 0 ? `+${heroTiltDeg}°` : `${heroTiltDeg}°`}
                          </span>
                        </div>

                        <div
                          className="mh-hero-shot-frame"
                          style={{
                            borderRadius: `${Math.max(14, Math.round(18 * seed.radiusScale))}px`,
                            backgroundImage: heroCushionGradient,
                            boxShadow: `0 3px 0 ${dna.accent.buttonLip}, 0 16px 28px -10px rgba(15, 23, 42, 0.28), inset 0 1.5px 0 rgba(255, 255, 255, 0.36)`,
                            transform: `perspective(940px) rotateY(${heroTiltDeg}deg) rotateX(2deg)`,
                          }}
                        >
                          <div
                            className="mh-hero-shot-window"
                            style={{
                              borderRadius: `${Math.max(10, Math.round(13 * seed.radiusScale))}px`,
                            }}
                          >
                            <div className="mh-hero-window-bar">
                              <div className="mh-hero-window-left">
                                <div className="mh-hero-window-dots" aria-hidden="true">
                                  <span style={{backgroundColor: '#f43f5e'}} />
                                  <span style={{backgroundColor: '#f59e0b'}} />
                                  <span style={{backgroundColor: '#10b981'}} />
                                </div>
                                <span className="mh-hero-window-title">
                                  {isId
                                    ? 'Pratinjau komponen'
                                    : 'Interactive UI'}
                                </span>
                              </div>
                              <span className="mh-hero-window-badge">
                                <Badge
                                  variant="success"
                                  label={isId ? 'Aktif' : 'Live UI'}
                                />
                              </span>
                            </div>

                            <Stack gap={2}>
                              <SegmentedControl
                                label={isId ? 'Tahap proyek' : 'Project stage'}
                                size="sm"
                                value={heroStage}
                                onChange={setHeroStage}
                              >
                                <SegmentedControlItem
                                  value="design"
                                  label={isId ? 'Desain' : 'Design'}
                                />
                                <SegmentedControlItem
                                  value="review"
                                  label={isId ? 'Ulasan' : 'Review'}
                                />
                                <SegmentedControlItem
                                  value="ship"
                                  label={isId ? 'Rilis' : 'Ship'}
                                />
                              </SegmentedControl>

                              <TextInput
                                label={isId ? 'Nama ruang kerja proyek' : 'Project workspace name'}
                                placeholder={isId ? 'mis. Peluncuran Q4' : 'e.g., Q4 launch'}
                                size="sm"
                                value={heroProjectName}
                                onChange={setHeroProjectName}
                              />

                              <HStack hAlign="between" vAlign="center" wrap="wrap" gap={2}>
                                <Switch
                                  label={
                                    isId ? 'Fokus tenang' : 'Calm focus mode'
                                  }
                                  value={heroCalmMode}
                                  onChange={setHeroCalmMode}
                                />
                                <Button
                                  variant="primary"
                                  size="sm"
                                  label={
                                    heroStage === 'ship'
                                      ? isId
                                        ? 'Terbitkan'
                                        : 'Publish now'
                                      : isId
                                        ? 'Simpan draf'
                                        : 'Save draft'
                                  }
                                  onClick={() =>
                                    showToast({
                                      type: 'info',
                                      body: isId
                                        ? `Tersimpan di pratinjau "${heroProjectName}".`
                                        : `Saved in "${heroProjectName}" preview.`,
                                    })
                                  }
                                />
                              </HStack>
                            </Stack>
                          </div>
                        </div>
                      </div>
                    </Grid>

                    <div className="mh-hero-preset-dock">
                      <div className="mh-hero-preset-head">
                        <span className="mh-hero-preset-title">
                          {isId
                            ? 'Pilih suasana tampilan dalam satu klik'
                            : 'Switch visual mood in one click'}
                        </span>
                        <span className="mh-hero-preset-count">
                          {isId
                            ? `${builtInPresets.length} suasana siap pakai · WOFF2 offline`
                            : `${builtInPresets.length} instant moods · offline WOFF2`}
                        </span>
                      </div>

                      <div
                        className="mh-preset-strip"
                        role="radiogroup"
                        aria-label={isId ? 'Galeri preset tema Mehan' : 'Mehan signature theme presets'}
                      >
                        {builtInPresets.map(preset => {
                          const pSeed = preset.state.seed;
                          const pAtm =
                            MEHAN_ATMOSPHERES[pSeed.atmosphere] ??
                            MEHAN_ATMOSPHERES.porcelain;
                          const pDna = resolveMehanDna({
                            name: preset.id,
                            ...pSeed,
                            radiusBase: pSeed.radiusBase ?? undefined,
                          });
                          const isCurrent = activePreset?.id === preset.id;
                          const tileRadius = `${Math.max(8, Math.round(10 * pSeed.radiusScale))}px`;
                          const chipRadius = `${Math.max(5, Math.round(6 * pSeed.radiusScale))}px`;
                          const lipShadow =
                            pDna.lipPx > 0
                              ? `inset 0 -${Math.min(2, pDna.lipPx)}px 0 ${pDna.accent.buttonLip}, 0 1px 2px rgba(0,0,0,0.14)`
                              : '0 1px 2px rgba(0,0,0,0.12)';
                          const tileBg =
                            mode === 'dark' ? pAtm.dark.surface : pAtm.light.paper;
                          const tileInk =
                            mode === 'dark' ? pAtm.dark.ink : pAtm.light.ink;
                          const tileBorder = isCurrent
                            ? mode === 'dark'
                              ? pDna.accent.accentDark
                              : pDna.accent.accentLight
                            : mode === 'dark'
                              ? pAtm.dark.line
                              : pAtm.light.line;

                          return (
                            <button
                              key={preset.id}
                              type="button"
                              role="radio"
                              aria-checked={isCurrent}
                              className={`mh-preset-tile ${isCurrent ? 'is-active' : ''}`}
                              style={{
                                borderRadius: tileRadius,
                                backgroundColor: tileBg,
                                color: tileInk,
                                borderColor: tileBorder,
                              }}
                              onClick={() => setThemeState(preset.state)}
                            >
                              <span
                                className="mh-preset-cap"
                                aria-hidden="true"
                                style={{
                                  borderRadius: chipRadius,
                                  backgroundColor: pDna.accent.accentLight,
                                  backgroundImage: pDna.accent.buttonGradient,
                                  boxShadow: lipShadow,
                                }}
                              />
                              <span
                                className="mh-preset-tile-name"
                                style={{
                                  fontFamily: `"${pSeed.headingFont}", var(--font-family-heading), sans-serif`,
                                }}
                              >
                                {preset.name}
                              </span>
                              {isCurrent && (
                                <span className="mh-preset-tile-check" aria-hidden="true">
                                  <Check size={12} />
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>

                      <div className="mh-preset-active-bar">
                        <div className="mh-preset-active-copy">
                          <strong className="mh-preset-active-title">
                            {activePreset
                              ? activePreset.name
                              : isId
                                ? 'Tema Kustom'
                                : 'Custom Theme'}
                          </strong>
                          <span className="mh-preset-active-sep" aria-hidden="true">
                            ·
                          </span>
                          <span className="mh-preset-active-desc">
                            {activePreset
                              ? isId
                                ? activePreset.taglineId ?? activePreset.taglineEn
                                : activePreset.taglineEn
                              : isId
                                ? `${dna.atmosphere.name} berpadu aksen ${dna.accent.name}`
                                : `${dna.atmosphere.name} paired with ${dna.accent.name} accent`}
                          </span>
                          <span className="mh-preset-active-font">{activeFontSummary}</span>
                        </div>
                        <Button
                          variant="secondary"
                          size="sm"
                          label={isId ? 'Racik di Theme Editor' : 'Open Theme Editor'}
                          icon={<SlidersHorizontal size={14} />}
                          onClick={() => setEditorOpen(true)}
                        />
                      </div>
                    </div>
                  </Stack>
                </section>

                {/* Beat 2: 2.5D Kinetic Transformation Diorama + Clean Distillation Spine */}
                <OverviewManifesto
                  lang={lang}
                  dna={dna}
                  mode={mode}
                  activePresetName={activePreset?.name}
                  presetCount={builtInPresets.length}
                  uxChapterCount={UX_CHAPTER_COUNT}
                  onNavigateTab={setActiveTab}
                  onOpenStory={() => openCreatorModal('how')}
                />

                {/* Beat 3: 3-Door Guided 30-Second Quickstart */}
                <Card elevation="low" className="mh-quickstart-card">
                  <Stack gap={3}>
                    <Stack gap={1}>
                      <HStack hAlign="between" vAlign="center" wrap="wrap" gap={2}>
                        <Heading level={2}>{copy.overview.installTitle}</Heading>
                        <Badge
                          variant="teal"
                          label={
                            isId
                              ? `Tema Aktif · ${atmosphereName} × ${accentName}`
                              : `Active Theme · ${atmosphereName} × ${accentName}`
                          }
                        />
                      </HStack>
                      <Text color="secondary">{copy.overview.installSub}</Text>
                    </Stack>

                    <ChoiceTiles
                      label={copy.overview.qsDoorsLabel}
                      isLabelHidden
                      columns={3}
                      density="compact"
                      className="mh-qs-doors"
                      value={quickstartTab}
                      onChange={handleQuickstartDoorChange}
                      options={[
                        {
                          value: 'ai',
                          label: copy.overview.doorAiTitle,
                          badge: copy.overview.doorAiBadge,
                          description: copy.overview.doorAiWhen,
                          visual: (
                            <VisualTile>
                              <rect
                                x="6"
                                y="8"
                                width="28"
                                height="22"
                                rx="6"
                                fill="currentColor"
                                opacity="0.22"
                                stroke="currentColor"
                                strokeWidth="1.4"
                              />
                              <path
                                d="M12 16h14M12 21h9"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                              />
                              <rect
                                x="40"
                                y="6"
                                width="42"
                                height="32"
                                rx="5"
                                fill="currentColor"
                                opacity="0.11"
                                stroke="currentColor"
                                strokeWidth="1.4"
                              />
                              <rect
                                x="46"
                                y="13"
                                width="30"
                                height="8"
                                rx="2.5"
                                fill="currentColor"
                                opacity="0.26"
                              />
                              <rect
                                x="46"
                                y="25"
                                width="18"
                                height="7"
                                rx="2.5"
                                fill="currentColor"
                                opacity="0.18"
                              />
                            </VisualTile>
                          ),
                        },
                        {
                          value: 'html',
                          label: copy.overview.doorHtmlTitle,
                          badge: copy.overview.doorHtmlBadge,
                          description: copy.overview.doorHtmlWhen,
                          visual: (
                            <VisualTile>
                              <rect
                                x="8"
                                y="6"
                                width="72"
                                height="32"
                                rx="5"
                                fill="currentColor"
                                opacity="0.11"
                                stroke="currentColor"
                                strokeWidth="1.4"
                              />
                              <path
                                d="M8 14h72"
                                stroke="currentColor"
                                strokeWidth="1.2"
                                opacity="0.55"
                              />
                              <rect
                                x="14"
                                y="19"
                                width="26"
                                height="13"
                                rx="3"
                                fill="currentColor"
                                opacity="0.24"
                                stroke="currentColor"
                                strokeWidth="1.2"
                              />
                              <rect
                                x="45"
                                y="19"
                                width="29"
                                height="5.5"
                                rx="2"
                                fill="currentColor"
                                opacity="0.18"
                              />
                              <rect
                                x="45"
                                y="27"
                                width="21"
                                height="5"
                                rx="2"
                                fill="currentColor"
                                opacity="0.28"
                              />
                            </VisualTile>
                          ),
                        },
                        {
                          value: 'react',
                          label: copy.overview.doorReactTitle,
                          badge: copy.overview.doorReactBadge,
                          description: copy.overview.doorReactWhen,
                          visual: (
                            <VisualTile>
                              <rect
                                x="8"
                                y="6"
                                width="20"
                                height="32"
                                rx="4"
                                fill="currentColor"
                                opacity="0.22"
                                stroke="currentColor"
                                strokeWidth="1.4"
                              />
                              <rect
                                x="33"
                                y="6"
                                width="47"
                                height="14"
                                rx="4"
                                fill="currentColor"
                                opacity="0.14"
                                stroke="currentColor"
                                strokeWidth="1.4"
                              />
                              <rect
                                x="33"
                                y="24"
                                width="21"
                                height="14"
                                rx="3.5"
                                fill="currentColor"
                                opacity="0.24"
                                stroke="currentColor"
                                strokeWidth="1.3"
                              />
                              <rect
                                x="59"
                                y="24"
                                width="21"
                                height="14"
                                rx="3.5"
                                fill="currentColor"
                                opacity="0.14"
                                stroke="currentColor"
                                strokeWidth="1.3"
                              />
                            </VisualTile>
                          ),
                        },
                      ]}
                    />

                    {quickstartTab === 'ai' && (
                      <div className="mh-quickstart-body">
                        <ol className="mh-qs-steps">
                          <li className="mh-qs-step">
                            <span className="mh-qs-step-num" aria-hidden="true">1</span>
                            <span>{copy.overview.cardAiStep1}</span>
                          </li>
                          <li className="mh-qs-step">
                            <span className="mh-qs-step-num" aria-hidden="true">2</span>
                            <span>{copy.overview.cardAiStep2}</span>
                          </li>
                          <li className="mh-qs-step">
                            <span className="mh-qs-step-num" aria-hidden="true">3</span>
                            <span>{copy.overview.cardAiStep3}</span>
                          </li>
                        </ol>

                        <div className="mh-qs-actions">
                          <Button
                            variant="primary"
                            size="sm"
                            label={copy.overview.cardAiZipBtn}
                            icon={
                              qsFeedback === 'zip-ai' ? (
                                <Check size={14} />
                              ) : (
                                <Download size={14} />
                              )
                            }
                            onClick={() => void handleDownloadPortableKitZip('ai')}
                          />
                          <SplitButton
                            variant="secondary"
                            size="sm"
                            label={copy.overview.cardAiPromptBtn}
                            menuLabel={copy.overview.cardAiMoreLabel}
                            icon={
                              qsFeedback === 'prompt' ? (
                                <Check size={14} />
                              ) : (
                                <Copy size={14} />
                              )
                            }
                            onAction={() => void handleCopyChatAiPrompt()}
                            items={aiSplitItems}
                            onSelectItem={id => {
                              if (id === 'offline') void handleCopyOfflineAiKit();
                              if (id === 'react-cdn') void handleCopyAiKit();
                            }}
                          />
                        </div>

                        <div className="mh-qs-manifest">
                          <div className="mh-qs-manifest-head">
                            <span className="mh-qs-manifest-title">
                              {copy.overview.manifestTitle}
                            </span>
                            <span className="mh-qs-manifest-meta">
                              {atmosphereName} · {accentName}
                            </span>
                          </div>
                          <ul className="mh-qs-manifest-list">
                            <li className="mh-qs-manifest-row">
                              <code>PROMPT-CHAT-AI.md</code>
                              <span>{copy.overview.manifestPromptDesc}</span>
                            </li>
                            <li className="mh-qs-manifest-row">
                              <code>examples/reference-single-file.html</code>
                              <span>{copy.overview.manifestRefDesc}</span>
                            </li>
                            <li className="mh-qs-manifest-row">
                              <code>mehan/mehan-theme.css</code>
                              <span>{copy.overview.manifestCssDesc}</span>
                            </li>
                            <li className="mh-qs-manifest-row">
                              <code>mehan/mehan-portable.min.js</code>
                              <span>{copy.overview.manifestJsDesc}</span>
                            </li>
                            <li className="mh-qs-manifest-row">
                              <code>.agents/rules/mehan-design-system.md</code>
                              <span>{copy.overview.manifestRulesDesc}</span>
                            </li>
                          </ul>
                        </div>
                      </div>
                    )}

                    {quickstartTab === 'html' && (
                      <div className="mh-quickstart-body">
                        <ol className="mh-qs-steps">
                          <li className="mh-qs-step">
                            <span className="mh-qs-step-num" aria-hidden="true">1</span>
                            <span>{copy.overview.cardHtmlStep1}</span>
                          </li>
                          <li className="mh-qs-step">
                            <span className="mh-qs-step-num" aria-hidden="true">2</span>
                            <span>{copy.overview.cardHtmlStep2}</span>
                          </li>
                          <li className="mh-qs-step">
                            <span className="mh-qs-step-num" aria-hidden="true">3</span>
                            <span>{copy.overview.cardHtmlStep3}</span>
                          </li>
                        </ol>

                        <div className="mh-qs-actions">
                          <Button
                            variant="primary"
                            size="sm"
                            label={copy.overview.cardHtmlZipBtn}
                            icon={
                              qsFeedback === 'zip-html' ? (
                                <Check size={14} />
                              ) : (
                                <Download size={14} />
                              )
                            }
                            onClick={() => void handleDownloadPortableKitZip('html')}
                          />
                          <SplitButton
                            variant="secondary"
                            size="sm"
                            label={copy.overview.cardHtmlNpxBtn}
                            menuLabel={copy.overview.cardHtmlMoreLabel}
                            icon={
                              qsFeedback === 'npx' ? (
                                <Check size={14} />
                              ) : (
                                <Terminal size={14} />
                              )
                            }
                            onAction={() => void handleCopyPortableNpx()}
                            items={htmlSplitItems}
                            onSelectItem={id => {
                              if (id === 'doctor') void handleCopyPortableDoctor();
                              if (id === 'w3c') handleDownloadW3cTokens();
                            }}
                          />
                        </div>

                        <CodeBlock
                          code={[
                            copy.overview.htmlCodeCommentInit,
                            portableNpxCmd,
                            '',
                            copy.overview.htmlCodeCommentDoctor,
                            portableDoctorCmd,
                          ].join('\n')}
                          language="bash"
                          title={copy.overview.htmlCodeTitle}
                          hasCopyButton
                          width="100%"
                          isWrapped
                        />
                      </div>
                    )}

                    {quickstartTab === 'react' && (
                      <div className="mh-quickstart-body">
                        <ol className="mh-qs-steps">
                          <li className="mh-qs-step">
                            <span className="mh-qs-step-num" aria-hidden="true">1</span>
                            <span>{copy.overview.cardReactStep1}</span>
                          </li>
                          <li className="mh-qs-step">
                            <span className="mh-qs-step-num" aria-hidden="true">2</span>
                            <span>{copy.overview.cardReactStep2}</span>
                          </li>
                          <li className="mh-qs-step">
                            <span className="mh-qs-step-num" aria-hidden="true">3</span>
                            <span>{copy.overview.cardReactStep3}</span>
                          </li>
                        </ol>

                        <div className="mh-qs-actions is-split">
                          <HStack gap={2} wrap="wrap" vAlign="center">
                            <SegmentedControl
                              label={copy.overview.cssLabel}
                              size="sm"
                              value={cssMode}
                              onChange={v => setCssMode(v as InstallCssMode)}
                            >
                              <SegmentedControlItem
                                value="plain"
                                label={copy.overview.cssPlain}
                              />
                              <SegmentedControlItem
                                value="tailwind"
                                label={copy.overview.cssTailwind}
                              />
                            </SegmentedControl>
                            {overrideCount > 0 && (
                              <Badge
                                variant="info"
                                label={
                                  isId
                                    ? `+${overrideCount} kustomisasi Theme Editor ikut tersalin`
                                    : `+${overrideCount} Theme Editor override(s) included`
                                }
                              />
                            )}
                          </HStack>

                          <HStack gap={2} wrap="wrap">
                            <Button
                              variant="primary"
                              size="sm"
                              label={copy.overview.cardReactAgentBtn}
                              icon={
                                qsFeedback === 'react-agent' ? (
                                  <Check size={14} />
                                ) : (
                                  <Copy size={14} />
                                )
                              }
                              onClick={async () => {
                                const copied = await copyText(agentSetupPrompt);
                                if (!copied) {
                                  showToast({
                                    type: 'info',
                                    body: copy.overview.clipboardFallbackManual,
                                  });
                                  return;
                                }
                                flashQsFeedback('react-agent');
                                showToast({
                                  type: 'info',
                                  body: isId
                                    ? 'Prompt AI IDE disalin ke clipboard.'
                                    : 'Copied AI IDE Setup Prompt to clipboard.',
                                });
                              }}
                            />
                            <Button
                              variant="secondary"
                              size="sm"
                              label={copy.overview.cardReactCmdBtn}
                              icon={
                                qsFeedback === 'react-cli' ? (
                                  <Check size={14} />
                                ) : (
                                  <Terminal size={14} />
                                )
                              }
                              onClick={async () => {
                                const copied = await copyText(
                                  reactSnippets.installCmd,
                                );
                                if (!copied) {
                                  showToast({
                                    type: 'info',
                                    body: copy.overview.clipboardFallbackCode,
                                  });
                                  return;
                                }
                                flashQsFeedback('react-cli');
                                showToast({
                                  type: 'info',
                                  body: isId
                                    ? 'Perintah CLI disalin.'
                                    : 'Copied CLI install commands.',
                                });
                              }}
                            />
                          </HStack>
                        </div>

                        <CodeBlock
                          code={`${reactSnippets.installCmd}\n\n${reactSnippets.cssCode}`}
                          language="bash"
                          title={
                            cssMode === 'tailwind'
                              ? copy.overview.reactCodeTitleTailwind
                              : copy.overview.reactCodeTitlePlain
                          }
                          hasCopyButton
                          width="100%"
                          isWrapped
                        />
                      </div>
                    )}
                  </Stack>
                </Card>
              </Stack>
            </div>
          )}

          {activeTab === 'components' && (
            <ComponentsCatalogView
              lang={lang}
              copy={copy}
              searchInputRef={catalogSearchRef}
              focusSpecimenId={pendingSpecimen}
              onFocusSpecimenHandled={clearPendingSpecimen}
            />
          )}

          {activeTab === 'templates' && (
            <TemplatesView lang={lang} copy={copy} />
          )}

          {activeTab === 'ux' && (
            <UxCopyView
              lang={lang}
              copy={copy}
              onOpenConfirmDemo={() => setConfirmOpen(true)}
            />
          )}

          {activeTab === 'maintain' && (
            <MaintainView
              lang={lang}
              copy={copy}
              themeState={themeState}
              dna={dna}
            />
          )}
        </main>

        <DockedThemeEditor
          isOpen={editorOpen}
          onClose={() => setEditorOpen(false)}
          lang={lang}
          mode={mode}
          themeState={themeState}
          setThemeState={setThemeState}
          canUndo={canUndo}
          canRedo={canRedo}
          onUndo={onUndo}
          onRedo={onRedo}
          effectiveTokens={effectiveTokens}
          baseComponents={baseComponents}
          dna={dna}
          presets={presets}
          setPresets={setPresets}
        />
      </div>

      {/* Studio Info, Architecture & Creator Modal */}
      <StudioInfoDialog
        isOpen={infoOpen}
        onOpenChange={setInfoOpen}
        tab={infoTab}
        onTabChange={setInfoTab}
        lang={lang}
        presetCount={builtInPresets.length}
        uxChapterCount={UX_CHAPTER_COUNT}
      />

      {/* Named Destructive Consequence ConfirmDialog Demo */}
      <ConfirmDialog
        isOpen={confirmOpen}
        onOpenChange={setConfirmOpen}
        kind="delete"
        title={
          isId
            ? 'Hapus kunci API "prod-gateway"?'
            : 'Delete API key "prod-gateway"?'
        }
        description={
          isId
            ? 'Layanan yang masih memakai kunci ini akan langsung ditolak. Tindakan ini tidak dapat dibatalkan.'
            : 'Services authenticating with this key will immediately stop working. This action cannot be undone.'
        }
        actionLabel={isId ? 'Hapus kunci API' : 'Delete API key'}
        cancelLabel={isId ? 'Batal' : 'Cancel'}
        onAction={() => {
          setConfirmOpen(false);
          showToast({
            type: 'info',
            body: isId
              ? 'Demo selesai — tidak ada data yang dihapus.'
              : 'Demo complete — nothing was deleted.',
          });
        }}
      />

      <ShortcutSheet
        isOpen={shortcutsOpen}
        onOpenChange={setShortcutsOpen}
        title={isId ? 'Pintasan keyboard Studio' : 'Studio keyboard shortcuts'}
        searchPlaceholder={isId ? 'Saring pintasan…' : 'Filter shortcuts…'}
      />
    </div>
  );
}

export function App() {
  const initial = useMemo(() => loadPersistedStudioState(), []);
  const [lang, setLang] = useState<StudioLang>(initial.lang);
  const [mode, setMode] = useState<'light' | 'dark'>(initial.mode);
  const [editorOpen, setEditorOpen] = useState<boolean>(initial.editorOpen);
  const historyStore = useMemo(
    () =>
      createHistoryStore<FullThemeEditorState>(initial.themeState, {
        limit: 60,
        coalesceMs: 650,
      }),
    [initial],
  );
  const {
    present: themeState,
    canUndo,
    canRedo,
  } = useHistoryStore(historyStore);
  const [presets, setPresets] = useState<NamedStudioPreset[]>(initial.presets);

  useEffect(() => {
    savePersistedStudioState({lang, mode, editorOpen, themeState, presets});
  }, [lang, mode, editorOpen, themeState, presets]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dataset.theme = mode;
    document.documentElement.style.colorScheme = mode;
  }, [lang, mode]);

  const {theme: liveTheme, effectiveTokens, baseComponents} = useMemo(
    () => composeStudioTheme(themeState),
    [themeState],
  );

  return (
    <Theme theme={liveTheme} mode={mode}>
      <LayerProvider>
        <StudioInner
          lang={lang}
          setLang={setLang}
          mode={mode}
          setMode={setMode}
          editorOpen={editorOpen}
          setEditorOpen={setEditorOpen}
          themeState={themeState}
          setThemeState={historyStore.set}
          canUndo={canUndo}
          canRedo={canRedo}
          onUndo={() => {
            historyStore.undo();
          }}
          onRedo={() => {
            historyStore.redo();
          }}
          effectiveTokens={effectiveTokens}
          baseComponents={baseComponents}
          presets={presets}
          setPresets={setPresets}
          liveTheme={liveTheme}
        />
      </LayerProvider>
    </Theme>
  );
}
