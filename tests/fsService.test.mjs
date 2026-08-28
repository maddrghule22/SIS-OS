import test from 'node:test';
import assert from 'node:assert/strict';
import { fsService } from '../src/services/fsService.js';

test('fsService - get default user home', async () => {
  const home = await fsService.getUserHome();
  assert.ok(typeof home === 'string' && home.length > 0);
});

test('fsService - get default drives', async () => {
  const drives = await fsService.getDrives();
  assert.ok(Array.isArray(drives) && drives.length > 0);
});

test('fsService - read and write file in fallback storage', async () => {
  const testPath = '/home/user/Documents/test_fs_service.txt';
  const testContent = 'Hello from automated unit test!';

  await fsService.writeFile(testPath, testContent);
  const readBack = await fsService.readFile(testPath);
  assert.equal(readBack, testContent);

  const stat = await fsService.stat(testPath);
  assert.equal(stat.isFile, true);
  assert.equal(stat.size, testContent.length);

  await fsService.rm(testPath);
  await assert.rejects(async () => {
    await fsService.readFile(testPath);
  });
});
