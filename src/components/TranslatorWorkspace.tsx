import { useEffect, useRef, useState, type ChangeEvent, type KeyboardEvent } from 'react';
import {
  AlertCircle,
  ArrowLeftRight,
  Bookmark,
  Check,
  ClipboardPaste,
  Copy,
  Download,
  FileUp,
  Key,
  Loader2,
  Mic,
  MicOff,
  RefreshCw,
  SpellCheck,
  Undo2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  LANGUAGE_BY_CODE,
  getLanguageName,
  isRtlLanguage,
} from '../data/languages';
import { countWords, formatTokenCompact } from '../lib/storage';
import type {
  ModelTokenUsage,
  OpenRouterModel,
  TranslationResult,
} from '../types/translation';
import { LanguagePicker } from './LanguagePicker';

interface TranslatorWorkspaceProps {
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
  fixNotice: { summary: string; changed: boolean; previousText: string | null; isError?: boolean } | null;
  onFixSentence: () => void;
  onUndoFix: () => void;
  onDismissFixNotice: () => void;
  error: { message: string; code?: string } | null;
  onTranslate: () => void;
  onClearAll: () => void;
  isCurrentSaved: boolean;
  onToggleSaveCurrent: () => void;
  serverConfigured: boolean | null;
  onRecheckServer: () => void;
  onRequestOpenRouterKey?: () => void;
  activeModel: OpenRouterModel | undefined;
  activeModelUsage?: ModelTokenUsage;
  onResetModelTokens?: () => void;
  expanded?: boolean;
}

interface SpeechRecognitionEventLike {
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [index: number]: { transcript: string };
    };
  };
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

const MAX_CHARS = 15_000;
const ALLOWED_UPLOAD_EXTENSIONS = ['.txt', '.md', '.csv', '.srt'];

export function TranslatorWorkspace({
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
  isCurrentSaved,
  onToggleSaveCurrent,
  serverConfigured,
  onRecheckServer,
  onRequestOpenRouterKey,
  activeModel,
  activeModelUsage,
  onResetModelTokens,
  expanded = false,
}: TranslatorWorkspaceProps) {
  const [copied, setCopied] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [listening, setListening] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [checkingServer, setCheckingServer] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const sourceTextRef = useRef(sourceText);
  const copyTimerRef = useRef<number | null>(null);
  const errorTimerRef = useRef<number | null>(null);
  const recheckTimerRef = useRef<number | null>(null);

  useEffect(() => {
    sourceTextRef.current = sourceText;
  }, [sourceText]);

  const speechRecognitionSupported =
    typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  const speechSynthesisSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      if (speechSynthesisSupported) {
        window.speechSynthesis.cancel();
      }
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      if (errorTimerRef.current) window.clearTimeout(errorTimerRef.current);
      if (recheckTimerRef.current) window.clearTimeout(recheckTimerRef.current);
    };
  }, [speechSynthesisSupported]);

  // Stop speech when translation output changes
  useEffect(() => {
    if (speaking && speechSynthesisSupported) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result?.translatedText]);

  const effectiveSourceCode =
    sourceLang === 'auto' && result?.detectedLanguageCode
      ? result.detectedLanguageCode
      : sourceLang;

  const canSwap = sourceLang !== 'auto' || Boolean(result?.detectedLanguageCode);

  const sourceWordCount = countWords(sourceText);
  const targetWordCount = countWords(result?.translatedText || '');
  const charCount = sourceText.length;

  const handleTextareaKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      if (sourceText.trim() && !isTranslating) {
        onTranslate();
      }
    }
  };

  const handleCopyOutput = async () => {
    if (!result?.translatedText) return;
    try {
      await navigator.clipboard.writeText(result.translatedText);
      setCopied(true);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handlePaste = async () => {
    try {
      const clipText = await navigator.clipboard.readText();
      if (clipText) {
        onSourceTextChange(clipText.slice(0, MAX_CHARS));
        setFileError(null);
      }
    } catch {
      setFileError('Clipboard access was blocked by the browser. Paste with Ctrl/⌘ + V.');
      if (errorTimerRef.current) window.clearTimeout(errorTimerRef.current);
      errorTimerRef.current = window.setTimeout(() => setFileError(null), 3500);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const lowerName = file.name.toLowerCase();
    const validExt = ALLOWED_UPLOAD_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
    if (!validExt) {
      setFileError('Supported formats: .txt, .md, .csv, or .srt plain-text files.');
      return;
    }
    if (file.size > 100 * 1024) {
      setFileError('File is larger than 100 KB. Please import a smaller text file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      if (!content.trim()) {
        setFileError('The selected file appears to be empty.');
        return;
      }
      if (content.length > MAX_CHARS) {
        onSourceTextChange(content.slice(0, MAX_CHARS));
        setFileError(`Imported the first ${MAX_CHARS.toLocaleString()} characters.`);
      } else {
        onSourceTextChange(content);
        setFileError(null);
      }
    };
    reader.onerror = () => {
      setFileError('Could not read the selected file.');
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleToggleVoice = () => {
    if (!speechRecognitionSupported) return;
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const SpeechCtor = (
      window as unknown as {
        SpeechRecognition?: new () => SpeechRecognitionLike;
        webkitSpeechRecognition?: new () => SpeechRecognitionLike;
      }
    ).SpeechRecognition ||
      (
        window as unknown as {
          webkitSpeechRecognition?: new () => SpeechRecognitionLike;
        }
      ).webkitSpeechRecognition;

    if (!SpeechCtor) return;

    try {
      const recognition = new SpeechCtor();
      const langMeta = LANGUAGE_BY_CODE[effectiveSourceCode] || LANGUAGE_BY_CODE.en;
      recognition.lang = langMeta.speechCode || 'en-US';
      recognition.interimResults = false;
      recognition.continuous = false;

      recognition.onresult = (event) => {
        let transcript = '';
        for (let i = 0; i < event.results.length; i += 1) {
          transcript += event.results[i][0].transcript;
        }
        if (transcript.trim()) {
          const latest = sourceTextRef.current;
          const next = latest.trim()
            ? `${latest.trimEnd()} ${transcript.trim()}`
            : transcript.trim();
          onSourceTextChange(next.slice(0, MAX_CHARS));
        }
      };

      recognition.onerror = () => {
        setListening(false);
      };

      recognition.onend = () => {
        setListening(false);
      };

      recognitionRef.current = recognition;
      setListening(true);
      recognition.start();
    } catch {
      setListening(false);
    }
  };

  const handleToggleSpeak = () => {
    if (!speechSynthesisSupported || !result?.translatedText) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(result.translatedText);
      const targetMeta = LANGUAGE_BY_CODE[targetLang];
      if (targetMeta?.speechCode) {
        utterance.lang = targetMeta.speechCode;
      }
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => setSpeaking(false);
      setSpeaking(true);
      window.speechSynthesis.speak(utterance);
    } catch {
      setSpeaking(false);
    }
  };

  const handleDownloadTxt = () => {
    if (!result?.translatedText) return;
    const blob = new Blob([result.translatedText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transflowstudio-translation-${targetLang}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleRecheck = async () => {
    setCheckingServer(true);
    await onRecheckServer();
    if (recheckTimerRef.current) window.clearTimeout(recheckTimerRef.current);
    recheckTimerRef.current = window.setTimeout(() => setCheckingServer(false), 350);
  };

  const handleClearWithStop = () => {
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
    }
    onClearAll();
  };

  return (
    <div className="space-y-6">
      {/* Calm setup notice when OPENROUTER_API_KEY is not yet configured in environment secrets */}
      {serverConfigured === false && (
        <div
          role="status"
          className="rounded-xl border border-[#E4DDDC] dark:border-[#384358] bg-white dark:bg-[#242F49]/90 dark:backdrop-blur-md px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-3 min-w-0">
            <AlertCircle className="w-4 h-4 text-[#B51A2B] dark:text-[#FFA586] shrink-0 mt-0.5" />
            <div className="text-sm text-[#161E2F] dark:text-[#FFF8F5]">
              <span className="font-medium">Server API key needed for live translations.</span>{' '}
              <span className="text-[#384358] dark:text-[#C8D0DF]">
                Set <code className="font-mono text-xs px-1 py-0.5 rounded bg-[#FAF7F6] dark:bg-[#161E2F]">OPENROUTER_API_KEY</code> and/or <code className="font-mono text-xs px-1 py-0.5 rounded bg-[#FAF7F6] dark:bg-[#161E2F]">GEMINI_API_KEY</code> on the server, or use your own OpenRouter key right now.
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {onRequestOpenRouterKey && (
              <button
                type="button"
                onClick={onRequestOpenRouterKey}
                className="h-9 px-3.5 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#B51A2B] hover:bg-[#541A2E] text-[#FFF8F5] text-xs font-medium transition-colors whitespace-nowrap shrink-0"
              >
                <Key className="w-3.5 h-3.5" />
                <span>Use My OpenRouter Key</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleRecheck}
              disabled={checkingServer}
              className="h-9 px-3.5 inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E4DDDC] dark:border-[#384358] text-xs font-medium text-[#161E2F] dark:text-[#FFF8F5] hover:bg-[#FAF7F6] dark:hover:bg-[#384358]/60 transition-colors whitespace-nowrap shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${checkingServer ? 'animate-spin' : ''}`} />
              <span>Recheck</span>
            </button>
          </div>
        </div>
      )}

      {/* Primary Single-Elevation Translation Workbench */}
      <section
        aria-label="Translation studio"
        className="rounded-xl border border-[#E4DDDC] dark:border-[#384358] bg-white dark:bg-[#242F49]/90 dark:backdrop-blur-md"
      >
        {/* Language Header Row */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] items-center border-b border-[#E4DDDC] dark:border-[#384358] bg-white dark:bg-[#242F49]/95 rounded-t-xl">
          {/* Source (Input) language bar */}
          <div className="flex items-center justify-between gap-2.5 px-4 sm:px-5 py-2 lg:py-0 lg:h-14 border-b lg:border-b-0 border-[#E4DDDC] dark:border-[#384358] min-w-0">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <LanguagePicker
                value={sourceLang}
                onChange={onSourceLangChange}
                includeAutoDetect
                align="left"
                detectedLabel={result?.detectedLanguageName}
                ariaLabel="Select input language"
              />

              <div className="hidden sm:flex items-center gap-0.5 overflow-x-auto min-w-0">
                <button
                  type="button"
                  onClick={() => onSourceLangChange('auto')}
                  className={`relative h-14 px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none ${
                    sourceLang === 'auto'
                      ? 'text-[#B51A2B] dark:text-[#FFA586]'
                      : 'text-[#5A657A] hover:text-[#161E2F] dark:text-[#C8D0DF] dark:hover:text-[#FFF8F5]'
                  }`}
                >
                  <span>Auto</span>
                  {sourceLang === 'auto' && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-1 bottom-0 h-[2px] bg-[#B51A2B] dark:bg-[#FFA586]"
                    />
                  )}
                </button>

                {recentSourceLangs.map((code) => {
                  const isActive = sourceLang === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => onSourceLangChange(code)}
                      className={`relative h-14 px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none ${
                        isActive
                          ? 'text-[#B51A2B] dark:text-[#FFA586]'
                          : 'text-[#5A657A] hover:text-[#161E2F] dark:text-[#C8D0DF] dark:hover:text-[#FFF8F5]'
                      }`}
                    >
                      <span>{getLanguageName(code)}</span>
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-1 bottom-0 h-[2px] bg-[#B51A2B] dark:bg-[#FFA586]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Center Swap Button */}
          <div className="flex items-center justify-center px-2 py-1.5 lg:py-0 border-b lg:border-b-0 border-[#E4DDDC] dark:border-[#384358]">
            <button
              type="button"
              onClick={onSwapLanguages}
              disabled={!canSwap}
              title={canSwap ? 'Swap source and target languages' : 'Select or detect a source language first'}
              aria-label="Swap source and target languages"
              className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-[#384358] hover:text-[#B51A2B] hover:bg-[#FAF7F6] dark:text-[#C8D0DF] dark:hover:text-[#FFA586] dark:hover:bg-[#384358]/60 disabled:opacity-35 disabled:pointer-events-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B51A2B] dark:focus-visible:ring-[#FFA586]"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>
          </div>

          {/* Target (Output) language bar */}
          <div className="flex items-center justify-between gap-2.5 px-4 sm:px-5 py-2 lg:py-0 lg:h-14 min-w-0">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <LanguagePicker
                value={targetLang}
                onChange={onTargetLangChange}
                align="right"
                ariaLabel="Select output language"
              />

              <div className="hidden sm:flex items-center gap-0.5 overflow-x-auto min-w-0">
                {recentTargetLangs.map((code) => {
                  const isActive = targetLang === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => onTargetLangChange(code)}
                      className={`relative h-14 px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none ${
                        isActive
                          ? 'text-[#B51A2B] dark:text-[#FFA586]'
                          : 'text-[#5A657A] hover:text-[#161E2F] dark:text-[#C8D0DF] dark:hover:text-[#FFF8F5]'
                      }`}
                    >
                      <span>{getLanguageName(code)}</span>
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-1 bottom-0 h-[2px] bg-[#B51A2B] dark:bg-[#FFA586]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Dual Split Editor Body */}
        <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-[#E4DDDC] dark:divide-[#384358]">
          {/* Source Input Pane */}
          <div
            className={`flex flex-col ${
              expanded
                ? 'min-h-[330px] lg:min-h-[clamp(370px,calc(100vh-270px),460px)]'
                : 'min-h-[300px] lg:min-h-[360px]'
            }`}
          >
            <div className="relative flex-1 flex flex-col">
              <textarea
                value={sourceText}
                onChange={(e) => {
                  setFileError(null);
                  onSourceTextChange(e.target.value.slice(0, MAX_CHARS));
                }}
                onKeyDown={handleTextareaKeyDown}
                dir={isRtlLanguage(effectiveSourceCode) ? 'rtl' : 'ltr'}
                placeholder="Type, paste, or import text to translate..."
                aria-label="Source text"
                spellCheck
                className="w-full flex-1 resize-none bg-transparent px-5 sm:px-6 pt-5 pb-3 text-[16px] sm:text-[17px] leading-[1.65] text-[#161E2F] dark:text-[#FFF8F5] placeholder-[#8E96A5] dark:placeholder-[#7A87A0] focus:outline-none"
              />
              {sourceText.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearWithStop}
                  aria-label="Clear source text"
                  title="Clear text"
                  className="absolute top-3.5 right-3.5 w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#5A657A] hover:text-[#161E2F] hover:bg-[#FAF7F6] dark:text-[#C8D0DF] dark:hover:text-[#FFF8F5] dark:hover:bg-[#384358]/60 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {fileError && (
              <div className="px-5 sm:px-6 pb-2 text-xs text-[#B51A2B] dark:text-[#FFA586]">
                {fileError}
              </div>
            )}

            {fixNotice && (
              <div
                role="status"
                className="px-5 sm:px-6 pb-2.5 flex items-center justify-between gap-3 text-xs"
              >
                <span
                  className={
                    fixNotice.isError
                      ? 'text-[#B51A2B] dark:text-[#FFA586]'
                      : fixNotice.changed
                        ? 'text-[#15803D] dark:text-[#86EFAC]'
                        : 'text-[#5A657A] dark:text-[#C8D0DF]'
                  }
                >
                  {fixNotice.summary}
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  {fixNotice.changed && fixNotice.previousText !== null && (
                    <button
                      type="button"
                      onClick={onUndoFix}
                      className="inline-flex items-center gap-1 font-medium text-[#B51A2B] dark:text-[#FFA586] hover:underline whitespace-nowrap"
                    >
                      <Undo2 className="w-3 h-3" />
                      <span>Undo</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onDismissFixNotice}
                    aria-label="Dismiss notice"
                    className="text-[#8E96A5] hover:text-[#161E2F] dark:hover:text-[#FFF8F5]"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* Source Bottom Action Bar */}
            <div className="px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#F0EAE9] dark:border-[#384358]/80">
              <div className="flex flex-wrap items-center gap-1">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".txt,.md,.csv,.srt,text/plain"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  title="Import plain text file (.txt, .md, .csv, .srt)"
                  className="h-8 px-2.5 rounded-md inline-flex items-center gap-1.5 text-xs font-medium text-[#384358] hover:text-[#161E2F] hover:bg-[#FAF7F6] dark:text-[#C8D0DF] dark:hover:text-[#FFF8F5] dark:hover:bg-[#384358]/60 transition-colors whitespace-nowrap"
                >
                  <FileUp className="w-3.5 h-3.5" />
                  <span>Import</span>
                </button>

                <button
                  type="button"
                  onClick={handlePaste}
                  title="Paste from clipboard"
                  className="h-8 px-2.5 rounded-md inline-flex items-center gap-1.5 text-xs font-medium text-[#384358] hover:text-[#161E2F] hover:bg-[#FAF7F6] dark:text-[#C8D0DF] dark:hover:text-[#FFF8F5] dark:hover:bg-[#384358]/60 transition-colors whitespace-nowrap"
                >
                  <ClipboardPaste className="w-3.5 h-3.5" />
                  <span>Paste</span>
                </button>

                {speechRecognitionSupported && (
                  <button
                    type="button"
                    onClick={handleToggleVoice}
                    title={listening ? 'Stop dictation' : 'Dictate with microphone'}
                    className={`h-8 px-2.5 rounded-md inline-flex items-center gap-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      listening
                        ? 'bg-[#B51A2B]/15 text-[#B51A2B] dark:bg-[#541A2E] dark:text-[#FFA586]'
                        : 'text-[#384358] hover:text-[#161E2F] hover:bg-[#FAF7F6] dark:text-[#C8D0DF] dark:hover:text-[#FFF8F5] dark:hover:bg-[#384358]/60'
                    }`}
                  >
                    {listening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                    <span>{listening ? 'Listening...' : 'Dictate'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onFixSentence}
                  disabled={!sourceText.trim() || isFixing || isTranslating}
                  title="Fix grammar, spelling, and sentence structure in one click"
                  className="h-8 px-2.5 rounded-md inline-flex items-center gap-1.5 text-xs font-medium text-[#B51A2B] dark:text-[#FFA586] hover:bg-[#FFA586]/20 dark:hover:bg-[#541A2E] disabled:opacity-35 disabled:pointer-events-none transition-colors whitespace-nowrap"
                >
                  {isFixing ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Fixing...</span>
                    </>
                  ) : (
                    <>
                      <SpellCheck className="w-3.5 h-3.5" />
                      <span>Fix sentence</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center gap-2 font-mono text-xs tabular-nums text-[#5A657A] dark:text-[#9BA5B8] whitespace-nowrap">
                <span>{sourceWordCount} {sourceWordCount === 1 ? 'word' : 'words'}</span>
                <span aria-hidden="true">·</span>
                <span className={charCount > MAX_CHARS * 0.9 ? 'text-[#B51A2B] dark:text-[#FFA586]' : ''}>
                  {charCount.toLocaleString()} / {MAX_CHARS.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Target Output Pane */}
          <div
            className={`flex flex-col ${
              expanded
                ? 'min-h-[330px] lg:min-h-[clamp(370px,calc(100vh-270px),460px)]'
                : 'min-h-[300px] lg:min-h-[360px]'
            } bg-[#FAF7F6]/80 dark:bg-[#161E2F]/90`}
          >
            <div className="flex-1 px-5 sm:px-6 pt-5 pb-3 overflow-y-auto">
              {isTranslating ? (
                <div className="space-y-3 pt-1" aria-live="polite" aria-busy="true">
                  <div className="h-4 w-[86%] rounded bg-[#E4DDDC] dark:bg-[#384358] animate-pulse" />
                  <div className="h-4 w-[94%] rounded bg-[#E4DDDC] dark:bg-[#384358] animate-pulse" />
                  <div className="h-4 w-[68%] rounded bg-[#E4DDDC] dark:bg-[#384358] animate-pulse" />
                  <div className="pt-2 text-xs text-[#5A657A] dark:text-[#9BA5B8]">
                    Translating into {getLanguageName(targetLang)} via {activeModel?.label || 'OpenRouter'}...
                  </div>
                </div>
              ) : error ? (
                <div role="alert" className="space-y-3 pt-1">
                  <div className="flex items-start gap-2.5 text-sm text-[#B51A2B] dark:text-[#FFA586]">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium">Translation unavailable</p>
                      <p className="mt-1 text-[#384358] dark:text-[#C8D0DF]">{error.message}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {(error.code === 'OPENROUTER_KEY_REQUIRED' ||
                      error.code === 'OPENROUTER_KEY_INVALID' ||
                      error.code === 'MISSING_API_KEY') &&
                      onRequestOpenRouterKey && (
                        <button
                          type="button"
                          onClick={onRequestOpenRouterKey}
                          className="h-8 px-3 inline-flex items-center gap-1.5 rounded-lg bg-[#B51A2B] hover:bg-[#541A2E] text-[#FFF8F5] text-xs font-medium transition-colors"
                        >
                          <Key className="w-3.5 h-3.5" />
                          <span>
                            {error.code === 'OPENROUTER_KEY_INVALID'
                              ? 'Update My OpenRouter Key'
                              : 'Use My OpenRouter Key'}
                          </span>
                        </button>
                      )}
                    {error.code !== 'MISSING_API_KEY' && (
                      <button
                        type="button"
                        onClick={onTranslate}
                        className="h-8 px-3 inline-flex items-center gap-1.5 rounded-lg border border-[#E4DDDC] dark:border-[#384358] bg-white dark:bg-[#242F49] text-xs font-medium text-[#161E2F] dark:text-[#FFF8F5] hover:bg-[#FAF7F6] dark:hover:bg-[#384358]/60 transition-colors"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Retry</span>
                      </button>
                    )}
                  </div>
                </div>
              ) : result?.translatedText ? (
                <div className="space-y-4">
                  <div
                    dir={isRtlLanguage(targetLang) ? 'rtl' : 'ltr'}
                    className="text-[16px] sm:text-[17px] leading-[1.65] text-[#161E2F] dark:text-[#FFF8F5] whitespace-pre-wrap break-words select-text"
                  >
                    {result.translatedText}
                  </div>

                  {result.transliteration && (
                    <div className="pt-3 border-t border-[#E4DDDC] dark:border-[#384358]">
                      <div className="text-xs font-medium text-[#5A657A] dark:text-[#FFA586] mb-1">
                        Pronunciation
                      </div>
                      <p className="text-sm leading-relaxed text-[#384358] dark:text-[#C8D0DF] whitespace-pre-wrap">
                        {result.transliteration}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="h-full flex flex-col justify-between text-[#8E96A5] dark:text-[#7A87A0]">
                  <p className="text-[16px] sm:text-[17px] leading-[1.65]">
                    Translation will appear here
                  </p>
                  <p className="text-xs text-[#5A657A] dark:text-[#9BA5B8] pb-1">
                    Press <kbd className="font-mono text-[11px] px-1.5 py-0.5 rounded border border-[#E4DDDC] dark:border-[#384358] bg-white dark:bg-[#242F49] text-[#384358] dark:text-[#C8D0DF]">Ctrl</kbd> + <kbd className="font-mono text-[11px] px-1.5 py-0.5 rounded border border-[#E4DDDC] dark:border-[#384358] bg-white dark:bg-[#242F49] text-[#384358] dark:text-[#C8D0DF]">Enter</kbd> to translate immediately
                  </p>
                </div>
              )}
            </div>

            {/* Target Bottom Action Bar */}
            <div className="px-4 sm:px-5 py-3 flex items-center justify-between gap-3 border-t border-[#F0EAE9] dark:border-[#384358]/80">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleCopyOutput}
                  disabled={!result?.translatedText}
                  className="h-8 px-2.5 rounded-md inline-flex items-center gap-1.5 text-xs font-medium text-[#384358] hover:text-[#161E2F] hover:bg-white dark:text-[#C8D0DF] dark:hover:text-[#FFF8F5] dark:hover:bg-[#384358]/60 disabled:opacity-35 disabled:pointer-events-none transition-colors whitespace-nowrap"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#15803D] dark:text-[#86EFAC]" />
                      <span className="text-[#15803D] dark:text-[#86EFAC]">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>

                {speechSynthesisSupported && (
                  <button
                    type="button"
                    onClick={handleToggleSpeak}
                    disabled={!result?.translatedText}
                    className={`h-8 px-2.5 rounded-md inline-flex items-center gap-1.5 text-xs font-medium transition-colors whitespace-nowrap disabled:opacity-35 disabled:pointer-events-none ${
                      speaking
                        ? 'text-[#B51A2B] dark:text-[#FFA586] bg-[#FFA586]/25 dark:bg-[#541A2E]'
                        : 'text-[#384358] hover:text-[#161E2F] hover:bg-white dark:text-[#C8D0DF] dark:hover:text-[#FFF8F5] dark:hover:bg-[#384358]/60'
                    }`}
                  >
                    {speaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                    <span>{speaking ? 'Stop' : 'Listen'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onToggleSaveCurrent}
                  disabled={!result?.translatedText}
                  aria-pressed={isCurrentSaved}
                  className={`h-8 px-2.5 rounded-md inline-flex items-center gap-1.5 text-xs font-medium transition-colors whitespace-nowrap disabled:opacity-35 disabled:pointer-events-none ${
                    isCurrentSaved
                      ? 'text-[#B51A2B] dark:text-[#FFA586]'
                      : 'text-[#384358] hover:text-[#161E2F] hover:bg-white dark:text-[#C8D0DF] dark:hover:text-[#FFF8F5] dark:hover:bg-[#384358]/60'
                  }`}
                >
                  <Bookmark className={`w-3.5 h-3.5 ${isCurrentSaved ? 'fill-current' : ''}`} />
                  <span>{isCurrentSaved ? 'Saved' : 'Save'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadTxt}
                  disabled={!result?.translatedText}
                  title="Download translation as .txt"
                  className="h-8 px-2.5 rounded-md inline-flex items-center gap-1.5 text-xs font-medium text-[#384358] hover:text-[#161E2F] hover:bg-white dark:text-[#C8D0DF] dark:hover:text-[#FFF8F5] dark:hover:bg-[#384358]/60 disabled:opacity-35 disabled:pointer-events-none transition-colors whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Export</span>
                </button>
              </div>

              {result?.translatedText && (
                <div className="hidden sm:flex items-center gap-2 font-mono text-xs tabular-nums text-[#5A657A] dark:text-[#9BA5B8] whitespace-nowrap">
                  <span>{targetWordCount} {targetWordCount === 1 ? 'word' : 'words'}</span>
                  {result.tokens ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{result.tokens.toLocaleString()} tok</span>
                    </>
                  ) : null}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Action Strip */}
        <div className="px-4 sm:px-5 py-3.5 border-t border-[#E4DDDC] dark:border-[#384358] bg-white dark:bg-[#242F49]/95 rounded-b-xl flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs min-w-0">
            <label className="inline-flex items-center gap-2 cursor-pointer select-none text-[#384358] dark:text-[#C8D0DF] shrink-0">
              <input
                type="checkbox"
                checked={autoTranslate}
                onChange={(e) => onAutoTranslateChange(e.target.checked)}
                className="w-3.5 h-3.5 rounded accent-[#B51A2B]"
              />
              <span className="whitespace-nowrap">Auto-translate</span>
            </label>

            {activeModel && (() => {
              const capacity = activeModel.contextLength || 200_000;
              const used = activeModelUsage?.usedTokens || 0;
              const remaining = Math.max(0, capacity - used);
              const pct = Math.min(100, (used / capacity) * 100);
              const barWidth = used > 0 ? Math.max(2, pct) : 0;

              return (
                <div
                  className="flex flex-wrap items-center gap-2.5 pl-0 sm:pl-4 sm:border-l border-[#E4DDDC] dark:border-[#384358] min-w-0"
                  title={
                    activeModelUsage
                      ? `${activeModel.label} — Input: ${activeModelUsage.promptTokens.toLocaleString()} · Output: ${activeModelUsage.completionTokens.toLocaleString()} · Context limit: ${capacity.toLocaleString()} tokens`
                      : `${activeModel.label} — Context limit: ${capacity.toLocaleString()} tokens`
                  }
                >
                  <span className="font-medium text-[#161E2F] dark:text-[#FFF8F5] truncate max-w-[150px]">
                    {activeModel.label}
                  </span>

                  <div
                    aria-hidden="true"
                    className="w-16 sm:w-24 h-1.5 rounded-full bg-[#EFE9E8] dark:bg-[#161E2F] overflow-hidden shrink-0"
                  >
                    <div
                      className="h-full rounded-full bg-[#B51A2B] dark:bg-[#FFA586] transition-[width] duration-300 ease-out"
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>

                  <div className="flex items-center gap-1.5 font-mono text-[11px] tabular-nums whitespace-nowrap">
                    <span className="font-medium text-[#B51A2B] dark:text-[#FFA586]">
                      {used.toLocaleString()} used
                    </span>
                    <span aria-hidden="true" className="text-[#CFC8CA] dark:text-[#384358]">
                      /
                    </span>
                    <span className="text-[#384358] dark:text-[#C8D0DF]">
                      {remaining.toLocaleString()} left
                    </span>
                    <span className="hidden md:inline text-[#6D7688] dark:text-[#8E9AB2]">
                      ({formatTokenCompact(capacity)})
                    </span>
                  </div>

                  {used > 0 && onResetModelTokens && (
                    <button
                      type="button"
                      onClick={onResetModelTokens}
                      title="Reset token counter for this model"
                      className="text-[11px] font-medium text-[#5A657A] hover:text-[#B51A2B] dark:text-[#9BA5B8] dark:hover:text-[#FFA586] transition-colors whitespace-nowrap"
                    >
                      Reset
                    </button>
                  )}
                </div>
              );
            })()}
          </div>

          <button
            type="button"
            onClick={onTranslate}
            disabled={!sourceText.trim() || isTranslating}
            className="h-10 px-5 inline-flex items-center justify-center gap-2 rounded-lg bg-[#B51A2B] hover:bg-[#541A2E] active:bg-[#541A2E] dark:bg-[#B51A2B] dark:hover:bg-[#991524] disabled:opacity-45 disabled:pointer-events-none text-[#FFF8F5] text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#B51A2B] dark:focus-visible:ring-offset-[#242F49]"
          >
            {isTranslating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Translating</span>
              </>
            ) : (
              <span>Translate</span>
            )}
          </button>
        </div>
      </section>
    </div>
  );
}
