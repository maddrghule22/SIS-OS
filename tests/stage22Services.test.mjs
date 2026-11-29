import test from 'node:test';
import assert from 'node:assert/strict';
import { telemetryService } from '../src/services/telemetryService.js';
import { fsService } from '../src/services/fsService.js';
import { appRegistry } from '../src/services/appRegistry.js';

test('Stage 22: Telemetry snapshot collection & diagnostic bundle export', async () => {
  const snap = telemetryService.collectSnapshot();
  assert.ok(snap.readinessScore >= 0 && snap.readinessScore <= 100);
  assert.ok(snap.subsystems.systemd.totalUnits >= 6);
  assert.ok(snap.subsystems.certificates.total >= 2);

  const exported = await telemetryService.exportDiagnosticBundle('/home/user/stage22_diag_test.json');
  assert.equal(exported.filePath, '/home/user/stage22_diag_test.json');

  const raw = await fsService.readFile('/home/user/stage22_diag_test.json');
  const parsed = JSON.parse(raw);
  assert.equal(parsed.readinessScore, snap.readinessScore);
});

test('Stage 22: Diagnostics Hub App Registry entry', () => {
  const app = appRegistry.getById('diagnosticsHub');
  assert.ok(app);
  assert.equal(app.name, 'Diagnostics Hub');
  assert.equal(app.icon, 'Stethoscope');
});
