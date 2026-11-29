import test from 'node:test';
import assert from 'node:assert/strict';

import { userService } from '../src/services/userService.js';
import { sessionService } from '../src/services/sessionService.js';
import { appRegistry } from '../src/services/appRegistry.js';
import { eventBus } from '../src/services/eventBus.js';

test('Stage 13: Default user accounts and profile sanitization', () => {
  const users = userService.getUsers();
  assert.ok(users.length >= 3, 'Should discover all default accounts');

  const root = userService.getUser('root');
  assert.ok(root);
  assert.equal(root.uid, 0);
  assert.equal(root.role, 'admin');
  assert.equal(root.groups.includes('wheel'), true);
  // Ensure sensitive passwordHash and salt are excluded
  assert.equal(root.passwordHash, undefined);
  assert.equal(root.salt, undefined);

  const currentUser = userService.getCurrentUser();
  assert.ok(currentUser);
  assert.equal(typeof currentUser.username, 'string');
});

test('Stage 13: Authentication, password hashing and verification', () => {
  // Correct passwords
  assert.equal(userService.authenticate('root', 'root'), true);
  assert.equal(userService.authenticate('user', 'user'), true);

  // Incorrect passwords
  assert.equal(userService.authenticate('root', 'wrong_pass'), false);
  assert.equal(userService.authenticate('user', 'invalid'), false);
  assert.equal(userService.authenticate('nonexistent_user', 'any'), false);
});

test('Stage 13: User Creation, Password Mutation, and Account Removal', async () => {
  let createdEvent = null;
  let deletedEvent = null;

  const unsubCreate = eventBus.on('user:created', (data) => {
    createdEvent = data;
  });
  const unsubDelete = eventBus.on('user:deleted', (data) => {
    deletedEvent = data;
  });

  // Create user
  const bob = await userService.createUser({
    username: 'bob',
    displayName: 'Bob Builder',
    password: 'secret_bob_pass',
    role: 'standard'
  });

  assert.equal(bob.username, 'bob');
  assert.equal(bob.role, 'standard');
  assert.equal(createdEvent?.username, 'bob');
  assert.equal(userService.authenticate('bob', 'secret_bob_pass'), true);

  // Prevent duplicate username
  await assert.rejects(
    async () => {
      await userService.createUser({ username: 'bob', password: '123' });
    },
    /already exists/
  );

  // Update password
  userService.setPassword('bob', 'new_secure_bob_pass');
  assert.equal(userService.authenticate('bob', 'secret_bob_pass'), false);
  assert.equal(userService.authenticate('bob', 'new_secure_bob_pass'), true);

  // Deletion constraints
  assert.throws(() => userService.deleteUser('root'), /Cannot delete system root/);

  // Delete bob
  const deleted = userService.deleteUser('bob');
  assert.equal(deleted, true);
  assert.equal(deletedEvent?.username, 'bob');
  assert.equal(userService.getUser('bob'), null);

  unsubCreate();
  unsubDelete();
});

test('Stage 13: User Switching, Sudoers Privileges, and Session Integration', async () => {
  let switchEvent = null;
  const unsub = eventBus.on('user:switched', (data) => {
    switchEvent = data;
  });

  // Switch to guest (passwordless/public)
  await userService.switchUser('guest');
  assert.equal(userService.getCurrentUser().username, 'guest');
  assert.equal(switchEvent?.username, 'guest');

  // Verify sessionService reflects guest
  const session = await sessionService.getSession();
  assert.equal(session.user.username, 'guest');

  // Guest cannot sudo
  assert.equal(userService.canSudo('guest'), false);

  // Switch back to user with password
  await userService.switchUser('user', 'user');
  assert.equal(userService.getCurrentUser().username, 'user');
  assert.equal(userService.canSudo(), true);

  unsub();
});

test('Stage 13: User Accounts application registry entry', () => {
  const app = appRegistry.getById('usersManager');
  assert.ok(app, 'usersManager application must be registered');
  assert.equal(app.name, 'User Accounts');
  assert.equal(app.category, 'system');
  assert.equal(app.icon, 'Users');
  assert.ok(app.keywords.includes('sudo'));
  assert.ok(app.keywords.includes('login'));
});
