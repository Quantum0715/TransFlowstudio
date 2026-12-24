export const DEFAULT_OPENROUTER_MODEL_ID = 'openrouter/free';

export type OpenRouterKeySource = 'custom' | 'server' | 'none';

export function getValidOpenRouterKey(raw: string | undefined): string {
  const key = (raw ?? '').trim();
  if (!key || key === 'MY_OPENROUTER_API_KEY') return '';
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

export function resolveActiveModelId(
  requestedModel: string | undefined,
  allowedIds: Set<string>
): string {
  const trimmed = (requestedModel ?? '').trim();
  const isAllowedKind =
    trimmed === DEFAULT_OPENROUTER_MODEL_ID || trimmed.endsWith(':free');
  if (isAllowedKind && allowedIds.has(trimmed)) {
    return trimmed;
  }
  return DEFAULT_OPENROUTER_MODEL_ID;
}

export function shouldPromptWaitOrOwnKey(params: {
  source: OpenRouterKeySource;
  succeeded: boolean;
}): boolean {
  if (params.succeeded) return false;
  return params.source === 'server' || params.source === 'none';
}
