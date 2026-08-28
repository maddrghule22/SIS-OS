const fsp = require('fs/promises');
const path = require('path');
const { app } = require('electron');

/**
 * Persistent Settings IPC Handlers
 * Stores configuration in application data directory.
 */

function getSettingsFilePath() {
  const userData = app.getPath('userData');
  return path.join(userData, 'sis-os-settings.json');
}

async function readSettingsFile() {
  try {
    const filePath = getSettingsFilePath();
    const data = await fsp.readFile(filePath, 'utf-8');
    return JSON.parse(data);
  } catch (_) {
    return {};
  }
}

async function writeSettingsFile(settings) {
  try {
    const filePath = getSettingsFilePath();
    await fsp.writeFile(filePath, JSON.stringify(settings, null, 2), 'utf-8');
    return true;
  } catch (err) {
    console.error('Failed to write settings file:', err);
    return false;
  }
}

function registerSettingsHandlers(ipcMain) {
  ipcMain.handle('sis:settings:getAll', async () => {
    return await readSettingsFile();
  });

  ipcMain.handle('sis:settings:get', async (_, key, defaultValue = null) => {
    const settings = await readSettingsFile();
    return key in settings ? settings[key] : defaultValue;
  });

  ipcMain.handle('sis:settings:set', async (_, key, value) => {
    const settings = await readSettingsFile();
    settings[key] = value;
    await writeSettingsFile(settings);
    return { success: true, key, value };
  });

  ipcMain.handle('sis:settings:reset', async () => {
    await writeSettingsFile({});
    return { success: true };
  });
}

module.exports = { registerSettingsHandlers };
