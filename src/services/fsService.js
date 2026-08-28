import { vfs } from './vfs.js';
import { logger } from './logger.js';

/**
 * SIS OS Unified File System Service
 * Bridges to Electron native filesystem via IPC or browser VFS fallback.
 */

const isElectron = Boolean(typeof window !== 'undefined' && window.sisOS?.files);

export const fsService = {
  isNative: isElectron,

  async getUserHome() {
    if (isElectron) {
      try {
        return await window.sisOS.files.getUserHome();
      } catch (err) {
        logger.error('Failed to get native user home', { error: err.message });
      }
    }
    return '/home/user';
  },

  async getDrives() {
    if (isElectron) {
      try {
        const drives = await window.sisOS.files.getDrives();
        return drives;
      } catch (err) {
        logger.error('Failed to get native drives', { error: err.message });
      }
    }
    return [
      { name: 'Virtual Root (/)', path: '/', isRoot: true },
      { name: 'Home Directory', path: '/home/user', isRoot: false }
    ];
  },

  async readDir(targetPath) {
    logger.debug('fsService.readDir', { targetPath });
    if (isElectron) {
      const res = await window.sisOS.files.readDir(targetPath);
      if (res.success) {
        return { success: true, path: res.path, entries: res.entries };
      }
      logger.warn('Native readDir error', { path: targetPath, error: res.error });
      return { success: false, error: res.error, entries: [] };
    }

    // Browser VFS Fallback
    try {
      const rawEntries = vfs.readDir(targetPath);
      const entries = rawEntries.map(e => ({
        name: e.name,
        path: e.path,
        isDirectory: e.type === 'dir',
        isFile: e.type === 'file',
        size: e.content ? e.content.length : 0,
        mtime: e.updatedAt || new Date().toISOString()
      }));
      return { success: true, path: targetPath, entries };
    } catch (err) {
      return { success: false, error: err.message, entries: [] };
    }
  },

  async readFile(filePath, encoding = 'utf-8') {
    logger.debug('fsService.readFile', { filePath });
    if (isElectron) {
      const res = await window.sisOS.files.readFile(filePath, encoding);
      if (res.success) return res.content;
      throw new Error(res.error || 'Failed to read file');
    }

    const content = vfs.readFile(filePath);
    if (content === null) throw new Error(`File not found: ${filePath}`);
    return content;
  },

  async writeFile(filePath, content, encoding = 'utf-8') {
    logger.info('fsService.writeFile', { filePath, size: content?.length });
    if (isElectron) {
      const res = await window.sisOS.files.writeFile(filePath, content, encoding);
      if (res.success) return true;
      throw new Error(res.error || 'Failed to write file');
    }

    return vfs.writeFile(filePath, content);
  },

  async mkdir(dirPath) {
    logger.info('fsService.mkdir', { dirPath });
    if (isElectron) {
      const res = await window.sisOS.files.mkdir(dirPath);
      if (res.success) return true;
      throw new Error(res.error || 'Failed to create directory');
    }

    return vfs.mkdir(dirPath);
  },

  async rm(targetPath, recursive = false) {
    logger.warn('fsService.rm', { targetPath, recursive });
    if (isElectron) {
      const res = await window.sisOS.files.rm(targetPath, recursive);
      if (res.success) return true;
      throw new Error(res.error || 'Failed to remove file or directory');
    }

    return vfs.rm(targetPath);
  },

  async rename(oldPath, newPath) {
    logger.info('fsService.rename', { oldPath, newPath });
    if (isElectron) {
      const res = await window.sisOS.files.rename(oldPath, newPath);
      if (res.success) return true;
      throw new Error(res.error || 'Failed to rename path');
    }

    // In VFS: read old content, write new, delete old
    const item = vfs.getItem(oldPath);
    if (!item) throw new Error('Source file does not exist');
    if (item.type === 'file') {
      vfs.writeFile(newPath, item.content);
      vfs.rm(oldPath);
      return true;
    }
    throw new Error('VFS directory rename not supported in fallback mode');
  },

  async copy(srcPath, destPath) {
    logger.info('fsService.copy', { srcPath, destPath });
    if (isElectron) {
      const res = await window.sisOS.files.copy(srcPath, destPath);
      if (res.success) return true;
      throw new Error(res.error || 'Failed to copy path');
    }

    const content = vfs.readFile(srcPath);
    if (content === null) throw new Error('Source file not found');
    return vfs.writeFile(destPath, content);
  },

  async stat(targetPath) {
    if (isElectron) {
      const res = await window.sisOS.files.stat(targetPath);
      if (res.success) return res.stat;
      throw new Error(res.error || 'Failed to get stat');
    }

    const item = vfs.getItem(targetPath);
    if (!item) throw new Error('Path not found');
    return {
      size: item.content ? item.content.length : 0,
      isDirectory: item.type === 'dir',
      isFile: item.type === 'file',
      mtime: item.updatedAt || new Date().toISOString()
    };
  }
};
