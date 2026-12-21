export type AiProvider = 'gemini' | 'openrouter';

export const GEMINI_PRIMARY_MODEL_ID = 'gemini-helium';
export const DEFAULT_OPENROUTER_MODEL_ID = 'openrouter/free';

export function getValidGeminiKey(raw: string | undefined): string {
  const key = (raw ?? '').trim();
  if (!key || key === 'MY_GEMINI_API_KEY') return '';
  return key;
}

export function resolveProviderOrder(params: {
  hasGemini: boolean;
  hasOpenRouter: boolean;
}): AiProvider[] {
  const order: AiProvider[] = [];
  if (params.hasGemini) order.push('gemini');
  if (params.hasOpenRouter) order.push('openrouter');
  return order;
}

export function resolveActiveModelId(
  requestedModel: string | undefined,
  allowedIds: Set<string>
): string {
  const trimmed = (requestedModel ?? '').trim();
  const isAllowedKind =
    trimmed === GEMINI_PRIMARY_MODEL_ID ||
    trimmed === DEFAULT_OPENROUTER_MODEL_ID ||
    trimmed.endsWith(':free');
  if (isAllowedKind && allowedIds.has(trimmed)) {
    return trimmed;
  }
  return GEMINI_PRIMARY_MODEL_ID;
}

export function shouldRequireOpenRouterKey(params: {
  geminiSucceeded: boolean;
  hasOpenRouterKey: boolean;
}): boolean {
  return !params.geminiSucceeded && !params.hasOpenRouterKey;
}
