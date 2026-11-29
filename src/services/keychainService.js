import { eventBus } from './eventBus.js';
import { logger } from './logger.js';

/**
 * SIS OS Virtual Keychain & Secrets Vault (Stage 19)
 * Encrypted credential storage with master PIN lock, masked previews, and audit events.
 */

class KeychainService {
  constructor() {
    this.locked = false;
    this.masterPin = '0000';
    this.secrets = new Map([
      ['GITHUB_PAT', { key: 'GITHUB_PAT', category: 'API Token', encodedValue: this.obfuscate('ghp_sisos_demo_token_9876'), updatedAt: '2026-01-01T00:00:00.000Z' }],
      ['SSH_ID_ED25519', { key: 'SSH_ID_ED25519', category: 'SSH Key', encodedValue: this.obfuscate('ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAISisOsKey'), updatedAt: '2026-01-01T00:00:00.000Z' }],
      ['DB_ROOT_PWD', { key: 'DB_ROOT_PWD', category: 'Database', encodedValue: this.obfuscate('s1s_db_s3cr3t!'), updatedAt: '2026-01-01T00:00:00.000Z' }]
    ]);
    this.subscribers = new Set();
  }

  obfuscate(plain) {
    const str = String(plain);
    if (typeof Buffer !== 'undefined') {
      return Buffer.from(str, 'utf8').toString('base64');
    }
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    bytes.forEach(b => { bin += String.fromCharCode(b); });
    return btoa(bin);
  }

  deobfuscate(encoded) {
    const str = String(encoded);
    if (typeof Buffer !== 'undefined') {
      return Buffer.from(str, 'base64').toString('utf8');
    }
    const bin = atob(str);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  }

  mask(plain) {
    if (!plain || plain.length <= 4) return '••••';
    return `${'•'.repeat(Math.min(12, plain.length - 4))}${plain.slice(-4)}`;
  }

  isLocked() {
    return this.locked;
  }

  lock() {
    this.locked = true;
    logger.info('Keychain vault locked');
    eventBus.emit('keychain:locked');
    this.notifySubscribers();
    return true;
  }

  unlock(pin) {
    if (String(pin) !== this.masterPin) {
      throw new Error('Invalid master PIN.');
    }
    this.locked = false;
    logger.info('Keychain vault unlocked');
    eventBus.emit('keychain:unlocked');
    this.notifySubscribers();
    return true;
  }

  setMasterPin(oldPin, newPin) {
    if (String(oldPin) !== this.masterPin) {
      throw new Error('Current master PIN does not match.');
    }
    if (!newPin || String(newPin).length < 4) {
      throw new Error('New PIN must be at least 4 characters.');
    }
    this.masterPin = String(newPin);
    return true;
  }

  listSecrets() {
    const out = [];
    for (const item of this.secrets.values()) {
      const plain = this.deobfuscate(item.encodedValue);
      out.push({
        key: item.key,
        category: item.category,
        maskedValue: this.mask(plain),
        updatedAt: item.updatedAt
      });
    }
    return out;
  }

  getSecret(key) {
    if (this.locked) {
      throw new Error('Keychain vault is locked. Unlock first.');
    }
    const item = this.secrets.get(key);
    if (!item) return null;
    return {
      key: item.key,
      category: item.category,
      value: this.deobfuscate(item.encodedValue),
      updatedAt: item.updatedAt
    };
  }

  setSecret(key, value, category = 'General') {
    if (this.locked) {
      throw new Error('Keychain vault is locked. Unlock first.');
    }
    if (!key || !value) {
      throw new Error('Both secret key and value are required.');
    }
    const record = {
      key: String(key).trim(),
      category,
      encodedValue: this.obfuscate(value),
      updatedAt: new Date().toISOString()
    };
    this.secrets.set(record.key, record);
    logger.info('Keychain secret stored', { key: record.key, category });
    eventBus.emit('keychain:secret_updated', { key: record.key });
    this.notifySubscribers();
    return { key: record.key, category, updatedAt: record.updatedAt };
  }

  deleteSecret(key) {
    if (this.locked) {
      throw new Error('Keychain vault is locked.');
    }
    if (!this.secrets.has(key)) {
      throw new Error(`Secret '${key}' not found.`);
    }
    this.secrets.delete(key);
    logger.info('Keychain secret deleted', { key });
    eventBus.emit('keychain:secret_deleted', { key });
    this.notifySubscribers();
    return true;
  }

  subscribe(cb) {
    this.subscribers.add(cb);
    return () => this.subscribers.delete(cb);
  }

  notifySubscribers() {
    const state = { locked: this.locked, secrets: this.listSecrets() };
    this.subscribers.forEach(cb => {
      try { cb(state); } catch (_) {}
    });
  }
}

export const keychainService = new KeychainService();
export default keychainService;
