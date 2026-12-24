import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_OPENROUTER_MODEL_ID,
  GEMINI_PRIMARY_MODEL_ID,
  getValidGeminiKey,
  getValidOpenRouterKey,
  resolveActiveModelId,
  resolveOpenRouterKey,
  resolveProviderOrder,
  shouldPromptWaitOrOwnKey,
} from './providerRouting';

test('valid key helpers reject empty and placeholder strings', () => {
  assert.equal(getValidOpenRouterKey(undefined), '');
  assert.equal(getValidOpenRouterKey('MY_OPENROUTER_API_KEY'), '');
  assert.equal(getValidOpenRouterKey(' sk-or-v1-123 '), 'sk-or-v1-123');
  assert.equal(getValidGeminiKey(undefined), '');
  assert.equal(getValidGeminiKey('MY_GEMINI_API_KEY'), '');
  assert.equal(getValidGeminiKey(' AIza123 '), 'AIza123');
});

test('resolveOpenRouterKey prefers custom user key over server key', () => {
  assert.deepEqual(
    resolveOpenRouterKey({ customKey: 'sk-user', serverKey: 'sk-server' }),
    { apiKey: 'sk-user', source: 'custom' }
  );
  assert.deepEqual(
    resolveOpenRouterKey({ customKey: '', serverKey: 'sk-server' }),
    { apiKey: 'sk-server', source: 'server' }
  );
  assert.deepEqual(
    resolveOpenRouterKey({ customKey: ' ', serverKey: 'MY_OPENROUTER_API_KEY' }),
    { apiKey: '', source: 'none' }
  );
});

test('resolveProviderOrder respects selected model and custom key priority', () => {
  assert.deepEqual(
    resolveProviderOrder({
      requestedModel: DEFAULT_OPENROUTER_MODEL_ID,
      hasOpenRouter: true,
      hasGemini: true,
      openRouterSource: 'server',
    }),
    ['openrouter', 'gemini']
  );
  assert.deepEqual(
    resolveProviderOrder({
      requestedModel: GEMINI_PRIMARY_MODEL_ID,
      hasOpenRouter: true,
      hasGemini: true,
      openRouterSource: 'server',
    }),
    ['gemini', 'openrouter']
  );
  assert.deepEqual(
    resolveProviderOrder({
      requestedModel: GEMINI_PRIMARY_MODEL_ID,
      hasOpenRouter: true,
      hasGemini: true,
      openRouterSource: 'custom',
    }),
    ['openrouter', 'gemini']
  );
  assert.deepEqual(
    resolveProviderOrder({
      requestedModel: DEFAULT_OPENROUTER_MODEL_ID,
      hasOpenRouter: false,
      hasGemini: true,
      openRouterSource: 'none',
    }),
    ['gemini']
  );
});

test('resolveActiveModelId allows openrouter/free, gemini-helium, and :free models only', () => {
  const allowed = new Set([
    DEFAULT_OPENROUTER_MODEL_ID,
    GEMINI_PRIMARY_MODEL_ID,
    'google/gemma-4-31b-it:free',
  ]);
  assert.equal(resolveActiveModelId(undefined, allowed), DEFAULT_OPENROUTER_MODEL_ID);
  assert.equal(resolveActiveModelId(GEMINI_PRIMARY_MODEL_ID, allowed), GEMINI_PRIMARY_MODEL_ID);
  assert.equal(resolveActiveModelId('paid/model', allowed), DEFAULT_OPENROUTER_MODEL_ID);
  assert.equal(resolveActiveModelId('google/gemma-4-31b-it:free', allowed), 'google/gemma-4-31b-it:free');
});

test('shouldPromptWaitOrOwnKey triggers when server providers fail without a valid custom key', () => {
  assert.equal(
    shouldPromptWaitOrOwnKey({ openRouterSource: 'server', succeeded: false }),
    true
  );
  assert.equal(
    shouldPromptWaitOrOwnKey({ openRouterSource: 'none', succeeded: false }),
    true
  );
  assert.equal(
    shouldPromptWaitOrOwnKey({ openRouterSource: 'server', succeeded: true }),
    false
  );
  assert.equal(
    shouldPromptWaitOrOwnKey({ openRouterSource: 'custom', succeeded: false, authError: true }),
    false
  );
});
