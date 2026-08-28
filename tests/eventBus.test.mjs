import test from 'node:test';
import assert from 'node:assert/strict';
import { eventBus } from '../src/services/eventBus.js';

test('Event Bus - emits and listens to system events', () => {
  let received = null;
  const unsub = eventBus.on('system:ready', (data) => {
    received = data;
  });

  eventBus.emit('system:ready', { status: 'healthy', bootTime: 120 });
  assert.deepEqual(received, { status: 'healthy', bootTime: 120 });

  unsub();
  eventBus.emit('system:ready', { status: 'changed' });
  assert.deepEqual(received, { status: 'healthy', bootTime: 120 }); // unchanged after unsub
});

test('Event Bus - handles multiple event types', () => {
  let onlineStatus = false;
  eventBus.on('network:online', () => { onlineStatus = true; });
  eventBus.on('network:offline', () => { onlineStatus = false; });

  eventBus.emit('network:online');
  assert.equal(onlineStatus, true);

  eventBus.emit('network:offline');
  assert.equal(onlineStatus, false);
});
