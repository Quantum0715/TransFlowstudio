import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Clock,
  Home,
  Key,
  Languages,
  Moon,
  PanelLeftClose,
  Plus,
  Sun,
  Trash2,
  Eye,
  EyeOff,
  X,
  Check,
  AlertTriangle,
  BookOpen,
} from 'lucide-react';
import type { WorkspaceView } from '../types/translation';

interface SidebarProps {
  activeView: WorkspaceView;
  onSelectView: (view: WorkspaceView) => void;
  theme: 'light' | 'dark';
  onThemeChange: (theme: 'light' | 'dark') => void;
  counts: {
    historyTotal: number;
    savedTotal: number;
    totalWordsTranslated: number;
  };
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
  onGoHome: () => void;
  customApiKey: string;
  onSaveCustomApiKey: (key: string) => void;
  onDeleteCustomApiKey: () => void;
  onOpenGuide: () => void;
}

export function Sidebar({
  activeView,
  onSelectView,
  theme,
  onThemeChange,
  counts,
  open,
  onToggle,
  onClose,
  onGoHome,
  customApiKey,
  onSaveCustomApiKey,
  onDeleteCustomApiKey,
  onOpenGuide,
}: SidebarProps) {
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState(customApiKey);
  const [showKeyText, setShowKeyText] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    setApiKeyInput(customApiKey);
  }, [customApiKey]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && window.innerWidth < 1024) {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const navItems: Array<{
    id: WorkspaceView;
    label: string;
    icon: typeof Languages;
    count?: number;
  }> = [
    { id: 'translator', label: 'Translator', icon: Languages },
    { id: 'history', label: 'History', icon: Clock, count: counts.historyTotal },
    { id: 'saved', label: 'Saved', icon: Bookmark, count: counts.savedTotal },
  ];

  const handleNav = (id: WorkspaceView) => {
    onSelectView(id);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      onClose();
    }
  };

  const handleSaveKeySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveCustomApiKey(apiKeyInput.trim());
    setSavedSuccess(true);
    window.setTimeout(() => {
      setSavedSuccess(false);
      setShowApiKeyModal(false);
    }, 700);
  };

  const handleConfirmDeleteKey = () => {
    onDeleteCustomApiKey();
    setApiKeyInput('');
    setShowConfirmDelete(false);
    setShowApiKeyModal(false);
  };

  return (
    <>
      {/* Mobile dim backdrop when slider drawer is open */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-[2px] transition-opacity duration-200 ${
          open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Sliding Left Sidebar Drawer (Desktop & Mobile) */}
      <aside
        aria-label="Sidebar navigation"
        aria-hidden={!open}
        className={`fixed inset-y-0 left-0 z-50 w-[240px] flex flex-col bg-white dark:bg-[#242F49]/95 dark:backdrop-blur-md border-r border-[#E4DDDC] dark:border-[#384358] transform transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          open ? 'translate-x-0 shadow-lg shadow-[#161E2F]/10 dark:shadow-black/50 lg:shadow-none' : '-translate-x-full'
        }`}
      >
        {/* Brand header — clean single-line wordmark + collapse trigger */}
        <div className="h-14 px-5 flex items-center justify-between border-b border-[#E4DDDC] dark:border-[#384358] shrink-0">
          <button
            type="button"
            onClick={onGoHome}
            title="Return to TransFlowstudio home"
            className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B51A2B] dark:focus-visible:ring-[#FFA586] rounded-md"
          >
            <span
              aria-hidden="true"
              className="w-6 h-6 rounded-full bg-[#161E2F] dark:bg-[#FFA586] text-[#FFF8F5] dark:text-[#161E2F] flex items-center justify-center font-display text-[10px] font-bold tracking-tight shrink-0"
            >
              TF
            </span>
            <span className="font-display text-[15px] font-bold tracking-tight text-[#161E2F] dark:text-[#FFF8F5] whitespace-nowrap shrink-0">
              TransFlowstudio
            </span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Slide sidebar closed"
            title="Hide sidebar"
            className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#5A657A] hover:text-[#161E2F] hover:bg-[#FAF7F6] dark:text-[#C8D0DF] dark:hover:text-[#FFF8F5] dark:hover:bg-[#384358]/60 transition-colors"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        </div>

        {/* Primary Workspace Navigation */}
        <nav aria-label="Workspace navigation" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                aria-current={isActive ? 'page' : undefined}
                tabIndex={open ? 0 : -1}
                className={`w-full h-10 px-3 rounded-lg flex items-center justify-between gap-3 text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B51A2B] dark:focus-visible:ring-[#FFA586] ${
                  isActive
                    ? 'bg-[#FFA586]/25 text-[#B51A2B] dark:bg-[#541A2E] dark:text-[#FFA586]'
                    : 'text-[#384358] hover:text-[#161E2F] hover:bg-[#FAF7F6] dark:text-[#C8D0DF] dark:hover:text-[#FFF8F5] dark:hover:bg-[#384358]/60'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.count === 'number' && item.count > 0 && (
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      isActive
                        ? 'text-[#B51A2B] dark:text-[#FFA586]'
                        : 'text-[#6D7688] dark:text-[#9BA5B8]'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}

          <div className="pt-3 mt-3 border-t border-[#E4DDDC] dark:border-[#384358] space-y-1">
            {/* Custom OpenRouter API Key manager trigger */}
            <button
              type="button"
              onClick={() => {
                setApiKeyInput(customApiKey);
                setShowConfirmDelete(false);
                setShowApiKeyModal(true);
              }}
              tabIndex={open ? 0 : -1}
              className={`w-full h-10 px-3 rounded-lg flex items-center justify-between gap-2 text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B51A2B] dark:focus-visible:ring-[#FFA586] ${
                customApiKey
                  ? 'bg-[#15803D]/10 text-[#15803D] dark:bg-[#15803D]/25 dark:text-[#86EFAC]'
                  : 'text-[#384358] hover:text-[#161E2F] hover:bg-[#FAF7F6] dark:text-[#C8D0DF] dark:hover:text-[#FFF8F5] dark:hover:bg-[#384358]/60'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Key className="w-4 h-4 shrink-0" />
                <span className="truncate">OpenRouter Key</span>
              </span>
              {customApiKey && (
                <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-white dark:bg-[#161E2F] border border-[#E4DDDC] dark:border-[#384358] shrink-0 text-[#15803D] dark:text-[#86EFAC]">
                  Active
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenGuide}
              tabIndex={open ? 0 : -1}
              className="w-full h-10 px-3 rounded-lg flex items-center gap-2.5 text-sm font-medium text-[#384358] hover:text-[#161E2F] hover:bg-[#FAF7F6] dark:text-[#C8D0DF] dark:hover:text-[#FFF8F5] dark:hover:bg-[#384358]/60 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B51A2B] dark:focus-visible:ring-[#FFA586]"
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span className="truncate">Guide & API Setup</span>
            </button>

            <button
              type="button"
              onClick={onGoHome}
              tabIndex={open ? 0 : -1}
              className="w-full h-10 px-3 rounded-lg flex items-center gap-2.5 text-sm font-medium text-[#384358] hover:text-[#161E2F] hover:bg-[#FAF7F6] dark:text-[#C8D0DF] dark:hover:text-[#FFF8F5] dark:hover:bg-[#384358]/60 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B51A2B] dark:focus-visible:ring-[#FFA586]"
            >
              <Home className="w-4 h-4 shrink-0" />
              <span className="truncate">Back to Home</span>
            </button>
          </div>
        </nav>

        {/* Quiet Workspace Summary & Theme Switch */}
        <div className="p-4 border-t border-[#E4DDDC] dark:border-[#384358] space-y-4">
          <div className="space-y-1.5 text-xs">
            <div className="flex items-center justify-between text-[#5A657A] dark:text-[#C8D0DF]">
              <span>Words translated</span>
              <span className="font-mono tabular-nums text-[#161E2F] dark:text-[#FFF8F5]">
                {counts.totalWordsTranslated.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between text-[#5A657A] dark:text-[#C8D0DF]">
              <span>Saved phrases</span>
              <span className="font-mono tabular-nums text-[#161E2F] dark:text-[#FFF8F5]">
                {counts.savedTotal.toLocaleString()}
              </span>
            </div>
          </div>

          <div
            role="group"
            aria-label="Color theme"
            className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#F2ECEB] dark:bg-[#161E2F] dark:border dark:border-[#384358]"
          >
            <button
              type="button"
              onClick={() => onThemeChange('light')}
              tabIndex={open ? 0 : -1}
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
              tabIndex={open ? 0 : -1}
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
        </div>
      </aside>

      {/* Left-edge tactile slider tab — tap to slide sidebar open or closed */}
      <button
        type="button"
        onClick={onToggle}
        aria-label={open ? 'Collapse left sidebar' : 'Expand left sidebar'}
        title={open ? 'Hide sidebar' : 'Show sidebar'}
        className={`fixed top-1/2 -translate-y-1/2 z-50 w-6 h-12 rounded-r-lg border border-l-0 border-[#D6CED0] dark:border-[#384358] bg-white dark:bg-[#242F49] hover:bg-[#FAF7F6] dark:hover:bg-[#541A2E] text-[#384358] dark:text-[#FFA586] hover:text-[#B51A2B] dark:hover:text-[#FFA586] shadow-sm inline-flex items-center justify-center transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B51A2B] dark:focus-visible:ring-[#FFA586] ${
          open ? 'translate-x-[240px]' : 'translate-x-0'
        }`}
      >
        {open ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
      </button>

      {/* Custom OpenRouter API Key Management Modal */}
      {showApiKeyModal &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="api-key-modal-title"
            onClick={() => {
              setShowApiKeyModal(false);
              setShowConfirmDelete(false);
            }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#161E2F]/70 backdrop-blur-sm p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-[#E4DDDC] dark:border-[#384358] bg-white dark:bg-[#242F49] text-[#161E2F] dark:text-[#FFF8F5] shadow-2xl shadow-[#161E2F]/25 dark:shadow-black/60 overflow-hidden"
            >
              {/* Header */}
              <div className="px-6 py-4 border-b border-[#E4DDDC] dark:border-[#384358] flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#FAF7F6] dark:bg-[#161E2F] border border-[#E4DDDC] dark:border-[#384358] flex items-center justify-center text-[#B51A2B] dark:text-[#FFA586] shrink-0">
                    <Key className="w-4 h-4" />
                  </div>
                  <div>
                    <h3
                      id="api-key-modal-title"
                      className="font-display text-base font-bold tracking-tight"
                    >
                      Custom OpenRouter API Key
                    </h3>
                    <p className="text-xs text-[#5A657A] dark:text-[#9BA5B8]">
                      Use your own key to power translations
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowApiKeyModal(false);
                    setShowConfirmDelete(false);
                  }}
                  aria-label="Close modal"
                  className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#5A657A] hover:text-[#161E2F] hover:bg-[#FAF7F6] dark:text-[#C8D0DF] dark:hover:text-[#FFF8F5] dark:hover:bg-[#384358]/60 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Body */}
              <div className="px-6 py-5 space-y-4">
                <p className="text-xs leading-relaxed text-[#384358] dark:text-[#C8D0DF]">
                  By default, TransFlowstudio uses built-in free routing. If you add your personal OpenRouter API key here, your requests will use your custom key. It is saved securely in your browser&apos;s local storage.
                </p>

                {showConfirmDelete ? (
                  <div className="rounded-xl border border-[#B51A2B]/30 bg-[#FFF8F5] dark:bg-[#541A2E]/40 p-4 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#B51A2B] dark:text-[#FFA586]">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>Confirm Deletion</span>
                    </div>
                    <p className="text-xs text-[#161E2F] dark:text-[#FFF8F5]">
                      Are you sure you want to delete your custom OpenRouter API key? The workspace will revert to default built-in routing.
                    </p>
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={handleConfirmDeleteKey}
                        className="h-8 px-3.5 rounded-lg bg-[#B51A2B] hover:bg-[#541A2E] text-[#FFF8F5] text-xs font-medium transition-colors"
                      >
                        Yes, Delete Key
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowConfirmDelete(false)}
                        className="h-8 px-3 rounded-lg border border-[#E4DDDC] dark:border-[#384358] bg-white dark:bg-[#242F49] text-xs font-medium text-[#384358] dark:text-[#C8D0DF] hover:bg-[#FAF7F6]"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSaveKeySubmit} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-[#161E2F] dark:text-[#FFF8F5]">
                        API Key (starts with <code className="font-mono text-[11px]">sk-or-v1-...</code>)
                      </label>
                      <div className="relative flex items-center">
                        <input
                          type={showKeyText ? 'text' : 'password'}
                          value={apiKeyInput}
                          onChange={(e) => setApiKeyInput(e.target.value)}
                          placeholder="sk-or-v1-..."
                          className="w-full h-10 pl-3 pr-10 rounded-lg border border-[#E4DDDC] dark:border-[#384358] bg-[#FAF7F6] dark:bg-[#161E2F] text-sm text-[#161E2F] dark:text-[#FFF8F5] placeholder-[#8E96A5] font-mono focus:outline-none focus:ring-2 focus:ring-[#B51A2B] dark:focus:ring-[#FFA586]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowKeyText((prev) => !prev)}
                          aria-label={showKeyText ? 'Hide API key' : 'View API key'}
                          className="absolute right-2.5 p-1 rounded text-[#5A657A] hover:text-[#161E2F] dark:text-[#C8D0DF] dark:hover:text-[#FFF8F5]"
                        >
                          {showKeyText ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    {savedSuccess && (
                      <div className="flex items-center gap-2 text-xs text-[#15803D] dark:text-[#86EFAC] font-medium">
                        <Check className="w-4 h-4" />
                        <span>API key saved successfully!</span>
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-2">
                      {customApiKey ? (
                        <button
                          type="button"
                          onClick={() => setShowConfirmDelete(true)}
                          className="h-9 px-3 rounded-lg border border-[#B51A2B]/40 text-[#B51A2B] dark:text-[#FFA586] hover:bg-[#B51A2B]/10 text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete Key</span>
                        </button>
                      ) : (
                        <div />
                      )}

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setShowApiKeyModal(false);
                            setShowConfirmDelete(false);
                          }}
                          className="h-9 px-3 rounded-lg border border-[#E4DDDC] dark:border-[#384358] bg-white dark:bg-[#242F49] text-xs font-medium text-[#384358] dark:text-[#C8D0DF] hover:bg-[#FAF7F6]"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="h-9 px-4 rounded-lg bg-[#B51A2B] hover:bg-[#541A2E] text-[#FFF8F5] text-xs font-semibold transition-colors"
                        >
                          {customApiKey ? 'Update Key' : 'Add Key'}
                        </button>
                      </div>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
