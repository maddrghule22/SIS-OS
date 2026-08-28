const fs = require('fs');
const fsp = require('fs/promises');
const path = require('path');
const os = require('os');
const { app } = require('electron');

function normalizePath(inputPath) {
  if (!inputPath || typeof inputPath !== 'string') {
    throw new Error('EINVAL: Invalid path input');
  }
  // Check for null bytes
  if (inputPath.includes('\0')) {
    throw new Error('EINVAL: Null bytes detected in path');
  }
  return path.normalize(path.resolve(inputPath));
}

function mapFSError(err) {
  const code = err.code || 'UNKNOWN_ERROR';
  let message = err.message;
  switch (code) {
    case 'ENOENT':
      message = 'No such file or directory';
      break;
    case 'EACCES':
    case 'EPERM':
      message = 'Permission denied';
      break;
    case 'ENOTDIR':
      message = 'Not a directory';
      break;
    case 'EINVAL':
      message = 'Invalid path or argument';
      break;
    case 'EEXIST':
      message = 'File or directory already exists';
      break;
  }
  return { code, message };
}

const fileService = {
  getHomeDirectory() {
    return os.homedir();
  },

  getDesktopDirectory() {
    try {
      return app.getPath('desktop');
    } catch (_) {
      return path.join(os.homedir(), 'Desktop');
    }
  },

  getDocumentsDirectory() {
    try {
      return app.getPath('documents');
    } catch (_) {
      return path.join(os.homedir(), 'Documents');
    }
  },

  async getDrives() {
    if (process.platform === 'win32') {
      const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
      const drives = [];
      for (const letter of letters) {
        const drivePath = `${letter}:\\`;
        try {
          await fsp.access(drivePath, fs.constants.R_OK);
          drives.push({ name: `Local Disk (${letter}:)`, path: drivePath, isRoot: true });
        } catch (_) {}
      }
      return drives.length > 0 ? drives : [{ name: 'C:\\', path: 'C:\\', isRoot: true }];
    }
    return [
      { name: 'Root (/)', path: '/', isRoot: true },
      { name: 'Home', path: os.homedir(), isRoot: false }
    ];
  },

  async readDirectory(targetPath) {
    try {
      const resolved = normalizePath(targetPath || os.homedir());
      const dirents = await fsp.readdir(resolved, { withFileTypes: true });

      const entries = await Promise.all(
        dirents.map(async (dirent) => {
          const fullPath = path.join(resolved, dirent.name);
          const isDir = dirent.isDirectory();
          let size = 0;
          let modified = new Date().toISOString();

          try {
            const s = await fsp.stat(fullPath);
            size = s.size;
            modified = s.mtime.toISOString();
          } catch (_) {}

          return {
            name: dirent.name,
            path: fullPath,
            type: isDir ? 'directory' : 'file',
            size,
            modified,
            hidden: dirent.name.startsWith('.')
          };
        })
      );

      return { success: true, path: resolved, entries };
    } catch (err) {
      return { success: false, error: mapFSError(err) };
    }
  },

  async getFileInfo(targetPath) {
    try {
      const resolved = normalizePath(targetPath);
      const s = await fsp.stat(resolved);
      const isDir = s.isDirectory();
      return {
        success: true,
        info: {
          name: path.basename(resolved),
          path: resolved,
          type: isDir ? 'directory' : 'file',
          size: s.size,
          modified: s.mtime.toISOString(),
          created: s.birthtime.toISOString(),
          hidden: path.basename(resolved).startsWith('.')
        }
      };
    } catch (err) {
      return { success: false, error: mapFSError(err) };
    }
  },

  async readFile(targetPath, encoding = 'utf-8') {
    try {
      const resolved = normalizePath(targetPath);
      const content = await fsp.readFile(resolved, encoding);
      return { success: true, content, path: resolved };
    } catch (err) {
      return { success: false, error: mapFSError(err) };
    }
  },

  async writeFile(targetPath, content, encoding = 'utf-8') {
    try {
      const resolved = normalizePath(targetPath);
      const dir = path.dirname(resolved);
      await fsp.mkdir(dir, { recursive: true });
      await fsp.writeFile(resolved, content, encoding);
      return { success: true, path: resolved };
    } catch (err) {
      return { success: false, error: mapFSError(err) };
    }
  },

  async createDirectory(targetPath) {
    try {
      const resolved = normalizePath(targetPath);
      await fsp.mkdir(resolved, { recursive: true });
      return { success: true, path: resolved };
    } catch (err) {
      return { success: false, error: mapFSError(err) };
    }
  },

  async rename(oldPath, newPath) {
    try {
      const src = normalizePath(oldPath);
      const dest = normalizePath(newPath);
      await fsp.rename(src, dest);
      return { success: true, src, dest };
    } catch (err) {
      return { success: false, error: mapFSError(err) };
    }
  },

  async delete(targetPath, recursive = false) {
    try {
      const resolved = normalizePath(targetPath);
      await fsp.rm(resolved, { recursive, force: true });
      return { success: true, path: resolved };
    } catch (err) {
      return { success: false, error: mapFSError(err) };
    }
  }
};

module.exports = { fileService };
