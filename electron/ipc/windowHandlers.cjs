const { Notification } = require('electron');

/**
 * Window Management & Notification IPC Handlers
 */

function registerWindowAndNotificationHandlers(ipcMain, getMainWindow) {
  ipcMain.handle('sis:window:minimize', () => {
    const win = getMainWindow();
    if (win) win.minimize();
    return true;
  });

  ipcMain.handle('sis:window:maximize', () => {
    const win = getMainWindow();
    if (win) win.maximize();
    return true;
  });

  ipcMain.handle('sis:window:unmaximize', () => {
    const win = getMainWindow();
    if (win) win.unmaximize();
    return true;
  });

  ipcMain.handle('sis:window:isMaximized', () => {
    const win = getMainWindow();
    return win ? win.isMaximized() : false;
  });

  ipcMain.handle('sis:window:close', () => {
    const win = getMainWindow();
    if (win) win.close();
    return true;
  });

  // Native Notifications
  ipcMain.handle('sis:notify:show', (_, options = {}) => {
    if (Notification.isSupported()) {
      const notif = new Notification({
        title: options.title || 'SIS OS Notification',
        body: options.message || options.body || '',
        silent: options.silent || false
      });
      notif.show();
      return true;
    }
    return false;
  });
}

module.exports = { registerWindowAndNotificationHandlers };
