import { vfs } from './vfs.js';
import { logger } from './logger.js';

/**
 * SIS OS Unified File System Service
 * Bridges to Electron native filesystem via IPC or browser VFS fallback.
 */

const isElectron = Boolean(typeof window !== 'undefined' && window.sisOS?.files);

export const fsService = {
  isNative: isElectron,

  async getHomeDirectory() {
    if (isElectron) {
      try {
        const res = await (window.sisOS.files.getHomeDirectory?.() || window.sisOS.files.getUserHome?.());
        if (res?.path) return res.path;
        if (typeof res === 'string') return res;
      } catch (err) {
        logger.error('Failed to get home directory', { error: err.message });
      }
    }
    return '/home/user';
  },

  async getUserHome() {
    return this.getHomeDirectory();
  },

  async getDesktopDirectory() {
    if (isElectron) {
      try {
        const res = await window.sisOS.files.getDesktopDirectory?.();
        if (res?.path) return res.path;
        if (typeof res === 'string') return res;
      } catch (_) {}
    }
    return '/home/user/Desktop';
  },

  async getDocumentsDirectory() {
    if (isElectron) {
      try {
        const res = await window.sisOS.files.getDocumentsDirectory?.();
        if (res?.path) return res.path;
        if (typeof res === 'string') return res;
      } catch (_) {}
    }
    return '/home/user/Documents';
  },

  async getDrives() {
    let baseDrives = [];
    if (isElectron) {
      try {
        const res = await window.sisOS.files.getDrives?.();
        if (res?.drives) baseDrives = [...res.drives];
        else if (Array.isArray(res)) baseDrives = [...res];
      } catch (err) {
        logger.error('Failed to get native drives', { error: err.message });
      }
    }
    if (baseDrives.length === 0) {
      baseDrives = [
        { name: 'Virtual Root (/)', path: '/', isRoot: true },
        { name: 'Home Directory', path: '/home/user', isRoot: false }
      ];
    }

    // Attach mounted virtual disks
    try {
      if (typeof localStorage !== 'undefined') {
        const raw = localStorage.getItem('SIS_VIRTUAL_DISKS');
        if (raw) {
          const vDisks = JSON.parse(raw);
          for (const vd of vDisks) {
            if (vd.status === 'mounted') {
              baseDrives.push({
                name: `${vd.label} (${vd.filesystem})`,
                path: vd.mountPoint,
                isRoot: false,
                isVirtualDisk: true
              });
            }
          }
        }
      }
    } catch (_) {}

    return baseDrives;
  },

  async readDirectory(targetPath) {
    logger.debug('fsService.readDirectory', { targetPath });
    if (isElectron) {
      const res = await (window.sisOS.files.readDirectory?.(targetPath) || window.sisOS.files.readDir?.(targetPath));
      if (res?.success) {
        return {
          success: true,
          path: res.path,
          entries: (res.entries || []).map(e => ({
            name: e.name,
            path: e.path,
            isDirectory: e.type === 'directory' || e.isDirectory,
            isFile: e.type === 'file' || e.isFile,
            size: e.size || 0,
            mtime: e.modified || e.mtime || new Date().toISOString()
          }))
        };
      }
      logger.warn('Native readDirectory error', { path: targetPath, error: res?.error });
      return { success: false, error: res?.error?.message || 'Read directory failed', entries: [] };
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

  async readDir(targetPath) {
    return this.readDirectory(targetPath);
  },

  async getFileInfo(targetPath) {
    if (isElectron) {
      const res = await (window.sisOS.files.getFileInfo?.(targetPath) || window.sisOS.files.stat?.(targetPath));
      if (res?.success) {
        const info = res.info || res.stat;
        return {
          size: info.size || 0,
          isDirectory: info.type === 'directory' || info.isDirectory,
          isFile: info.type === 'file' || info.isFile,
          mtime: info.modified || info.mtime || new Date().toISOString()
        };
      }
      throw new Error(res?.error?.message || 'Failed to get file info');
    }

    const item = vfs.getItem(targetPath);
    if (!item) throw new Error('Path not found');
    return {
      size: item.content ? item.content.length : 0,
      isDirectory: item.type === 'dir',
      isFile: item.type === 'file',
      mtime: item.updatedAt || new Date().toISOString()
    };
  },

  async stat(targetPath) {
    return this.getFileInfo(targetPath);
  },

  async exists(targetPath) {
    try {
      await this.getFileInfo(targetPath);
      return true;
    } catch (_) {
      return false;
    }
  },

  async readFile(filePath, encoding = 'utf-8') {
    logger.debug('fsService.readFile', { filePath });
    if (isElectron) {
      const res = await window.sisOS.files.readFile(filePath, encoding);
      if (res?.success) return res.content;
      if (typeof res === 'string') return res;
      throw new Error(res?.error?.message || res?.error || 'Failed to read file');
    }

    const content = vfs.readFile(filePath);
    if (content === null) throw new Error(`File not found: ${filePath}`);
    return content;
  },

  async writeFile(filePath, content, encoding = 'utf-8') {
    logger.info('fsService.writeFile', { filePath, size: content?.length });
    if (isElectron) {
      const res = await window.sisOS.files.writeFile(filePath, content, encoding);
      if (res?.success || res === true) return true;
      throw new Error(res?.error?.message || res?.error || 'Failed to write file');
    }

    return vfs.writeFile(filePath, content);
  },

  async createDirectory(dirPath) {
    logger.info('fsService.createDirectory', { dirPath });
    if (isElectron) {
      const res = await (window.sisOS.files.createDirectory?.(dirPath) || window.sisOS.files.mkdir?.(dirPath));
      if (res?.success || res === true) return true;
      throw new Error(res?.error?.message || res?.error || 'Failed to create directory');
    }

    return vfs.mkdir(dirPath);
  },

  async mkdir(dirPath) {
    return this.createDirectory(dirPath);
  },

  async delete(targetPath, recursive = false) {
    logger.warn('fsService.delete', { targetPath, recursive });
    if (isElectron) {
      const res = await (window.sisOS.files.delete?.(targetPath, recursive) || window.sisOS.files.rm?.(targetPath, recursive));
      if (res?.success || res === true) return true;
      throw new Error(res?.error?.message || res?.error || 'Failed to remove file or directory');
    }

    return vfs.rm(targetPath);
  },

  async rm(targetPath, recursive = false) {
    return this.delete(targetPath, recursive);
  },

  async rename(oldPath, newPath) {
    logger.info('fsService.rename', { oldPath, newPath });
    if (isElectron) {
      const res = await window.sisOS.files.rename(oldPath, newPath);
      if (res?.success || res === true) return true;
      throw new Error(res?.error?.message || res?.error || 'Failed to rename path');
    }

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
      const res = await window.sisOS.files.copy?.(srcPath, destPath);
      if (res?.success || res === true) return true;
    }

    const content = await this.readFile(srcPath);
    return await this.writeFile(destPath, content);
  }
};

export const fileService = fsService;
