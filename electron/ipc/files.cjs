const { fileService } = require('../services/fileService.cjs');
const { logger } = require('../utils/logger.cjs');

function validatePathArg(targetPath) {
  if (!targetPath || typeof targetPath !== 'string' || !targetPath.trim()) {
    return { valid: false, error: { code: 'INVALID_PATH', message: 'Path argument must be a non-empty string' } };
  }
  if (targetPath.includes('\0')) {
    return { valid: false, error: { code: 'INVALID_PATH', message: 'Path must not contain null bytes' } };
  }
  return { valid: true };
}

function registerFilesIPC(ipcMain) {
  ipcMain.handle('files:get-home-directory', () => {
    return { success: true, path: fileService.getHomeDirectory() };
  });

  ipcMain.handle('files:get-desktop-directory', () => {
    return { success: true, path: fileService.getDesktopDirectory() };
  });

  ipcMain.handle('files:get-documents-directory', () => {
    return { success: true, path: fileService.getDocumentsDirectory() };
  });

  ipcMain.handle('files:get-drives', async () => {
    try {
      const drives = await fileService.getDrives();
      return { success: true, drives };
    } catch (err) {
      return { success: false, error: { code: 'FS_ERROR', message: err.message } };
    }
  });

  ipcMain.handle('files:read-directory', async (_, targetPath) => {
    const val = validatePathArg(targetPath || fileService.getHomeDirectory());
    if (!val.valid) return { success: false, error: val.error };

    return await fileService.readDirectory(targetPath);
  });

  ipcMain.handle('files:get-info', async (_, targetPath) => {
    const val = validatePathArg(targetPath);
    if (!val.valid) return { success: false, error: val.error };

    return await fileService.getFileInfo(targetPath);
  });

  ipcMain.handle('files:read-file', async (_, targetPath, encoding = 'utf-8') => {
    const val = validatePathArg(targetPath);
    if (!val.valid) return { success: false, error: val.error };

    return await fileService.readFile(targetPath, encoding);
  });

  ipcMain.handle('files:write-file', async (_, targetPath, content, encoding = 'utf-8') => {
    const val = validatePathArg(targetPath);
    if (!val.valid) return { success: false, error: val.error };

    if (typeof content !== 'string') {
      return { success: false, error: { code: 'INVALID_CONTENT', message: 'Content must be a string' } };
    }

    return await fileService.writeFile(targetPath, content, encoding);
  });

  ipcMain.handle('files:create-directory', async (_, targetPath) => {
    const val = validatePathArg(targetPath);
    if (!val.valid) return { success: false, error: val.error };

    return await fileService.createDirectory(targetPath);
  });

  ipcMain.handle('files:rename', async (_, oldPath, newPath) => {
    const valOld = validatePathArg(oldPath);
    if (!valOld.valid) return { success: false, error: valOld.error };

    const valNew = validatePathArg(newPath);
    if (!valNew.valid) return { success: false, error: valNew.error };

    return await fileService.rename(oldPath, newPath);
  });

  ipcMain.handle('files:delete', async (_, targetPath, recursive = false) => {
    const val = validatePathArg(targetPath);
    if (!val.valid) return { success: false, error: val.error };

    return await fileService.delete(targetPath, Boolean(recursive));
  });
}

module.exports = { registerFilesIPC };
