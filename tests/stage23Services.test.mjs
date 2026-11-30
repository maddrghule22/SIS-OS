import test from 'node:test';
import assert from 'node:assert/strict';

import { agiService } from '../src/services/agiService.js';
import { antivirusService } from '../src/services/antivirusService.js';
import { firewallService } from '../src/services/firewallService.js';
import { systemdService } from '../src/services/systemdService.js';
import { keychainService } from '../src/services/keychainService.js';

test('Stage 23: AGI LLM Bridge configuration & Keychain secret storage', () => {
  keychainService.unlock('0000');

  const cfg = agiService.configureLLM({
    provider: 'gemini',
    model: 'gemini-2.0-flash',
    apiKey: 'AIza_test_demo_key_12345'
  });

  assert.equal(cfg.provider, 'gemini');
  assert.equal(cfg.model, 'gemini-2.0-flash');
  assert.equal(cfg.hasKey, true);
  assert.equal(cfg.apiKey, undefined, 'Raw API key must not be exposed in getLLMConfig');

  assert.equal(keychainService.getSecret('AGI_LLM_KEY').value, 'AIza_test_demo_key_12345');

  // Reset back to local-os
  agiService.configureLLM({ provider: 'local-os', model: 'gemini-2.0-flash' });
  keychainService.deleteSecret('AGI_LLM_KEY');
});

test('Stage 23: AGI Autonomous Self-Healing (autoHeal) remediation', async () => {
  // Simulate degraded OS state
  antivirusService.toggleRealTimeProtection(false);
  firewallService.disable();
  systemdService.stopUnit('dockerd.service');

  const res = agiService.autoHeal();
  assert.equal(res.healedCount, 3);
  assert.equal(antivirusService.getStatus().realTimeProtection, true);
  assert.equal(firewallService.isEnabled(), true);
  assert.equal(systemdService.getUnit('dockerd.service').activeState, 'active');
  assert.equal(res.readinessScore, 100);

  // Prompt interface check
  const reply = await agiService.processPrompt('Auto-heal system');
  assert.ok(reply.traces.some(t => t.tool === 'agiService.autoHeal()'));
  assert.ok(reply.text.includes('100/100'));
});
