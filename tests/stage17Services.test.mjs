import test from 'node:test';
import assert from 'node:assert/strict';

import { clipboardService } from '../src/services/clipboardService.js';
import { appRegistry } from '../src/services/appRegistry.js';

test('Stage 17: Clipboard Type Detection & Write/Read Cycle', async () => {
  await clipboardService.clearHistory(false);

  assert.equal(clipboardService.detectType('https://example.com/api'), 'url');
  assert.equal(clipboardService.detectType('/home/user/notes.txt'), 'path');
  assert.equal(clipboardService.detectType('{"key":"value"}'), 'json');
  assert.equal(clipboardService.detectType('spm install curl-virtual'), 'code');
  assert.equal(clipboardService.detectType('Hello SIS OS'), 'text');

  const ok = await clipboardService.writeText('Hello SIS OS', { sourceApp: 'Editor' });
  assert.equal(ok, true);

  const pasted = await clipboardService.readText();
  assert.equal(pasted, 'Hello SIS OS');
});

test('Stage 17: Clipboard History, Pinning, Search & Clear Protection', async () => {
  await clipboardService.clearHistory(false);

  await clipboardService.writeText('https://sis-os.internal', { sourceApp: 'Browser', pinned: true });
  await clipboardService.writeText('docker ps -a', { sourceApp: 'Terminal' });
  await clipboardService.writeText('temporary note', { sourceApp: 'Notes' });

  const all = await clipboardService.getHistory();
  assert.equal(all.length, 3);

  // Filter pinned
  const pinnedOnly = await clipboardService.searchHistory({ filter: 'pinned' });
  assert.equal(pinnedOnly.length, 1);
  assert.equal(pinnedOnly[0].text, 'https://sis-os.internal');

  // Search query
  const dockerMatch = await clipboardService.searchHistory({ query: 'docker' });
  assert.equal(dockerMatch.length, 1);
  assert.equal(dockerMatch[0].type, 'code');

  // Clear unpinned keeps pinned item
  await clipboardService.clearHistory(true);
  const remaining = await clipboardService.getHistory();
  assert.equal(remaining.length, 1);
  assert.equal(remaining[0].text, 'https://sis-os.internal');

  // Clean up
  await clipboardService.clearHistory(false);
});

test('Stage 17: Clipboard Hub App Registry Entry', () => {
  const app = appRegistry.getById('clipboardManager');
  assert.ok(app, 'clipboardManager must be registered');
  assert.equal(app.name, 'Clipboard Hub');
  assert.equal(app.category, 'utilities');
  assert.equal(app.icon, 'Clipboard');
  assert.ok(app.keywords.includes('pbcopy'));
  assert.ok(app.keywords.includes('clipboard'));
});
