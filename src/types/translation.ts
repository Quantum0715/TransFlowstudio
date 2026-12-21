export type WorkspaceView = 'translator' | 'history' | 'saved';

export type ToneId = 'natural' | 'formal' | 'casual' | 'business' | 'technical' | 'literary';

export interface LanguageOption {
  code: string;
  name: string;
  nativeName: string;
  speechCode: string;
  region: 'Popular' | 'South Asia' | 'Europe' | 'East & Southeast Asia' | 'Middle East & Africa';
  rtl?: boolean;
}

export interface ToneOption {
  id: ToneId;
  label: string;
  description: string;
}

export interface OpenRouterModel {
  id: string;
  label: string;
  provider: string;
  speed: string;
  contextLength?: number;
  maxCompletionTokens?: number | null;
}

export interface ModelTokenUsage {
  usedTokens: number;
  promptTokens: number;
  completionTokens: number;
  lastRequestTokens: number;
  requests: number;
  updatedAt: number;
}

export type ModelTokenUsageMap = Record<string, ModelTokenUsage>;

export interface GlossaryTerm {
  id: string;
  sourceTerm: string;
  targetTerm: string;
  sourceLang: string; // 'any' or language code
  targetLang: string; // 'any' or language code
  note: string;
  enabled: boolean;
  createdAt: number;
}

export interface TranslationResult {
  translatedText: string;
  detectedLanguageCode: string;
  detectedLanguageName: string;
  transliteration: string;
  alternatives: string[];
  notes: string;
  model: string;
  tokens: number | null;
  promptTokens?: number | null;
  completionTokens?: number | null;
}

export interface TranslationRecord {
  id: string;
  sourceText: string;
  translatedText: string;
  sourceLang: string;
  detectedLanguageCode?: string;
  detectedLanguageName?: string;
  targetLang: string;
  tone: ToneId;
  model: string;
  transliteration?: string;
  alternatives?: string[];
  notes?: string;
  saved: boolean;
  wordCount: number;
  createdAt: number;
}

export interface WorkspacePreferences {
  theme: 'light' | 'dark';
  sourceLang: string;
  targetLang: string;
  recentSourceLangs: string[];
  recentTargetLangs: string[];
  model: string;
  tone: ToneId;
  autoTranslate: boolean;
  useGlossary: boolean;
}
