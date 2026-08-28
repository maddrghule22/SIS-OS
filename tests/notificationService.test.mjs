import test from 'node:test';
import assert from 'node:assert/strict';
import { notificationService } from '../src/services/notificationService.js';

test('Notification Service - notify, unread count, and dismiss', () => {
  notificationService.clearAll();

  const id1 = notificationService.notify({
    title: 'Test Notification 1',
    message: 'Message 1',
    type: 'info'
  });

  const id2 = notificationService.notify({
    title: 'Test Notification 2',
    message: 'Message 2',
    type: 'success'
  });

  assert.equal(notificationService.getUnreadCount(), 2);

  notificationService.dismiss(id1);
  const remaining = notificationService.getNotifications();
  assert.equal(remaining.length, 1);
  assert.equal(remaining[0].id, id2);

  notificationService.markAllRead();
  assert.equal(notificationService.getUnreadCount(), 0);

  notificationService.clearAll();
  assert.equal(notificationService.getNotifications().length, 0);
});
