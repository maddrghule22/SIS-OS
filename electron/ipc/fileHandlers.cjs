const fs = require('fs');
const fsp = require('fs/promises');
const path = require('path');
const os = require('os');

/**
 * File System IPC Handlers
 * Performs safe, validated filesystem operations.
 */

function sanitizePath(inputPath) {
  if (!inputPath || typeof inputPath !== 'string') {
    throw new Error('Invalid path argument');
  }
  return path.normalize(path.resolve(inputPath));
}

function registerFileHandlers(ipcMain) {
  // Read Directory
  ipcMain.handle('sis:fs:readDir', async (_, targetPath) => {
    try {
      const resolved = sanitizePath(targetPath || os.homedir());
      const entries = await fsp.readdir(resolved, { withFileTypes: true });
      
      const results = await Promise.all(
        entries.map(async (dirent) => {
          const fullPath = path.join(resolved, dirent.name);
          let stats = { size: 0, mtime: new Date().toISOString(), isDirectory: dirent.isDirectory() };
          try {
            const s = await fsp.stat(fullPath);
            stats.size = s.size;
            stats.mtime = s.mtime.toISOString();
            stats.birthtime = s.birthtime.toISOString();
          } catch (_) {}
          
          return {
            name: dirent.name,
            path: fullPath,
            isDirectory: dirent.isDirectory(),
            isFile: dirent.isFile(),
            isSymbolicLink: dirent.isSymbolicLink(),
            size: stats.size,
            mtime: stats.mtime
          };
        })
      );

      return { success: true, path: resolved, entries: results };
    } catch (err) {
      return { success: false, error: err.message, path: targetPath };
    }
  });

  // Read File Content
  ipcMain.handle('sis:fs:readFile', async (_, filePath, encoding = 'utf-8') => {
    try {
      const resolved = sanitizePath(filePath);
      const content = await fsp.readFile(resolved, encoding);
      return { success: true, content, path: resolved };
    } catch (err) {
      return { success: false, error: err.message, path: filePath };
    }
  });

  // Write File Content
  ipcMain.handle('sis:fs:writeFile', async (_, filePath, content, encoding = 'utf-8') => {
    try {
      const resolved = sanitizePath(filePath);
      const dir = path.dirname(resolved);
      await fsp.mkdir(dir, { recursive: true });
      await fsp.writeFile(resolved, content, encoding);
      return { success: true, path: resolved };
    } catch (err) {
      return { success: false, error: err.message, path: filePath };
    }
  });

  // Make Directory
  ipcMain.handle('sis:fs:mkdir', async (_, dirPath) => {
    try {
      const resolved = sanitizePath(dirPath);
      await fsp.mkdir(resolved, { recursive: true });
      return { success: true, path: resolved };
    } catch (err) {
      return { success: false, error: err.message, path: dirPath };
    }
  });

  // Remove File or Directory
  ipcMain.handle('sis:fs:rm', async (_, targetPath, recursive = false) => {
    try {
      const resolved = sanitizePath(targetPath);
      await fsp.rm(resolved, { recursive, force: true });
      return { success: true, path: resolved };
    } catch (err) {
      return { success: false, error: err.message, path: targetPath };
    }
  });

  // Rename / Move File or Directory
  ipcMain.handle('sis:fs:rename', async (_, oldPath, newPath) => {
    try {
      const src = sanitizePath(oldPath);
      const dest = sanitizePath(newPath);
      await fsp.rename(src, dest);
      return { success: true, src, dest };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  // Copy File or Directory
  ipcMain.handle('sis:fs:copy', async (_, srcPath, destPath) => {
    try {
      const src = sanitizePath(srcPath);
      const dest = sanitizePath(destPath);
      await fsp.cp(src, dest, { recursive: true });
      return { success: true, src, dest };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  // Get File Stat
  ipcMain.handle('sis:fs:stat', async (_, targetPath) => {
    try {
      const resolved = sanitizePath(targetPath);
      const s = await fsp.stat(resolved);
      return {
        success: true,
        stat: {
          size: s.size,
          isDirectory: s.isDirectory(),
          isFile: s.isFile(),
          mtime: s.mtime.toISOString(),
          birthtime: s.birthtime.toISOString(),
          mode: s.mode
        }
      };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  // User Home Directory
  ipcMain.handle('sis:fs:getUserHome', () => {
    return os.homedir();
  });

  // Get Available System Drives / Mounts
  ipcMain.handle('sis:fs:getDrives', async () => {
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
    } else {
      return [
        { name: 'Root (/)', path: '/', isRoot: true },
        { name: 'Home', path: os.homedir(), isRoot: false }
      ];
    }
  });
}

module.exports = { registerFileHandlers };
