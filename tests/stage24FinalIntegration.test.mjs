import test from 'node:test';
import assert from 'node:assert/strict';

import { appRegistry } from '../src/services/appRegistry.js';
import { agiService } from '../src/services/agiService.js';
import { telemetryService } from '../src/services/telemetryService.js';
import { securityAuditService } from '../src/services/securityAuditService.js';
import { antivirusService } from '../src/services/antivirusService.js';

test('Stage 24: Complete Application Registry integrity (25+ native apps)', () => {
  const apps = appRegistry.getAll();
  assert.ok(apps.length >= 25, `Expected at least 25 registered apps, got ${apps.length}`);

  const requiredIds = [
    'fileManager', 'terminal', 'settings', 'systemMonitor',
    'doom', 'antivirus', 'agiCore', 'firewall', 'containerManager',
    'serviceManager', 'keychain', 'automationStudio', 'certManager', 'diagnosticsHub'
  ];

  for (const id of requiredIds) {
    const app = appRegistry.getById(id);
    assert.ok(app, `Required app '${id}' missing from registry`);
    assert.ok(app.name && app.icon && app.category, `Invalid metadata for '${id}'`);
  }
});

test('Stage 24: End-to-End OS Health, Security Audit & AGI Readiness (100/100)', async () => {
  const healRes = agiService.autoHeal();
  assert.equal(healRes.readinessScore, 100);

  const snap = telemetryService.collectSnapshot();
  assert.equal(snap.readinessScore, 100);

  const av = antivirusService.getStatus();
  assert.equal(av.realTimeProtection, true);

  const audit = await securityAuditService.runAudit();
  assert.ok(audit.score >= 80, `Expected high security audit score, got ${audit.score}`);
});
