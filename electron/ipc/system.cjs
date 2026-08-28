const { systemService } = require('../services/systemService.cjs');
const { logger } = require('../utils/logger.cjs');

function registerSystemIPC(ipcMain) {
  ipcMain.handle('system:get-info', async () => {
    try {
      const info = systemService.getSystemInfo();
      return { success: true, data: info };
    } catch (err) {
      logger.error('system:get-info failed', { error: err.message });
      return { success: false, error: { code: 'SYSTEM_ERROR', message: err.message } };
    }
  });

  ipcMain.handle('system:get-memory', async () => {
    try {
      const mem = systemService.getMemoryInfo();
      return { success: true, data: mem };
    } catch (err) {
      return { success: false, error: { code: 'SYSTEM_ERROR', message: err.message } };
    }
  });

  ipcMain.handle('system:get-cpu', async () => {
    try {
      const cpu = systemService.getCpuUsage();
      return { success: true, data: cpu };
    } catch (err) {
      return { success: false, error: { code: 'SYSTEM_ERROR', message: err.message } };
    }
  });
}

module.exports = { registerSystemIPC };
