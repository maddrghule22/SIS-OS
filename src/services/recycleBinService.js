import { fsService } from './fsService.js';
import { logger } from './logger.js';
import { notificationService } from './notificationService.js';

const STORAGE_KEY = 'SIS_RECYCLE_BIN_DATA';

class RecycleBinService {
  constructor() {
    this.items = this.loadFromStorage();
    this.listeners = new Set();
  }

  loadFromStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (_) {
      return [];
    }
  }

  saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.items));
      this.notify();
    } catch (_) {}
  }

  getItems() {
    return this.items;
  }

  getItemById(id) {
    return this.items.find(i => i.id === id);
  }

  listTrash() {
    return this.getItems();
  }

  async moveToTrash(filePath) {
    if (!filePath || filePath === '/' || filePath === '\\' || /^[a-zA-Z]:[/\\]?$/.test(filePath)) {
      throw new Error('Cannot delete root or virtual drive mounts');
    }
    if (filePath.includes('..')) {
      throw new Error('Path traversal detected');
    }
    return this.moveToRecycleBin(filePath);
  }

  async restore(id) {
    const item = await this.restoreItem(id);
    return item?.originalPath;
  }

  async moveToRecycleBin(filePath) {
    if (!filePath || filePath === '/' || filePath === '\\' || /^[a-zA-Z]:[/\\]?$/.test(filePath)) {
      throw new Error('Cannot delete root or virtual drive mounts');
    }
    if (filePath.includes('..')) {
      throw new Error('Path traversal detected in Recycle Bin target path');
    }

    try {
      const info = await fsService.getFileInfo(filePath);
      let content = null;
      if (!info.isDirectory) {
        try {
          content = await fsService.readFile(filePath);
        } catch (_) {}
      }

      const item = {
        id: `bin_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
        name: filePath.split(/[/\\]/).pop(),
        originalPath: filePath,
        isDirectory: !!info.isDirectory,
        size: info.size || 0,
        deletedAt: new Date().toISOString(),
        content
      };

      // Delete from active filesystem
      await fsService.delete(filePath, item.isDirectory);

      // Record into Recycle Bin
      this.items.unshift(item);
      this.saveToStorage();

      logger.info('Moved file to Recycle Bin', { filePath, id: item.id });
      return item;
    } catch (err) {
      logger.error('Failed moving to Recycle Bin', { filePath, error: err.message });
      throw err;
    }
  }

  async restoreItem(id) {
    const item = this.getItemById(id);
    if (!item) {
      throw new Error(`Item ${id} not found in Recycle Bin`);
    }

    // Path traversal check
    if (item.originalPath.includes('..')) {
      throw new Error('Security: Path traversal detected in restore path');
    }

    try {
      if (item.isDirectory) {
        await fsService.createDirectory(item.originalPath);
      } else {
        await fsService.writeFile(item.originalPath, item.content || '');
      }

      this.items = this.items.filter(i => i.id !== id);
      this.saveToStorage();

      logger.info('Restored file from Recycle Bin', { originalPath: item.originalPath });
      return item;
    } catch (err) {
      logger.error('Failed restoring from Recycle Bin', { id, error: err.message });
      throw err;
    }
  }

  async deletePermanently(id) {
    this.items = this.items.filter(i => i.id !== id);
    this.saveToStorage();
    logger.info('Permanently deleted from Recycle Bin', { id });
    return true;
  }

  async emptyRecycleBin() {
    const count = this.items.length;
    this.items = [];
    this.saveToStorage();
    logger.info('Emptied Recycle Bin', { count });
    return count;
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify() {
    this.listeners.forEach(cb => {
      try { cb(); } catch (_) {}
    });
  }
}

export const recycleBinService = new RecycleBinService();
export default recycleBinService;
