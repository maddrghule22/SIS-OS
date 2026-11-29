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

  detectType(text) {
    const str = String(text).trim();
    if (/^https?:\/\/\S+$/i.test(str)) return 'url';
    if (str.startsWith('/') || /^[A-Z]:\\/i.test(str)) return 'path';
    if ((str.startsWith('{') && str.endsWith('}')) || (str.startsWith('[') && str.endsWith(']'))) return 'json';
    if (str.includes(';') || str.includes('=>') || str.includes('function ') || str.startsWith('spm ') || str.startsWith('docker ')) {
      return 'code';
    }
    return 'text';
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
    return this.fallbackHistory[0]?.text || '';
  }

  async writeText(text, meta = {}) {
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
            type: meta.type || this.detectType(text),
            sourceApp: meta.sourceApp || 'System',
            pinned: Boolean(meta.pinned),
            timestamp: new Date().toISOString()
          });
          if (this.fallbackHistory.length > this.maxHistory) {
            const evictIdx = [...this.fallbackHistory].reverse().findIndex(i => !i.pinned);
            if (evictIdx !== -1) {
              this.fallbackHistory.splice(this.fallbackHistory.length - 1 - evictIdx, 1);
            } else {
              this.fallbackHistory = this.fallbackHistory.slice(0, this.maxHistory);
            }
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

  async togglePin(id) {
    const item = this.fallbackHistory.find(i => i.id === id);
    if (item) {
      item.pinned = !item.pinned;
      this.notifyListeners();
      return { ...item };
    }
    return null;
  }

  async searchHistory({ filter = 'all', query = '' } = {}) {
    const all = await this.getHistory();
    const q = String(query).toLowerCase().trim();
    return all.filter(item => {
      if (filter === 'pinned' && !item.pinned) return false;
      if (filter !== 'all' && filter !== 'pinned' && item.type !== filter) return false;
      if (q && !(item.text || '').toLowerCase().includes(q) && !(item.sourceApp || '').toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }

  async clearHistory(keepPinned = false) {
    if (this.isElectron()) {
      const res = await window.sisOS.clipboard.clearHistory();
      this.notifyListeners();
      return res;
    }
    if (keepPinned) {
      this.fallbackHistory = this.fallbackHistory.filter(i => i.pinned);
    } else {
      this.fallbackHistory = [];
    }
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
