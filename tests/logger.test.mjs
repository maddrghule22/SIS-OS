import test from 'node:test';
import assert from 'node:assert/strict';
import { logger } from '../src/services/logger.js';

test('Structured Logger - writes logs at various levels', () => {
  logger.clearLogs();
  
  logger.debug('Debug event', { step: 1 });
  logger.info('System initialized', { version: '2.0.0' });
  logger.warn('Disk threshold warning', { percent: 85 });
  logger.error('File read error', { path: '/invalid' });

  const logs = logger.getLogs();
  assert.equal(logs.length, 4);
  assert.equal(logs[0].level, 'DEBUG');
  assert.equal(logs[1].level, 'INFO');
  assert.equal(logs[2].level, 'WARN');
  assert.equal(logs[3].level, 'ERROR');
});

test('Structured Logger - redacts sensitive keys in context', () => {
  logger.clearLogs();

  logger.info('User login event', {
    username: 'admin',
    password: 'SuperSecretPassword123',
    apiKey: 'sk-123456789',
    token: 'jwt_token_value'
  });

  const logs = logger.getLogs();
  assert.equal(logs.length, 1);
  const ctx = logs[0].context;
  assert.equal(ctx.username, 'admin');
  assert.equal(ctx.password, '[REDACTED]');
  assert.equal(ctx.apiKey, '[REDACTED]');
  assert.equal(ctx.token, '[REDACTED]');
});
