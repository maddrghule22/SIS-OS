const { ipcMain } = require('electron');
const { sessionService } = require('../services/sessionService.cjs');
const { storageService } = require('../services/storageService.cjs');
const { powerService } = require('../services/powerService.cjs');
const { securityService } = require('../services/securityService.cjs');
const { resourceSampler } = require('../services/resourceSampler.cjs');
const { serviceManager } = require('../services/serviceManager.cjs');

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
}

module.exports = { registerOSServicesIPC };
