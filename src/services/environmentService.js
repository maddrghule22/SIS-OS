import { logger } from './logger.js';

/**
 * SIS OS Environment Variable Subsystem
 * Manages OS and shell runtime environment variables and string expansions.
 */

const DEFAULT_ENV = {
  OS_NAME: 'SIS OS Pro',
  OS_VERSION: '2.5.0',
  SHELL: '/bin/sis-sh',
  USER: 'user',
  HOME: '/home/user',
  PATH: '/bin:/usr/bin:/usr/local/bin:/opt/apps',
  TERM: 'xterm-256color',
  LANG: 'en_US.UTF-8',
  HISTSIZE: '1000',
  COLORTERM: 'truecolor',
  EDITOR: 'textEditor'
};

const STORAGE_KEY = 'SIS_ENV_VARS';

class EnvironmentService {
  constructor() {
    this.env = new Map(Object.entries(DEFAULT_ENV));
    this.lastExitCode = 0;
    this.listeners = new Set();
    this.loadFromStorage();
  }

  loadFromStorage() {
    try {
      if (typeof localStorage !== 'undefined') {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          for (const [k, v] of Object.entries(parsed)) {
            this.env.set(k, String(v));
          }
        }
      }
    } catch (_) {}
  }

  saveToStorage() {
    try {
      if (typeof localStorage !== 'undefined') {
        const obj = Object.fromEntries(this.env.entries());
        localStorage.setItem(STORAGE_KEY, JSON.stringify(obj));
      }
    } catch (_) {}
  }

  get(key, defaultValue = '') {
    if (key === '?') {
      return String(this.lastExitCode);
    }
    return this.env.has(key) ? this.env.get(key) : defaultValue;
  }

  set(key, value) {
    if (!key || typeof key !== 'string') {
      throw new Error('Environment variable key must be a non-empty string');
    }
    const cleanKey = key.trim();
    if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(cleanKey)) {
      throw new Error(`Invalid environment variable identifier: ${cleanKey}`);
    }
    this.env.set(cleanKey, String(value));
    this.saveToStorage();
    logger.debug('Environment variable set', { key: cleanKey });
    this.notify();
    return this.env.get(cleanKey);
  }

  has(key) {
    return this.env.has(key);
  }

  delete(key) {
    if (!this.env.has(key)) return false;
    this.env.delete(key);
    this.saveToStorage();
    logger.debug('Environment variable deleted', { key });
    this.notify();
    return true;
  }

  getAll() {
    return Object.fromEntries(this.env.entries());
  }

  setLastExitCode(code) {
    this.lastExitCode = parseInt(code, 10) || 0;
  }

  getLastExitCode() {
    return this.lastExitCode;
  }

  expand(input) {
    if (!input || typeof input !== 'string') return input;
    // Replace ${VAR} or $VAR
    return input.replace(/\$\{([a-zA-Z0-9_?]+)\}|\$([a-zA-Z0-9_?]+)/g, (match, p1, p2) => {
      const varName = p1 || p2;
      return this.get(varName, '');
    });
  }

  exportFromString(expr) {
    if (!expr || typeof expr !== 'string') return false;
    const clean = expr.trim();
    const match = clean.match(/^([a-zA-Z_][a-zA-Z0-9_]*)=(.*)$/);
    if (!match) {
      throw new Error(`Invalid export format. Expected KEY=VALUE, got: ${expr}`);
    }
    let val = match[2].trim();
    // Strip surrounding quotes
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    val = this.expand(val);
    return this.set(match[1], val);
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify() {
    const all = this.getAll();
    this.listeners.forEach(cb => {
      try { cb(all); } catch (_) {}
    });
  }
}

export const environmentService = new EnvironmentService();
export default environmentService;
