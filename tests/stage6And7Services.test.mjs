import test from 'node:test';
import assert from 'node:assert/strict';

import { virtualProcessService, PROCESS_STATES } from '../src/services/virtualProcessService.js';
import { virtualDiskService } from '../src/services/virtualDiskService.js';
import { snapshotService } from '../src/services/snapshotService.js';
import { appStoreService } from '../src/services/appStoreService.js';
import { securityAuditService } from '../src/services/securityAuditService.js';
import { healthMonitorService } from '../src/services/healthMonitorService.js';
import { appRegistry } from '../src/services/appRegistry.js';
import { settingsService } from '../src/services/settingsService.js';

test('Stage 6: Virtual Process Scheduler - spawn, priority, and termination', () => {
  const procs = virtualProcessService.listProcesses();
  assert.ok(procs.length >= 4, 'Core OS daemons should be initialized');

  // Spawn worker task
  const task = virtualProcessService.spawn('test_worker', 'Background compute task', {
    priority: 'high',
    memoryQuota: 128
  });
  assert.ok(task.pid >= 1000, 'PID should be assigned');
  assert.equal(task.name, 'test_worker');
  assert.equal(task.priority, 'high');
  assert.equal(task.memoryQuota, 128);

  // Retrieve by PID
  const fetched = virtualProcessService.getProcess(task.pid);
  assert.equal(fetched.pid, task.pid);

  // Terminate worker task
  const killed = virtualProcessService.kill(task.pid);
  assert.equal(killed, true);
  assert.equal(virtualProcessService.getProcess(task.pid), null);

  // System daemon kill rejection test
  const systemd = procs.find(p => p.name === 'systemd');
  if (systemd) {
    assert.throws(
      () => virtualProcessService.kill(systemd.pid),
      /Permission denied: Cannot terminate critical system process/
    );
  }
});

test('Stage 6: Virtual Disk Subsystem - create, mount, format, and delete', async () => {
  const label = 'Stage6_Test_Drive';
  const disk = await virtualDiskService.createVirtualDisk(label, 25);
  assert.ok(disk.id.startsWith('vdisk_'));
  assert.equal(disk.label, label);
  assert.equal(disk.status, 'unmounted');

  // Mount
  const mounted = await virtualDiskService.mount(disk.id);
  assert.equal(mounted.status, 'mounted');

  // Format
  const formatted = await virtualDiskService.format(disk.id);
  assert.equal(formatted.usedBytes, 1024);
  assert.ok(formatted.formattedAt);

  // Unmount
  const unmounted = await virtualDiskService.unmount(disk.id);
  assert.equal(unmounted.status, 'unmounted');

  // Delete
  const deleted = await virtualDiskService.deleteDisk(disk.id);
  assert.equal(deleted, true);
  assert.equal(virtualDiskService.getDiskById(disk.id), null);
});

test('Stage 6: Snapshot & Recovery Engine - create, export, import, and restore', async () => {
  await settingsService.set('accentColor', '#ec4899');
  const snap = await snapshotService.createSnapshot('Stage6 Test Snapshot', 'Automated test recovery image');
  assert.ok(snap.id.startsWith('snap_'));
  assert.equal(snap.name, 'Stage6 Test Snapshot');
  assert.ok(snap.data.settings);

  // Export & Import
  const jsonExport = snapshotService.exportSnapshotJson(snap.id);
  assert.ok(typeof jsonExport === 'string');

  const imported = snapshotService.importSnapshotJson(jsonExport);
  assert.equal(imported.id, snap.id);

  // Modify setting, restore snapshot, verify reverted
  await settingsService.set('accentColor', '#10b981');
  assert.equal(settingsService.get('accentColor'), '#10b981');

  await snapshotService.restoreSnapshot(snap.id);
  assert.equal(settingsService.get('accentColor'), '#ec4899', 'Snapshot restore should revert setting');

  // Cleanup
  snapshotService.deleteSnapshot(snap.id);
});

test('Stage 6: App Store & Package Ecosystem - catalog, install, and uninstall', async () => {
  const catalog = appStoreService.getCatalog();
  assert.ok(catalog.length >= 3, 'Catalog should contain store packages');

  const targetAppId = 'codePlayground';
  // Install
  await appStoreService.installApp(targetAppId);
  const installedApp = appRegistry.getById(targetAppId);
  assert.ok(installedApp, 'App should be registered in appRegistry');
  assert.equal(installedApp.name, 'Code Sandbox');
  assert.equal(appStoreService.isInstalled(targetAppId), true);

  // Uninstall
  await appStoreService.uninstallApp(targetAppId);
  assert.equal(appRegistry.getById(targetAppId), null, 'App should be unregistered after uninstall');
  assert.equal(appStoreService.isInstalled(targetAppId), false);
});

test('Stage 7: Security Audit Subsystem - live penetration and isolation verification', async () => {
  const report = await securityAuditService.runAudit();
  assert.ok(report.totalCount >= 6, 'Audit should run at least 6 security probes');
  assert.equal(report.score, 100, `Security audit should score 100/100 (got ${report.score})`);
  assert.equal(report.passed, true);

  // Verify critical checks passed
  const pathCheck = report.checks.find(c => c.id === 'sec_path_traversal');
  assert.equal(pathCheck?.passed, true, 'Path traversal defense check must pass');

  const rootCheck = report.checks.find(c => c.id === 'sec_root_guard');
  assert.equal(rootCheck?.passed, true, 'Root mount deletion guard must pass');

  const contextCheck = report.checks.find(c => c.id === 'sec_context_isolation');
  assert.equal(contextCheck?.passed, true, 'Context isolation check must pass');
});

test('Stage 7: System Health Monitor & Automated Crash Recovery', () => {
  healthMonitorService.clearErrors();
  healthMonitorService.exitSafeMode();

  const initialStatus = healthMonitorService.getHealthStatus();
  assert.equal(initialStatus.status, 'healthy');
  assert.equal(initialStatus.safeMode, false);

  // Record an error
  healthMonitorService.recordError('Transient test error', { source: 'unit_test' });
  const statusAfterOne = healthMonitorService.getHealthStatus();
  assert.equal(statusAfterOne.totalErrorsLogged, 1);

  // Trigger burst threshold (simulate 5 rapid crashes)
  for (let i = 0; i < 5; i++) {
    healthMonitorService.recordError(`Rapid crash #${i}`, { index: i });
  }

  const burstStatus = healthMonitorService.getHealthStatus();
  assert.equal(burstStatus.safeMode, true, 'High error burst should trigger safe-mode');
  assert.equal(burstStatus.status, 'critical');

  // Recover from safe-mode
  healthMonitorService.exitSafeMode();
  const recoveredStatus = healthMonitorService.getHealthStatus();
  assert.equal(recoveredStatus.safeMode, false);
  assert.equal(recoveredStatus.status, 'healthy');
});
