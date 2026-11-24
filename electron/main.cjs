const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('path');
const { registerAllIPCHandlers } = require('./ipc/index.cjs');
const { serviceManager } = require('./services/serviceManager.cjs');
const { hotkeyService } = require('./services/hotkeyService.cjs');
const { logger } = require('./utils/logger.cjs');

let mainWindow = null;
const isDev = !app.isPackaged && process.env.NODE_ENV !== 'production';

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1366,
    height: 860,
    minWidth: 1024,
    minHeight: 700,
    title: 'SIS OS - Desktop Operating System',
    icon: path.join(__dirname, '../public/icon.png'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false,
      preload: path.join(__dirname, 'preload.cjs'),
      webSecurity: true
    },
    autoHideMenuBar: true,
    backgroundColor: '#070a12',
    show: false
  });

  // Register all secure IPC channels
  registerAllIPCHandlers(ipcMain, () => mainWindow);

  // Security: Block unauthorized external navigations
  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith('http://localhost') && !url.startsWith('file://')) {
      event.preventDefault();
      shell.openExternal(url);
    }
  });

  // Security: Block unauthorized new window popups
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://') || url.startsWith('http://')) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  // In development, connect to Vite dev server; in production, load dist/index.html
  const devUrl = 'http://localhost:5173';
  if (isDev) {
    mainWindow.loadURL(devUrl).catch(() => {
      mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
    });
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.once('ready-to-show', () => {
    logger.info('SIS OS Desktop Window Ready', { isDev, platform: process.platform, arch: process.arch });
    hotkeyService.initialize(mainWindow);
    mainWindow.show();
  });

  mainWindow.on('closed', () => {
    logger.info('SIS OS Desktop Window Closed');
    mainWindow = null;
  });
}

app.whenReady().then(async () => {
  logger.info('SIS OS Electron Platform Initializing...', { electronVersion: process.versions.electron, nodeVersion: process.versions.node });
  
  // Initialize Core OS Services
  await serviceManager.initializeAll();
  await serviceManager.startAll();

  createWindow();

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('before-quit', async () => {
  hotkeyService.unregisterAll();
  await serviceManager.stopAll();
});

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit();
});

