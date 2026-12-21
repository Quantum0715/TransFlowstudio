export interface ParsedApiError {
  message: string;
  code: string;
}

function readNonEmptyString(value: unknown): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : '';
}

/**
 * Safely extracts a readable error message and code from any HTTP JSON error body,
 * including nested shapes like Vercel's `{ error: { code, message } }`.
 * Never returns `[object Object]`.
 */
export function parseApiErrorPayload(
  payload: unknown,
  fallbackMessage: string,
  fallbackCode: string
): ParsedApiError {
  if (!payload || typeof payload !== 'object') {
    return { message: fallbackMessage, code: fallbackCode };
  }

  const record = payload as Record<string, unknown>;
  const topCode = readNonEmptyString(record.code);

  // Shape 1: { error: "Human readable message", code: "ERR_CODE" }
  const directErrorStr = readNonEmptyString(record.error);
  if (directErrorStr) {
    return {
      message: directErrorStr,
      code: topCode || fallbackCode,
    };
  }

  // Shape 2: { error: { message: "...", code: "..." } } (e.g., Vercel / OpenRouter / Google)
  if (record.error && typeof record.error === 'object' && !Array.isArray(record.error)) {
    const nested = record.error as Record<string, unknown>;
    const nestedMessage =
      readNonEmptyString(nested.message) ||
      readNonEmptyString(nested.error) ||
      readNonEmptyString(nested.detail);
    const nestedCode = readNonEmptyString(nested.code);

    if (nestedMessage) {
      return {
        message: nestedMessage,
        code: topCode || nestedCode || fallbackCode,
      };
    }

    if (nestedCode) {
      return {
        message: `${fallbackMessage} (${nestedCode})`,
        code: topCode || nestedCode,
      };
    }
  }

  // Shape 3: { message: "..." }
  const topMessage = readNonEmptyString(record.message) || readNonEmptyString(record.detail);
  if (topMessage) {
    return {
      message: topMessage,
      code: topCode || fallbackCode,
    };
  }

  return {
    message: fallbackMessage,
    code: topCode || fallbackCode,
  };
}
