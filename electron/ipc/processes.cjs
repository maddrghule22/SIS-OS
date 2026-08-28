const { processService } = require('../services/processService.cjs');

function registerProcessesIPC(ipcMain) {
  ipcMain.handle('processes:list', async () => {
    return await processService.list();
  });

  ipcMain.handle('processes:get', async (_, pid) => {
    return await processService.get(Number(pid));
  });

  ipcMain.handle('processes:kill', async (_, pid) => {
    return await processService.kill(Number(pid));
  });
}

module.exports = { registerProcessesIPC };
