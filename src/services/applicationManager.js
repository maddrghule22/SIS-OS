import { eventBus } from './eventBus.js';
import { appRegistry } from './appRegistry.js';
import { notificationService } from './notificationService.js';
import { settingsService } from './settingsService.js';
import { logger } from './logger.js';

const KNOWN_PERMISSIONS = [
  'filesystem.read',
  'filesystem.write',
  'filesystem.delete',
  'terminal.execute',
  'network.read',
  'notifications.show',
  'clipboard.access',
  'process.read',
  'process.control',
  'system.power',
  'fs:read',
  'fs:write',
  'fs:delete',
  'terminal:exec',
  'notifications',
  'clipboard',
  'network',
  'audio'
];

const PERM_ALIASES = {
  'fs:read': 'filesystem.read',
  'filesystem.read': 'fs:read',
  'fs:write': 'filesystem.write',
  'filesystem.write': 'fs:write',
  'fs:delete': 'filesystem.delete',
  'filesystem.delete': 'fs:delete',
  'terminal:exec': 'terminal.execute',
  'terminal.execute': 'terminal:exec',
  'notifications': 'notifications.show',
  'notifications.show': 'notifications',
  'clipboard': 'clipboard.access',
  'clipboard.access': 'clipboard',
  'network': 'network.read',
  'network.read': 'network'
};

const PERMISSIONS_STORAGE_KEY = 'SIS_APP_PERMISSIONS';

class ApplicationManager {
  constructor() {
    this.desktopStoreRef = null;
    this.permissionOverrides = this.loadPermissions();
  }

  loadPermissions() {
    try {
      const raw = localStorage.getItem(PERMISSIONS_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  savePermissions() {
    try {
      localStorage.setItem(PERMISSIONS_STORAGE_KEY, JSON.stringify(this.permissionOverrides));
    } catch (_) {}
  }

  bindStore(desktopStore) {
    this.desktopStoreRef = desktopStore;
  }

  validateManifest(manifest) {
    if (!manifest || typeof manifest !== 'object') {
      return { valid: false, error: 'Manifest must be an object' };
    }

    if (!manifest.id || typeof manifest.id !== 'string') {
      return { valid: false, error: 'Missing or invalid application ID' };
    }

    // Path traversal check on id
    if (manifest.id.includes('..') || manifest.id.includes('/') || manifest.id.includes('\\')) {
      return { valid: false, error: 'Security: Invalid characters in application ID' };
    }

    if (!manifest.name || typeof manifest.name !== 'string' || manifest.name.trim().length === 0) {
      return { valid: false, error: 'Missing or empty application name' };
    }

    // Semver check
    const semverRegex = /^\d+\.\d+\.\d+(-[a-zA-Z0-9.]+)?$/;
    if (!manifest.version || !semverRegex.test(manifest.version)) {
      return { valid: false, error: `Invalid semantic version string: "${manifest.version}"` };
    }

    if (!manifest.entry || manifest.entry.includes('..')) {
      return { valid: false, error: 'Security: Invalid or traversing application entry path' };
    }

    // Validate permissions
    if (Array.isArray(manifest.permissions)) {
      for (const p of manifest.permissions) {
        if (!KNOWN_PERMISSIONS.includes(p)) {
          return { valid: false, error: `Unknown permission requested: "${p}"` };
        }
      }
    }

    return { valid: true };
  }

  async install(pkg) {
    const val = this.validateManifest(pkg.manifest || pkg);
    if (!val.valid) {
      logger.error('Application installation rejected', { error: val.error });
      throw new Error(`Package validation failed: ${val.error}`);
    }

    const manifest = pkg.manifest || pkg;
    const appDef = {
      id: manifest.id,
      name: manifest.name,
      title: manifest.title || manifest.name,
      icon: manifest.icon || 'AppWindow',
      category: manifest.category || 'installed',
      color: manifest.color || '#00f2fe',
      desc: manifest.description || manifest.desc || 'Installed SIS OS Application',
      version: manifest.version,
      publisher: manifest.publisher || 'Unknown Publisher',
      entry: manifest.entry,
      permissions: manifest.permissions || [],
      fileAssociations: manifest.fileAssociations || [],
      isCustom: true,
      enabled: true
    };

    appRegistry.register(appDef);
    logger.info('Application installed successfully', { id: appDef.id, name: appDef.name });

    notificationService.notify({
      title: 'Application Installed',
      message: `${appDef.name} v${appDef.version} is now available`,
      type: 'success'
    });

    eventBus.emit('application:installed', { appId: appDef.id });
    return appDef;
  }

  async uninstall(appId) {
    const coreApps = ['fileManager', 'terminal', 'settings', 'systemMonitor', 'about'];
    if (coreApps.includes(appId)) {
      throw new Error(`Cannot uninstall core OS subsystem: ${appId}`);
    }

    const app = appRegistry.getById(appId);
    if (!app) {
      throw new Error(`Application ${appId} not found`);
    }

    appRegistry.unregister(appId);
    delete this.permissionOverrides[appId];
    this.savePermissions();

    logger.info('Application uninstalled', { appId });
    notificationService.notify({
      title: 'Application Uninstalled',
      message: `${app.name} was removed`,
      type: 'info'
    });

    eventBus.emit('application:uninstalled', { appId });
    return true;
  }

  enable(appId) {
    const res = appRegistry.setEnabled(appId, true);
    if (res) {
      eventBus.emit('application:enabled', { appId });
      logger.info('Application enabled', { appId });
    }
    return res;
  }

  disable(appId) {
    const coreApps = ['settings', 'systemMonitor'];
    if (coreApps.includes(appId)) {
      throw new Error(`Cannot disable critical system app: ${appId}`);
    }
    const res = appRegistry.setEnabled(appId, false);
    if (res) {
      eventBus.emit('application:disabled', { appId });
      logger.info('Application disabled', { appId });
    }
    return res;
  }

  getAppPermissions(appId) {
    const app = appRegistry.getById(appId);
    if (!app) return {};

    const requested = app.permissions || [];
    const overrides = this.permissionOverrides[appId] || {};

    const result = {};
    const permList = ['fs:read', 'fs:write', 'fs:delete', 'terminal:exec', 'notifications', 'clipboard', 'network', 'audio'];
    for (const perm of permList) {
      const canonical = PERM_ALIASES[perm] || perm;
      if (overrides[perm] !== undefined) {
        result[perm] = Boolean(overrides[perm]);
      } else if (overrides[canonical] !== undefined) {
        result[perm] = Boolean(overrides[canonical]);
      } else if (requested.includes(perm) || requested.includes(canonical)) {
        result[perm] = true;
      } else {
        result[perm] = false;
      }
    }
    return result;
  }

  hasPermission(appId, perm) {
    const perms = this.getAppPermissions(appId);
    return Boolean(perms[perm]);
  }

  setAppPermission(appId, perm, granted) {
    if (!this.permissionOverrides[appId]) {
      this.permissionOverrides[appId] = {};
    }
    this.permissionOverrides[appId][perm] = !!granted;
    this.savePermissions();
    logger.info('Application permission changed', { appId, perm, granted });
    return true;
  }

  async launch(appId, props = {}) {
    const appDef = appRegistry.getById(appId);
    if (!appDef) {
      notificationService.notify({
        title: 'Launch Error',
        message: `Application "${appId}" is not registered.`,
        type: 'error'
      });
      return { success: false, error: 'APP_NOT_FOUND' };
    }

    if (appDef.enabled === false) {
      notificationService.notify({
        title: 'Application Disabled',
        message: `${appDef.name} is currently disabled. Enable it in Settings.`,
        type: 'warning'
      });
      return { success: false, error: 'APP_DISABLED' };
    }

    if (this.desktopStoreRef) {
      this.desktopStoreRef.openWindow(appId, props);
      eventBus.emit('application:opened', { appId, title: appDef.name });
      return { success: true };
    }

    return { success: false, error: 'STORE_UNBOUND' };
  }

  close(windowId, appId) {
    if (this.desktopStoreRef) {
      this.desktopStoreRef.closeWindow(windowId);
      eventBus.emit('application:closed', { windowId, appId });
    }
  }

  handleCrash(appId, error) {
    eventBus.emit('application:crashed', { appId, error: error?.message });
    notificationService.notify({
      title: 'Application Crash Isolated',
      message: `${appId} experienced an unhandled error and was recovered.`,
      type: 'error'
    });
  }

  async runStartupApps() {
    const startupList = await settingsService.get('startupApps', ['fileManager']);
    if (Array.isArray(startupList)) {
      for (const appId of startupList) {
        this.launch(appId);
      }
    }
  }
}

export const applicationManager = new ApplicationManager();
export default applicationManager;
