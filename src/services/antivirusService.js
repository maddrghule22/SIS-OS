import { fsService } from './fsService.js';
import { logger } from './logger.js';
import { eventBus } from './eventBus.js';

/**
 * SIS OS Antivirus & Endpoint Compatibility Subsystem (XProtect / Defender)
 * Provides signature & heuristic scanning, quarantine vault, and allowlist exclusions
 * so legitimate WASM runtimes (DOSBox/DOOM) and system binaries remain AV-compatible.
 */

const EICAR_SIGNATURE = 'X5O!P%@AP[4\\PZX54(P^)7CC)7}$EICAR-STANDARD-ANTIVIRUS-TEST-FILE!$H+H*';
const SUSPICIOUS_PATTERNS = [
  { name: 'Heuristic.JS.EvalInjection', regex: /\beval\s*\(\s*atob\s*\(/i, severity: 'high' },
  { name: 'Heuristic.Shell.ReverseBind', regex: /nc\s+-e\s+\/bin\/(ba)?sh/i, severity: 'critical' },
  { name: 'Heuristic.PowerShell.EncodedExec', regex: /powershell\s+.*-EncodedCommand/i, severity: 'high' }
];

const DEFAULT_EXCLUSIONS = [
  { path: '/js-dos/emulators/wdosbox.wasm', reason: 'Signed WebAssembly DOSBox Runtime (DOOM)' },
  { path: '/js-dos/emulators/wdosbox-x.wasm', reason: 'Signed WebAssembly DOSBox-X Runtime' },
  { path: '/doom.jsdos', reason: 'Verified Shareware Game Bundle (DOOM1.WAD)' },
  { path: '/usr/bin/', reason: 'Verified System Binaries Directory' }
];

class AntivirusService {
  constructor() {
    this.realTimeProtection = true;
    this.lastScanAt = null;
    this.lastScanType = null;
    this.lastScanResult = null;
    this.definitionsVersion = '2026.11.30.1';
    this.exclusions = JSON.parse(JSON.stringify(DEFAULT_EXCLUSIONS));
    this.quarantine = [];
    this.subscribers = new Set();
    this.nextQId = 1;
  }

  getStatus() {
    return {
      realTimeProtection: this.realTimeProtection,
      definitionsVersion: this.definitionsVersion,
      lastScanAt: this.lastScanAt,
      lastScanType: this.lastScanType,
      lastScanResult: this.lastScanResult,
      quarantineCount: this.quarantine.length,
      exclusionsCount: this.exclusions.length
    };
  }

  toggleRealTimeProtection(force = null) {
    this.realTimeProtection = force !== null ? Boolean(force) : !this.realTimeProtection;
    logger.info('Antivirus real-time protection updated', { enabled: this.realTimeProtection });
    eventBus.emit('antivirus:protection_changed', { enabled: this.realTimeProtection });
    this.notifySubscribers();
    return this.realTimeProtection;
  }

  isExcluded(filePath) {
    if (!filePath) return false;
    return this.exclusions.some(ex => filePath === ex.path || filePath.startsWith(ex.path));
  }

  getExclusions() {
    return JSON.parse(JSON.stringify(this.exclusions));
  }

  addExclusion(path, reason = 'User-approved compatibility exclusion') {
    if (!path || typeof path !== 'string') throw new Error('Exclusion path is required.');
    const trimmed = path.trim();
    if (!this.exclusions.some(e => e.path === trimmed)) {
      this.exclusions.push({ path: trimmed, reason });
      logger.info('Antivirus exclusion added', { path: trimmed });
      this.notifySubscribers();
    }
    return this.getExclusions();
  }

  removeExclusion(path) {
    this.exclusions = this.exclusions.filter(e => e.path !== path);
    this.notifySubscribers();
    return this.getExclusions();
  }

  inspectContent(content, filePath = 'memory') {
    if (this.isExcluded(filePath)) {
      return { clean: true, excluded: true, threat: null };
    }
    const text = String(content || '');
    if (text.includes(EICAR_SIGNATURE)) {
      return { clean: false, excluded: false, threat: { name: 'EICAR-Test-File', severity: 'test' } };
    }
    for (const pat of SUSPICIOUS_PATTERNS) {
      if (pat.regex.test(text)) {
        return { clean: false, excluded: false, threat: { name: pat.name, severity: pat.severity } };
      }
    }
    return { clean: true, excluded: false, threat: null };
  }

  async scanFile(filePath) {
    if (this.isExcluded(filePath)) {
      return { filePath, clean: true, excluded: true, threat: null };
    }
    const content = await fsService.readFile(filePath);
    const verdict = this.inspectContent(content, filePath);
    if (!verdict.clean) {
      logger.warn('Antivirus threat detected', { filePath, threat: verdict.threat.name });
      eventBus.emit('antivirus:threat_detected', { filePath, threat: verdict.threat });
    }
    return { filePath, ...verdict };
  }

  async quarantineFile(filePath, threatName = 'Malware.Generic') {
    let content = '';
    try {
      content = await fsService.readFile(filePath);
      await fsService.delete(filePath);
    } catch (_) {}

    const entry = {
      id: `quar_${this.nextQId++}`,
      originalPath: filePath,
      threatName,
      quarantinedAt: new Date().toISOString(),
      content
    };
    this.quarantine.push(entry);
    logger.warn('File quarantined by Antivirus', { id: entry.id, filePath, threatName });
    eventBus.emit('antivirus:quarantined', { id: entry.id, originalPath: filePath, threatName });
    this.notifySubscribers();
    return { id: entry.id, originalPath: entry.originalPath, threatName: entry.threatName, quarantinedAt: entry.quarantinedAt };
  }

  async restoreFromQuarantine(id) {
    const idx = this.quarantine.findIndex(q => q.id === id);
    if (idx === -1) throw new Error(`Quarantine entry '${id}' not found.`);
    const [item] = this.quarantine.splice(idx, 1);
    await fsService.writeFile(item.originalPath, item.content);
    this.addExclusion(item.originalPath, 'Restored by user from quarantine');
    this.notifySubscribers();
    return { restoredPath: item.originalPath };
  }

  deleteQuarantined(id) {
    const idx = this.quarantine.findIndex(q => q.id === id);
    if (idx === -1) throw new Error(`Quarantine entry '${id}' not found.`);
    this.quarantine.splice(idx, 1);
    this.notifySubscribers();
    return true;
  }

  getQuarantine() {
    return this.quarantine.map(({ content, ...meta }) => ({ ...meta }));
  }

  async runScan(type = 'quick') {
    const home = await fsService.getHomeDirectory();
    const dirsToScan = type === 'full' ? [home, '/etc', '/tmp'] : [home];
    let scannedFiles = 0;
    const threats = [];

    for (const dir of dirsToScan) {
      try {
        const entries = await fsService.readDirectory(dir);
        for (const item of entries) {
          if (item.isDirectory) continue;
          scannedFiles++;
          try {
            const res = await this.scanFile(item.path);
            if (!res.clean) {
              threats.push({ path: item.path, ...res.threat });
              if (this.realTimeProtection) {
                await this.quarantineFile(item.path, res.threat.name);
              }
            }
          } catch (_) {}
        }
      } catch (_) {}
    }

    this.lastScanAt = new Date().toISOString();
    this.lastScanType = type;
    this.lastScanResult = {
      type,
      scannedFiles,
      threatsFound: threats.length,
      threats,
      clean: threats.length === 0
    };

    logger.info('Antivirus scan completed', { type, scannedFiles, threatsFound: threats.length });
    eventBus.emit('antivirus:scan_completed', this.lastScanResult);
    this.notifySubscribers();
    return this.lastScanResult;
  }

  subscribe(cb) {
    this.subscribers.add(cb);
    return () => this.subscribers.delete(cb);
  }

  notifySubscribers() {
    const state = {
      status: this.getStatus(),
      quarantine: this.getQuarantine(),
      exclusions: this.getExclusions()
    };
    this.subscribers.forEach(cb => {
      try { cb(state); } catch (_) {}
    });
  }
}

export const antivirusService = new AntivirusService();
export default antivirusService;
