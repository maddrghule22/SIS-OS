import test from 'node:test';
import assert from 'node:assert/strict';
import { storageService } from '../src/services/storageService.js';

test('Storage Service - lists physical or virtual volumes', async () => {
  const volumes = await storageService.listVolumes();
  assert.ok(Array.isArray(volumes));
  assert.ok(volumes.length > 0);
  assert.ok(volumes[0].total > 0);
  assert.ok(volumes[0].mountPoint);
});

test('Storage Service - gets volume info by mount point', async () => {
  const vol = await storageService.getVolumeInfo('C:\\');
  assert.ok(vol);
  assert.ok(vol.name);
  assert.ok(vol.filesystem);
});
