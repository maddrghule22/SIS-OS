import { logger } from './logger.js';

/**
 * SIS OS Notification Service
 * Dispatches UI toast popups and maintains notification center history.
 */

const notifications = [];
const listeners = new Set();
const isElectron = Boolean(typeof window !== 'undefined' && window.sisOS?.notifications);

function emit() {
  const list = [...notifications];
  listeners.forEach(fn => {
    try { fn(list); } catch (_) {}
  });
}

export const notificationService = {
  notify({ title, message, type = 'info', duration = 4500, actions = [] }) {
    const id = `notif_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    const entry = {
      id,
      title: title || 'Notification',
      message: message || '',
      type, // 'info' | 'success' | 'warning' | 'error'
      duration,
      actions,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false
    };

    notifications.unshift(entry);
    if (notifications.length > 50) notifications.pop();

    logger.info('notificationService.notify', { id, title, type });
    emit();

    // Trigger native OS notification if available
    if (isElectron) {
      try {
        window.sisOS.notifications.show({ title, message });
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

  getUnreadCount() {
    return notifications.filter(n => !n.read).length;
  },

  subscribe(callback) {
    listeners.add(callback);
    callback([...notifications]);
    return () => listeners.delete(callback);
  }
};
