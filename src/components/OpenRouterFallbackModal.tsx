import { useEffect, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { AlertCircle, ExternalLink, Eye, EyeOff, Key, X } from 'lucide-react';

interface OpenRouterFallbackModalProps {
  isOpen: boolean;
  reason: string;
  isInvalidKey?: boolean;
  initialKey?: string;
  onClose: () => void;
  onSubmitKey: (key: string) => void;
}

export function OpenRouterFallbackModal({
  isOpen,
  reason,
  isInvalidKey = false,
  initialKey = '',
  onClose,
  onSubmitKey,
}: OpenRouterFallbackModalProps) {
  const [apiKeyInput, setApiKeyInput] = useState(initialKey);
  const [showKeyText, setShowKeyText] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setApiKeyInput(initialKey);
    setValidationError(null);
    setShowKeyText(false);
  }, [isOpen, initialKey]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === 'undefined') return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = apiKeyInput.trim();
    if (!trimmed) {
      setValidationError('Please enter your OpenRouter API key to continue.');
      return;
    }
    setValidationError(null);
    onSubmitKey(trimmed);
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="fallback-openrouter-title"
      onClick={onClose}
      className="fixed inset-0 z-[110] flex items-center justify-center bg-[#161E2F]/70 backdrop-blur-sm p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-[#E4DDDC] dark:border-[#384358] bg-white dark:bg-[#242F49] text-[#161E2F] dark:text-[#FFF8F5] shadow-2xl shadow-[#161E2F]/25 dark:shadow-black/60 overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-[#E4DDDC] dark:border-[#384358] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#FFF3EE] dark:bg-[#541A2E] border border-[#E4DDDC] dark:border-[#384358] flex items-center justify-center text-[#B51A2B] dark:text-[#FFA586] shrink-0">
              <Key className="w-4 h-4" />
            </div>
            <div>
              <h3
                id="fallback-openrouter-title"
                className="font-display text-base font-bold tracking-tight"
              >
                {isInvalidKey
                  ? 'Update Your OpenRouter API Key'
                  : 'Wait or Use Your OpenRouter Key'}
              </h3>
              <p className="text-xs text-[#5A657A] dark:text-[#9BA5B8]">
                {isInvalidKey
                  ? 'Replace your saved key, or close and retry later'
                  : 'Try again later, or continue now with your own key'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close OpenRouter key prompt"
            className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#5A657A] hover:text-[#161E2F] hover:bg-[#FAF7F6] dark:text-[#C8D0DF] dark:hover:text-[#FFF8F5] dark:hover:bg-[#384358]/60 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div className="rounded-xl border border-[#E4DDDC] dark:border-[#384358] bg-[#FAF7F6] dark:bg-[#161E2F] p-3.5 flex items-start gap-2.5 text-xs text-[#384358] dark:text-[#C8D0DF]">
            <AlertCircle className="w-4 h-4 text-[#B51A2B] dark:text-[#FFA586] shrink-0 mt-0.5" />
            <p className="leading-relaxed">{reason}</p>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="fallback-openrouter-input"
                className="block text-xs font-medium text-[#161E2F] dark:text-[#FFF8F5]"
              >
                Your OpenRouter API Key (<code className="font-mono text-[11px]">sk-or-v1-...</code>)
              </label>
              <a
                href="https://openrouter.ai/keys"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#B51A2B] dark:text-[#FFA586] hover:underline"
              >
                <span>Get free key</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <div className="relative flex items-center">
              <input
                id="fallback-openrouter-input"
                type={showKeyText ? 'text' : 'password'}
                value={apiKeyInput}
                onChange={(e) => {
                  setApiKeyInput(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                placeholder="sk-or-v1-..."
                autoFocus
                className="w-full h-10 pl-3 pr-10 rounded-lg border border-[#E4DDDC] dark:border-[#384358] bg-[#FAF7F6] dark:bg-[#161E2F] text-sm text-[#161E2F] dark:text-[#FFF8F5] placeholder-[#8E96A5] font-mono focus:outline-none focus:ring-2 focus:ring-[#B51A2B] dark:focus:ring-[#FFA586]"
              />
              <button
                type="button"
                onClick={() => setShowKeyText((prev) => !prev)}
                aria-label={showKeyText ? 'Hide API key' : 'Show API key'}
                className="absolute right-2.5 p-1 rounded text-[#5A657A] hover:text-[#161E2F] dark:text-[#C8D0DF] dark:hover:text-[#FFF8F5]"
              >
                {showKeyText ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {validationError && (
              <p className="text-xs text-[#B51A2B] dark:text-[#FFA586] font-medium">
                {validationError}
              </p>
            )}

            <p className="text-[11px] text-[#5A657A] dark:text-[#9BA5B8]">
              Stored only in your browser so your requests keep working when our server APIs are busy or hit limit. You can remove it anytime from the sidebar.
            </p>
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="h-9 px-3 rounded-lg border border-[#E4DDDC] dark:border-[#384358] bg-white dark:bg-[#242F49] text-xs font-medium text-[#384358] dark:text-[#C8D0DF] hover:bg-[#FAF7F6] dark:hover:bg-[#384358]/60"
            >
              Wait &amp; Retry Later
            </button>
            <button
              type="submit"
              className="h-9 px-4 rounded-lg bg-[#B51A2B] hover:bg-[#541A2E] text-[#FFF8F5] text-xs font-semibold transition-colors"
            >
              Use My Key &amp; Retry
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
