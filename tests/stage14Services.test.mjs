import test from 'node:test';
import assert from 'node:assert/strict';

import { packageManagerService } from '../src/services/packageManagerService.js';
import { fsService } from '../src/services/fsService.js';
import { appRegistry } from '../src/services/appRegistry.js';
import { eventBus } from '../src/services/eventBus.js';

test('Stage 14: Package Repository discovery and indexing', async () => {
  const repos = packageManagerService.getRepositories();
  assert.ok(repos.length >= 3);
  assert.ok(repos.some(r => r.id === 'main'));
  assert.ok(repos.some(r => r.id === 'security'));

  let updateEvent = null;
  const unsub = eventBus.on('spm:updated', (data) => {
    updateEvent = data;
  });

  const res = await packageManagerService.updateRepositories();
  assert.equal(res.success, true);
  assert.ok(res.packageCount >= 8);
  assert.ok(updateEvent);

  unsub();
});

test('Stage 14: Package database querying and lookup', () => {
  const allPkgs = packageManagerService.search('');
  assert.ok(allPkgs.length >= 8);

  const curlMatches = packageManagerService.search('curl');
  assert.ok(curlMatches.length >= 1);
  assert.equal(curlMatches[0].name, 'curl-virtual');
  assert.equal(curlMatches[0].section, 'net');

  const git = packageManagerService.getPackage('git-core');
  assert.ok(git);
  assert.equal(git.architecture, 'x86_64');
  assert.ok(git.files.includes('/usr/bin/git'));
  assert.ok(git.dependencies.includes('curl-virtual'));

  assert.equal(packageManagerService.getPackage('nonexistent-binary'), null);
});

test('Stage 14: Dependency Tree Resolution and Order', () => {
  // curl-virtual depends on libssl-virtual, zlib-virtual, and libc-sis (libc-sis is pre-installed)
  const chain = packageManagerService.resolveDependencies('curl-virtual');
  const chainNames = chain.map(p => p.name);

  assert.ok(chainNames.includes('curl-virtual'));
  assert.ok(chainNames.includes('libssl-virtual'));
  assert.ok(chainNames.includes('zlib-virtual'));

  // Prerequisites must appear before target package in install chain
  assert.ok(chainNames.indexOf('libssl-virtual') < chainNames.indexOf('curl-virtual'));
  assert.ok(chainNames.indexOf('zlib-virtual') < chainNames.indexOf('curl-virtual'));

  assert.throws(
    () => packageManagerService.resolveDependencies('unknown-pkg-xyz'),
    /not found in any active repository/
  );
});

test('Stage 14: Package Installation, Verification, and Reverse Dependency Protection', async () => {
  let installEvent = null;
  let removeEvent = null;

  const unsubInstall = eventBus.on('spm:installed', (d) => {
    installEvent = d;
  });
  const unsubRemove = eventBus.on('spm:removed', (d) => {
    removeEvent = d;
  });

  // Install curl-virtual (should cascade install zlib-virtual and libssl-virtual)
  const installRes = await packageManagerService.install('curl-virtual');
  assert.equal(installRes.success, true);
  assert.equal(installRes.package, 'curl-virtual');
  assert.ok(packageManagerService.isInstalled('curl-virtual'));
  assert.ok(packageManagerService.isInstalled('libssl-virtual'));
  assert.ok(packageManagerService.isInstalled('zlib-virtual'));
  assert.equal(installEvent?.package, 'curl-virtual');

  // Verify binary file payload exists on virtual filesystem
  const fileContent = await fsService.readFile('/usr/bin/curl');
  assert.ok(fileContent.includes('Virtual Binary: curl-virtual'));

  // Package integrity verification
  const verifyRes = await packageManagerService.verify('curl-virtual');
  assert.equal(verifyRes.verified, true);
  assert.equal(verifyRes.missingFiles.length, 0);

  // Attempting to remove dependency 'libssl-virtual' while 'curl-virtual' is installed must fail
  await assert.rejects(
    async () => {
      await packageManagerService.remove('libssl-virtual');
    },
    /required by installed package/
  );

  // Remove top package curl-virtual
  const removeRes = await packageManagerService.remove('curl-virtual');
  assert.equal(removeRes.success, true);
  assert.equal(packageManagerService.isInstalled('curl-virtual'), false);
  assert.equal(removeEvent?.package, 'curl-virtual');

  // Verify file removed
  await assert.rejects(
    async () => {
      await fsService.readFile('/usr/bin/curl');
    }
  );

  unsubInstall();
  unsubRemove();
});

test('Stage 14: Package Manager Application Registry Entry', () => {
  const app = appRegistry.getById('packageManager');
  assert.ok(app, 'packageManager must be registered');
  assert.equal(app.name, 'Package Manager');
  assert.equal(app.category, 'system');
  assert.equal(app.icon, 'Boxes');
  assert.ok(app.keywords.includes('spm'));
  assert.ok(app.keywords.includes('apt'));
  assert.ok(app.permissions.includes('filesystem.read'));
  assert.ok(app.permissions.includes('filesystem.write'));
});
