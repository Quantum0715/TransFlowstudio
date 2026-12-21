import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import { AUTO_DETECT_OPTION, LANGUAGES, LANGUAGE_BY_CODE } from '../data/languages';
import type { LanguageOption } from '../types/translation';

interface LanguagePickerProps {
  value: string;
  onChange: (code: string) => void;
  includeAutoDetect?: boolean;
  excludeCode?: string;
  align?: 'left' | 'right';
  detectedLabel?: string;
  ariaLabel?: string;
}

const REGION_ORDER: LanguageOption['region'][] = [
  'Popular',
  'South Asia',
  'Europe',
  'East & Southeast Asia',
  'Middle East & Africa',
];

interface DropdownPosition {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
}

export function LanguagePicker({
  value,
  onChange,
  includeAutoDetect = false,
  excludeCode,
  align = 'left',
  detectedLabel,
  ariaLabel = 'Select language',
}: LanguagePickerProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [coords, setCoords] = useState<DropdownPosition | null>(null);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const computePosition = () => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const viewportW = window.innerWidth;
    const viewportH = window.innerHeight;
    const margin = 12;
    const desiredWidth = Math.min(viewportW - margin * 2, viewportW < 640 ? 340 : 440);

    let left = align === 'right' ? rect.right - desiredWidth : rect.left;
    if (left + desiredWidth > viewportW - margin) {
      left = viewportW - desiredWidth - margin;
    }
    if (left < margin) {
      left = margin;
    }

    const spaceBelow = viewportH - rect.bottom - 16;
    const spaceAbove = rect.top - 16;
    const openUpward = spaceBelow < 240 && spaceAbove > spaceBelow;

    const maxHeight = Math.max(200, Math.min(380, (openUpward ? spaceAbove : spaceBelow) - 52));
    const top = openUpward
      ? Math.max(margin, rect.top - Math.min(380 + 52, spaceAbove) - 6)
      : rect.bottom + 6;

    setCoords({
      top,
      left,
      width: desiredWidth,
      maxHeight,
    });
  };

  useEffect(() => {
    if (!open) return;

    computePosition();
    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 15);

    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        dropdownRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
      setQuery('');
    };

    const handleEsc = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        setQuery('');
        triggerRef.current?.focus();
      }
    };

    const handleReposition = () => computePosition();

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEsc);
    window.addEventListener('resize', handleReposition);
    window.addEventListener('scroll', handleReposition, true);

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEsc);
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, align]);

  const { flatOptions, groupedByRegion, showAuto } = useMemo(() => {
    const q = query.trim().toLowerCase();

    const includeAuto =
      includeAutoDetect &&
      (!q ||
        'auto-detect'.includes(q) ||
        'auto detect'.includes(q) ||
        'detect'.includes(q));

    const matched = LANGUAGES.filter((lang) => {
      if (excludeCode && lang.code === excludeCode) return false;
      if (!q) return true;
      return (
        lang.name.toLowerCase().includes(q) ||
        lang.nativeName.toLowerCase().includes(q) ||
        lang.code.toLowerCase().includes(q) ||
        lang.region.toLowerCase().includes(q)
      );
    });

    const grouped = new Map<LanguageOption['region'], LanguageOption[]>();
    const orderedFlat: LanguageOption[] = [];

    if (includeAuto) {
      orderedFlat.push(AUTO_DETECT_OPTION);
    }

    for (const region of REGION_ORDER) {
      const items = matched.filter((l) => l.region === region);
      if (items.length > 0) {
        grouped.set(region, items);
        orderedFlat.push(...items);
      }
    }

    return {
      flatOptions: orderedFlat,
      groupedByRegion: grouped,
      showAuto: includeAuto,
    };
  }, [query, includeAutoDetect, excludeCode]);

  useEffect(() => {
    setHighlightedIndex(0);
  }, [query, open]);

  const handleSelect = (code: string) => {
    onChange(code);
    setOpen(false);
    setQuery('');
  };

  const handleInputKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (flatOptions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % flatOptions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev - 1 + flatOptions.length) % flatOptions.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = flatOptions[highlightedIndex] || flatOptions[0];
      if (target) {
        handleSelect(target.code);
      }
    }
  };

  const selectedLang = LANGUAGE_BY_CODE[value];
  const displayLabel =
    value === 'auto' && detectedLabel
      ? `Auto (${detectedLabel})`
      : selectedLang?.name || 'Select language';

  const highlightedCode = flatOptions[highlightedIndex]?.code;

  return (
    <div className="relative inline-flex items-center shrink-0">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="listbox"
        className={`h-9 px-3 inline-flex items-center gap-2 rounded-lg border text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B51A2B] dark:focus-visible:ring-[#FFA586] ${
          open
            ? 'border-[#B51A2B] dark:border-[#FFA586] bg-[#FFA586]/20 dark:bg-[#541A2E] text-[#B51A2B] dark:text-[#FFA586]'
            : 'border-[#E4DDDC] dark:border-[#384358] bg-white dark:bg-[#161E2F] text-[#161E2F] dark:text-[#FFF8F5] hover:bg-[#FAF7F6] dark:hover:bg-[#384358]/60'
        }`}
      >
        <Search className="w-3.5 h-3.5 text-[#5A657A] dark:text-[#9BA5B8] shrink-0" />
        <span className="truncate max-w-[140px] sm:max-w-[170px]">{displayLabel}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[#5A657A] dark:text-[#9BA5B8] transition-transform duration-150 shrink-0 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open &&
        coords &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={dropdownRef}
            role="listbox"
            aria-label={ariaLabel}
            style={{
              position: 'fixed',
              top: `${coords.top}px`,
              left: `${coords.left}px`,
              width: `${coords.width}px`,
            }}
            className="z-[100] rounded-xl border border-[#D6CED0] dark:border-[#384358] bg-white dark:bg-[#242F49] shadow-xl shadow-[#161E2F]/15 dark:shadow-black/75 overflow-hidden"
          >
            {/* Search Input Header */}
            <div className="flex items-center gap-2.5 px-3.5 py-2.5 border-b border-[#E4DDDC] dark:border-[#384358] bg-[#FAF7F6] dark:bg-[#161E2F]">
              <Search className="w-4 h-4 text-[#B51A2B] dark:text-[#FFA586] shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder="Search language (e.g. Hindi, English, Japanese)..."
                aria-label="Search languages"
                className="w-full bg-transparent text-sm text-[#161E2F] dark:text-[#FFF8F5] placeholder-[#8E96A5] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    inputRef.current?.focus();
                  }}
                  className="p-1 rounded text-[#5A657A] hover:text-[#161E2F] dark:text-[#C8D0DF] dark:hover:text-[#FFF8F5]"
                  aria-label="Clear language search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Search hint / result count bar when filtering */}
            {query.trim().length > 0 && (
              <div className="px-3.5 py-1.5 border-b border-[#F0EAE9] dark:border-[#384358] flex items-center justify-between text-xs text-[#5A657A] dark:text-[#9BA5B8]">
                <span className="font-mono tabular-nums">
                  {flatOptions.length} {flatOptions.length === 1 ? 'language' : 'languages'} found
                </span>
                {flatOptions.length > 0 && <span>Press Enter to select</span>}
              </div>
            )}

            {/* Scrollable Language List */}
            <div
              style={{ maxHeight: `${coords.maxHeight}px` }}
              className="overflow-y-auto p-2.5 space-y-3.5"
            >
              {showAuto && (
                <div>
                  <button
                    type="button"
                    role="option"
                    aria-selected={value === 'auto'}
                    onClick={() => handleSelect(AUTO_DETECT_OPTION.code)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-left text-sm transition-colors ${
                      value === 'auto'
                        ? 'bg-[#FFA586]/25 text-[#B51A2B] dark:bg-[#541A2E] dark:text-[#FFA586] font-medium'
                        : highlightedCode === 'auto'
                          ? 'bg-[#FAF7F6] dark:bg-[#384358]/70 text-[#161E2F] dark:text-[#FFF8F5]'
                          : 'text-[#161E2F] dark:text-[#FFF8F5] hover:bg-[#FAF7F6] dark:hover:bg-[#384358]/60'
                    }`}
                  >
                    <div className="min-w-0">
                      <span>Auto-detect</span>
                      <span className="ml-2 text-xs text-[#5A657A] dark:text-[#C8D0DF]">
                        Detect input language automatically
                      </span>
                    </div>
                    {value === 'auto' && <Check className="w-4 h-4 shrink-0" />}
                  </button>
                </div>
              )}

              {groupedByRegion.size === 0 && !showAuto ? (
                <div className="py-8 text-center text-sm text-[#5A657A] dark:text-[#C8D0DF]">
                  No language found for &ldquo;{query}&rdquo;
                </div>
              ) : (
                Array.from(groupedByRegion.entries()).map(([region, langs]) => (
                  <div key={region}>
                    <div className="px-2 pb-1.5 text-xs font-medium text-[#5A657A] dark:text-[#9BA5B8]">
                      {region}
                    </div>
                    <div className="grid grid-cols-2 gap-1">
                      {langs.map((lang) => {
                        const isSelected = value === lang.code;
                        const isHighlighted = highlightedCode === lang.code && query.trim().length > 0;
                        return (
                          <button
                            key={lang.code}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onClick={() => handleSelect(lang.code)}
                            className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-left transition-colors ${
                              isSelected
                                ? 'bg-[#FFA586]/25 text-[#B51A2B] dark:bg-[#541A2E] dark:text-[#FFA586] font-medium'
                                : isHighlighted
                                  ? 'bg-[#FAF7F6] dark:bg-[#384358]/70 text-[#161E2F] dark:text-[#FFF8F5] ring-1 ring-[#B51A2B]/40 dark:ring-[#FFA586]/50'
                                  : 'text-[#161E2F] dark:text-[#FFF8F5] hover:bg-[#FAF7F6] dark:hover:bg-[#384358]/60'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="text-sm truncate">{lang.name}</div>
                              <div className="text-xs text-[#5A657A] dark:text-[#9BA5B8] truncate">
                                {lang.nativeName}
                              </div>
                            </div>
                            {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
