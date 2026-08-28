import test from 'node:test';
import assert from 'node:assert/strict';
import { settingsService } from '../src/services/settingsService.js';

test('Settings Service - default values lookup', () => {
  assert.equal(settingsService.get('theme'), 'dark');
  assert.equal(settingsService.get('accentColor'), '#00f2fe');
  assert.equal(settingsService.get('soundEnabled'), true);
});

test('Settings Service - set and subscribe updates', async () => {
  let observedKey = null;
  let observedVal = null;

  const unsub = settingsService.subscribe((key, val) => {
    observedKey = key;
    observedVal = val;
  });

  await settingsService.set('theme', 'cyberpunk');
  assert.equal(settingsService.get('theme'), 'cyberpunk');
  assert.equal(observedKey, 'theme');
  assert.equal(observedVal, 'cyberpunk');

  unsub();
});
