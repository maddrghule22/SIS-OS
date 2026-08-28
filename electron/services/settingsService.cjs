const fsp = require('fs/promises');
const path = require('path');
const { app } = require('electron');
const { logger } = require('../utils/logger.cjs');

const DEFAULT_SETTINGS = {
  theme: 'dark',
  accentColor: '#00f2fe',
  wallpaper: 'dynamic',
  taskbarPosition: 'bottom',
  animations: true,
  soundEnabled: true,
  startupApps: [],
  pinnedApps: ['fileManager', 'terminal', 'settings', 'systemMonitor', 'textEditor']
};

function getSettingsPath() {
  const dir = app.getPath('userData');
  return path.join(dir, 'sis-os-settings.json');
}

let cachedSettings = null;

async function loadSettings() {
  if (cachedSettings) return cachedSettings;
  try {
    const filePath = getSettingsPath();
    const raw = await fsp.readFile(filePath, 'utf-8');
    cachedSettings = { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch (_) {
    cachedSettings = { ...DEFAULT_SETTINGS };
  }
  return cachedSettings;
}

async function saveSettings(data) {
  try {
    const filePath = getSettingsPath();
    await fsp.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
    cachedSettings = data;
    return true;
  } catch (err) {
    logger.error('Failed to save settings file', { error: err.message });
    return false;
  }
}

const settingsService = {
  async getAll() {
    return await loadSettings();
  },

  async get(key) {
    const current = await loadSettings();
    return current[key] !== undefined ? current[key] : DEFAULT_SETTINGS[key];
  },

  async set(key, value) {
    if (typeof key !== 'string' || !key.trim()) {
      return { success: false, error: { code: 'INVALID_KEY', message: 'Setting key must be a valid non-empty string' } };
    }

    const current = await loadSettings();
    current[key] = value;
    const ok = await saveSettings(current);
    if (ok) {
      return { success: true, key, value };
    }
    return { success: false, error: { code: 'WRITE_ERROR', message: 'Failed to write settings to disk' } };
  },

  async reset() {
    cachedSettings = { ...DEFAULT_SETTINGS };
    await saveSettings(cachedSettings);
    return { success: true, settings: cachedSettings };
  }
};

module.exports = { settingsService, DEFAULT_SETTINGS };
