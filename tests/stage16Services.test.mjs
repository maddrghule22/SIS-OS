import test from 'node:test';
import assert from 'node:assert/strict';

import { containerService } from '../src/services/containerService.js';
import { appRegistry } from '../src/services/appRegistry.js';
import { eventBus } from '../src/services/eventBus.js';

test('Stage 16: OCI Image Registry & Pull Lifecycle', () => {
  const initialImages = containerService.getImages();
  assert.ok(initialImages.length >= 2);
  assert.ok(initialImages.some(i => i.repository === 'sis-alpine'));

  let pullEvent = null;
  const unsub = eventBus.on('image:pulled', (img) => {
    pullEvent = img;
  });

  const res = containerService.pullImage('redis-cache:7.2');
  assert.equal(res.alreadyPresent, false);
  assert.equal(res.image.repository, 'redis-cache');
  assert.equal(pullEvent?.repository, 'redis-cache');

  // Second pull reports alreadyPresent
  const res2 = containerService.pullImage('redis-cache:7.2');
  assert.equal(res2.alreadyPresent, true);

  assert.throws(() => containerService.pullImage(''), /Image reference is required/);
  unsub();
});

test('Stage 16: Container Lifecycle (Create, Start, Stop, Restart, Remove)', () => {
  let createdEvt = null;
  let stoppedEvt = null;
  let removedEvt = null;

  const u1 = eventBus.on('container:created', (c) => { createdEvt = c; });
  const u2 = eventBus.on('container:stopped', (c) => { stoppedEvt = c; });
  const u3 = eventBus.on('container:removed', (c) => { removedEvt = c; });

  const c = containerService.createContainer({
    name: 'test-worker-01',
    image: 'sis-alpine:latest',
    ports: ['9090:80'],
    autoStart: true
  });

  assert.equal(c.name, 'test-worker-01');
  assert.equal(c.status, 'running');
  assert.equal(createdEvt?.name, 'test-worker-01');

  // Cannot remove running container without force
  assert.throws(() => containerService.removeContainer('test-worker-01'), /Cannot remove running container/);

  // Stop container
  const stopped = containerService.stopContainer('test-worker-01');
  assert.equal(stopped.status, 'exited');
  assert.equal(stoppedEvt?.name, 'test-worker-01');

  // Restart container
  const restarted = containerService.restartContainer('test-worker-01');
  assert.equal(restarted.status, 'running');

  // Stop and remove
  containerService.stopContainer('test-worker-01');
  const removed = containerService.removeContainer('test-worker-01');
  assert.equal(removed, true);
  assert.equal(removedEvt?.name, 'test-worker-01');
  assert.equal(containerService.getContainer('test-worker-01'), null);

  u1(); u2(); u3();
});

test('Stage 16: Container Namespace Exec & Logs', () => {
  const logs = containerService.getLogs('sis-edge-gateway');
  assert.ok(Array.isArray(logs) && logs.length >= 1);

  const execRes = containerService.execCommand('sis-edge-gateway', 'uname');
  assert.equal(execRes.exitCode, 0);
  assert.ok(execRes.stdout.includes('Linux'));

  const updatedLogs = containerService.getLogs('sis-edge-gateway');
  assert.ok(updatedLogs.some(l => l.includes('$ uname')));
});

test('Stage 16: Container Manager App Registry Entry', () => {
  const app = appRegistry.getById('containerManager');
  assert.ok(app, 'containerManager must be registered');
  assert.equal(app.name, 'Containers');
  assert.equal(app.category, 'system');
  assert.equal(app.icon, 'Container');
  assert.ok(app.keywords.includes('docker'));
});
