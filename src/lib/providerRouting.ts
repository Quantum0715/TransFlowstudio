export type AiProvider = 'openrouter' | 'gemini';
export type OpenRouterKeySource = 'custom' | 'server' | 'none';

export const DEFAULT_OPENROUTER_MODEL_ID = 'openrouter/free';
export const GEMINI_PRIMARY_MODEL_ID = 'gemini-helium';

export function getValidOpenRouterKey(raw: string | undefined): string {
  const key = (raw ?? '').trim();
  if (!key || key === 'MY_OPENROUTER_API_KEY') return '';
  return key;
}

export function getValidGeminiKey(raw: string | undefined): string {
  const key = (raw ?? '').trim();
  if (!key || key === 'MY_GEMINI_API_KEY') return '';
  return key;
}

export function resolveOpenRouterKey(params: {
  customKey?: string;
  serverKey?: string;
}): { apiKey: string; source: OpenRouterKeySource } {
  const custom = getValidOpenRouterKey(params.customKey);
  if (custom) {
    return { apiKey: custom, source: 'custom' };
  }
  const server = getValidOpenRouterKey(params.serverKey);
  if (server) {
    return { apiKey: server, source: 'server' };
  }
  return { apiKey: '', source: 'none' };
}

export function resolveProviderOrder(params: {
  requestedModel?: string;
  hasOpenRouter: boolean;
  hasGemini: boolean;
  openRouterSource: OpenRouterKeySource;
}): AiProvider[] {
  const order: AiProvider[] = [];
  const preferGemini =
    params.openRouterSource !== 'custom' &&
    (params.requestedModel ?? '').trim() === GEMINI_PRIMARY_MODEL_ID;

  if (preferGemini) {
    if (params.hasGemini) order.push('gemini');
    if (params.hasOpenRouter) order.push('openrouter');
  } else {
    if (params.hasOpenRouter) order.push('openrouter');
    if (params.hasGemini) order.push('gemini');
  }
  return order;
}

export function resolveActiveModelId(
  requestedModel: string | undefined,
  allowedIds: Set<string>
): string {
  const trimmed = (requestedModel ?? '').trim();
  const isAllowedKind =
    trimmed === DEFAULT_OPENROUTER_MODEL_ID ||
    trimmed === GEMINI_PRIMARY_MODEL_ID ||
    trimmed.endsWith(':free');
  if (isAllowedKind && allowedIds.has(trimmed)) {
    return trimmed;
  }
  return DEFAULT_OPENROUTER_MODEL_ID;
}

export function shouldPromptWaitOrOwnKey(params: {
  openRouterSource: OpenRouterKeySource;
  succeeded: boolean;
  authError?: boolean;
}): boolean {
  if (params.succeeded) return false;
  if (params.openRouterSource === 'custom' && params.authError) return false;
  return params.openRouterSource === 'server' || params.openRouterSource === 'none';
}
