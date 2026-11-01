import { settingsService } from './settingsService.js';
import { fsService } from './fsService.js';
import { fileAssociationService } from './fileAssociationService.js';
import { logger } from './logger.js';
import { eventBus } from './eventBus.js';

/**
 * SIS OS System Snapshot & Backup Engine
 * Creates, verifies, exports, and restores point-in-time OS recovery images.
 */

const SNAPSHOTS_KEY = 'SIS_SYSTEM_SNAPSHOTS';

class SnapshotService {
  constructor() {
    this.snapshots = this.loadSnapshots();
    this.listeners = new Set();
  }

  loadSnapshots() {
    try {
      const raw = localStorage.getItem(SNAPSHOTS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (_) {
      return [];
    }
  }

  saveSnapshots() {
    try {
      localStorage.setItem(SNAPSHOTS_KEY, JSON.stringify(this.snapshots));
      this.notify();
    } catch (_) {}
  }

  listSnapshots() {
    return [...this.snapshots];
  }

  getSnapshotById(id) {
    return this.snapshots.find(s => s.id === id) || null;
  }

  async createSnapshot(name = 'System Backup', description = 'Manual OS checkpoint') {
    logger.info('Creating system snapshot', { name });

    const settings = settingsService.getAll();
    const associations = fileAssociationService.getAllAssociations();

    let desktopIcons = [];
    try {
      const rawIcons = localStorage.getItem('SIS_DESKTOP_ICONS');
      if (rawIcons) desktopIcons = JSON.parse(rawIcons);
    } catch (_) {}

    // Collect VFS files from /home/user/Documents and /home/user/Desktop
    const files = [];
    const collectFromDir = async (dirPath) => {
      try {
        const res = await fsService.readDirectory(dirPath);
        for (const entry of (res.entries || [])) {
          if (!entry.isDirectory) {
            try {
              const content = await fsService.readFile(entry.path);
              files.push({ path: entry.path, content });
            } catch (_) {}
          }
        }
      } catch (_) {}
    };

    await collectFromDir('/home/user/Documents');
    await collectFromDir('/home/user/Desktop');

    const id = `snap_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
    const snapshot = {
      id,
      name,
      description,
      createdAt: new Date().toISOString(),
      osVersion: '2026.08',
      data: {
        settings,
        associations,
        desktopIcons,
        files
      }
    };

    this.snapshots.unshift(snapshot);
    if (this.snapshots.length > 20) this.snapshots.pop();
    this.saveSnapshots();

    logger.info('System snapshot created', { id, fileCount: files.length });
    eventBus.emit('snapshot:created', { snapshot });
    return snapshot;
  }

  async restoreSnapshot(id) {
    const snapshot = this.getSnapshotById(id);
    if (!snapshot) throw new Error(`Snapshot ${id} not found`);

    logger.warn('Restoring system snapshot', { id, name: snapshot.name });

    const { settings, associations, desktopIcons, files } = snapshot.data || {};

    // Restore settings
    if (settings && typeof settings === 'object') {
      for (const [k, v] of Object.entries(settings)) {
        await settingsService.set(k, v);
      }
    }

    // Restore file associations
    if (associations && typeof associations === 'object') {
      for (const [ext, appId] of Object.entries(associations)) {
        try {
          await fileAssociationService.setDefaultAppForExt(ext, appId);
        } catch (_) {}
      }
    }

    // Restore desktop icons
    if (Array.isArray(desktopIcons)) {
      try {
        localStorage.setItem('SIS_DESKTOP_ICONS', JSON.stringify(desktopIcons));
      } catch (_) {}
    }

    // Restore files
    if (Array.isArray(files)) {
      for (const f of files) {
        try {
          await fsService.writeFile(f.path, f.content);
        } catch (_) {}
      }
    }

    logger.info('System snapshot restored successfully', { id });
    eventBus.emit('snapshot:restored', { snapshot });
    return true;
  }

  exportSnapshotJson(id) {
    const snapshot = this.getSnapshotById(id);
    if (!snapshot) throw new Error(`Snapshot ${id} not found`);
    return JSON.stringify(snapshot, null, 2);
  }

  importSnapshotJson(jsonString) {
    try {
      const parsed = JSON.parse(jsonString);
      if (!parsed.id || !parsed.data) {
        throw new Error('Invalid snapshot structure');
      }
      parsed.importedAt = new Date().toISOString();
      this.snapshots.unshift(parsed);
      this.saveSnapshots();
      logger.info('System snapshot imported', { id: parsed.id });
      return parsed;
    } catch (err) {
      logger.error('Failed to import snapshot', { error: err.message });
      throw new Error(`Snapshot import failed: ${err.message}`);
    }
  }

  deleteSnapshot(id) {
    this.snapshots = this.snapshots.filter(s => s.id !== id);
    this.saveSnapshots();
    logger.info('Snapshot deleted', { id });
    return true;
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify() {
    this.listeners.forEach(cb => {
      try { cb(this.listSnapshots()); } catch (_) {}
    });
  }
}

export const snapshotService = new SnapshotService();
export default snapshotService;
