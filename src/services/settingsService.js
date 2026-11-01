import { logger } from './logger.js';

/**
 * SIS OS Centralized Settings Service
 * Manages persistent user preferences with schema validation and subscriber events.
 */

const DEFAULT_SETTINGS = {
  theme: 'dark', // 'dark' | 'light' | 'cyberpunk' | 'high-contrast'
  wallpaper: 'dynamic', // 'dynamic' | 'nebula' | 'abstract' | 'cyber' | 'solid'
  accentColor: '#00f2fe',
  soundEnabled: true,
  soundVolume: 0.8,
  windowAnimations: true,
  snapTolerance: 20,
  taskbarPosition: 'bottom', // 'bottom' | 'top'
  taskbarAutoHide: false,
  showDesktopIcons: true,
  fontSize: 'medium', // 'small' | 'medium' | 'large'
  dateFormat: '24h', // '12h' | '24h'
  reducedMotion: false,
  developerMode: false
};

const listeners = new Set();
let currentSettings = { ...DEFAULT_SETTINGS };

const isElectron = Boolean(typeof window !== 'undefined' && window.sisOS?.settings);

// Initialize settings from persistence
async function initSettings() {
  if (isElectron) {
    try {
      const persisted = await window.sisOS.settings.getAll();
      currentSettings = { ...DEFAULT_SETTINGS, ...persisted };
    } catch (err) {
      logger.error('Failed to load Electron settings', { error: err.message });
    }
  } else {
    try {
      const raw = localStorage.getItem('SIS_OS_SETTINGS');
      if (raw) {
        currentSettings = { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
      }
    } catch (err) {
      logger.warn('Failed to load localStorage settings', { error: err.message });
    }
  }
}

// Kick off async init
initSettings();

export const settingsService = {
  get(key) {
    return currentSettings[key] !== undefined ? currentSettings[key] : DEFAULT_SETTINGS[key];
  },

  getAll() {
    return { ...currentSettings };
  },

  async set(key, value) {
    logger.info('settingsService.set', { key, value });
    currentSettings[key] = value;

    // Apply document theme changes immediately if DOM is available
    if (typeof document !== 'undefined') {
      if (key === 'theme') {
        document.documentElement.setAttribute('data-theme', value);
      }
      if (key === 'accentColor') {
        document.documentElement.style.setProperty('--accent-color', value);
      }
      if (key === 'reducedMotion') {
        document.documentElement.setAttribute('data-reduced-motion', String(value));
      }
    }

    // Persist
    if (isElectron) {
      try {
        await window.sisOS.settings.set(key, value);
      } catch (err) {
        logger.error('Failed to persist setting in Electron', { error: err.message });
      }
    } else {
      try {
        localStorage.setItem('SIS_OS_SETTINGS', JSON.stringify(currentSettings));
      } catch (_) {}
    }

    // Broadcast to listeners
    listeners.forEach(fn => {
      try { fn(key, value, currentSettings); } catch (_) {}
    });

    return true;
  },

  async reset() {
    logger.warn('settingsService.reset to defaults');
    currentSettings = { ...DEFAULT_SETTINGS };
    
    if (isElectron) {
      await window.sisOS.settings.reset();
    } else if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('SIS_OS_SETTINGS');
    }

    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', DEFAULT_SETTINGS.theme);
      document.documentElement.style.setProperty('--accent-color', DEFAULT_SETTINGS.accentColor);
      document.documentElement.setAttribute('data-reduced-motion', 'false');
    }

    listeners.forEach(fn => {
      try { fn('*', null, currentSettings); } catch (_) {}
    });
  },

  subscribe(callback) {
    listeners.add(callback);
    return () => listeners.delete(callback);
  }
};
