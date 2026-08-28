const { registerSystemIPC } = require('./system.cjs');
const { registerFilesIPC } = require('./files.cjs');
const { registerProcessesIPC } = require('./processes.cjs');
const { registerSettingsIPC } = require('./settings.cjs');
const { registerWindowsIPC } = require('./windows.cjs');
const { registerNotificationsIPC } = require('./notifications.cjs');
const { registerOSServicesIPC } = require('./osServices.cjs');

/**
 * Register all SIS OS Electron IPC Handlers
 */
function registerAllIPCHandlers(ipcMain, getMainWindow) {
  registerSystemIPC(ipcMain);
  registerFilesIPC(ipcMain);
  registerProcessesIPC(ipcMain);
  registerSettingsIPC(ipcMain);
  registerWindowsIPC(ipcMain, getMainWindow);
  registerNotificationsIPC(ipcMain);
  registerOSServicesIPC(ipcMain);
}

module.exports = { registerAllIPCHandlers };

