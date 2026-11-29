import test from 'node:test';
import assert from 'node:assert/strict';
import { certService } from '../src/services/certService.js';
import { appRegistry } from '../src/services/appRegistry.js';

test('Stage 21: Root CA, Certificate Issuance, Verification & Revocation', () => {
  const ca = certService.getRootCA();
  assert.equal(ca.commonName, 'SIS-OS Root CA G1');

  const issued = certService.issueCertificate({ commonName: 'stage21.sis-os.internal' });
  assert.equal(issued.commonName, 'stage21.sis-os.internal');
  assert.equal(issued.revoked, false);

  const v1 = certService.verifyCertificate(issued.id);
  assert.equal(v1.valid, true);

  certService.revokeCertificate(issued.id);
  const v2 = certService.verifyCertificate(issued.id);
  assert.equal(v2.valid, false);
  assert.ok(v2.reason.includes('revoked'));
});

test('Stage 21: Cert Manager App Registry entry', () => {
  const app = appRegistry.getById('certManager');
  assert.ok(app);
  assert.equal(app.name, 'Certificates');
  assert.equal(app.icon, 'BadgeCheck');
});
