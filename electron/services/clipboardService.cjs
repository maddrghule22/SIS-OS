const { clipboard } = require('electron');
const { logger } = require('../utils/logger.cjs');

class ClipboardService {
  constructor() {
    this.name = 'ClipboardService';
    this.maxHistory = 50;
    this.history = [];
    this.historyEnabled = true;
  }

  async initialize() {
    logger.info('ClipboardService initialized');
    return true;
  }

  readText() {
    try {
      return clipboard.readText();
    } catch (err) {
      logger.error('ClipboardService.readText error', { error: err.message });
      return '';
    }
  }

  writeText(text) {
    if (typeof text !== 'string') return false;
    try {
      clipboard.writeText(text);

      if (this.historyEnabled && text.trim().length > 0) {
        // Avoid duplicate top
        if (this.history.length === 0 || this.history[0].text !== text) {
          const item = {
            id: `clip_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
            text,
            type: 'text',
            timestamp: new Date().toISOString()
          };
          this.history.unshift(item);
          if (this.history.length > this.maxHistory) {
            this.history = this.history.slice(0, this.maxHistory);
          }
        }
      }
      return true;
    } catch (err) {
      logger.error('ClipboardService.writeText error', { error: err.message });
      return false;
    }
  }

  readHTML() {
    try {
      return clipboard.readHTML();
    } catch (err) {
      logger.error('ClipboardService.readHTML error', { error: err.message });
      return '';
    }
  }

  writeHTML(markup) {
    if (typeof markup !== 'string') return false;
    try {
      clipboard.writeHTML(markup);
      return true;
    } catch (err) {
      logger.error('ClipboardService.writeHTML error', { error: err.message });
      return false;
    }
  }

  clear() {
    try {
      clipboard.clear();
      return true;
    } catch (err) {
      logger.error('ClipboardService.clear error', { error: err.message });
      return false;
    }
  }

  getHistory() {
    return this.history;
  }

  deleteHistoryItem(id) {
    this.history = this.history.filter(item => item.id !== id);
    return true;
  }

  clearHistory() {
    this.history = [];
    return true;
  }

  setHistoryEnabled(enabled) {
    this.historyEnabled = !!enabled;
    if (!this.historyEnabled) {
      this.clearHistory();
    }
    return this.historyEnabled;
  }
}

const clipboardService = new ClipboardService();
module.exports = { clipboardService };
