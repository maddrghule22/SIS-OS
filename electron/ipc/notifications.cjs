const { windowService } = require('../services/windowService.cjs');

function registerNotificationsIPC(ipcMain) {
  ipcMain.handle('notifications:show', (_, options) => {
    return windowService.showNotification(options);
  });
}

module.exports = { registerNotificationsIPC };
