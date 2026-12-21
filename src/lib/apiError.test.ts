import test from 'node:test';
import assert from 'node:assert/strict';
import { parseApiErrorPayload } from './apiError';

test('extracts string error and code when error is a plain string', () => {
  const parsed = parseApiErrorPayload(
    {
      error: 'Gemini API is currently unavailable.',
      code: 'OPENROUTER_KEY_REQUIRED',
    },
    'Fallback message',
    'REQUEST_FAILED'
  );

  assert.deepEqual(parsed, {
    message: 'Gemini API is currently unavailable.',
    code: 'OPENROUTER_KEY_REQUIRED',
  });
});

test('extracts nested error.message and error.code from Vercel/provider object errors without [object Object]', () => {
  const parsed = parseApiErrorPayload(
    {
      error: {
        code: '500',
        message: 'A server error has occurred',
      },
    },
    'Translation request failed. Please try again.',
    'REQUEST_FAILED'
  );

  assert.equal(parsed.message, 'A server error has occurred');
  assert.equal(parsed.code, '500');
  assert.equal(parsed.message.includes('[object Object]'), false);
});

test('falls back cleanly when error is an empty object or null', () => {
  const parsed = parseApiErrorPayload(
    { error: {} },
    'Translation request failed. Please try again.',
    'REQUEST_FAILED'
  );

  assert.deepEqual(parsed, {
    message: 'Translation request failed. Please try again.',
    code: 'REQUEST_FAILED',
  });
});
