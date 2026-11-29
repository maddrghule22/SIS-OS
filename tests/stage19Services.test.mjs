import test from 'node:test';
import assert from 'node:assert/strict';
import { keychainService } from '../src/services/keychainService.js';
import { appRegistry } from '../src/services/appRegistry.js';

test('Stage 19: Keychain lock/unlock & secret CRUD', () => {
  keychainService.unlock('0000');
  assert.equal(keychainService.isLocked(), false);

  keychainService.setSecret('STAGE19_TEST_KEY', 'super_secret_token_99', 'API Token');
  const sec = keychainService.getSecret('STAGE19_TEST_KEY');
  assert.equal(sec.value, 'super_secret_token_99');

  const listed = keychainService.listSecrets().find(s => s.key === 'STAGE19_TEST_KEY');
  assert.ok(listed.maskedValue.endsWith('n_99'));

  // Lock vault prevents reading
  keychainService.lock();
  assert.equal(keychainService.isLocked(), true);
  assert.throws(() => keychainService.getSecret('STAGE19_TEST_KEY'), /locked/);
  assert.throws(() => keychainService.unlock('9999'), /Invalid master PIN/);

  keychainService.unlock('0000');
  assert.equal(keychainService.deleteSecret('STAGE19_TEST_KEY'), true);
});

test('Stage 19: Keychain App Registry entry', () => {
  const app = appRegistry.getById('keychain');
  assert.ok(app);
  assert.equal(app.name, 'Keychain Vault');
  assert.equal(app.icon, 'KeyRound');
});
