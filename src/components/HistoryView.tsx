import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  Check,
  Clock,
  Copy,
  Download,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { getLanguageName, isRtlLanguage } from '../data/languages';
import type { TranslationRecord } from '../types/translation';

interface HistoryViewProps {
  mode: 'history' | 'saved';
  records: TranslationRecord[];
  onOpenRecord: (record: TranslationRecord) => void;
  onToggleSave: (id: string) => void;
  onDeleteRecord: (id: string) => void;
  onClearHistory: () => void;
  onGoToTranslator: () => void;
}

function formatRelativeTime(timestamp: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

export function HistoryView({
  mode,
  records,
  onOpenRecord,
  onToggleSave,
  onDeleteRecord,
  onClearHistory,
  onGoToTranslator,
}: HistoryViewProps) {
  const [query, setQuery] = useState('');
  const [targetFilter, setTargetFilter] = useState('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const scopedRecords = useMemo(
    () => (mode === 'saved' ? records.filter((r) => r.saved) : records),
    [records, mode]
  );

  const availableTargets = useMemo(() => {
    const set = new Set<string>();
    for (const rec of scopedRecords) {
      set.add(rec.targetLang);
    }
    return Array.from(set);
  }, [scopedRecords]);

  useEffect(() => {
    setConfirmClear(false);
    setTargetFilter('all');
  }, [mode]);

  useEffect(() => {
    if (targetFilter !== 'all' && !availableTargets.includes(targetFilter)) {
      setTargetFilter('all');
    }
  }, [availableTargets, targetFilter]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return scopedRecords.filter((rec) => {
      if (targetFilter !== 'all' && rec.targetLang !== targetFilter) return false;
      if (!q) return true;
      return (
        rec.sourceText.toLowerCase().includes(q) ||
        rec.translatedText.toLowerCase().includes(q) ||
        getLanguageName(rec.targetLang).toLowerCase().includes(q)
      );
    });
  }, [scopedRecords, query, targetFilter]);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // ignore
    }
  };

  const handleExportCsv = () => {
    if (filtered.length === 0) return;
    const escapeCsv = (val: string) => {
      const safe = /^[=+\-@\t\r]/.test(val) ? `'${val}` : val;
      return `"${safe.replace(/"/g, '""')}"`;
    };
    const rows = [
      ['Timestamp', 'Source Language', 'Target Language', 'Tone', 'Model', 'Source Text', 'Translated Text'].join(','),
      ...filtered.map((r) =>
        [
          escapeCsv(new Date(r.createdAt).toISOString()),
          escapeCsv(r.detectedLanguageName || getLanguageName(r.sourceLang)),
          escapeCsv(getLanguageName(r.targetLang)),
          escapeCsv(r.tone),
          escapeCsv(r.model),
          escapeCsv(r.sourceText),
          escapeCsv(r.translatedText),
        ].join(',')
      ),
    ];
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = mode === 'saved' ? 'transflowstudio-saved-translations.csv' : 'transflowstudio-translation-history.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-[#161E2F] dark:text-[#FFF8F5]">
            {mode === 'saved' ? 'Saved phrasebook' : 'Translation history'}
          </h1>
          <p className="mt-1 text-sm text-[#384358] dark:text-[#C8D0DF]">
            {mode === 'saved'
              ? 'Bookmarked translations ready to reuse across projects.'
              : 'Recent translations stored locally in this browser.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {filtered.length > 0 && (
            <button
              type="button"
              onClick={handleExportCsv}
              className="h-9 px-3 inline-flex items-center gap-1.5 rounded-lg border border-[#E4DDDC] dark:border-[#384358] bg-white dark:bg-[#242F49] text-xs font-medium text-[#161E2F] dark:text-[#FFF8F5] hover:bg-[#FAF7F6] dark:hover:bg-[#384358]/60 transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          )}

          {mode === 'history' && records.length > 0 && (
            confirmClear ? (
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onClearHistory();
                    setConfirmClear(false);
                  }}
                  className="h-9 px-3 rounded-lg bg-[#B51A2B] hover:bg-[#541A2E] text-[#FFF8F5] text-xs font-medium transition-colors whitespace-nowrap"
                >
                  Confirm clear
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="h-9 px-2.5 rounded-lg border border-[#E4DDDC] dark:border-[#384358] text-xs font-medium text-[#384358] dark:text-[#C8D0DF] hover:bg-[#FAF7F6] dark:hover:bg-[#384358]/60 transition-colors"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="h-9 px-3 inline-flex items-center gap-1.5 rounded-lg border border-[#E4DDDC] dark:border-[#384358] bg-white dark:bg-[#242F49] text-xs font-medium text-[#384358] hover:text-[#B51A2B] dark:text-[#C8D0DF] dark:hover:text-[#FFA586] transition-colors whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear unsaved</span>
              </button>
            )
          )}
        </div>
      </div>

      {/* Main Container */}
      <div className="rounded-xl border border-[#E4DDDC] dark:border-[#384358] bg-white dark:bg-[#242F49]/90 dark:backdrop-blur-md overflow-hidden">
        {/* Search & Language Filter Toolbar */}
        <div className="px-4 py-3 border-b border-[#E4DDDC] dark:border-[#384358] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#8E96A5] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                mode === 'saved' ? 'Search saved phrases...' : 'Search past translations...'
              }
              className="w-full h-9 pl-9 pr-8 rounded-lg border border-[#E4DDDC] dark:border-[#384358] bg-[#FAF7F6] dark:bg-[#161E2F] text-sm text-[#161E2F] dark:text-[#FFF8F5] placeholder-[#8E96A5] focus:outline-none focus:ring-2 focus:ring-[#B51A2B] dark:focus:ring-[#FFA586]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5A657A] hover:text-[#161E2F] dark:text-[#C8D0DF] dark:hover:text-[#FFF8F5]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            {availableTargets.length > 0 && (
              <select
                value={targetFilter}
                onChange={(e) => setTargetFilter(e.target.value)}
                aria-label="Filter by target language"
                className="h-9 px-3 rounded-lg border border-[#E4DDDC] dark:border-[#384358] bg-white dark:bg-[#161E2F] text-xs font-medium text-[#161E2F] dark:text-[#FFF8F5] focus:outline-none focus:ring-2 focus:ring-[#B51A2B] dark:focus:ring-[#FFA586]"
              >
                <option value="all">All target languages</option>
                {availableTargets.map((code) => (
                  <option key={code} value={code}>
                    {getLanguageName(code)}
                  </option>
                ))}
              </select>
            )}
            <span className="font-mono text-xs tabular-nums text-[#5A657A] dark:text-[#9BA5B8] whitespace-nowrap">
              {filtered.length} {filtered.length === 1 ? 'entry' : 'entries'}
            </span>
          </div>
        </div>

        {/* Empty State or Records List */}
        {filtered.length === 0 ? (
          <div className="px-6 py-14 text-center space-y-3">
            {mode === 'saved' ? (
              <Bookmark className="w-6 h-6 text-[#8E96A5] dark:text-[#FFA586]/70 mx-auto" />
            ) : (
              <Clock className="w-6 h-6 text-[#8E96A5] dark:text-[#FFA586]/70 mx-auto" />
            )}
            <div className="space-y-1">
              <p className="text-sm font-medium text-[#161E2F] dark:text-[#FFF8F5]">
                {scopedRecords.length === 0
                  ? mode === 'saved'
                    ? 'No saved translations yet'
                    : 'Your translation history is empty'
                  : 'No matching translations found'}
              </p>
              <p className="text-xs text-[#5A657A] dark:text-[#C8D0DF] max-w-sm mx-auto">
                {scopedRecords.length === 0
                  ? mode === 'saved'
                    ? 'Click Save in the translation studio to bookmark phrases you want to keep on hand.'
                    : 'Every translation you run will appear here so you can reopen, copy, or export it later.'
                  : 'Try a different keyword or clear the target language filter.'}
              </p>
            </div>
            {scopedRecords.length === 0 && (
              <button
                type="button"
                onClick={onGoToTranslator}
                className="mt-1 h-9 px-4 inline-flex items-center justify-center rounded-lg bg-[#B51A2B] hover:bg-[#541A2E] text-[#FFF8F5] text-xs font-medium transition-colors"
              >
                Open translator
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-[#E4DDDC] dark:divide-[#384358]">
            {filtered.map((rec) => {
              const sourceLabel =
                rec.detectedLanguageName || getLanguageName(rec.sourceLang);
              const targetLabel = getLanguageName(rec.targetLang);

              return (
                <article
                  key={rec.id}
                  className="p-4 sm:px-5 hover:bg-[#FAF7F6] dark:hover:bg-[#161E2F]/60 transition-colors space-y-2.5"
                >
                  {/* Top metadata line — unboxed typography with middle dots */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A657A] dark:text-[#9BA5B8]">
                      <span className="font-medium text-[#161E2F] dark:text-[#FFF8F5]">
                        {sourceLabel} → {targetLabel}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="capitalize">{rec.tone}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {rec.wordCount} {rec.wordCount === 1 ? 'word' : 'words'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {formatRelativeTime(rec.createdAt)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onOpenRecord(rec)}
                        className="h-7 px-2.5 rounded-md inline-flex items-center gap-1 text-xs font-medium text-[#B51A2B] dark:text-[#FFA586] hover:bg-[#FFA586]/20 dark:hover:bg-[#541A2E] transition-colors whitespace-nowrap"
                      >
                        <span>Open</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopy(rec.id, rec.translatedText)}
                        aria-label="Copy translation"
                        className="h-7 w-7 rounded-md inline-flex items-center justify-center text-[#5A657A] hover:text-[#161E2F] hover:bg-white dark:text-[#C8D0DF] dark:hover:text-[#FFF8F5] dark:hover:bg-[#384358]/60 transition-colors"
                      >
                        {copiedId === rec.id ? (
                          <Check className="w-3.5 h-3.5 text-[#15803D] dark:text-[#86EFAC]" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleSave(rec.id)}
                        aria-label={rec.saved ? 'Remove from saved' : 'Save phrase'}
                        className={`h-7 w-7 rounded-md inline-flex items-center justify-center transition-colors ${
                          rec.saved
                            ? 'text-[#B51A2B] dark:text-[#FFA586]'
                            : 'text-[#5A657A] hover:text-[#161E2F] dark:text-[#C8D0DF] dark:hover:text-[#FFF8F5]'
                        } hover:bg-white dark:hover:bg-[#384358]/60`}
                      >
                        <Bookmark className={`w-3.5 h-3.5 ${rec.saved ? 'fill-current' : ''}`} />
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteRecord(rec.id)}
                        aria-label="Delete entry"
                        className="h-7 w-7 rounded-md inline-flex items-center justify-center text-[#5A657A] hover:text-[#B51A2B] hover:bg-[#B51A2B]/10 dark:text-[#C8D0DF] dark:hover:text-[#FFA586] dark:hover:bg-[#541A2E] transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Side-by-side text excerpt */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-5">
                    <p
                      dir={isRtlLanguage(rec.detectedLanguageCode || rec.sourceLang) ? 'rtl' : 'ltr'}
                      className="text-sm leading-relaxed text-[#384358] dark:text-[#C8D0DF] line-clamp-3 whitespace-pre-wrap"
                    >
                      {rec.sourceText}
                    </p>
                    <p
                      dir={isRtlLanguage(rec.targetLang) ? 'rtl' : 'ltr'}
                      className="text-sm leading-relaxed text-[#161E2F] dark:text-[#FFF8F5] line-clamp-3 whitespace-pre-wrap"
                    >
                      {rec.translatedText}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
