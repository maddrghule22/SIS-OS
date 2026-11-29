import test from 'node:test';
import assert from 'node:assert/strict';

import { firewallService, FIREWALL_PROFILES } from '../src/services/firewallService.js';
import { appRegistry } from '../src/services/appRegistry.js';
import { eventBus } from '../src/services/eventBus.js';

test('Stage 15: Firewall State Control & Toggle Events', () => {
  let statusEvent = null;
  const unsub = eventBus.on('firewall:status_changed', (d) => {
    statusEvent = d;
  });

  assert.equal(firewallService.isEnabled(), true);

  firewallService.disable();
  assert.equal(firewallService.isEnabled(), false);
  assert.equal(statusEvent?.enabled, false);

  firewallService.enable();
  assert.equal(firewallService.isEnabled(), true);
  assert.equal(statusEvent?.enabled, true);

  unsub();
});

test('Stage 15: Security Profiles & Default Policies', () => {
  assert.ok(FIREWALL_PROFILES.desktop);
  assert.ok(FIREWALL_PROFILES.strict);
  assert.ok(FIREWALL_PROFILES.server);

  // Apply strict profile
  const strict = firewallService.applyProfile('strict');
  assert.equal(strict.id, 'strict');
  assert.equal(firewallService.getDefaultPolicies().incoming, 'DENY');
  assert.equal(firewallService.getDefaultPolicies().outgoing, 'DENY');

  // Apply permissive profile
  firewallService.applyProfile('permissive');
  assert.equal(firewallService.getDefaultPolicies().incoming, 'ALLOW');
  assert.equal(firewallService.getDefaultPolicies().outgoing, 'ALLOW');

  // Reset to desktop default
  firewallService.applyProfile('desktop');
  assert.equal(firewallService.getDefaultPolicies().incoming, 'DENY');
  assert.equal(firewallService.getDefaultPolicies().outgoing, 'ALLOW');

  // Rejection of unknown profile
  assert.throws(() => firewallService.applyProfile('invalid_profile_name'), /Unknown firewall profile/);
});

test('Stage 15: Rule Management, Validation, and Hit Counters', () => {
  let ruleAddedEvent = null;
  let ruleRemovedEvent = null;

  const unsubAdd = eventBus.on('firewall:rule_added', (d) => {
    ruleAddedEvent = d;
  });
  const unsubRemove = eventBus.on('firewall:rule_removed', (d) => {
    ruleRemovedEvent = d;
  });

  // Parameter validation
  assert.throws(() => firewallService.addRule({ name: '' }), /Rule name is required/);
  assert.throws(() => firewallService.addRule({ name: 'Test', direction: 'SIDEWAYS' }), /Invalid direction/);
  assert.throws(() => firewallService.addRule({ name: 'Test', action: 'MAYBE' }), /Invalid action/);
  assert.throws(() => firewallService.addRule({ name: 'Test', port: 99999 }), /Port must be a valid integer/);

  // Add custom rule
  const custom = firewallService.addRule({
    name: 'Allow Custom Dev Server',
    direction: 'IN',
    protocol: 'TCP',
    port: 3000,
    action: 'ALLOW'
  });

  assert.ok(custom.id);
  assert.equal(custom.port, 3000);
  assert.equal(ruleAddedEvent?.id, custom.id);

  // Toggle rule
  const toggled = firewallService.toggleRule(custom.id);
  assert.equal(toggled.enabled, false);
  firewallService.toggleRule(custom.id, true);
  assert.equal(firewallService.getRuleById(custom.id).enabled, true);

  // Remove rule
  const removed = firewallService.removeRule(custom.id);
  assert.equal(removed, true);
  assert.equal(ruleRemovedEvent?.id, custom.id);
  assert.equal(firewallService.getRuleById(custom.id), null);

  unsubAdd();
  unsubRemove();
});

test('Stage 15: Stateful Packet Inspection & Verdict Evaluation', () => {
  let blockedEvent = null;
  const unsub = eventBus.on('firewall:packet_blocked', (d) => {
    blockedEvent = d;
  });

  // Ensure desktop profile and enabled state
  firewallService.applyProfile('desktop');
  firewallService.enable();

  // Test 1: Inbound HTTP 80 -> ALLOW
  const resHttp = firewallService.evaluatePacket({ direction: 'IN', protocol: 'TCP', port: 80 });
  assert.equal(resHttp.verdict, 'ALLOW');
  assert.ok(resHttp.matchedRule);
  assert.equal(resHttp.matchedRule.id, 'rule_http');

  // Test 2: Inbound Telnet 23 -> DENY (matched rule_telnet)
  const resTelnet = firewallService.evaluatePacket({ direction: 'IN', protocol: 'TCP', port: 23 });
  assert.equal(resTelnet.verdict, 'DENY');
  assert.equal(resTelnet.matchedRule.id, 'rule_telnet');
  assert.equal(blockedEvent?.port, 23);

  // Test 3: Unsolicited Inbound unlisted port 8888 -> Default policy DENY
  const resUnknown = firewallService.evaluatePacket({ direction: 'IN', protocol: 'TCP', port: 8888 });
  assert.equal(resUnknown.verdict, 'DENY');
  assert.equal(resUnknown.matchedRule, null);
  assert.ok(resUnknown.reason.includes('Default Incoming policy'));

  // Test 4: Outbound DNS 53 -> ALLOW
  const resDns = firewallService.evaluatePacket({ direction: 'OUT', protocol: 'UDP', port: 53 });
  assert.equal(resDns.verdict, 'ALLOW');

  // Test 5: Bypass when firewall disabled
  firewallService.disable();
  const resBypass = firewallService.evaluatePacket({ direction: 'IN', protocol: 'TCP', port: 23 });
  assert.equal(resBypass.verdict, 'ALLOW');
  assert.ok(resBypass.reason.includes('disabled'));

  // Re-enable for subsequent stability
  firewallService.enable();
  unsub();
});

test('Stage 15: Firewall Application Registry Integration', () => {
  const app = appRegistry.getById('firewall');
  assert.ok(app, 'firewall must be registered');
  assert.equal(app.name, 'Firewall');
  assert.equal(app.category, 'system');
  assert.equal(app.icon, 'ShieldCheck');
  assert.ok(app.keywords.includes('ufw'));
  assert.ok(app.keywords.includes('iptables'));
  assert.ok(app.keywords.includes('packet'));
});
