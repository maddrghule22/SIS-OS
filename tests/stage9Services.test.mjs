import test from 'node:test';
import assert from 'node:assert/strict';

import { cronService } from '../src/services/cronService.js';
import { logger } from '../src/services/logger.js';
import { appRegistry } from '../src/services/appRegistry.js';
import { eventBus } from '../src/services/eventBus.js';

test('Stage 9: Virtual Cron Daemon - default jobs and lifecycle management', () => {
  const jobs = cronService.getJobs();
  assert.ok(jobs.length >= 4, 'Should initialize at least 4 default cron daemons');

  const heartbeat = cronService.getJob('cron_health_heartbeat');
  assert.ok(heartbeat, 'Heartbeat cron job must exist');
  assert.equal(heartbeat.enabled, true);
  assert.equal(heartbeat.intervalSec, 15);

  // Toggle job
  const nextState = cronService.toggleJob('cron_health_heartbeat');
  assert.equal(nextState, false);
  assert.equal(cronService.getJob('cron_health_heartbeat').enabled, false);

  cronService.toggleJob('cron_health_heartbeat');
  assert.equal(cronService.getJob('cron_health_heartbeat').enabled, true);
});

test('Stage 9: Virtual Cron Daemon - dynamic job registration and manual execution', async () => {
  const testJobId = 'cron_test_dynamic_' + Date.now();
  let actionExecuted = false;

  cronService.registerActionHandler('test_action', async () => {
    actionExecuted = true;
    return { success: true, count: 42 };
  });

  const job = cronService.addJob({
    id: testJobId,
    name: 'Dynamic Unit Test Task',
    description: 'Verifies dynamic job execution',
    intervalSec: 30,
    action: 'test_action'
  });

  assert.equal(job.id, testJobId);
  assert.equal(job.action, 'test_action');

  // Trigger manually
  let eventFired = false;
  const unsub = eventBus.on('cron:job_executed', (data) => {
    if (data.jobId === testJobId) eventFired = true;
  });

  const res = await cronService.triggerJob(testJobId);
  assert.equal(res.status, 'success');
  assert.equal(actionExecuted, true);
  assert.equal(eventFired, true);

  // History verification
  const history = cronService.getHistory();
  assert.ok(history.some(h => h.jobId === testJobId));

  // Clean up
  unsub();
  cronService.removeJob(testJobId);
  assert.equal(cronService.getJob(testJobId), null);
});

test('Stage 9: Virtual Cron Daemon - error tolerance and failure handling', async () => {
  const failJobId = 'cron_fail_test_' + Date.now();
  cronService.registerActionHandler('failing_action', async () => {
    throw new Error('Simulated task error');
  });

  cronService.addJob({
    id: failJobId,
    name: 'Failing Job Test',
    intervalSec: 60,
    action: 'failing_action'
  });

  const res = await cronService.triggerJob(failJobId);
  assert.equal(res.status, 'failed');
  assert.equal(res.error, 'Simulated task error');

  const updated = cronService.getJob(failJobId);
  assert.equal(updated.lastResult, 'failed');
  assert.equal(updated.lastError, 'Simulated task error');

  cronService.removeJob(failJobId);
});

test('Stage 9: Structured Logger - stream buffer and subscriber events', () => {
  const initialCount = logger.getLogs().length;
  let receivedEntry = null;

  const unsub = logger.subscribe((entry) => {
    if (entry.message === 'Stage 9 test message') {
      receivedEntry = entry;
    }
  });

  logger.info('Stage 9 test message', { component: 'stage9_test', secretKey: 'TopSecret123' });

  assert.ok(receivedEntry, 'Logger subscriber must receive entry');
  assert.equal(receivedEntry.level, 'INFO');
  assert.equal(receivedEntry.context.secretKey, '[REDACTED]', 'Sensitive keys must be masked');
  assert.ok(logger.getLogs().length > initialCount);

  unsub();
});

test('Stage 9: Log Viewer Application - Registry integration', () => {
  const app = appRegistry.getById('logViewer');
  assert.ok(app, 'logViewer must be registered in appRegistry');
  assert.equal(app.name, 'Log Viewer');
  assert.equal(app.category, 'system');
  assert.equal(app.singleton, true);
  assert.equal(app.icon, 'FileText');
  assert.ok(app.keywords.includes('journal'));
});
