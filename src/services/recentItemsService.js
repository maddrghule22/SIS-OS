import { logger } from './logger.js';

const STORAGE_KEY = 'SIS_RECENT_ITEMS_DATA';
const SETTING_PRIVACY_KEY = 'SIS_RECENT_ITEMS_ENABLED';

class RecentItemsService {
  constructor() {
    this.maxItems = 50;
    this.items = this.loadFromStorage();
    this.enabled = this.loadEnabled();
    this.listeners = new Set();
  }

  loadFromStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (_) {
      return [];
    }
  }

  loadEnabled() {
    try {
      const val = localStorage.getItem(SETTING_PRIVACY_KEY);
      return val !== 'false';
    } catch (_) {
      return true;
    }
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.items));
      localStorage.setItem(SETTING_PRIVACY_KEY, this.enabled ? 'true' : 'false');
      this.notify();
    } catch (_) {}
  }

  recordItem({ type, id, name, path, icon }) {
    if (!this.enabled || !name) return;

    // Remove existing item with same path or id
    this.items = this.items.filter(i => !(i.type === type && (i.path === path || i.id === id)));

    const item = {
      id: id || `rec_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      type, // 'app' | 'file' | 'folder'
      name,
      path: path || null,
      icon: icon || null,
      timestamp: new Date().toISOString()
    };

    this.items.unshift(item);
    if (this.items.length > this.maxItems) {
      this.items = this.items.slice(0, this.maxItems);
    }
    this.save();
  }

  getItems(filterType = null) {
    if (!this.enabled) return [];
    if (filterType) {
      return this.items.filter(i => i.type === filterType);
    }
    return this.items;
  }

  clearRecent() {
    this.items = [];
    this.save();
    logger.info('Recent items cleared');
  }

  setEnabled(val) {
    this.enabled = !!val;
    if (!this.enabled) {
      this.clearRecent();
    }
    this.save();
  }

  isEnabled() {
    return this.enabled;
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify() {
    this.listeners.forEach(cb => {
      try { cb(); } catch (_) {}
    });
  }
}

export const recentItemsService = new RecentItemsService();
export default recentItemsService;
