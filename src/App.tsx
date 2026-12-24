import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Moon, PanelLeftOpen, Plus, Sun } from 'lucide-react';
import { DEFAULT_MODELS } from './data/languages';
import {
  fetchServerStatus,
  requestFixSentence,
  requestTranslation,
  TranslationApiError,
} from './lib/api';
import {
  countWords,
  loadCustomApiKey,
  loadHistory,
  loadModelTokenUsage,
  loadPreferences,
  saveCustomApiKey,
  deleteCustomApiKey,
  saveHistory,
  saveModelTokenUsage,
  savePreferences,
} from './lib/storage';
import type {
  ModelTokenUsageMap,
  OpenRouterModel,
  ToneId,
  TranslationRecord,
  TranslationResult,
  WorkspacePreferences,
  WorkspaceView,
} from './types/translation';
import { HistoryView } from './components/HistoryView';
import { LandingPage } from './components/LandingPage';
import { ModelSelector } from './components/ModelSelector';
import { Sidebar } from './components/Sidebar';
import { TranslatorWorkspace } from './components/TranslatorWorkspace';
import { GuideModal } from './components/GuideModal';
import { OpenRouterFallbackModal } from './components/OpenRouterFallbackModal';

const VIEW_TITLES: Record<WorkspaceView, string> = {
  translator: 'Translator',
  history: 'History',
  saved: 'Saved',
};

function pushRecentLang(list: string[], code: string): string[] {
  if (code === 'auto') return list;
  const filtered = list.filter((c) => c !== code);
  return [code, ...filtered].slice(0, 3);
}

export default function App() {
  const [prefs, setPrefs] = useState<WorkspacePreferences>(() => loadPreferences());
  const [history, setHistory] = useState<TranslationRecord[]>(() => loadHistory());
  const [modelTokenUsage, setModelTokenUsage] = useState<ModelTokenUsageMap>(() =>
    loadModelTokenUsage()
  );

  const [appSurface, setAppSurface] = useState<'landing' | 'workspace'>('landing');
  const [activeView, setActiveView] = useState<WorkspaceView>('translator');
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  const [models, setModels] = useState<OpenRouterModel[]>(DEFAULT_MODELS);
  const [serverConfigured, setServerConfigured] = useState<boolean | null>(null);

  const [sourceText, setSourceText] = useState('');
  const [result, setResult] = useState<TranslationResult | null>(null);
  const [currentRecordId, setCurrentRecordId] = useState<string | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [isFixing, setIsFixing] = useState(false);
  const [fixNotice, setFixNotice] = useState<{
    summary: string;
    changed: boolean;
    previousText: string | null;
    isError?: boolean;
  } | null>(null);
  const [error, setError] = useState<{ message: string; code?: string } | null>(null);
  const [openRouterPrompt, setOpenRouterPrompt] = useState<{
    reason: string;
    isInvalidKey: boolean;
    pendingAction:
      | {
          type: 'translate';
          overrides?: {
            text?: string;
            sourceLang?: string;
            targetLang?: string;
            tone?: ToneId;
            model?: string;
          };
        }
      | { type: 'fix' }
      | null;
  } | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const fixAbortControllerRef = useRef<AbortController | null>(null);

  // Sync light/dark theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (prefs.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [prefs.theme]);

  // Persist local state
  useEffect(() => {
    savePreferences(prefs);
  }, [prefs]);

  useEffect(() => {
    saveHistory(history);
  }, [history]);

  useEffect(() => {
    saveModelTokenUsage(modelTokenUsage);
  }, [modelTokenUsage]);

  const recordTokenUsage = useCallback(
    (
      selectedModelId: string,
      actualModelId: string,
      totalTokens: number | null | undefined,
      promptTokens: number | null | undefined,
      completionTokens: number | null | undefined
    ) => {
      const total = typeof totalTokens === 'number' && totalTokens > 0 ? totalTokens : 0;
      if (total <= 0) return;
      const pTok = typeof promptTokens === 'number' && promptTokens >= 0 ? promptTokens : 0;
      const cTok = typeof completionTokens === 'number' && completionTokens >= 0 ? completionTokens : 0;

      const targetIds = new Set<string>([selectedModelId]);
      if (actualModelId) targetIds.add(actualModelId);

      setModelTokenUsage((prev) => {
        const next = { ...prev };
        for (const id of targetIds) {
          const existing = next[id] || {
            usedTokens: 0,
            promptTokens: 0,
            completionTokens: 0,
            lastRequestTokens: 0,
            requests: 0,
            updatedAt: Date.now(),
          };
          next[id] = {
            usedTokens: existing.usedTokens + total,
            promptTokens: existing.promptTokens + pTok,
            completionTokens: existing.completionTokens + cTok,
            lastRequestTokens: total,
            requests: existing.requests + 1,
            updatedAt: Date.now(),
          };
        }
        return next;
      });
    },
    []
  );

  const handleResetModelTokens = useCallback((modelId: string) => {
    setModelTokenUsage((prev) => {
      if (!prev[modelId]) return prev;
      const next = { ...prev };
      delete next[modelId];
      return next;
    });
  }, []);

  const checkServerStatus = useCallback(async () => {
    try {
      const status = await fetchServerStatus();
      setServerConfigured(status.configured);
      if (Array.isArray(status.models) && status.models.length > 0) {
        setModels(status.models);
        setPrefs((prev) => {
          const exists = status.models.some((m) => m.id === prev.model);
          return exists ? prev : { ...prev, model: status.models[0].id };
        });
      }
    } catch {
      setServerConfigured(null);
    }
  }, []);

  const [customApiKey, setCustomApiKey] = useState<string>(() => loadCustomApiKey());

  const handleSaveCustomApiKey = useCallback((key: string) => {
    saveCustomApiKey(key);
    setCustomApiKey(key);
    checkServerStatus();
  }, [checkServerStatus]);

  const handleDeleteCustomApiKey = useCallback(() => {
    deleteCustomApiKey();
    setCustomApiKey('');
    checkServerStatus();
  }, [checkServerStatus]);

  useEffect(() => {
    checkServerStatus();
  }, [checkServerStatus]);

  const runTranslation = useCallback(
    async (overrides?: {
      text?: string;
      sourceLang?: string;
      targetLang?: string;
      tone?: ToneId;
      model?: string;
    }) => {
      const textToTranslate = (overrides?.text ?? sourceText).trim();
      const sLang = overrides?.sourceLang ?? prefs.sourceLang;
      const tLang = overrides?.targetLang ?? prefs.targetLang;
      const activeTone = overrides?.tone ?? prefs.tone;
      const activeModelId = overrides?.model ?? prefs.model;

      if (!textToTranslate) {
        setResult(null);
        setError(null);
        return;
      }

      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setIsTranslating(true);
      setError(null);

      try {
        const res = await requestTranslation(
          {
            text: textToTranslate,
            sourceLang: sLang,
            targetLang: tLang,
            tone: activeTone,
            model: activeModelId,
            glossary: [],
          },
          controller.signal
        );

        setResult(res);
        setServerConfigured(true);
        recordTokenUsage(
          activeModelId,
          res.model,
          res.tokens,
          res.promptTokens,
          res.completionTokens
        );

        const recordId = `tr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        const newRecord: TranslationRecord = {
          id: recordId,
          sourceText: textToTranslate,
          translatedText: res.translatedText,
          sourceLang: sLang,
          detectedLanguageCode: res.detectedLanguageCode || undefined,
          detectedLanguageName: res.detectedLanguageName || undefined,
          targetLang: tLang,
          tone: activeTone,
          model: res.model,
          transliteration: res.transliteration || undefined,
          alternatives: res.alternatives,
          notes: res.notes || undefined,
          saved: false,
          wordCount: countWords(textToTranslate),
          createdAt: Date.now(),
        };

        setCurrentRecordId(recordId);
        setHistory((prev) => [newRecord, ...prev].slice(0, 200));
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') {
          return;
        }
        if (err instanceof TranslationApiError) {
          if (err.code === 'MISSING_API_KEY') {
            setServerConfigured(false);
          }
          if (
            err.code === 'OPENROUTER_KEY_REQUIRED' ||
            err.code === 'OPENROUTER_KEY_INVALID' ||
            err.code === 'MISSING_API_KEY'
          ) {
            setOpenRouterPrompt({
              reason: err.message,
              isInvalidKey: err.code === 'OPENROUTER_KEY_INVALID',
              pendingAction: { type: 'translate', overrides },
            });
          }
          setError({ message: err.message, code: err.code });
        } else {
          setError({ message: 'Unable to complete translation. Please try again.' });
        }
      } finally {
        if (abortControllerRef.current === controller) {
          setIsTranslating(false);
        }
      }
    },
    [sourceText, prefs.sourceLang, prefs.targetLang, prefs.tone, prefs.model, recordTokenUsage]
  );

  // Debounced auto-translate when enabled
  useEffect(() => {
    const isTranslatorVisible =
      appSurface === 'landing' || activeView === 'translator';
    if (!prefs.autoTranslate || !isTranslatorVisible) return;
    if (!sourceText.trim()) {
      setResult(null);
      setError(null);
      return;
    }
    const timer = window.setTimeout(() => {
      runTranslation();
    }, 550);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sourceText, prefs.autoTranslate]);

  const handleSourceLangChange = (code: string) => {
    setPrefs((prev) => {
      // If picking same as target, swap target to previous source (or English/Hindi)
      let nextTarget = prev.targetLang;
      if (code !== 'auto' && code === prev.targetLang) {
        nextTarget = prev.sourceLang !== 'auto' && prev.sourceLang !== code ? prev.sourceLang : code === 'en' ? 'hi' : 'en';
      }
      return {
        ...prev,
        sourceLang: code,
        targetLang: nextTarget,
        recentSourceLangs: pushRecentLang(prev.recentSourceLangs, code),
        recentTargetLangs: pushRecentLang(prev.recentTargetLangs, nextTarget),
      };
    });
  };

  const handleTargetLangChange = (code: string) => {
    setPrefs((prev) => ({
      ...prev,
      targetLang: code,
      recentTargetLangs: pushRecentLang(prev.recentTargetLangs, code),
    }));
    if (sourceText.trim() && result?.translatedText) {
      runTranslation({ targetLang: code });
    }
  };

  const handleSwapLanguages = () => {
    const resolvedSource =
      prefs.sourceLang === 'auto' ? result?.detectedLanguageCode || '' : prefs.sourceLang;
    if (!resolvedSource || resolvedSource === prefs.targetLang) return;

    const nextSource = prefs.targetLang;
    const nextTarget = resolvedSource;

    setPrefs((prev) => ({
      ...prev,
      sourceLang: nextSource,
      targetLang: nextTarget,
      recentSourceLangs: pushRecentLang(prev.recentSourceLangs, nextSource),
      recentTargetLangs: pushRecentLang(prev.recentTargetLangs, nextTarget),
    }));

    if (result?.translatedText) {
      const swappedInput = result.translatedText;
      setSourceText(swappedInput);
      setResult(null);
      setCurrentRecordId(null);
      runTranslation({ text: swappedInput, sourceLang: nextSource, targetLang: nextTarget });
    }
  };

  const handleModelChange = (modelId: string) => {
    setPrefs((prev) => ({ ...prev, model: modelId }));
  };

  const handleClearAll = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    if (fixAbortControllerRef.current) {
      fixAbortControllerRef.current.abort();
    }
    setIsTranslating(false);
    setIsFixing(false);
    setFixNotice(null);
    setSourceText('');
    setResult(null);
    setError(null);
    setCurrentRecordId(null);
  };

  const handleFixSentence = async () => {
    const original = sourceText.trim();
    if (!original) return;

    if (fixAbortControllerRef.current) {
      fixAbortControllerRef.current.abort();
    }
    const controller = new AbortController();
    fixAbortControllerRef.current = controller;

    setIsFixing(true);
    setFixNotice(null);

    try {
      const res = await requestFixSentence(
        {
          text: original,
          sourceLang: prefs.sourceLang,
          model: prefs.model,
        },
        controller.signal
      );

      recordTokenUsage(
        prefs.model,
        res.model,
        res.tokens,
        res.promptTokens,
        res.completionTokens
      );

      if (res.changed) {
        setSourceText(res.fixedText);
        setFixNotice({
          summary: res.summary,
          changed: true,
          previousText: sourceText,
        });
      } else {
        setFixNotice({
          summary: res.summary || 'Looks good — no grammar or spelling issues found.',
          changed: false,
          previousText: null,
        });
      }
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return;
      if (
        err instanceof TranslationApiError &&
        (err.code === 'OPENROUTER_KEY_REQUIRED' ||
          err.code === 'OPENROUTER_KEY_INVALID' ||
          err.code === 'MISSING_API_KEY')
      ) {
        setOpenRouterPrompt({
          reason: err.message,
          isInvalidKey: err.code === 'OPENROUTER_KEY_INVALID',
          pendingAction: { type: 'fix' },
        });
      }
      const message =
        err instanceof TranslationApiError
          ? err.message
          : 'Could not fix sentence. Please try again.';
      setFixNotice({
        summary: message,
        changed: false,
        previousText: null,
        isError: true,
      });
    } finally {
      if (fixAbortControllerRef.current === controller) {
        setIsFixing(false);
      }
    }
  };

  const handleUndoFix = () => {
    if (fixNotice?.previousText !== null && fixNotice?.previousText !== undefined) {
      setSourceText(fixNotice.previousText);
      setFixNotice(null);
    }
  };

  const isCurrentSaved = useMemo(() => {
    if (!currentRecordId) return false;
    return Boolean(history.find((h) => h.id === currentRecordId)?.saved);
  }, [history, currentRecordId]);

  const handleToggleSaveCurrent = () => {
    if (!currentRecordId) return;
    setHistory((prev) =>
      prev.map((rec) => (rec.id === currentRecordId ? { ...rec, saved: !rec.saved } : rec))
    );
  };

  const handleOpenRecord = (record: TranslationRecord) => {
    setSourceText(record.sourceText);
    setPrefs((prev) => ({
      ...prev,
      sourceLang: record.sourceLang,
      targetLang: record.targetLang,
      tone: record.tone,
      recentSourceLangs: pushRecentLang(prev.recentSourceLangs, record.sourceLang),
      recentTargetLangs: pushRecentLang(prev.recentTargetLangs, record.targetLang),
    }));
    setResult({
      translatedText: record.translatedText,
      detectedLanguageCode: record.detectedLanguageCode || '',
      detectedLanguageName: record.detectedLanguageName || '',
      transliteration: record.transliteration || '',
      alternatives: record.alternatives || [],
      notes: record.notes || '',
      model: record.model,
      tokens: null,
    });
    setCurrentRecordId(record.id);
    setError(null);
    setActiveView('translator');
  };

  const handleToggleSaveRecord = (id: string) => {
    setHistory((prev) => prev.map((r) => (r.id === id ? { ...r, saved: !r.saved } : r)));
  };

  const handleDeleteRecord = (id: string) => {
    setHistory((prev) => prev.filter((r) => r.id !== id));
    if (currentRecordId === id) {
      setCurrentRecordId(null);
    }
  };

  const handleClearUnsavedHistory = () => {
    setHistory((prev) => prev.filter((r) => r.saved));
  };

  const sidebarCounts = useMemo(
    () => ({
      historyTotal: history.length,
      savedTotal: history.filter((h) => h.saved).length,
      totalWordsTranslated: history.reduce((acc, item) => acc + (item.wordCount || 0), 0),
    }),
    [history]
  );

  const activeModel = models.find((m) => m.id === prefs.model) || models[0];

  const handleOpenWorkspace = (initialView: WorkspaceView = 'translator') => {
    setActiveView(initialView);
    setAppSurface('workspace');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleGoHome = () => {
    setAppSurface('landing');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleSourceTextChange = (text: string) => {
    setSourceText(text);
    if (fixNotice) setFixNotice(null);
    if (!text.trim()) {
      setResult(null);
      setError(null);
      setCurrentRecordId(null);
    }
  };

  const handleLoadDemoSnippet = (snippet: {
    sourceLang: string;
    targetLang: string;
    text: string;
  }) => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    if (fixAbortControllerRef.current) {
      fixAbortControllerRef.current.abort();
    }
    setIsTranslating(false);
    setIsFixing(false);
    setFixNotice(null);
    setError(null);
    setResult(null);
    setCurrentRecordId(null);
    setPrefs((prev) => ({
      ...prev,
      sourceLang: snippet.sourceLang,
      targetLang: snippet.targetLang,
      recentSourceLangs: pushRecentLang(prev.recentSourceLangs, snippet.sourceLang),
      recentTargetLangs: pushRecentLang(prev.recentTargetLangs, snippet.targetLang),
    }));
    setSourceText(snippet.text);
  };

  const handleOpenManualOpenRouterPrompt = useCallback(() => {
    setOpenRouterPrompt({
      reason:
        error?.message ||
        'Our translation APIs are temporarily busy or out of limit. Please wait some time and try again, or enter your own OpenRouter API key to continue right away.',
      isInvalidKey: error?.code === 'OPENROUTER_KEY_INVALID',
      pendingAction: sourceText.trim() ? { type: 'translate' } : null,
    });
  }, [error, sourceText]);

  const handleSubmitFallbackOpenRouterKey = useCallback(
    (key: string) => {
      const pending = openRouterPrompt?.pendingAction ?? null;
      handleSaveCustomApiKey(key);
      setOpenRouterPrompt(null);
      setError(null);
      if (pending?.type === 'translate') {
        runTranslation(pending.overrides);
      } else if (pending?.type === 'fix') {
        handleFixSentence();
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [openRouterPrompt, handleSaveCustomApiKey, runTranslation]
  );

  if (appSurface === 'landing') {
    return (
      <>
        <LandingPage
          theme={prefs.theme}
          onThemeChange={(theme) => setPrefs((prev) => ({ ...prev, theme }))}
          onOpenWorkspace={handleOpenWorkspace}
          models={models}
          selectedModel={prefs.model}
          onModelChange={handleModelChange}
          sourceText={sourceText}
          onSourceTextChange={handleSourceTextChange}
          sourceLang={prefs.sourceLang}
          targetLang={prefs.targetLang}
          recentSourceLangs={prefs.recentSourceLangs}
          recentTargetLangs={prefs.recentTargetLangs}
          onSourceLangChange={handleSourceLangChange}
          onTargetLangChange={handleTargetLangChange}
          onSwapLanguages={handleSwapLanguages}
          autoTranslate={prefs.autoTranslate}
          onAutoTranslateChange={(enabled) =>
            setPrefs((prev) => ({ ...prev, autoTranslate: enabled }))
          }
          result={result}
          isTranslating={isTranslating}
          isFixing={isFixing}
          fixNotice={fixNotice}
          onFixSentence={handleFixSentence}
          onUndoFix={handleUndoFix}
          onDismissFixNotice={() => setFixNotice(null)}
          error={error}
          onTranslate={() => runTranslation()}
          onClearAll={handleClearAll}
          onLoadDemoSnippet={handleLoadDemoSnippet}
          isCurrentSaved={isCurrentSaved}
          onToggleSaveCurrent={handleToggleSaveCurrent}
          serverConfigured={serverConfigured}
          onRecheckServer={checkServerStatus}
          onRequestOpenRouterKey={handleOpenManualOpenRouterPrompt}
          activeModel={activeModel}
          modelTokenUsageMap={modelTokenUsage}
          onResetModelTokens={handleResetModelTokens}
        />
        <OpenRouterFallbackModal
          isOpen={Boolean(openRouterPrompt)}
          reason={openRouterPrompt?.reason || ''}
          isInvalidKey={openRouterPrompt?.isInvalidKey}
          initialKey={customApiKey}
          onClose={() => setOpenRouterPrompt(null)}
          onSubmitKey={handleSubmitFallbackOpenRouterKey}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#FAF7F6] dark:bg-transparent text-[#161E2F] dark:text-[#FFF8F5]">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        theme={prefs.theme}
        onThemeChange={(theme) => setPrefs((prev) => ({ ...prev, theme }))}
        counts={sidebarCounts}
        open={sidebarOpen}
        onToggle={() => setSidebarOpen((prev) => !prev)}
        onClose={() => setSidebarOpen(false)}
        onGoHome={handleGoHome}
        customApiKey={customApiKey}
        onSaveCustomApiKey={handleSaveCustomApiKey}
        onDeleteCustomApiKey={handleDeleteCustomApiKey}
        onOpenGuide={() => setIsGuideOpen(true)}
      />

      <div
        className={`flex-1 min-w-0 flex flex-col transition-[padding] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          sidebarOpen ? 'lg:pl-[240px]' : 'lg:pl-0'
        }`}
      >
        {/* Top Bar Contract: Sidebar toggle + Breadcrumb left — Theme + Model selector + 1 primary action right */}
        <header className="h-14 sticky top-0 z-30 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 border-b border-[#E4DDDC] dark:border-[#384358] bg-white/95 dark:bg-[#242F49]/90 backdrop-blur-md">
          <div className="flex items-center gap-3 min-w-0">
            {!sidebarOpen && (
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Show sidebar"
                title="Show sidebar"
                className="w-9 h-9 -ml-1.5 rounded-lg inline-flex items-center justify-center text-[#384358] hover:text-[#161E2F] hover:bg-[#FAF7F6] dark:text-[#C8D0DF] dark:hover:text-[#FFF8F5] dark:hover:bg-[#384358]/60 transition-colors shrink-0"
              >
                <PanelLeftOpen className="w-4 h-4" />
              </button>
            )}

            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm min-w-0">
              <button
                type="button"
                onClick={handleGoHome}
                className="text-[#5A657A] hover:text-[#B51A2B] dark:text-[#9BA5B8] dark:hover:text-[#FFA586] hidden sm:inline whitespace-nowrap transition-colors"
              >
                TransFlowstudio
              </button>
              <span
                aria-hidden="true"
                className="text-[#CFC8CA] dark:text-[#384358] hidden sm:inline"
              >
                /
              </span>
              <span className="font-display font-semibold text-[#161E2F] dark:text-[#FFF8F5] truncate">
                {VIEW_TITLES[activeView]}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                setPrefs((prev) => ({
                  ...prev,
                  theme: prev.theme === 'dark' ? 'light' : 'dark',
                }))
              }
              aria-label={prefs.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={prefs.theme === 'dark' ? 'Switch to Light mode' : 'Switch to Dark mode'}
              className="h-9 px-2.5 rounded-lg border border-[#E4DDDC] dark:border-[#384358] bg-[#FAF7F6] dark:bg-[#161E2F] hover:bg-[#FFF3EE] dark:hover:bg-[#541A2E] text-[#161E2F] dark:text-[#FFF8F5] inline-flex items-center justify-center gap-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B51A2B] dark:focus-visible:ring-[#FFA586]"
            >
              {prefs.theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-[#FFA586]" />
                  <span className="hidden md:inline">Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-[#B51A2B]" />
                  <span className="hidden md:inline">Dark</span>
                </>
              )}
            </button>

            <ModelSelector
              models={models}
              value={prefs.model}
              onChange={handleModelChange}
              tokenUsageMap={modelTokenUsage}
            />

            {activeView === 'translator' ? (
              <button
                type="button"
                onClick={handleClearAll}
                disabled={!sourceText && !result}
                className="h-9 px-3.5 inline-flex items-center gap-1.5 rounded-lg bg-[#161E2F] hover:bg-[#242F49] dark:bg-[#FFA586] dark:hover:bg-[#FFB79D] text-[#FFF8F5] dark:text-[#161E2F] disabled:opacity-35 disabled:pointer-events-none text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">New translation</span>
                <span className="sm:hidden">New</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setActiveView('translator')}
                className="h-9 px-3.5 inline-flex items-center gap-1.5 rounded-lg bg-[#B51A2B] hover:bg-[#541A2E] dark:bg-[#B51A2B] dark:hover:bg-[#991524] text-[#FFF8F5] text-xs font-medium transition-colors whitespace-nowrap shrink-0"
              >
                <span>Open translator</span>
              </button>
            )}
          </div>
        </header>

        {/* Main Workspace Content */}
        <main className="flex-1 w-full px-4 sm:px-6 lg:px-10 py-5 sm:py-6">
          {activeView === 'translator' && (
            <TranslatorWorkspace
              sourceText={sourceText}
              onSourceTextChange={handleSourceTextChange}
              sourceLang={prefs.sourceLang}
              targetLang={prefs.targetLang}
              recentSourceLangs={prefs.recentSourceLangs}
              recentTargetLangs={prefs.recentTargetLangs}
              onSourceLangChange={handleSourceLangChange}
              onTargetLangChange={handleTargetLangChange}
              onSwapLanguages={handleSwapLanguages}
              autoTranslate={prefs.autoTranslate}
              onAutoTranslateChange={(enabled) =>
                setPrefs((prev) => ({ ...prev, autoTranslate: enabled }))
              }
              result={result}
              isTranslating={isTranslating}
              isFixing={isFixing}
              fixNotice={fixNotice}
              onFixSentence={handleFixSentence}
              onUndoFix={handleUndoFix}
              onDismissFixNotice={() => setFixNotice(null)}
              error={error}
              onTranslate={() => runTranslation()}
              onClearAll={handleClearAll}
              isCurrentSaved={isCurrentSaved}
              onToggleSaveCurrent={handleToggleSaveCurrent}
              serverConfigured={serverConfigured}
              onRecheckServer={checkServerStatus}
              onRequestOpenRouterKey={handleOpenManualOpenRouterPrompt}
              activeModel={activeModel}
              activeModelUsage={activeModel ? modelTokenUsage[activeModel.id] : undefined}
              onResetModelTokens={
                activeModel ? () => handleResetModelTokens(activeModel.id) : undefined
              }
              expanded
            />
          )}

          {activeView === 'history' && (
            <HistoryView
              mode="history"
              records={history}
              onOpenRecord={handleOpenRecord}
              onToggleSave={handleToggleSaveRecord}
              onDeleteRecord={handleDeleteRecord}
              onClearHistory={handleClearUnsavedHistory}
              onGoToTranslator={() => setActiveView('translator')}
            />
          )}

          {activeView === 'saved' && (
            <HistoryView
              mode="saved"
              records={history}
              onOpenRecord={handleOpenRecord}
              onToggleSave={handleToggleSaveRecord}
              onDeleteRecord={handleDeleteRecord}
              onClearHistory={handleClearUnsavedHistory}
              onGoToTranslator={() => setActiveView('translator')}
            />
          )}
        </main>
      </div>

      <GuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
      />

      <OpenRouterFallbackModal
        isOpen={Boolean(openRouterPrompt)}
        reason={openRouterPrompt?.reason || ''}
        isInvalidKey={openRouterPrompt?.isInvalidKey}
        initialKey={customApiKey}
        onClose={() => setOpenRouterPrompt(null)}
        onSubmitKey={handleSubmitFallbackOpenRouterKey}
      />
    </div>
  );
}
