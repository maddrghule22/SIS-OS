import { eventBus } from './eventBus.js';
import { logger } from './logger.js';

/**
 * SIS OS Virtual Certificate Authority & TLS Inspector (Stage 21)
 * Issues, inspects, verifies, and revokes X.509-style virtual TLS certificates.
 */

class CertService {
  constructor() {
    this.ca = {
      commonName: 'SIS-OS Root CA G1',
      issuer: 'SIS Security Foundation',
      serial: '00:A1:B2:C3:D4:E5:F6:01',
      algorithm: 'ECDSA-P256-SHA256',
      validFrom: '2026-01-01T00:00:00.000Z',
      validTo: '2036-01-01T00:00:00.000Z'
    };

    this.certificates = [
      {
        id: 'cert_01',
        commonName: '*.sis-os.internal',
        san: ['*.sis-os.internal', 'localhost'],
        issuer: this.ca.commonName,
        serial: '1A:2B:3C:4D:00:01',
        fingerprint: this.computeFingerprint('*.sis-os.internal:1A:2B:3C:4D:00:01'),
        algorithm: 'RSA-2048-SHA256',
        issuedAt: '2026-01-01T00:00:00.000Z',
        expiresAt: '2027-01-01T00:00:00.000Z',
        revoked: false
      },
      {
        id: 'cert_02',
        commonName: 'repo.sis-os.internal',
        san: ['repo.sis-os.internal'],
        issuer: this.ca.commonName,
        serial: '1A:2B:3C:4D:00:02',
        fingerprint: this.computeFingerprint('repo.sis-os.internal:1A:2B:3C:4D:00:02'),
        algorithm: 'ECDSA-P256-SHA256',
        issuedAt: '2026-01-01T00:00:00.000Z',
        expiresAt: '2027-01-01T00:00:00.000Z',
        revoked: false
      }
    ];
    this.subscribers = new Set();
    this.nextSeq = 3;
  }

  computeFingerprint(seed) {
    let h1 = 0xdeadbeef;
    let h2 = 0x41c6ce57;
    const str = String(seed);
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    const hex = ((h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0')).toUpperCase();
    return hex.match(/.{1,2}/g).join(':');
  }

  getRootCA() {
    return { ...this.ca };
  }

  listCertificates() {
    return JSON.parse(JSON.stringify(this.certificates));
  }

  getCertificate(cnOrId) {
    const found = this.certificates.find(c => c.id === cnOrId || c.commonName === cnOrId);
    return found ? JSON.parse(JSON.stringify(found)) : null;
  }

  issueCertificate({ commonName, san = [], daysValid = 365, algorithm = 'ECDSA-P256-SHA256' }) {
    if (!commonName || typeof commonName !== 'string') {
      throw new Error('Common Name (CN) is required.');
    }
    const cn = commonName.trim();
    const seq = this.nextSeq++;
    const serial = `1A:2B:3C:4D:${String(seq).padStart(4, '0')}`;
    const now = new Date();
    const exp = new Date(now.getTime() + daysValid * 86400000);

    const cert = {
      id: `cert_${String(seq).padStart(2, '0')}`,
      commonName: cn,
      san: san.length > 0 ? [...san] : [cn],
      issuer: this.ca.commonName,
      serial,
      fingerprint: this.computeFingerprint(`${cn}:${serial}`),
      algorithm,
      issuedAt: now.toISOString(),
      expiresAt: exp.toISOString(),
      revoked: false
    };

    this.certificates.push(cert);
    logger.info('TLS certificate issued', { commonName: cn, serial });
    eventBus.emit('cert:issued', JSON.parse(JSON.stringify(cert)));
    this.notifySubscribers();
    return JSON.parse(JSON.stringify(cert));
  }

  revokeCertificate(cnOrId) {
    const cert = this.certificates.find(c => c.id === cnOrId || c.commonName === cnOrId);
    if (!cert) throw new Error(`Certificate '${cnOrId}' not found.`);
    cert.revoked = true;
    cert.revokedAt = new Date().toISOString();
    logger.warn('TLS certificate revoked', { commonName: cert.commonName, serial: cert.serial });
    eventBus.emit('cert:revoked', { id: cert.id, commonName: cert.commonName });
    this.notifySubscribers();
    return JSON.parse(JSON.stringify(cert));
  }

  verifyCertificate(cnOrId) {
    const cert = this.certificates.find(c => c.id === cnOrId || c.commonName === cnOrId);
    if (!cert) {
      return { valid: false, reason: 'Certificate not found in trust store' };
    }
    if (cert.revoked) {
      return { valid: false, reason: `Certificate revoked on ${cert.revokedAt}` };
    }
    if (new Date(cert.expiresAt).getTime() < Date.now()) {
      return { valid: false, reason: 'Certificate expired' };
    }
    return { valid: true, reason: `Verified against ${this.ca.commonName}`, cert: JSON.parse(JSON.stringify(cert)) };
  }

  subscribe(cb) {
    this.subscribers.add(cb);
    return () => this.subscribers.delete(cb);
  }

  notifySubscribers() {
    const list = this.listCertificates();
    this.subscribers.forEach(cb => {
      try { cb(list); } catch (_) {}
    });
  }
}

export const certService = new CertService();
export default certService;
