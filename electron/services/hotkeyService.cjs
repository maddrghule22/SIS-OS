const { globalShortcut } = require('electron');
const { logger } = require('../utils/logger.cjs');

class HotkeyService {
  constructor() {
    this.name = 'HotkeyService';
    this.bindings = new Map([
      ['CommandOrControl+K', { action: 'search:toggle', description: 'Global Search Overlay', category: 'Navigation' }],
      ['CommandOrControl+Alt+Delete', { action: 'systemMonitor:open', description: 'System Monitor & Task Manager', category: 'System' }]
    ]);
  }

  async initialize(mainWindow) {
    this.mainWindow = mainWindow;
    logger.info('HotkeyService initializing bindings');
    this.registerAll();
    return true;
  }

  registerAll() {
    if (!this.mainWindow) return;
    for (const [accelerator, info] of this.bindings.entries()) {
      try {
        if (!globalShortcut.isRegistered(accelerator)) {
          globalShortcut.register(accelerator, () => {
            if (this.mainWindow && !this.mainWindow.isDestroyed()) {
              this.mainWindow.webContents.send('hotkey:triggered', { accelerator, action: info.action });
            }
          });
        }
      } catch (err) {
        logger.warn('Hotkey registration skipped or failed', { accelerator, error: err.message });
      }
    }
  }

  unregisterAll() {
    try {
      globalShortcut.unregisterAll();
    } catch (err) {
      logger.warn('Failed unregistering hotkeys', { error: err.message });
    }
  }

  getBindings() {
    const list = [];
    for (const [accelerator, info] of this.bindings.entries()) {
      list.push({ accelerator, ...info });
    }
    return list;
  }

  checkConflict(newAccelerator) {
    if (this.bindings.has(newAccelerator)) {
      return { conflict: true, existing: this.bindings.get(newAccelerator) };
    }
    return { conflict: false };
  }
}

const hotkeyService = new HotkeyService();
module.exports = { hotkeyService };
