import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Cpu,
  FileText,
  Globe,
  Mic,
  Moon,
  ShieldCheck,
  SpellCheck,
  Sun,
} from 'lucide-react';
import type {
  ModelTokenUsageMap,
  OpenRouterModel,
  TranslationResult,
  WorkspaceView,
} from '../types/translation';
import { LegalModal, type LegalDocType } from './LegalModal';
import { GuideModal } from './GuideModal';
import { ModelSelector } from './ModelSelector';
import { TranslatorWorkspace } from './TranslatorWorkspace';
import { WorkflowArchitectureDiagram } from './WorkflowArchitectureDiagram';

interface LandingPageProps {
  theme: 'light' | 'dark';
  onThemeChange: (theme: 'light' | 'dark') => void;
  onOpenWorkspace: (initialView?: WorkspaceView) => void;
  models: OpenRouterModel[];
  selectedModel: string;
  onModelChange: (modelId: string) => void;
  sourceText: string;
  onSourceTextChange: (text: string) => void;
  sourceLang: string;
  targetLang: string;
  recentSourceLangs: string[];
  recentTargetLangs: string[];
  onSourceLangChange: (code: string) => void;
  onTargetLangChange: (code: string) => void;
  onSwapLanguages: () => void;
  autoTranslate: boolean;
  onAutoTranslateChange: (enabled: boolean) => void;
  result: TranslationResult | null;
  isTranslating: boolean;
  isFixing: boolean;
  fixNotice: {
    summary: string;
    changed: boolean;
    previousText: string | null;
    isError?: boolean;
  } | null;
  onFixSentence: () => void;
  onUndoFix: () => void;
  onDismissFixNotice: () => void;
  error: { message: string; code?: string } | null;
  onTranslate: () => void;
  onClearAll: () => void;
  onLoadDemoSnippet: (snippet: {
    sourceLang: string;
    targetLang: string;
    text: string;
  }) => void;
  isCurrentSaved: boolean;
  onToggleSaveCurrent: () => void;
  serverConfigured: boolean | null;
  onRecheckServer: () => void;
  onRequestOpenRouterKey?: () => void;
  activeModel: OpenRouterModel | undefined;
  modelTokenUsageMap: ModelTokenUsageMap;
  onResetModelTokens: (modelId: string) => void;
}

interface CircularNode {
  id: string;
  step: string;
  title: string;
  shortTag: string;
  detail: string;
  metric: string;
  icon: typeof Globe;
}

const CIRCULAR_NODES: CircularNode[] = [
  {
    id: 'languages',
    step: '01',
    title: '42 Languages',
    shortTag: 'Auto-detect & RTL',
    detail:
      'Searchable source and target pickers covering 42 languages—including Hindi, Hinglish, and right-to-left Arabic, Urdu, Hebrew, and Persian scripts with phonetic pronunciation.',
    metric: '42 locales · RTL ready',
    icon: Globe,
  },
  {
    id: 'fix',
    step: '02',
    title: 'One-Click Fix',
    shortTag: 'Grammar & Spelling',
    detail:
      'Clean up typos, broken syntax, and run-on phrasing in the original language right beside dictation—with instant one-click Undo whenever you want your original draft back.',
    metric: 'Inline undo · Same language',
    icon: SpellCheck,
  },
  {
    id: 'models',
    step: '03',
    title: 'Free Routing',
    shortTag: 'Zero-Cost Models',
    detail:
      'Dynamically syncs verified zero-cost OpenRouter text models and automatically retries via openrouter/free if an upstream model rate-limits or goes offline.',
    metric: '$0 models · Auto failover',
    icon: Cpu,
  },
  {
    id: 'voice',
    step: '04',
    title: 'Voice & Audio',
    shortTag: 'Dictate & Listen',
    detail:
      'Speak directly into the source pane using browser speech recognition and listen to natural translated output playback in the target locale.',
    metric: 'Speech-to-text · TTS out',
    icon: Mic,
  },
  {
    id: 'files',
    step: '05',
    title: 'File Import',
    shortTag: '.txt .md .csv .srt',
    detail:
      'Load plain-text documents, subtitle files, or markdown drafts up to 15,000 characters directly into the editor and export finished translations as .txt.',
    metric: 'Up to 15,000 chars',
    icon: FileText,
  },
  {
    id: 'vault',
    step: '06',
    title: 'Local Vault',
    shortTag: 'History & CSV',
    detail:
      'Every run is indexed privately in your browser with instant keyword search, target-language filtering, phrasebook bookmarks, and one-click CSV export.',
    metric: 'Browser-local · CSV export',
    icon: Bookmark,
  },
];

const ADVANTAGES = [
  {
    num: '01.',
    title: 'Zero subscription cost with auto failover',
    body: 'Syncs OpenRouter’s live free model catalog every ten minutes and falls back to openrouter/free whenever an upstream provider throttles.',
    meta: 'Live catalog · Auto retry',
  },
  {
    num: '02.',
    title: 'Server-side credential isolation',
    body: 'Your OpenRouter key never leaves the server environment. Every request passes through validated Express proxy routes with per-IP rate limiting.',
    meta: 'Zero client secrets',
  },
  {
    num: '03.',
    title: 'Fix grammar before you translate',
    body: 'Repair spelling, punctuation, and broken sentence structure in one click—with instant Undo—so downstream translations stay sharp and accurate.',
    meta: 'Pre-translation clarity',
  },
  {
    num: '04.',
    title: 'Native script, RTL & pronunciation',
    body: 'Automatic right-to-left rendering for Arabic, Urdu, Hebrew, and Persian alongside phonetic transliteration and native audio playback.',
    meta: '42 languages · RTL ready',
  },
  {
    num: '05.',
    title: 'Private browser-local phrasebook',
    body: 'Translation history and saved phrases stay strictly inside your browser storage—searchable by keyword or language with one-click CSV export.',
    meta: 'Local-first archive',
  },
  {
    num: '06.',
    title: 'Keyboard-first dual-pane speed',
    body: 'Press Ctrl + Enter to translate immediately, navigate searchable language pickers with arrow keys, and switch seamlessly between Daylight and Twilight Dark.',
    meta: 'Ctrl + Enter · Fast UI',
  },
];

const DEMO_SNIPPETS: Array<{
  label: string;
  sourceLang: string;
  targetLang: string;
  text: string;
}> = [
  {
    label: 'Product update (EN → HI)',
    sourceLang: 'en',
    targetLang: 'hi',
    text: 'We have upgraded our translation studio to support one-click grammar repair and live free OpenRouter routing across 42 languages.',
  },
  {
    label: 'Fix broken English',
    sourceLang: 'en',
    targetLang: 'es',
    text: 'i wants to send this report tommorow becoz team need review it before launch.',
  },
  {
    label: 'Hindi to English (HI → EN)',
    sourceLang: 'hi',
    targetLang: 'en',
    text: 'हमारी टीम ने नए डिज़ाइन की समीक्षा पूरी कर ली है और कल सुबह तक अंतिम संस्करण साझा करेगी।',
  },
];

export function LandingPage({
  theme,
  onThemeChange,
  onOpenWorkspace,
  models,
  selectedModel,
  onModelChange,
  sourceText,
  onSourceTextChange,
  sourceLang,
  targetLang,
  recentSourceLangs,
  recentTargetLangs,
  onSourceLangChange,
  onTargetLangChange,
  onSwapLanguages,
  autoTranslate,
  onAutoTranslateChange,
  result,
  isTranslating,
  isFixing,
  fixNotice,
  onFixSentence,
  onUndoFix,
  onDismissFixNotice,
  error,
  onTranslate,
  onClearAll,
  onLoadDemoSnippet,
  isCurrentSaved,
  onToggleSaveCurrent,
  serverConfigured,
  onRecheckServer,
  onRequestOpenRouterKey,
  activeModel,
  modelTokenUsageMap,
  onResetModelTokens,
}: LandingPageProps) {
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [activeAdvantageIdx, setActiveAdvantageIdx] = useState<number>(0);
  const [advantageScrollRatio, setAdvantageScrollRatio] = useState<number>(0);
  const [legalDoc, setLegalDoc] = useState<LegalDocType | null>(null);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const advantagesTrackRef = useRef<HTMLDivElement>(null);

  // Smooth scroll-driven single-card showcase for the "Built for accuracy" section.
  // Uses equal 1/N scroll zones + discrete index switching so cards NEVER get stuck
  // half-faded between frames and always glide smoothly via cubic-bezier transitions.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let rafId = 0;
    const stickyTop = 76;

    const updateProgress = () => {
      const track = advantagesTrackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - (window.innerHeight - stickyTop));
      const raw = (stickyTop - rect.top) / scrollable;
      const clamped = Math.min(1, Math.max(0, raw));
      const nextIdx = Math.min(
        ADVANTAGES.length - 1,
        Math.floor(clamped * ADVANTAGES.length)
      );
      setAdvantageScrollRatio(clamped);
      setActiveAdvantageIdx((prev) => (prev === nextIdx ? prev : nextIdx));
    };

    const handleScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        updateProgress();
      });
    };

    updateProgress();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const scrollToAdvantageCard = (index: number) => {
    const clampedIdx = Math.min(ADVANTAGES.length - 1, Math.max(0, index));
    const track = advantagesTrackRef.current;
    if (!track) {
      setActiveAdvantageIdx(clampedIdx);
      return;
    }
    const stickyTop = 76;
    const trackTop = track.getBoundingClientRect().top + window.scrollY - stickyTop;
    const scrollable = Math.max(1, track.offsetHeight - (window.innerHeight - stickyTop));
    const ratio =
      clampedIdx === 0
        ? 0.02
        : clampedIdx === ADVANTAGES.length - 1
          ? 0.98
          : (clampedIdx + 0.5) / ADVANTAGES.length;
    window.scrollTo({
      top: trackTop + ratio * scrollable,
      behavior: 'smooth',
    });
  };

  const handleLoadDemoSnippet = (snippet: (typeof DEMO_SNIPPETS)[number]) => {
    onLoadDemoSnippet({
      sourceLang: snippet.sourceLang,
      targetLang: snippet.targetLang,
      text: snippet.text,
    });
  };

  return (
    <div className="min-h-screen w-full flex flex-col bg-[#FAF7F6] dark:bg-transparent text-[#161E2F] dark:text-[#FFF8F5]">
      {/* Curvy Floating 3-Zone Sticky Header */}
      <div className="sticky top-3 z-40 w-full px-4 sm:px-8 lg:px-14 pointer-events-none">
        <header className="pointer-events-auto max-w-[1360px] mx-auto h-14 sm:h-15 rounded-full border border-[#E4DDDC] dark:border-[#384358] bg-white/92 dark:bg-[#242F49]/90 backdrop-blur-md shadow-[0_8px_28px_-12px_rgba(22,30,47,0.16)] dark:shadow-[0_14px_34px_-12px_rgba(0,0,0,0.6)] px-4 sm:px-6 flex items-center justify-between gap-6">
          {/* Zone 1: Single clean brand wordmark */}
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B51A2B] dark:focus-visible:ring-[#FFA586] rounded-full"
          >
            <span
              aria-hidden="true"
              className="w-7 h-7 rounded-full bg-[#161E2F] dark:bg-[#FFA586] text-[#FFF8F5] dark:text-[#161E2F] flex items-center justify-center font-display text-[11px] font-bold tracking-tight shrink-0"
            >
              TF
            </span>
            <span className="font-display text-[15px] sm:text-[16px] font-bold tracking-tight text-[#161E2F] dark:text-[#FFF8F5]">
              TransFlowstudio
            </span>
          </a>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#384358] dark:text-[#C8D0DF]"
          >
            <a
              href="#demo"
              className="hover:text-[#B51A2B] dark:hover:text-[#FFA586] transition-colors whitespace-nowrap shrink-0"
            >
              Demo
            </a>
            <a
              href="#ecosystem"
              className="hover:text-[#B51A2B] dark:hover:text-[#FFA586] transition-colors whitespace-nowrap shrink-0"
            >
              Capabilities
            </a>
            <a
              href="#workflow"
              className="hover:text-[#B51A2B] dark:hover:text-[#FFA586] transition-colors whitespace-nowrap shrink-0"
            >
              Workflow
            </a>
            <a
              href="#advantages"
              className="hover:text-[#B51A2B] dark:hover:text-[#FFA586] transition-colors whitespace-nowrap shrink-0"
            >
              Advantages
            </a>
            <a
              href="#about"
              className="hover:text-[#B51A2B] dark:hover:text-[#FFA586] transition-colors whitespace-nowrap shrink-0"
            >
              About
            </a>
            <button
              type="button"
              onClick={() => setIsGuideOpen(true)}
              className="hover:text-[#B51A2B] dark:hover:text-[#FFA586] transition-colors whitespace-nowrap shrink-0 bg-transparent border-0 cursor-pointer p-0 text-inherit font-inherit text-sm font-medium"
            >
              Guide
            </button>
          </nav>

          {/* Zone 3: Theme switch + primary CTA action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onThemeChange(theme === 'dark' ? 'light' : 'dark')}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to Light mode' : 'Switch to Dark mode'}
              className="h-9 px-3 rounded-full border border-[#E4DDDC] dark:border-[#384358] bg-[#FAF7F6] dark:bg-[#161E2F] hover:bg-[#FFF3EE] dark:hover:bg-[#541A2E] text-[#161E2F] dark:text-[#FFF8F5] inline-flex items-center justify-center gap-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B51A2B] dark:focus-visible:ring-[#FFA586]"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-[#FFA586]" />
                  <span className="hidden sm:inline">Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-[#B51A2B]" />
                  <span className="hidden sm:inline">Dark</span>
                </>
              )}
            </button>

            <div className="relative group">
              <button
                type="button"
                onClick={() => onOpenWorkspace('translator')}
                aria-label="Open Workspace"
                title="Open Workspace"
                className="w-9 h-9 inline-flex items-center justify-center rounded-full bg-[#B51A2B] hover:bg-[#541A2E] dark:bg-[#B51A2B] dark:hover:bg-[#991524] text-[#FFF8F5] transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#B51A2B] dark:focus-visible:ring-offset-[#242F49]"
              >
                <ArrowUpRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
              <span
                role="tooltip"
                className="pointer-events-none absolute right-0 top-full mt-2 px-2.5 py-1 rounded-md bg-[#161E2F] dark:bg-[#242F49] border border-[#384358] text-[#FFF8F5] text-[11px] font-medium whitespace-nowrap opacity-0 translate-y-0.5 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-150 shadow-md"
              >
                Open Workspace
              </span>
            </div>
          </div>
        </header>
      </div>

      <main id="top" className="flex-1 w-full">
        {/* SECTION 1: Hero + Slightly Inset Full-Size Live Workspace Demo */}
        <section className="w-full pt-12 sm:pt-18 pb-16 sm:pb-24 px-5 sm:px-8 lg:px-14">
          <div className="max-w-[1360px] mx-auto">
            {/* Hero Editorial Intro */}
            <div className="max-w-4xl mx-auto text-center space-y-5">
              <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#B51A2B] dark:text-[#FFA586]">
                <span>42 Languages</span>
                <span aria-hidden="true" className="opacity-50">·</span>
                <span>Free OpenRouter Routing</span>
                <span aria-hidden="true" className="opacity-50">·</span>
                <span>One-Click Sentence Repair</span>
              </div>

              <h1
                className="font-display text-[clamp(2.35rem,4.8vw,4.15rem)] font-bold leading-[1.07] tracking-[-0.03em] text-[#161E2F] dark:text-[#FFF8F5]"
                style={{ textWrap: 'balance' }}
              >
                Precision translation engineered for real work.
              </h1>

              <p className="text-base sm:text-[17px] leading-[1.65] text-[#384358] dark:text-[#C8D0DF] max-w-2xl mx-auto">
                Translate across 42 languages, fix grammar and spelling before you send, and
                route requests through live free OpenRouter models inside a calm dual-pane studio.
              </p>

              <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => onOpenWorkspace('translator')}
                  className="h-11 px-6 inline-flex items-center justify-center gap-2 rounded-full bg-[#B51A2B] hover:bg-[#541A2E] dark:bg-[#B51A2B] dark:hover:bg-[#991524] text-[#FFF8F5] text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#B51A2B] dark:focus-visible:ring-offset-[#161E2F]"
                >
                  <span>Open Workspace</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>

                <a
                  href="#workflow"
                  className="h-11 px-3 inline-flex items-center gap-1.5 text-sm font-medium text-[#384358] hover:text-[#B51A2B] dark:text-[#C8D0DF] dark:hover:text-[#FFA586] transition-colors whitespace-nowrap"
                >
                  <span>See how it works</span>
                  <ArrowDown className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Interactive Live Studio Demo */}
            <div id="demo" className="mt-12 sm:mt-16 scroll-mt-24 space-y-3 w-full">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 px-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-[#384358] dark:text-[#C8D0DF]">
                    Interactive demo
                  </span>
                  <span aria-hidden="true" className="text-[#CFC8CA] dark:text-[#384358]">
                    ·
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {DEMO_SNIPPETS.map((snippet) => (
                      <button
                        key={snippet.label}
                        type="button"
                        onClick={() => handleLoadDemoSnippet(snippet)}
                        className="h-7 px-2.5 rounded-md border border-[#E4DDDC] dark:border-[#384358] bg-white dark:bg-[#242F49] text-xs text-[#384358] dark:text-[#C8D0DF] hover:text-[#B51A2B] dark:hover:text-[#FFA586] hover:border-[#B51A2B]/40 dark:hover:border-[#FFA586]/50 transition-colors whitespace-nowrap"
                      >
                        {snippet.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <ModelSelector
                    models={models}
                    value={selectedModel}
                    onChange={onModelChange}
                    tokenUsageMap={modelTokenUsageMap}
                  />

                  <button
                    type="button"
                    onClick={() => onOpenWorkspace('translator')}
                    className="h-9 px-4 rounded-lg bg-[#161E2F] hover:bg-[#242F49] dark:bg-[#FFA586] dark:hover:bg-[#FFB79D] text-[#FFF8F5] dark:text-[#161E2F] inline-flex items-center gap-1.5 text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    <span>Open Workspace</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Actual Working Translator Workbench */}
              <TranslatorWorkspace
                sourceText={sourceText}
                onSourceTextChange={onSourceTextChange}
                sourceLang={sourceLang}
                targetLang={targetLang}
                recentSourceLangs={recentSourceLangs}
                recentTargetLangs={recentTargetLangs}
                onSourceLangChange={onSourceLangChange}
                onTargetLangChange={onTargetLangChange}
                onSwapLanguages={onSwapLanguages}
                autoTranslate={autoTranslate}
                onAutoTranslateChange={onAutoTranslateChange}
                result={result}
                isTranslating={isTranslating}
                isFixing={isFixing}
                fixNotice={fixNotice}
                onFixSentence={onFixSentence}
                onUndoFix={onUndoFix}
                onDismissFixNotice={onDismissFixNotice}
                error={error}
                onTranslate={onTranslate}
                onClearAll={onClearAll}
                isCurrentSaved={isCurrentSaved}
                onToggleSaveCurrent={onToggleSaveCurrent}
                serverConfigured={serverConfigured}
                onRecheckServer={onRecheckServer}
                onRequestOpenRouterKey={onRequestOpenRouterKey}
                activeModel={activeModel}
                activeModelUsage={activeModel ? modelTokenUsageMap[activeModel.id] : undefined}
                onResetModelTokens={
                  activeModel ? () => onResetModelTokens(activeModel.id) : undefined
                }
              />
            </div>
          </div>
        </section>

        {/* SECTION 2: Vertically Connected Small Circular Cards with Alternating Left / Right Hover Info */}
        <section
          id="ecosystem"
          className="scroll-mt-20 w-full py-20 sm:py-28 px-5 sm:px-8 lg:px-14 border-t border-[#E4DDDC] dark:border-[#384358]"
        >
          <div className="max-w-[1360px] mx-auto">
            <div className="max-w-2xl mb-14 sm:mb-20">
              <p className="text-xs font-medium text-[#B51A2B] dark:text-[#FFA586] mb-2">
                Connected studio modules
              </p>
              <h2
                className="font-display text-2xl sm:text-4xl font-semibold tracking-tight text-[#161E2F] dark:text-[#FFF8F5]"
                style={{ textWrap: 'balance' }}
              >
                Every tool linked vertically into one continuous flow.
              </h2>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#384358] dark:text-[#C8D0DF]">
                Hover over any circular node along the spine to highlight its details on the
                alternating side.
              </p>
            </div>

            {/* Vertical Spine Timeline */}
            <div className="relative w-full max-w-[1240px] mx-auto">
              {/* Continuous Vertical Center Line (Desktop) */}
              <div
                aria-hidden="true"
                className="hidden md:block absolute left-1/2 top-14 bottom-14 w-[2px] -translate-x-1/2 bg-gradient-to-b from-[#384358]/30 via-[#B51A2B]/70 to-[#541A2E]/45 dark:from-[#384358] dark:via-[#FFA586]/80 dark:to-[#B51A2B]/70"
              />

              {/* Continuous Vertical Left Line (Mobile) */}
              <div
                aria-hidden="true"
                className="md:hidden absolute left-[52px] top-12 bottom-12 w-[2px] bg-[#E4DDDC] dark:bg-[#384358]"
              />

              <div className="space-y-10 md:space-y-12">
                {CIRCULAR_NODES.map((node, idx) => {
                  const Icon = node.icon;
                  const isInfoRight = idx % 2 === 0;
                  const isHovered = hoveredNodeId === node.id;

                  const infoCard = (
                    <div
                      className={`rounded-xl border p-5 sm:p-6 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        isHovered
                          ? 'border-[#B51A2B]/65 dark:border-[#FFA586]/75 bg-white dark:bg-[#242F49] shadow-[0_14px_34px_-12px_rgba(181,26,43,0.22)] dark:shadow-[0_16px_38px_-10px_rgba(84,26,46,0.55)] opacity-100 translate-x-0 scale-100'
                          : `border-[#E4DDDC] dark:border-[#384358] bg-white/82 dark:bg-[#242F49]/72 opacity-65 scale-[0.985] ${
                              isInfoRight ? 'md:-translate-x-2' : 'md:translate-x-2'
                            }`
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#384358] dark:text-[#C8D0DF] mb-2">
                        <span className="font-mono tabular-nums font-medium text-[#B51A2B] dark:text-[#FFA586]">
                          {node.step}
                        </span>
                        <span className="font-mono">{node.metric}</span>
                      </div>
                      <h3 className="font-display text-base sm:text-lg font-semibold text-[#161E2F] dark:text-[#FFF8F5]">
                        {node.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#384358] dark:text-[#C8D0DF]">
                        {node.detail}
                      </p>
                    </div>
                  );

                  return (
                    <div
                      key={node.id}
                      onMouseEnter={() => setHoveredNodeId(node.id)}
                      onMouseLeave={() => setHoveredNodeId(null)}
                      onFocus={() => setHoveredNodeId(node.id)}
                      onBlur={() => setHoveredNodeId(null)}
                      className="relative grid grid-cols-[104px_1fr] md:grid-cols-[1fr_auto_1fr] items-center gap-4 md:gap-0"
                    >
                      {/* Desktop Left Slot: Alternating Info (Odd rows) or Quiet Index */}
                      <div className="hidden md:flex items-center justify-end pr-0">
                        {!isInfoRight ? (
                          <div className="w-full max-w-[460px] flex items-center">
                            <div className="flex-1">{infoCard}</div>
                            <div
                              aria-hidden="true"
                              className={`w-10 lg:w-14 h-[2px] shrink-0 transition-colors duration-200 ${
                                isHovered
                                  ? 'bg-[#B51A2B] dark:bg-[#FFA586]'
                                  : 'bg-[#D6CED0] dark:bg-[#384358]'
                              }`}
                            />
                          </div>
                        ) : (
                          <div className="pr-10 text-right">
                            <span
                              className={`font-mono text-xs tabular-nums transition-colors duration-200 ${
                                isHovered
                                  ? 'text-[#B51A2B] dark:text-[#FFA586]'
                                  : 'text-[#6D7688] dark:text-[#8E9AB2]'
                              }`}
                            >
                              Step {node.step} · {node.shortTag}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Center Circular Node (Vertically Connected on the Spine) */}
                      <div className="relative z-10 flex items-center justify-center">
                        <button
                          type="button"
                          onClick={() =>
                            setHoveredNodeId((prev) => (prev === node.id ? null : node.id))
                          }
                          aria-label={`${node.title}: ${node.shortTag}`}
                          className={`w-[104px] h-[104px] md:w-[132px] md:h-[132px] rounded-full p-3 flex flex-col items-center justify-center text-center transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B51A2B] dark:focus-visible:ring-[#FFA586] ${
                            isHovered
                              ? 'scale-[1.07] bg-white dark:bg-[#541A2E] border-2 border-[#B51A2B] dark:border-[#FFA586] shadow-[0_14px_34px_-8px_rgba(181,26,43,0.3)] dark:shadow-[0_14px_38px_-8px_rgba(255,165,134,0.34)]'
                              : 'bg-white dark:bg-[#242F49] border-2 border-[#D6CED0] dark:border-[#384358] hover:border-[#B51A2B] dark:hover:border-[#FFA586]'
                          }`}
                        >
                          <Icon
                            className={`w-5 h-5 mb-1.5 transition-colors duration-200 ${
                              isHovered
                                ? 'text-[#B51A2B] dark:text-[#FFA586]'
                                : 'text-[#384358] dark:text-[#C8D0DF]'
                            }`}
                          />
                          <span className="font-display text-xs md:text-[13px] font-semibold leading-tight text-[#161E2F] dark:text-[#FFF8F5]">
                            {node.title}
                          </span>
                          <span className="mt-0.5 font-mono text-[10px] text-[#5A657A] dark:text-[#FFA586]/80">
                            {node.step}
                          </span>
                        </button>
                      </div>

                      {/* Desktop Right Slot (Even rows) & Mobile Info Slot */}
                      <div className="flex items-center justify-start">
                        <div className="md:hidden w-full">{infoCard}</div>

                        <div className="hidden md:flex items-center w-full">
                          {isInfoRight ? (
                            <div className="w-full max-w-[460px] flex items-center">
                              <div
                                aria-hidden="true"
                                className={`w-10 lg:w-14 h-[2px] shrink-0 transition-colors duration-200 ${
                                  isHovered
                                    ? 'bg-[#B51A2B] dark:bg-[#FFA586]'
                                    : 'bg-[#D6CED0] dark:bg-[#384358]'
                                }`}
                              />
                              <div className="flex-1">{infoCard}</div>
                            </div>
                          ) : (
                            <div className="pl-10 text-left">
                              <span
                                className={`font-mono text-xs tabular-nums transition-colors duration-200 ${
                                  isHovered
                                    ? 'text-[#B51A2B] dark:text-[#FFA586]'
                                    : 'text-[#6D7688] dark:text-[#8E9AB2]'
                                }`}
                              >
                                Step {node.step} · {node.shortTag}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: Visual SVG Workflow Architecture Diagram */}
        <section
          id="workflow"
          className="scroll-mt-20 w-full py-20 sm:py-28 px-5 sm:px-8 lg:px-14 border-t border-[#E4DDDC] dark:border-[#384358]"
        >
          <div className="max-w-[1360px] mx-auto">
            <div className="max-w-2xl mb-10 sm:mb-12">
              <p className="text-xs font-medium text-[#B51A2B] dark:text-[#FFA586] mb-2">
                System pipeline
              </p>
              <h2
                className="font-display text-2xl sm:text-4xl font-semibold tracking-tight text-[#161E2F] dark:text-[#FFF8F5]"
                style={{ textWrap: 'balance' }}
              >
                Neat, server-isolated workflow architecture.
              </h2>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#384358] dark:text-[#C8D0DF]">
                A clean three-zone architecture separates browser drafting from server-side
                OpenRouter authentication, automatic free-tier failover, and local phrasebook
                storage.
              </p>
            </div>

            <WorkflowArchitectureDiagram theme={theme} />
          </div>
        </section>

        {/* SECTION 4: Centered One-by-One Scroll-Driven Advantage Cards */}
        <section
          id="advantages"
          className="scroll-mt-20 w-full border-t border-[#E4DDDC] dark:border-[#384358]"
        >
          {/* Balanced Scroll Track Driving One Centered Large Card at a Time */}
          <div
            ref={advantagesTrackRef}
            className="relative w-full"
            style={{ height: `${ADVANTAGES.length * 56}vh` }}
          >
            <div className="sticky top-[76px] h-[calc(100vh-76px)] flex flex-col justify-center px-5 sm:px-8 lg:px-14 py-3 sm:py-4">
              <div className="max-w-[1360px] w-full mx-auto">
                {/* Centered Section Header */}
                <div className="max-w-2xl mx-auto text-center mb-4 sm:mb-5">
                  <p className="text-xs font-medium text-[#B51A2B] dark:text-[#FFA586] mb-1.5">
                    Why TransFlowstudio
                  </p>
                  <h2
                    className="font-display text-2xl sm:text-3xl lg:text-[36px] font-semibold leading-[1.15] tracking-tight text-[#161E2F] dark:text-[#FFF8F5]"
                    style={{ textWrap: 'balance' }}
                  >
                    Built for accuracy, privacy, and zero friction.
                  </h2>
                  <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#384358] dark:text-[#C8D0DF]">
                    Scroll smoothly to step through each core advantage one card at a time.
                  </p>
                </div>

                {/* Centered Single Large Card Stage — always fits cleanly with controls visible */}
                <div className="relative w-full max-w-[920px] mx-auto h-[clamp(270px,46vh,380px)]">
                  {ADVANTAGES.map((item, idx) => {
                    const isCurrent = idx === activeAdvantageIdx;
                    const isPast = idx < activeAdvantageIdx;

                    const stateClasses = isCurrent
                      ? 'opacity-100 translate-y-0 scale-100 z-20 pointer-events-auto'
                      : isPast
                        ? 'opacity-0 -translate-y-7 scale-[0.96] z-10 pointer-events-none'
                        : 'opacity-0 translate-y-8 scale-[0.96] z-10 pointer-events-none';

                    return (
                      <article
                        key={item.num}
                        aria-hidden={!isCurrent}
                        className={`absolute inset-0 rounded-2xl border border-[#E4DDDC] dark:border-[#384358] bg-white dark:bg-[#242F49]/95 dark:backdrop-blur-md p-6 sm:p-9 lg:p-11 flex flex-col justify-between shadow-[0_22px_56px_-22px_rgba(22,30,47,0.18)] dark:shadow-[0_26px_64px_-20px_rgba(0,0,0,0.68)] transition-[opacity,transform] duration-[700ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${stateClasses}`}
                      >
                        <div className="flex items-center justify-between gap-3 text-xs sm:text-sm text-[#384358] dark:text-[#C8D0DF]">
                          <span className="font-mono tabular-nums text-base sm:text-lg font-semibold text-[#B51A2B] dark:text-[#FFA586]">
                            {item.num}
                          </span>
                          <span className="font-mono text-xs sm:text-sm">{item.meta}</span>
                        </div>

                        <div className="my-auto py-3">
                          <h3
                            className="font-display text-xl sm:text-2xl lg:text-[32px] font-semibold leading-[1.18] tracking-tight text-[#161E2F] dark:text-[#FFF8F5]"
                            style={{ textWrap: 'balance' }}
                          >
                            {item.title}
                          </h3>
                          <p className="mt-3 text-sm sm:text-base lg:text-[17px] leading-[1.68] text-[#384358] dark:text-[#C8D0DF] max-w-3xl">
                            {item.body}
                          </p>
                        </div>

                        <div className="pt-3.5 border-t border-[#F0EAE9] dark:border-[#384358] flex items-center justify-between text-xs sm:text-sm text-[#5A657A] dark:text-[#9BA5B8]">
                          <span className="font-mono tabular-nums font-medium text-[#B51A2B] dark:text-[#FFA586]">
                            {String(idx + 1).padStart(2, '0')} /{' '}
                            {String(ADVANTAGES.length).padStart(2, '0')}
                          </span>
                          <span>
                            {idx < ADVANTAGES.length - 1
                              ? 'Keep scrolling for next highlight'
                              : 'End of highlights'}
                          </span>
                        </div>
                      </article>
                    );
                  })}
                </div>

                {/* Smooth Scroll Progress Bar + Interactive Step Navigation */}
                <div className="mt-4 sm:mt-5 max-w-[920px] mx-auto space-y-3">
                  <div
                    aria-hidden="true"
                    className="h-[3px] w-full rounded-full bg-[#E4DDDC] dark:bg-[#384358]/70 overflow-hidden"
                  >
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#B51A2B] via-[#FFA586] to-[#B51A2B] transition-[width] duration-300 ease-out"
                      style={{
                        width: `${Math.max(
                          (1 / ADVANTAGES.length) * 100,
                          Math.min(100, advantageScrollRatio * 100)
                        )}%`,
                      }}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => scrollToAdvantageCard(activeAdvantageIdx - 1)}
                      disabled={activeAdvantageIdx === 0}
                      aria-label="Previous highlight"
                      className="h-9 px-3.5 rounded-full border border-[#E4DDDC] dark:border-[#384358] bg-white dark:bg-[#242F49] text-xs font-medium text-[#384358] dark:text-[#C8D0DF] hover:text-[#B51A2B] dark:hover:text-[#FFA586] disabled:opacity-35 disabled:pointer-events-none inline-flex items-center gap-1 transition-colors"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span>Prev</span>
                    </button>

                    <div
                      className="flex items-center gap-2"
                      role="tablist"
                      aria-label="Advantage highlights"
                    >
                      {ADVANTAGES.map((item, idx) => {
                        const active = idx === activeAdvantageIdx;
                        return (
                          <button
                            key={item.num}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            aria-label={`Jump to highlight ${idx + 1}: ${item.title}`}
                            onClick={() => scrollToAdvantageCard(idx)}
                            className={`h-2 rounded-full transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                              active
                                ? 'w-9 bg-[#B51A2B] dark:bg-[#FFA586]'
                                : 'w-2 bg-[#D6CED0] dark:bg-[#384358] hover:bg-[#B51A2B]/50 dark:hover:bg-[#FFA586]/60'
                            }`}
                          />
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => scrollToAdvantageCard(activeAdvantageIdx + 1)}
                      disabled={activeAdvantageIdx === ADVANTAGES.length - 1}
                      aria-label="Next highlight"
                      className="h-9 px-3.5 rounded-full border border-[#E4DDDC] dark:border-[#384358] bg-white dark:bg-[#242F49] text-xs font-medium text-[#384358] dark:text-[#C8D0DF] hover:text-[#B51A2B] dark:hover:text-[#FFA586] disabled:opacity-35 disabled:pointer-events-none inline-flex items-center gap-1 transition-colors"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quiet Conversion Band below the scroll deck */}
          <div className="px-5 sm:px-8 lg:px-14 pb-20 sm:pb-24">
            <div className="max-w-[1360px] mx-auto rounded-xl border border-[#E4DDDC] dark:border-[#384358] bg-white dark:bg-[#242F49]/90 dark:backdrop-blur-md px-6 sm:px-8 py-6 sm:py-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="flex items-start gap-3.5">
                <ShieldCheck className="w-5 h-5 text-[#B51A2B] dark:text-[#FFA586] shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-display text-base sm:text-lg font-semibold text-[#161E2F] dark:text-[#FFF8F5]">
                    Ready for a full-screen workspace?
                  </h3>
                  <p className="mt-1 text-sm text-[#384358] dark:text-[#C8D0DF]">
                    Launch the dedicated studio with collapsible sidebar, searchable history, and
                    saved phrasebook.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onOpenWorkspace('translator')}
                className="h-10 px-5 rounded-full bg-[#B51A2B] hover:bg-[#541A2E] dark:bg-[#B51A2B] dark:hover:bg-[#991524] text-[#FFF8F5] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0"
              >
                <span>Open Workspace</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* SECTION 5: Tail / Footer Section (About & Studio Navigation) */}
      <footer
        id="about"
        className="scroll-mt-20 w-full border-t border-[#E4DDDC] dark:border-[#384358] bg-white/85 dark:bg-[#161E2F]/95"
      >
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-14 py-14 sm:py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
            {/* About TransFlowstudio */}
            <div className="lg:col-span-4 space-y-4">
              <div className="inline-flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="w-6 h-6 rounded-full bg-[#161E2F] dark:bg-[#FFA586] text-[#FFF8F5] dark:text-[#161E2F] flex items-center justify-center font-display text-[10px] font-bold tracking-tight"
                >
                  TF
                </span>
                <span className="font-display text-[15px] font-bold tracking-tight text-[#161E2F] dark:text-[#FFF8F5]">
                  TransFlowstudio
                </span>
              </div>
              <p className="text-sm leading-relaxed text-[#384358] dark:text-[#C8D0DF] max-w-lg">
                TransFlowstudio is a precision language translation studio built around clean
                typography, one-click sentence repair, and live free OpenRouter model routing.
                Designed to keep writers, students, and product teams focused without account
                friction.
              </p>
              <div className="text-xs text-[#5A657A] dark:text-[#9BA5B8]">
                42 languages · 15,000-character limit · Browser-local privacy
              </div>
            </div>

            {/* Explore Links */}
            <div className="lg:col-span-2 space-y-3">
              <h3 className="font-display text-xs font-semibold text-[#161E2F] dark:text-[#FFF8F5]">
                Explore
              </h3>
              <ul className="space-y-2.5 text-sm text-[#384358] dark:text-[#C8D0DF]">
                <li>
                  <a
                    href="#demo"
                    className="hover:text-[#B51A2B] dark:hover:text-[#FFA586] transition-colors"
                  >
                    Live Demo
                  </a>
                </li>
                <li>
                  <a
                    href="#ecosystem"
                    className="hover:text-[#B51A2B] dark:hover:text-[#FFA586] transition-colors"
                  >
                    Capabilities
                  </a>
                </li>
                <li>
                  <a
                    href="#workflow"
                    className="hover:text-[#B51A2B] dark:hover:text-[#FFA586] transition-colors"
                  >
                    Workflow Architecture
                  </a>
                </li>
                <li>
                  <a
                    href="#advantages"
                    className="hover:text-[#B51A2B] dark:hover:text-[#FFA586] transition-colors"
                  >
                    Advantages
                  </a>
                </li>
              </ul>
            </div>

            {/* Workspace Shortcuts */}
            <div className="lg:col-span-2 space-y-3">
              <h3 className="font-display text-xs font-semibold text-[#161E2F] dark:text-[#FFF8F5]">
                Workspace
              </h3>
              <ul className="space-y-2.5 text-sm text-[#384358] dark:text-[#C8D0DF]">
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenWorkspace('translator')}
                    className="hover:text-[#B51A2B] dark:hover:text-[#FFA586] transition-colors text-left"
                  >
                    Open Translation Studio
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenWorkspace('history')}
                    className="hover:text-[#B51A2B] dark:hover:text-[#FFA586] transition-colors text-left"
                  >
                    Translation History
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenWorkspace('saved')}
                    className="hover:text-[#B51A2B] dark:hover:text-[#FFA586] transition-colors text-left"
                  >
                    Saved Phrasebook
                  </button>
                </li>
              </ul>
            </div>

            {/* Legal */}
            <div className="lg:col-span-2 space-y-3">
              <h3 className="font-display text-xs font-semibold text-[#161E2F] dark:text-[#FFF8F5]">
                Legal
              </h3>
              <ul className="space-y-2.5 text-sm text-[#384358] dark:text-[#C8D0DF]">
                <li>
                  <button
                    type="button"
                    onClick={() => setLegalDoc('privacy')}
                    className="hover:text-[#B51A2B] dark:hover:text-[#FFA586] transition-colors text-left"
                  >
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setLegalDoc('terms')}
                    className="hover:text-[#B51A2B] dark:hover:text-[#FFA586] transition-colors text-left"
                  >
                    Terms &amp; Conditions
                  </button>
                </li>
              </ul>
            </div>

            {/* Appearance Switch */}
            <div className="lg:col-span-2 space-y-3">
              <h3 className="font-display text-xs font-semibold text-[#161E2F] dark:text-[#FFF8F5]">
                Appearance
              </h3>
              <div
                role="group"
                aria-label="Color theme"
                className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#F2ECEB] dark:bg-[#242F49] border border-transparent dark:border-[#384358]"
              >
                <button
                  type="button"
                  onClick={() => onThemeChange('light')}
                  className={`h-8 rounded-md flex items-center justify-center gap-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    theme === 'light'
                      ? 'bg-white text-[#161E2F] shadow-xs'
                      : 'text-[#5A657A] hover:text-[#161E2F] dark:text-[#C8D0DF] dark:hover:text-[#FFF8F5]'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" />
                  <span>Light</span>
                </button>
                <button
                  type="button"
                  onClick={() => onThemeChange('dark')}
                  className={`h-8 rounded-md flex items-center justify-center gap-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    theme === 'dark'
                      ? 'bg-[#541A2E] text-[#FFA586] shadow-xs'
                      : 'text-[#5A657A] hover:text-[#161E2F] dark:text-[#C8D0DF] dark:hover:text-[#FFF8F5]'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" />
                  <span>Dark</span>
                </button>
              </div>
              <p className="text-xs leading-relaxed text-[#5A657A] dark:text-[#9BA5B8]">
                Switch between Porcelain Daylight and Midnight Twilight anytime.
              </p>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-[#E4DDDC] dark:border-[#384358] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#5A657A] dark:text-[#9BA5B8]">
            <span>© {new Date().getFullYear()} TransFlowstudio. All rights reserved.</span>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              <button
                type="button"
                onClick={() => setLegalDoc('privacy')}
                className="hover:text-[#B51A2B] dark:hover:text-[#FFA586] transition-colors"
              >
                Privacy Policy
              </button>
              <span aria-hidden="true" className="opacity-45">·</span>
              <button
                type="button"
                onClick={() => setLegalDoc('terms')}
                className="hover:text-[#B51A2B] dark:hover:text-[#FFA586] transition-colors"
              >
                Terms &amp; Conditions
              </button>
              <span aria-hidden="true" className="hidden md:inline opacity-45">·</span>
              <span>AI can make mistakes — double-check important outputs</span>
            </div>
          </div>
        </div>
      </footer>

      {/* SECTION 6: Full-Size Edge-to-Edge Readable Calligraphy Signature (Dancing Script 700) */}
      <section
        aria-label="TransFlowstudio calligraphy signature"
        className="w-full overflow-hidden border-t border-[#E4DDDC] dark:border-[#384358] bg-[#FAF7F6] dark:bg-[#161E2F] pt-8 sm:pt-12 pb-6 sm:pb-10 select-none"
      >
        <div className="w-full px-2 sm:px-6">
          <svg
            viewBox="0 0 1440 265"
            className="w-full h-auto block"
            role="img"
            aria-label="TransFlowstudio in readable full-size calligraphy"
          >
            <defs>
              <linearGradient
                id="tf-calligraphy-gradient"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
              >
                <stop
                  offset="0%"
                  stopColor={theme === 'dark' ? '#FFA586' : '#161E2F'}
                />
                <stop
                  offset="50%"
                  stopColor={theme === 'dark' ? '#FFD6C7' : '#B51A2B'}
                />
                <stop
                  offset="100%"
                  stopColor={theme === 'dark' ? '#B51A2B' : '#541A2E'}
                />
              </linearGradient>
              <linearGradient
                id="tf-flourish-gradient"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
              >
                <stop offset="0%" stopColor="transparent" />
                <stop
                  offset="50%"
                  stopColor={theme === 'dark' ? '#FFA586' : '#B51A2B'}
                  stopOpacity="0.6"
                />
                <stop offset="100%" stopColor="transparent" />
              </linearGradient>
            </defs>

            <text
              x="720"
              y="182"
              textAnchor="middle"
              fill="url(#tf-calligraphy-gradient)"
              fontSize="184"
              fontWeight="700"
              letterSpacing="-1"
              style={{
                fontFamily: '"Dancing Script", "Brush Script MT", cursive',
              }}
            >
              TransFlowstudio
            </text>

            {/* Tapered calligraphic pen stroke flourish */}
            <path
              d="M 220 226 Q 720 202 1220 226"
              fill="none"
              stroke="url(#tf-flourish-gradient)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </section>

      <LegalModal
        activeDoc={legalDoc}
        onChangeDoc={setLegalDoc}
        onClose={() => setLegalDoc(null)}
      />

      <GuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
      />
    </div>
  );
}
