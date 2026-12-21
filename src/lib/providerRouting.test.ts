import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GEMINI_PRIMARY_MODEL_ID,
  getValidGeminiKey,
  resolveActiveModelId,
  resolveProviderOrder,
  shouldRequireOpenRouterKey,
} from './providerRouting';

test('getValidGeminiKey rejects empty and placeholder keys', () => {
  assert.equal(getValidGeminiKey(undefined), '');
  assert.equal(getValidGeminiKey('   '), '');
  assert.equal(getValidGeminiKey('MY_GEMINI_API_KEY'), '');
  assert.equal(getValidGeminiKey(' AIzaTest123 '), 'AIzaTest123');
});

test('resolveProviderOrder always puts gemini before openrouter', () => {
  assert.deepEqual(resolveProviderOrder({ hasGemini: true, hasOpenRouter: true }), [
    'gemini',
    'openrouter',
  ]);
  assert.deepEqual(resolveProviderOrder({ hasGemini: true, hasOpenRouter: false }), ['gemini']);
  assert.deepEqual(resolveProviderOrder({ hasGemini: false, hasOpenRouter: true }), ['openrouter']);
  assert.deepEqual(resolveProviderOrder({ hasGemini: false, hasOpenRouter: false }), []);
});

test('resolveActiveModelId defaults to gemini-helium when unknown', () => {
  const allowed = new Set([GEMINI_PRIMARY_MODEL_ID, 'openrouter/free', 'google/gemma-4-31b-it:free']);
  assert.equal(resolveActiveModelId(undefined, allowed), GEMINI_PRIMARY_MODEL_ID);
  assert.equal(resolveActiveModelId('paid/model', allowed), GEMINI_PRIMARY_MODEL_ID);
  assert.equal(resolveActiveModelId('openrouter/free', allowed), 'openrouter/free');
  assert.equal(resolveActiveModelId('google/gemma-4-31b-it:free', allowed), 'google/gemma-4-31b-it:free');
});

test('shouldRequireOpenRouterKey triggers only when Gemini fails and no OpenRouter key exists', () => {
  assert.equal(shouldRequireOpenRouterKey({ geminiSucceeded: true, hasOpenRouterKey: false }), false);
  assert.equal(shouldRequireOpenRouterKey({ geminiSucceeded: false, hasOpenRouterKey: true }), false);
  assert.equal(shouldRequireOpenRouterKey({ geminiSucceeded: false, hasOpenRouterKey: false }), true);
});
