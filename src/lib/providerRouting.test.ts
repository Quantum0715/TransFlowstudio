import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_OPENROUTER_MODEL_ID,
  getValidOpenRouterKey,
  resolveActiveModelId,
  resolveOpenRouterKey,
  shouldPromptWaitOrOwnKey,
} from './providerRouting';

test('getValidOpenRouterKey rejects empty and placeholder keys', () => {
  assert.equal(getValidOpenRouterKey(undefined), '');
  assert.equal(getValidOpenRouterKey('   '), '');
  assert.equal(getValidOpenRouterKey('MY_OPENROUTER_API_KEY'), '');
  assert.equal(getValidOpenRouterKey(' sk-or-v1-abc123 '), 'sk-or-v1-abc123');
});

test('resolveOpenRouterKey prefers user custom key over server key', () => {
  assert.deepEqual(
    resolveOpenRouterKey({ customKey: 'sk-user', serverKey: 'sk-server' }),
    { apiKey: 'sk-user', source: 'custom' }
  );
  assert.deepEqual(
    resolveOpenRouterKey({ customKey: '', serverKey: 'sk-server' }),
    { apiKey: 'sk-server', source: 'server' }
  );
  assert.deepEqual(
    resolveOpenRouterKey({ customKey: '  ', serverKey: 'MY_OPENROUTER_API_KEY' }),
    { apiKey: '', source: 'none' }
  );
});

test('resolveActiveModelId defaults to openrouter/free for unknown or non-free ids', () => {
  const allowed = new Set([DEFAULT_OPENROUTER_MODEL_ID, 'google/gemma-4-31b-it:free']);
  assert.equal(resolveActiveModelId(undefined, allowed), DEFAULT_OPENROUTER_MODEL_ID);
  assert.equal(resolveActiveModelId('gemini-helium', allowed), DEFAULT_OPENROUTER_MODEL_ID);
  assert.equal(resolveActiveModelId('paid/model', allowed), DEFAULT_OPENROUTER_MODEL_ID);
  assert.equal(resolveActiveModelId('google/gemma-4-31b-it:free', allowed), 'google/gemma-4-31b-it:free');
});

test('shouldPromptWaitOrOwnKey triggers when server or missing key fails', () => {
  assert.equal(shouldPromptWaitOrOwnKey({ source: 'server', succeeded: true }), false);
  assert.equal(shouldPromptWaitOrOwnKey({ source: 'server', succeeded: false }), true);
  assert.equal(shouldPromptWaitOrOwnKey({ source: 'none', succeeded: false }), true);
  assert.equal(shouldPromptWaitOrOwnKey({ source: 'custom', succeeded: false }), false);
});
