import test from 'node:test';
import assert from 'node:assert/strict';

import { archiveService } from '../src/services/archiveService.js';
import { fsService } from '../src/services/fsService.js';
import { appRegistry } from '../src/services/appRegistry.js';
import { eventBus } from '../src/services/eventBus.js';

test('Stage 12: Checksum generation and consistency', () => {
  const hash1 = archiveService.computeChecksum('Hello World');
  const hash2 = archiveService.computeChecksum('Hello World');
  const hash3 = archiveService.computeChecksum('Different Content');
  const emptyHash = archiveService.computeChecksum('');

  assert.equal(typeof hash1, 'string');
  assert.equal(hash1.length, 8);
  assert.equal(hash1, hash2, 'Identical content must produce identical checksums');
  assert.notEqual(hash1, hash3, 'Different content must produce different checksums');
  assert.equal(emptyHash, '00000000');
});

test('Stage 12: Archive encoding, decoding, and manifest schema validation', () => {
  const sampleEntries = [
    { path: 'doc1.txt', content: 'Lorem ipsum dolor sit amet' },
    { path: 'doc2.txt', content: 'Consectetur adipiscing elit' }
  ];

  const encoded = archiveService.encodeArchive(sampleEntries);
  assert.equal(typeof encoded, 'string');

  const decoded = archiveService.decodeArchive(encoded);
  assert.equal(decoded.magic, 'SIS_ARCHIVE_V1');
  assert.equal(decoded.version, 1);
  assert.equal(decoded.fileCount, 2);
  assert.equal(decoded.files.length, 2);
  assert.ok(decoded.uncompressedSize > 0);
  assert.ok(decoded.compressedSize <= decoded.uncompressedSize);
  assert.ok(decoded.compressionRatio >= 0);

  // Failure cases for decode
  assert.throws(() => archiveService.decodeArchive(''), /Invalid archive payload/);
  assert.throws(() => archiveService.decodeArchive('not a json string'), /Corrupted archive format/);
  assert.throws(
    () => archiveService.decodeArchive(JSON.stringify({ magic: 'WRONG_MAGIC' })),
    /Invalid archive magic header/
  );
});

test('Stage 12: Virtual Archive Creation & Event Emission', async () => {
  const homeDir = await fsService.getHomeDirectory();
  const fileA = `${homeDir}/notes_a.txt`;
  const fileB = `${homeDir}/notes_b.txt`;
  const archivePath = `${homeDir}/bundle.sfs`;

  await fsService.writeFile(fileA, 'Notes from meeting alpha');
  await fsService.writeFile(fileB, 'Notes from meeting beta');

  let createEventData = null;
  const unsub = eventBus.on('archive:created', (data) => {
    createEventData = data;
  });

  const manifest = await archiveService.createArchive(archivePath, ['notes_a.txt', 'notes_b.txt'], homeDir);

  assert.ok(manifest);
  assert.equal(manifest.fileCount, 2);
  assert.equal(createEventData?.path, archivePath);
  assert.equal(createEventData?.fileCount, 2);

  const archiveRaw = await fsService.readFile(archivePath);
  assert.ok(archiveRaw.includes('SIS_ARCHIVE_V1'));

  unsub();
});

test('Stage 12: Archive Listing, Extraction, and Integrity Verification', async () => {
  const homeDir = await fsService.getHomeDirectory();
  const archivePath = `${homeDir}/bundle.sfs`;
  const destDir = `${homeDir}/extracted_output`;

  // List archive
  const listManifest = await archiveService.listArchive(archivePath);
  assert.equal(listManifest.fileCount, 2);
  assert.equal(listManifest.files[0].path, 'notes_a.txt');

  // Extract archive
  let extractEventData = null;
  const unsub = eventBus.on('archive:extracted', (data) => {
    extractEventData = data;
  });

  const extractRes = await archiveService.extractArchive(archivePath, destDir);
  assert.equal(extractRes.success, true);
  assert.equal(extractRes.fileCount, 2);
  assert.equal(extractEventData?.archive, archivePath);

  // Verify extracted contents
  const extractedA = await fsService.readFile(`${destDir}/notes_a.txt`);
  const extractedB = await fsService.readFile(`${destDir}/notes_b.txt`);
  assert.equal(extractedA, 'Notes from meeting alpha');
  assert.equal(extractedB, 'Notes from meeting beta');

  // Test tampered archive integrity failure
  const tamperedManifest = {
    ...listManifest,
    files: [
      {
        ...listManifest.files[0],
        checksum: 'ffffffff' // Corrupted checksum
      }
    ]
  };
  const tamperedPath = `${homeDir}/tampered.sfs`;
  await fsService.writeFile(tamperedPath, JSON.stringify(tamperedManifest));

  await assert.rejects(
    async () => {
      await archiveService.extractArchive(tamperedPath, `${destDir}/tampered_out`);
    },
    /Checksum mismatch/
  );

  unsub();
});

test('Stage 12: Application Registry contains Archive Manager metadata', () => {
  const app = appRegistry.getById('archiveManager');
  assert.ok(app, 'archiveManager application must be registered');
  assert.equal(app.name, 'Archive Manager');
  assert.equal(app.category, 'utilities');
  assert.equal(app.icon, 'Archive');
  assert.ok(app.permissions.includes('filesystem.read'));
  assert.ok(app.permissions.includes('filesystem.write'));
  assert.ok(app.keywords.includes('tar'));
  assert.ok(app.keywords.includes('zip'));
});
