import test from 'node:test';
import assert from 'node:assert/strict';
import { sessionService } from '../src/services/sessionService.js';

test('Session Service - retrieves active user session', async () => {
  const sess = await sessionService.getSession();
  assert.ok(sess.sessionId);
  assert.ok(sess.user);
  assert.equal(sess.user.username, 'Administrator');
});

test('Session Service - locks and unlocks session', async () => {
  const lockRes = await sessionService.lockSession();
  assert.equal(lockRes.success, true);
  assert.equal(lockRes.state, 'locked');

  const unlockRes = await sessionService.unlockSession();
  assert.equal(unlockRes.success, true);
  assert.equal(unlockRes.state, 'active');
});
