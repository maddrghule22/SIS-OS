const { settingsService } = require('../services/settingsService.cjs');

function registerSettingsIPC(ipcMain) {
  ipcMain.handle('settings:get-all', async () => {
    try {
      const all = await settingsService.getAll();
      return { success: true, settings: all };
    } catch (err) {
      return { success: false, error: { code: 'SETTINGS_ERROR', message: err.message } };
    }
  });

  ipcMain.handle('settings:get', async (_, key) => {
    try {
      const val = await settingsService.get(key);
      return { success: true, key, value: val };
    } catch (err) {
      return { success: false, error: { code: 'SETTINGS_ERROR', message: err.message } };
    }
  });

  ipcMain.handle('settings:set', async (_, key, value) => {
    return await settingsService.set(key, value);
  });

  ipcMain.handle('settings:reset', async () => {
    return await settingsService.reset();
  });
}

module.exports = { registerSettingsIPC };
