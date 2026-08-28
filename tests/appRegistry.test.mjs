import test from 'node:test';
import assert from 'node:assert/strict';
import { appRegistry, APPLICATION_REGISTRY } from '../src/services/appRegistry.js';

test('App Registry - retrieves all registered apps', () => {
  const all = appRegistry.getAll();
  assert.ok(all.length >= 8, 'Should have at least 8 core apps');
  assert.ok(all.some(a => a.id === 'fileManager'), 'Should include fileManager');
  assert.ok(all.some(a => a.id === 'terminal'), 'Should include terminal');
  assert.ok(all.some(a => a.id === 'settings'), 'Should include settings');
});

test('App Registry - getById lookup', () => {
  const terminal = appRegistry.getById('terminal');
  assert.equal(terminal.name, 'Terminal');
  assert.equal(terminal.category, 'system');

  const nonExistent = appRegistry.getById('non_existent_app_123');
  assert.equal(nonExistent, null);
});

test('App Registry - search query', () => {
  const searchResults = appRegistry.search('code');
  assert.ok(searchResults.some(a => a.id === 'textEditor'), 'Search for "code" should find textEditor');

  const emptyResults = appRegistry.search('xyz999nonexistent');
  assert.equal(emptyResults.length, 0);
});

test('App Registry - category filter', () => {
  const systemApps = appRegistry.getByCategory('system');
  assert.ok(systemApps.length >= 3, 'Should have multiple system apps');
  assert.ok(systemApps.every(a => a.category === 'system'));
});
