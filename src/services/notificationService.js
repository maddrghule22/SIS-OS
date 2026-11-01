import { logger } from './logger.js';

const notifications = [];
const listeners = new Set();
const isElectron = Boolean(typeof window !== 'undefined' && window.sisOS?.notifications);
const MAX_NOTIFICATIONS = 500;
const DND_STORAGE_KEY = 'SIS_DND_ENABLED';

let dndEnabled = (() => {
  try {
    return localStorage.getItem(DND_STORAGE_KEY) === 'true';
  } catch (_) {
    return false;
  }
})();

function emit() {
  const list = [...notifications];
  listeners.forEach(fn => {
    try { fn(list); } catch (_) {}
  });
}

export const notificationService = {
  notify({
    title,
    message,
    body,
    type = 'info',
    priority = 'normal', // 'low' | 'normal' | 'high'
    appId = 'system',
    icon = null,
    duration = 4500,
    actions = []
  }) {
    const id = `notif_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    const contentBody = body || message || '';

    const entry = {
      id,
      appId,
      title: title || 'Notification',
      message: contentBody,
      body: contentBody,
      type, // 'info' | 'success' | 'warning' | 'error'
      priority,
      icon,
      duration,
      actions,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      rawTime: Date.now(),
      read: false,
      suppressed: dndEnabled
    };

    notifications.unshift(entry);
    if (notifications.length > MAX_NOTIFICATIONS) {
      notifications.length = MAX_NOTIFICATIONS;
    }

    logger.info('notificationService.notify', { id, title, type, priority, dnd: dndEnabled });
    emit();

    // Trigger native OS notification only if DND is disabled or priority is high
    if (isElectron && (!dndEnabled || priority === 'high')) {
      try {
        window.sisOS.notifications.show({ title, message: contentBody });
      } catch (_) {}
    }

    return id;
  },

  dismiss(id) {
    const idx = notifications.findIndex(n => n.id === id);
    if (idx !== -1) {
      notifications.splice(idx, 1);
      emit();
    }
  },

  dismissGroup(appId) {
    let changed = false;
    for (let i = notifications.length - 1; i >= 0; i--) {
      if (notifications[i].appId === appId) {
        notifications.splice(i, 1);
        changed = true;
      }
    }
    if (changed) emit();
  },

  markAllRead() {
    notifications.forEach(n => { n.read = true; });
    emit();
  },

  clearAll() {
    notifications.length = 0;
    emit();
  },

  getNotifications() {
    return [...notifications];
  },

  getGroupedNotifications() {
    const groups = {};
    for (const notif of notifications) {
      const g = notif.appId || 'system';
      if (!groups[g]) groups[g] = [];
      groups[g].push(notif);
    }
    return groups;
  },

  getUnreadCount() {
    return notifications.filter(n => !n.read).length;
  },

  setDnd(enabled) {
    dndEnabled = !!enabled;
    try {
      localStorage.setItem(DND_STORAGE_KEY, dndEnabled ? 'true' : 'false');
    } catch (_) {}
    logger.info('Do Not Disturb state changed', { enabled: dndEnabled });
    emit();
  },

  isDndEnabled() {
    return dndEnabled;
  },

  subscribe(callback) {
    listeners.add(callback);
    callback([...notifications]);
    return () => listeners.delete(callback);
  }
};

export default notificationService;
