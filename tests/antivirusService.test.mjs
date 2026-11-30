import test from 'node:test';
import assert from 'node:assert/strict';

import { antivirusService } from '../src/services/antivirusService.js';
import { fsService } from '../src/services/fsService.js';
import { appRegistry } from '../src/services/appRegistry.js';

test('Antivirus: Default status, real-time protection & WASM exclusions', () => {
  const status = antivirusService.getStatus();
  assert.equal(status.realTimeProtection, true);
  assert.ok(status.exclusionsCount >= 4);

  // Legitimate WASM / DOOM assets must be excluded from false positives
  assert.equal(antivirusService.isExcluded('/js-dos/emulators/wdosbox.wasm'), true);
  assert.equal(antivirusService.isExcluded('/doom.jsdos'), true);

  antivirusService.toggleRealTimeProtection(false);
  assert.equal(antivirusService.getStatus().realTimeProtection, false);
  antivirusService.toggleRealTimeProtection(true);
});

test('Antivirus: EICAR signature detection, quarantine & restore', async () => {
  const home = await fsService.getHomeDirectory();
  const infectedPath = `${home}/eicar_test_file.txt`;
  const eicar = 'X5O!P%@AP[4\\PZX54(P^)7CC)7}$EICAR-STANDARD-ANTIVIRUS-TEST-FILE!$H+H*';

  await fsService.writeFile(infectedPath, eicar);

  const scanRes = await antivirusService.scanFile(infectedPath);
  assert.equal(scanRes.clean, false);
  assert.equal(scanRes.threat.name, 'EICAR-Test-File');

  // Quarantine
  const qEntry = await antivirusService.quarantineFile(infectedPath, scanRes.threat.name);
  assert.ok(qEntry.id);
  assert.equal(antivirusService.getQuarantine().length >= 1, true);

  // Restore (adds to exclusions)
  await antivirusService.restoreFromQuarantine(qEntry.id);
  assert.equal(antivirusService.isExcluded(infectedPath), true);

  // Clean up
  antivirusService.removeExclusion(infectedPath);
  await fsService.delete(infectedPath);
});

test('Antivirus: Heuristic detection & App Registry entry', () => {
  const verdict = antivirusService.inspectContent('eval(atob("YWxlcnQoMSk="))', '/tmp/suspicious.js');
  assert.equal(verdict.clean, false);
  assert.equal(verdict.threat.name, 'Heuristic.JS.EvalInjection');

  const app = appRegistry.getById('antivirus');
  assert.ok(app);
  assert.equal(app.name, 'SIS Defender');
  assert.equal(app.icon, 'ShieldCheck');
});
