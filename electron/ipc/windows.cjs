const { windowService } = require('../services/windowService.cjs');

function registerWindowsIPC(ipcMain, getMainWindow) {
  ipcMain.handle('window:minimize', () => {
    const win = getMainWindow();
    return { success: windowService.minimize(win) };
  });

  ipcMain.handle('window:maximize', () => {
    const win = getMainWindow();
    return { success: windowService.maximize(win) };
  });

  ipcMain.handle('window:unmaximize', () => {
    const win = getMainWindow();
    return { success: windowService.unmaximize(win) };
  });

  ipcMain.handle('window:is-maximized', () => {
    const win = getMainWindow();
    return { success: true, isMaximized: windowService.isMaximized(win) };
  });

  ipcMain.handle('window:close', () => {
    const win = getMainWindow();
    return { success: windowService.close(win) };
  });
}

module.exports = { registerWindowsIPC };
