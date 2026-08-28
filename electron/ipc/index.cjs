const { registerFileHandlers } = require('./fileHandlers.cjs');
const { registerSystemHandlers } = require('./systemHandlers.cjs');
const { registerProcessHandlers } = require('./processHandlers.cjs');
const { registerSettingsHandlers } = require('./settingsHandlers.cjs');
const { registerWindowAndNotificationHandlers } = require('./windowHandlers.cjs');

/**
 * Register all SIS OS Electron IPC Handlers
 */
function registerAllIPCHandlers(ipcMain, getMainWindow) {
  registerFileHandlers(ipcMain);
  registerSystemHandlers(ipcMain);
  registerProcessHandlers(ipcMain, getMainWindow);
  registerSettingsHandlers(ipcMain);
  registerWindowAndNotificationHandlers(ipcMain, getMainWindow);
}

module.exports = { registerAllIPCHandlers };
