const { Notification } = require('electron');

/**
 * Window & Host Services
 * Manages native Electron host window states and native notifications.
 */

const windowService = {
  minimize(win) {
    if (win && !win.isDestroyed()) {
      win.minimize();
      return true;
    }
    return false;
  },

  maximize(win) {
    if (win && !win.isDestroyed()) {
      win.maximize();
      return true;
    }
    return false;
  },

  unmaximize(win) {
    if (win && !win.isDestroyed()) {
      win.unmaximize();
      return true;
    }
    return false;
  },

  isMaximized(win) {
    if (win && !win.isDestroyed()) {
      return win.isMaximized();
    }
    return false;
  },

  close(win) {
    if (win && !win.isDestroyed()) {
      win.close();
      return true;
    }
    return false;
  },

  showNotification(options = {}) {
    if (Notification.isSupported()) {
      const notif = new Notification({
        title: options.title || 'SIS OS Notification',
        body: options.message || options.body || '',
        silent: Boolean(options.silent)
      });
      notif.show();
      return { success: true };
    }
    return { success: false, error: { code: 'UNSUPPORTED', message: 'Notifications are not supported on this host platform' } };
  }
};

module.exports = { windowService };
