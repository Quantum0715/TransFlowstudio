import { createPortal } from 'react-dom';
import { BookOpen, CheckCircle2, Key, Languages, ShieldCheck, Sparkles, X, ArrowRight } from 'lucide-react';

interface GuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenApiKeyModal?: () => void;
}

export function GuideModal({ isOpen, onClose, onOpenApiKeyModal }: GuideModalProps) {
  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-[110] flex items-center justify-center bg-[#161E2F]/75 backdrop-blur-sm p-4 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl border border-[#E4DDDC] dark:border-[#384358] bg-white dark:bg-[#242F49] text-[#161E2F] dark:text-[#FFF8F5] shadow-2xl shadow-[#161E2F]/30 dark:shadow-black/70 overflow-hidden my-auto"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E4DDDC] dark:border-[#384358] flex items-center justify-between gap-4 shrink-0 bg-[#FAF7F6] dark:bg-[#161E2F]/50">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white dark:bg-[#242F49] border border-[#E4DDDC] dark:border-[#384358] flex items-center justify-center text-[#B51A2B] dark:text-[#FFA586] shrink-0 shadow-xs">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 id="guide-modal-title" className="font-display text-base font-bold tracking-tight">
                User Guide & API Setup
              </h2>
              <p className="text-xs text-[#5A657A] dark:text-[#9BA5B8]">
                Learn how to use TransFlowstudio and configure your OpenRouter API key
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close guide modal"
            className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#5A657A] hover:text-[#161E2F] hover:bg-[#E4DDDC]/60 dark:text-[#C8D0DF] dark:hover:text-[#FFF8F5] dark:hover:bg-[#384358]/60 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 px-6 py-6 space-y-6 overflow-y-auto text-sm leading-relaxed text-[#384358] dark:text-[#C8D0DF]">
          {/* Section 1: How to use website */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#B51A2B] dark:text-[#FFA586]">
              <Sparkles className="w-4 h-4" />
              <span>How to Use TransFlowstudio</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="p-4 rounded-xl border border-[#E4DDDC] dark:border-[#384358] bg-[#FAF7F6] dark:bg-[#161E2F]/40 space-y-2">
                <div className="flex items-center gap-2 font-semibold text-[#161E2F] dark:text-[#FFF8F5] text-xs">
                  <Languages className="w-4 h-4 text-[#B51A2B] dark:text-[#FFA586]" />
                  <span>Translate & Switch Languages</span>
                </div>
                <p className="text-xs text-[#5A657A] dark:text-[#9BA5B8]">
                  Select from 42 supported languages or use Auto-detect. Choose precise tones like Formal, Business, Technical, or Casual.
                </p>
              </div>

              <div className="p-4 rounded-xl border border-[#E4DDDC] dark:border-[#384358] bg-[#FAF7F6] dark:bg-[#161E2F]/40 space-y-2">
                <div className="flex items-center gap-2 font-semibold text-[#161E2F] dark:text-[#FFF8F5] text-xs">
                  <CheckCircle2 className="w-4 h-4 text-[#15803D] dark:text-[#86EFAC]" />
                  <span>One-Click Sentence Fix</span>
                </div>
                <p className="text-xs text-[#5A657A] dark:text-[#9BA5B8]">
                  Click the Fix button in the source editor to instantly correct grammar, spelling, and phrasing before translating.
                </p>
              </div>
            </div>
          </div>

          <hr className="border-[#E4DDDC] dark:border-[#384358]" />

          {/* Section 2: OpenRouter API Key Setup */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#B51A2B] dark:text-[#FFA586]">
              <Key className="w-4 h-4" />
              <span>Setting Up Your OpenRouter API Key</span>
            </div>
            
            <p className="text-xs">
              TransFlowstudio allows you to bring your own OpenRouter API key for dedicated model routing and higher limits. Your key is stored securely in your browser&apos;s local storage and never exposed.
            </p>

            <ol className="space-y-3 pl-1 text-xs">
              <li className="flex gap-3">
                <span className="w-6 h-6 rounded-full bg-[#161E2F] dark:bg-[#FFA586] text-[#FFF8F5] dark:text-[#161E2F] flex items-center justify-center font-mono text-xs font-bold shrink-0">
                  1
                </span>
                <div>
                  <strong className="text-[#161E2F] dark:text-[#FFF8F5]">Create an OpenRouter Account:</strong> Visit{' '}
                  <a
                    href="https://openrouter.ai"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#B51A2B] dark:text-[#FFA586] underline hover:opacity-80"
                  >
                    openrouter.ai
                  </a>{' '}
                  and sign up for a free account.
                </div>
              </li>

              <li className="flex gap-3">
                <span className="w-6 h-6 rounded-full bg-[#161E2F] dark:bg-[#FFA586] text-[#FFF8F5] dark:text-[#161E2F] flex items-center justify-center font-mono text-xs font-bold shrink-0">
                  2
                </span>
                <div>
                  <strong className="text-[#161E2F] dark:text-[#FFF8F5]">Generate an API Key:</strong> Navigate to your account settings or API Keys section on OpenRouter and click <strong className="text-[#161E2F] dark:text-[#FFF8F5]">Create Key</strong>.
                </div>
              </li>

              <li className="flex gap-3">
                <span className="w-6 h-6 rounded-full bg-[#161E2F] dark:bg-[#FFA586] text-[#FFF8F5] dark:text-[#161E2F] flex items-center justify-center font-mono text-xs font-bold shrink-0">
                  3
                </span>
                <div>
                  <strong className="text-[#161E2F] dark:text-[#FFF8F5]">Copy Your Key:</strong> Copy the generated API key string which typically starts with <code className="font-mono bg-[#FAF7F6] dark:bg-[#161E2F] px-1 py-0.5 rounded border border-[#E4DDDC] dark:border-[#384358]">sk-or-v1-...</code>.
                </div>
              </li>

              <li className="flex gap-3">
                <span className="w-6 h-6 rounded-full bg-[#161E2F] dark:bg-[#FFA586] text-[#FFF8F5] dark:text-[#161E2F] flex items-center justify-center font-mono text-xs font-bold shrink-0">
                  4
                </span>
                <div>
                  <strong className="text-[#161E2F] dark:text-[#FFF8F5]">Add to TransFlowstudio:</strong> Open the workspace sidebar, click on <strong className="text-[#161E2F] dark:text-[#FFF8F5]">OpenRouter Key</strong>, paste your key, and click <strong className="text-[#161E2F] dark:text-[#FFF8F5]">Add Key</strong>.
                </div>
              </li>
            </ol>

            {onOpenApiKeyModal && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenApiKeyModal();
                  }}
                  className="h-10 px-4 rounded-xl bg-[#B51A2B] hover:bg-[#541A2E] text-[#FFF8F5] text-xs font-semibold inline-flex items-center gap-2 transition-colors shadow-sm"
                >
                  <Key className="w-4 h-4" />
                  <span>Configure OpenRouter Key Now</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#E4DDDC] dark:border-[#384358] flex items-center justify-between bg-[#FAF7F6] dark:bg-[#161E2F]/50 shrink-0 text-xs">
          <div className="flex items-center gap-1.5 text-[#5A657A] dark:text-[#9BA5B8]">
            <ShieldCheck className="w-4 h-4 text-[#15803D] dark:text-[#86EFAC]" />
            <span>Secure client-side storage</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-4 rounded-lg bg-[#161E2F] hover:bg-[#242F49] dark:bg-[#FFA586] dark:hover:bg-[#FFB79D] text-[#FFF8F5] dark:text-[#161E2F] font-semibold transition-colors"
          >
            Got it
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
