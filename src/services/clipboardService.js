/**
 * SIS OS Renderer Clipboard Service
 * Controlled clipboard wrapper interacting with window.sisOS.clipboard
 * or browser navigator.clipboard fallback.
 */

class ClipboardService {
  constructor() {
    this.fallbackHistory = [];
    this.maxHistory = 50;
    this.listeners = new Set();
  }

  isElectron() {
    return typeof window !== 'undefined' && !!window.sisOS?.clipboard;
  }

  async readText() {
    if (this.isElectron()) {
      return window.sisOS.clipboard.readText();
    }
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.readText) {
        return await navigator.clipboard.readText();
      }
    } catch (_) {}
    return '';
  }

  async writeText(text) {
    if (typeof text !== 'string') return false;

    if (this.isElectron()) {
      const res = await window.sisOS.clipboard.writeText(text);
      this.notifyListeners();
      return res;
    }

    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      }
      if (text.trim().length > 0) {
        if (this.fallbackHistory.length === 0 || this.fallbackHistory[0].text !== text) {
          this.fallbackHistory.unshift({
            id: `clip_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
            text,
            type: 'text',
            timestamp: new Date().toISOString()
          });
          if (this.fallbackHistory.length > this.maxHistory) {
            this.fallbackHistory = this.fallbackHistory.slice(0, this.maxHistory);
          }
        }
      }
      this.notifyListeners();
      return true;
    } catch (_) {
      return false;
    }
  }

  async clear() {
    if (this.isElectron()) {
      return window.sisOS.clipboard.clear();
    }
    return true;
  }

  async getHistory() {
    if (this.isElectron()) {
      return window.sisOS.clipboard.getHistory();
    }
    return this.fallbackHistory;
  }

  async deleteHistoryItem(id) {
    if (this.isElectron()) {
      const res = await window.sisOS.clipboard.deleteHistoryItem(id);
      this.notifyListeners();
      return res;
    }
    this.fallbackHistory = this.fallbackHistory.filter(i => i.id !== id);
    this.notifyListeners();
    return true;
  }

  async clearHistory() {
    if (this.isElectron()) {
      const res = await window.sisOS.clipboard.clearHistory();
      this.notifyListeners();
      return res;
    }
    this.fallbackHistory = [];
    this.notifyListeners();
    return true;
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notifyListeners() {
    this.listeners.forEach(cb => {
      try { cb(); } catch (_) {}
    });
  }
}

export const clipboardService = new ClipboardService();
export default clipboardService;
