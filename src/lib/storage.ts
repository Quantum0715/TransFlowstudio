import type {
  GlossaryTerm,
  ModelTokenUsageMap,
  TranslationRecord,
  WorkspacePreferences,
} from '../types/translation';

const STORAGE_KEYS = {
  preferences: 'verba_preferences_v1',
  history: 'verba_history_v1',
  glossary: 'verba_glossary_v1',
  modelTokenUsage: 'transflow_model_tokens_v1',
  customApiKey: 'transflow_custom_api_key_v1',
} as const;

export function loadCustomApiKey(): string {
  try {
    return window.localStorage.getItem(STORAGE_KEYS.customApiKey) || '';
  } catch {
    return '';
  }
}

export function saveCustomApiKey(key: string): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.customApiKey, key.trim());
  } catch {
    // ignore
  }
}

export function deleteCustomApiKey(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEYS.customApiKey);
  } catch {
    // ignore
  }
}

export const DEFAULT_PREFERENCES: WorkspacePreferences = {
  theme: 'light',
  sourceLang: 'auto',
  targetLang: 'hi',
  recentSourceLangs: ['en', 'hi', 'es'],
  recentTargetLangs: ['hi', 'en', 'es'],
  model: 'openrouter/free',
  tone: 'natural',
  autoTranslate: false,
  useGlossary: true,
};

export const DEFAULT_GLOSSARY: GlossaryTerm[] = [
  {
    id: 'g-default-1',
    sourceTerm: 'Workspace',
    targetTerm: 'वर्कस्पेस',
    sourceLang: 'en',
    targetLang: 'hi',
    note: 'Keep product UI term consistent across Hindi copy',
    enabled: true,
    createdAt: Date.now() - 86_400_000 * 3,
  },
  {
    id: 'g-default-2',
    sourceTerm: 'API Key',
    targetTerm: 'API Key',
    sourceLang: 'any',
    targetLang: 'any',
    note: 'Do not translate technical credential identifiers',
    enabled: true,
    createdAt: Date.now() - 86_400_000 * 2,
  },
];

export function loadPreferences(): WorkspacePreferences {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.preferences);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<WorkspacePreferences>;
    const savedModel = typeof parsed.model === 'string' ? parsed.model : '';
    const isFreeModel =
      savedModel === 'openrouter/free' ||
      savedModel === 'gemini-helium' ||
      savedModel.endsWith(':free');
    return {
      ...DEFAULT_PREFERENCES,
      ...parsed,
      model: isFreeModel ? savedModel : DEFAULT_PREFERENCES.model,
      recentSourceLangs:
        Array.isArray(parsed.recentSourceLangs) && parsed.recentSourceLangs.length > 0
          ? parsed.recentSourceLangs.slice(0, 3)
          : DEFAULT_PREFERENCES.recentSourceLangs,
      recentTargetLangs:
        Array.isArray(parsed.recentTargetLangs) && parsed.recentTargetLangs.length > 0
          ? parsed.recentTargetLangs.slice(0, 3)
          : DEFAULT_PREFERENCES.recentTargetLangs,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function savePreferences(prefs: WorkspacePreferences): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.preferences, JSON.stringify(prefs));
  } catch {
    // ignore quota errors
  }
}

export function loadHistory(): TranslationRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.history);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as TranslationRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveHistory(records: TranslationRecord[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(records.slice(0, 200)));
  } catch {
    // ignore quota errors
  }
}

export function loadGlossary(): GlossaryTerm[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.glossary);
    if (!raw) return DEFAULT_GLOSSARY;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as GlossaryTerm[]) : DEFAULT_GLOSSARY;
  } catch {
    return DEFAULT_GLOSSARY;
  }
}

export function saveGlossary(terms: GlossaryTerm[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.glossary, JSON.stringify(terms));
  } catch {
    // ignore quota errors
  }
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

export function loadModelTokenUsage(): ModelTokenUsageMap {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.modelTokenUsage);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as ModelTokenUsageMap;
    }
    return {};
  } catch {
    return {};
  }
}

export function saveModelTokenUsage(map: ModelTokenUsageMap): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.modelTokenUsage, JSON.stringify(map));
  } catch {
    // ignore quota errors
  }
}

export function formatTokenCompact(n: number): string {
  if (n >= 1_000_000) {
    const val = n / 1_000_000;
    return `${val % 1 === 0 ? val.toFixed(0) : val.toFixed(2).replace(/0$/, '')}M`;
  }
  if (n >= 10_000) {
    return `${(n / 1_000).toFixed(1).replace(/\.0$/, '')}k`;
  }
  return n.toLocaleString();
}
