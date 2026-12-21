import type { OpenRouterModel, ToneId, TranslationResult } from '../types/translation';
import { parseApiErrorPayload } from './apiError';
import { loadCustomApiKey } from './storage';

export interface ServerStatus {
  configured: boolean;
  models: OpenRouterModel[];
}

export interface TranslateRequestPayload {
  text: string;
  sourceLang: string;
  targetLang: string;
  tone: ToneId;
  model: string;
  glossary: Array<{ source: string; target: string }>;
}

export class TranslationApiError extends Error {
  code: string;
  status: number;

  constructor(message: string, code: string, status: number) {
    super(message);
    this.name = 'TranslationApiError';
    this.code = code;
    this.status = status;
  }
}

export async function fetchServerStatus(): Promise<ServerStatus> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  const customKey = loadCustomApiKey();
  if (customKey) {
    headers['X-OpenRouter-Api-Key'] = customKey;
  }
  const res = await fetch('/api/status', {
    method: 'GET',
    headers,
  });
  if (!res.ok) {
    throw new Error('Unable to reach translation server.');
  }
  return (await res.json()) as ServerStatus;
}

async function fetchWithClientTimeout(
  url: string,
  payload: unknown,
  externalSignal?: AbortSignal,
  timeoutMs = 26_000
): Promise<Response> {
  const controller = new AbortController();
  let timedOut = false;

  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  const timer = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };
  const customKey = loadCustomApiKey();
  if (customKey) {
    headers['X-OpenRouter-Api-Key'] = customKey;
  }

  try {
    return await fetch(url, {
      method: 'POST',
      signal: controller.signal,
      headers,
      body: JSON.stringify(payload),
    });
  } catch (err) {
    if (timedOut) {
      throw new TranslationApiError(
        'Translation took too long. Please click Retry.',
        'TIMEOUT',
        504
      );
    }
    throw err;
  } finally {
    window.clearTimeout(timer);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}

export async function requestTranslation(
  payload: TranslateRequestPayload,
  signal?: AbortSignal
): Promise<TranslationResult> {
  const res = await fetchWithClientTimeout('/api/translate', payload, signal, 26_000);

  const data = (await res.json().catch(() => ({}))) as Partial<TranslationResult> & {
    error?: unknown;
    code?: unknown;
  };

  if (!res.ok) {
    const parsed = parseApiErrorPayload(
      data,
      'Translation request failed. Please try again.',
      'REQUEST_FAILED'
    );
    throw new TranslationApiError(parsed.message, parsed.code, res.status);
  }

  return {
    translatedText: data.translatedText || '',
    detectedLanguageCode: data.detectedLanguageCode || '',
    detectedLanguageName: data.detectedLanguageName || '',
    transliteration: data.transliteration || '',
    alternatives: Array.isArray(data.alternatives) ? data.alternatives : [],
    notes: data.notes || '',
    model: data.model || payload.model,
    tokens: typeof data.tokens === 'number' ? data.tokens : null,
    promptTokens: typeof data.promptTokens === 'number' ? data.promptTokens : null,
    completionTokens: typeof data.completionTokens === 'number' ? data.completionTokens : null,
  };
}

export interface FixSentencePayload {
  text: string;
  sourceLang: string;
  model: string;
}

export interface FixSentenceResult {
  fixedText: string;
  changed: boolean;
  summary: string;
  model: string;
  tokens: number | null;
  promptTokens: number | null;
  completionTokens: number | null;
}

export async function requestFixSentence(
  payload: FixSentencePayload,
  signal?: AbortSignal
): Promise<FixSentenceResult> {
  const res = await fetchWithClientTimeout('/api/fix-sentence', payload, signal, 22_000);

  const data = (await res.json().catch(() => ({}))) as Partial<FixSentenceResult> & {
    error?: unknown;
    code?: unknown;
  };

  if (!res.ok) {
    const parsed = parseApiErrorPayload(
      data,
      'Could not fix sentence. Please try again.',
      'FIX_FAILED'
    );
    throw new TranslationApiError(parsed.message, parsed.code, res.status);
  }

  return {
    fixedText: data.fixedText || payload.text,
    changed: Boolean(data.changed),
    summary: data.summary || 'Fixed grammar and spelling',
    model: data.model || payload.model,
    tokens: typeof data.tokens === 'number' ? data.tokens : null,
    promptTokens: typeof data.promptTokens === 'number' ? data.promptTokens : null,
    completionTokens: typeof data.completionTokens === 'number' ? data.completionTokens : null,
  };
}
