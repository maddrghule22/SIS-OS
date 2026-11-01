const { ipcMain } = require('electron');
const { sessionService } = require('../services/sessionService.cjs');
const { storageService } = require('../services/storageService.cjs');
const { powerService } = require('../services/powerService.cjs');
const { securityService } = require('../services/securityService.cjs');
const { resourceSampler } = require('../services/resourceSampler.cjs');
const { serviceManager } = require('../services/serviceManager.cjs');
const { clipboardService } = require('../services/clipboardService.cjs');
const { hotkeyService } = require('../services/hotkeyService.cjs');

function registerOSServicesIPC() {
  // 1. Session IPC
  ipcMain.handle('session:get', async () => {
    return sessionService.getSession();
  });

  ipcMain.handle('session:lock', async () => {
    return sessionService.lockSession();
  });

  ipcMain.handle('session:unlock', async () => {
    return sessionService.unlockSession();
  });

  // 2. Storage IPC
  ipcMain.handle('storage:list-volumes', async () => {
    return storageService.listVolumes();
  });

  ipcMain.handle('storage:get-volume-info', async (event, mountPoint) => {
    return storageService.getVolumeInfo(mountPoint);
  });

  // 3. Power IPC
  ipcMain.handle('power:lock', async () => {
    return powerService.lock();
  });

  ipcMain.handle('power:sleep', async () => {
    return powerService.sleep();
  });

  ipcMain.handle('power:restart', async () => {
    return powerService.restart();
  });

  ipcMain.handle('power:shutdown', async () => {
    return powerService.shutdown();
  });

  // 4. Diagnostics & Security IPC
  ipcMain.handle('diagnostics:get', async () => {
    return serviceManager.getDiagnostics();
  });

  ipcMain.handle('security:check-permission', async (event, { appId, permission }) => {
    return securityService.checkPermission(appId, permission);
  });

  // 5. Central Resource Snapshot
  ipcMain.handle('resources:get-snapshot', async () => {
    return resourceSampler.getSnapshot();
  });

  // 6. Clipboard IPC
  ipcMain.handle('clipboard:read-text', async () => clipboardService.readText());
  ipcMain.handle('clipboard:write-text', async (event, text) => clipboardService.writeText(text));
  ipcMain.handle('clipboard:read-html', async () => clipboardService.readHTML());
  ipcMain.handle('clipboard:write-html', async (event, html) => clipboardService.writeHTML(html));
  ipcMain.handle('clipboard:clear', async () => clipboardService.clear());
  ipcMain.handle('clipboard:get-history', async () => clipboardService.getHistory());
  ipcMain.handle('clipboard:delete-history-item', async (event, id) => clipboardService.deleteHistoryItem(id));
  ipcMain.handle('clipboard:clear-history', async () => clipboardService.clearHistory());
  ipcMain.handle('clipboard:set-history-enabled', async (event, enabled) => clipboardService.setHistoryEnabled(enabled));

  // 7. Hotkey IPC
  ipcMain.handle('hotkeys:get-bindings', async () => hotkeyService.getBindings());
  ipcMain.handle('hotkeys:check-conflict', async (event, accelerator) => hotkeyService.checkConflict(accelerator));
}

module.exports = { registerOSServicesIPC };
