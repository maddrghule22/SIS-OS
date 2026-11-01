import test from 'node:test';
import assert from 'node:assert/strict';

import { fileAssociationService } from '../src/services/fileAssociationService.js';
import { searchService } from '../src/services/searchService.js';
import { recycleBinService } from '../src/services/recycleBinService.js';
import { fileOperationManager } from '../src/services/fileOperationManager.js';
import { applicationManager } from '../src/services/applicationManager.js';
import { fsService } from '../src/services/fsService.js';

test('File Association Service - default mappings and compatibility', () => {
  const textApp = fileAssociationService.getAppForFile('/home/user/document.txt');
  assert.equal(textApp, 'textEditor', 'Default app for .txt should be textEditor');

  const mdApp = fileAssociationService.getAppForFile('readme.MD');
  assert.equal(mdApp, 'textEditor', 'Default app for .MD (case-insensitive) should be textEditor');

  const mediaApp = fileAssociationService.getAppForFile('/home/user/Music/song.mp3');
  assert.equal(mediaApp, 'mediaPlayer', 'Default app for .mp3 should be mediaPlayer');

  const compApps = fileAssociationService.getCompatibleApps('document.txt');
  assert.ok(compApps.length > 0, 'Should find compatible apps for text file');
  assert.ok(compApps.some(a => a.id === 'textEditor'), 'textEditor should be compatible');

  // Custom association override
  fileAssociationService.setDefaultAppForExt('customext', 'terminal');
  assert.equal(fileAssociationService.getAppForFile('archive.customext'), 'terminal');
});

test('Search Service - multi-domain search and scoring', async () => {
  const results = await searchService.search('terminal');
  assert.ok(results.length > 0, 'Should find matches for query "terminal"');
  
  const topResult = results[0];
  assert.equal(topResult.domain, 'apps');
  assert.equal(topResult.id, 'terminal');
  assert.ok(topResult.score > 0, 'Score should be positive');

  // Search settings domain
  const settingsResults = await searchService.search('theme');
  assert.ok(settingsResults.some(r => r.domain === 'settings'), 'Should match settings domain');

  // Empty query returns empty results
  const empty = await searchService.search('');
  assert.equal(empty.length, 0);
});

test('Recycle Bin Service - move, restore, and safe deletion', async () => {
  const testFile = '/home/user/Documents/stage5_trash_test.txt';
  const content = 'Test Recycle Bin Content ' + Date.now();
  await fsService.writeFile(testFile, content);

  // Move to recycle bin
  const trashEntry = await recycleBinService.moveToTrash(testFile);
  assert.ok(trashEntry, 'Trash entry should be returned');
  assert.equal(trashEntry.originalPath, testFile);

  // Verify file removed from original location
  const origExists = await fsService.exists(testFile);
  assert.equal(origExists, false, 'File should no longer exist in original path');

  // List trash
  const trashItems = await recycleBinService.listTrash();
  assert.ok(trashItems.some(item => item.id === trashEntry.id), 'Entry should be present in trash list');

  // Restore file
  const restoredPath = await recycleBinService.restore(trashEntry.id);
  assert.equal(restoredPath, testFile);

  const restoredContent = await fsService.readFile(testFile);
  assert.equal(restoredContent, content, 'Restored content should match original');

  // Move again and permanently delete
  const trashEntry2 = await recycleBinService.moveToTrash(testFile);
  const deleted = await recycleBinService.deletePermanently(trashEntry2.id);
  assert.equal(deleted, true);

  const trashAfterDelete = await recycleBinService.listTrash();
  assert.ok(!trashAfterDelete.some(item => item.id === trashEntry2.id));
});

test('Recycle Bin Service - security validation against system paths', async () => {
  await assert.rejects(
    async () => {
      await recycleBinService.moveToTrash('/');
    },
    /Cannot delete root or virtual drive mounts/
  );

  await assert.rejects(
    async () => {
      await recycleBinService.moveToTrash('/invalid/../root');
    },
    /Path traversal detected/
  );
});

test('File Operation Manager - copy, conflict handling, and undo', async () => {
  const src = '/home/user/Documents/stage5_op_src.txt';
  const dest = '/home/user/Documents/stage5_op_dest.txt';
  const content = 'Pipeline data payload';
  await fsService.writeFile(src, content);

  // Execute copy operation
  const res = await fileOperationManager.copyFile(src, dest);
  assert.equal(res.success, true);
  assert.equal(await fsService.readFile(dest), content);

  // Test undo
  const undone = await fileOperationManager.undoLast();
  assert.equal(undone.success, true);
  assert.equal(await fsService.exists(dest), false, 'Dest file should be removed on undo copy');

  // Clean up source
  await fsService.delete(src);
});

test('Application Manager - manifest validation and sandboxed permissions', () => {
  // Invalid manifest missing required fields
  const invalidManifest1 = { id: 'test' };
  const val1 = applicationManager.validateManifest(invalidManifest1);
  assert.equal(val1.valid, false);

  // Invalid manifest with path traversal
  const invalidManifest2 = {
    id: 'malicious..app',
    name: 'Malicious App',
    version: '1.0.0',
    entry: '../index.js'
  };
  const val2 = applicationManager.validateManifest(invalidManifest2);
  assert.equal(val2.valid, false);

  // Valid manifest
  const validManifest = {
    id: 'sample.viewer',
    name: 'Sample Viewer',
    version: '1.0.0',
    entry: 'index.html',
    permissions: ['fs:read']
  };
  const val3 = applicationManager.validateManifest(validManifest);
  assert.equal(val3.valid, true);

  // Permission override test
  const defaultPerms = applicationManager.getAppPermissions('textEditor');
  assert.equal(defaultPerms['fs:read'], true);

  // Override permission
  applicationManager.setAppPermission('textEditor', 'network', true);
  const updatedPerms = applicationManager.getAppPermissions('textEditor');
  assert.equal(updatedPerms['network'], true);

  // Reset to false
  applicationManager.setAppPermission('textEditor', 'network', false);
  assert.equal(applicationManager.getAppPermissions('textEditor')['network'], false);
});
