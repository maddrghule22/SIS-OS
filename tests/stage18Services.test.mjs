import test from 'node:test';
import assert from 'node:assert/strict';
import { systemdService } from '../src/services/systemdService.js';
import { appRegistry } from '../src/services/appRegistry.js';

test('Stage 18: Systemd unit enumeration and lifecycle control', () => {
  const units = systemdService.listUnits();
  assert.ok(units.length >= 6);
  assert.ok(units.some(u => u.unit === 'journald.service'));

  // Start inactive sshd unit
  const started = systemdService.startUnit('sshd');
  assert.equal(started.activeState, 'active');
  assert.equal(started.subState, 'running');
  assert.ok(started.pid > 0);

  // Stop unit
  const stopped = systemdService.stopUnit('sshd.service');
  assert.equal(stopped.activeState, 'inactive');
  assert.equal(stopped.pid, null);

  // Enable / disable boot preset
  const enabled = systemdService.enableUnit('sshd');
  assert.equal(enabled.enabled, true);
  const disabled = systemdService.disableUnit('sshd');
  assert.equal(disabled.enabled, false);
});

test('Stage 18: Systemd custom unit registration & registry entry', () => {
  const custom = systemdService.registerUnit({ unit: 'metrics-exporter', description: 'Prometheus exporter' });
  assert.equal(custom.unit, 'metrics-exporter.service');

  const app = appRegistry.getById('serviceManager');
  assert.ok(app);
  assert.equal(app.name, 'Services');
  assert.equal(app.icon, 'Server');
});
