import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, SlidersHorizontal } from 'lucide-react';
import { formatTokenCompact } from '../lib/storage';
import type { ModelTokenUsageMap, OpenRouterModel } from '../types/translation';

interface ModelSelectorProps {
  models: OpenRouterModel[];
  value: string;
  onChange: (modelId: string) => void;
  tokenUsageMap?: ModelTokenUsageMap;
}

export function ModelSelector({
  models,
  value,
  onChange,
  tokenUsageMap,
}: ModelSelectorProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const activeModel = models.find((m) => m.id === value) || models[0];

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="listbox"
        className="h-9 px-3 inline-flex items-center gap-2 rounded-lg border border-[#E4DDDC] dark:border-[#384358] bg-white dark:bg-[#161E2F] text-xs font-medium text-[#161E2F] dark:text-[#FFF8F5] hover:bg-[#FAF7F6] dark:hover:bg-[#384358]/60 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B51A2B] dark:focus-visible:ring-[#FFA586]"
      >
        <SlidersHorizontal className="w-3.5 h-3.5 text-[#5A657A] dark:text-[#9BA5B8] shrink-0" />
        <span className="truncate max-w-[140px] sm:max-w-[180px]">
          {activeModel?.label || 'Select model'}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[#5A657A] dark:text-[#9BA5B8] transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute right-0 z-40 mt-2 w-[310px] rounded-xl border border-[#E4DDDC] dark:border-[#384358] bg-white dark:bg-[#242F49] shadow-lg shadow-[#161E2F]/12 dark:shadow-black/70 overflow-hidden"
        >
          <div className="px-3.5 py-2.5 border-b border-[#E4DDDC] dark:border-[#384358] bg-[#FAF7F6] dark:bg-[#161E2F]">
            <div className="text-xs font-medium text-[#161E2F] dark:text-[#FFF8F5]">
              Gemini + OpenRouter models
            </div>
            <div className="text-xs text-[#5A657A] dark:text-[#9BA5B8] mt-0.5">
              Gemini primary with OpenRouter free-model fallback
            </div>
          </div>

          <div className="p-1.5 space-y-0.5 max-h-[320px] overflow-y-auto">
            {models.map((model) => {
              const selected = model.id === value;
              const capacity = model.contextLength || 200_000;
              const usage = tokenUsageMap?.[model.id];
              const used = usage?.usedTokens || 0;
              const remaining = Math.max(0, capacity - used);

              return (
                <button
                  key={model.id}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    onChange(model.id);
                    setOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-left transition-colors ${
                    selected
                      ? 'bg-[#FFA586]/25 text-[#B51A2B] dark:bg-[#541A2E] dark:text-[#FFA586]'
                      : 'text-[#161E2F] dark:text-[#FFF8F5] hover:bg-[#FAF7F6] dark:hover:bg-[#384358]/60'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium truncate">{model.label}</div>
                    <div className="text-xs text-[#5A657A] dark:text-[#9BA5B8] flex items-center gap-1.5">
                      <span>{model.provider}</span>
                      <span aria-hidden="true">·</span>
                      <span>{model.speed}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {formatTokenCompact(capacity)} ctx
                      </span>
                    </div>
                    {used > 0 && (
                      <div className="mt-1 font-mono text-[11px] tabular-nums text-[#384358] dark:text-[#C8D0DF]">
                        <span className="text-[#B51A2B] dark:text-[#FFA586] font-medium">
                          {used.toLocaleString()} used
                        </span>
                        <span className="mx-1 opacity-60">·</span>
                        <span>{formatTokenCompact(remaining)} left</span>
                      </div>
                    )}
                  </div>
                  {selected && <Check className="w-4 h-4 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
