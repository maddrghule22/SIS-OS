const { logger } = require('../utils/logger.cjs');

const VALID_PERMISSIONS = new Set([
  'filesystem.read',
  'filesystem.write',
  'filesystem.delete',
  'terminal.execute',
  'system.power',
  'process.read',
  'process.control',
  'network.read',
  'settings.read',
  'settings.write'
]);

const APP_PERMISSIONS = {
  fileManager: ['filesystem.read', 'filesystem.write', 'filesystem.delete'],
  terminal: ['terminal.execute', 'filesystem.read', 'filesystem.write', 'process.read'],
  systemMonitor: ['process.read', 'network.read'],
  settings: ['settings.read', 'settings.write', 'system.power'],
  textEditor: ['filesystem.read', 'filesystem.write'],
  calculator: [],
  about: ['system.power'],
  mediaPlayer: ['filesystem.read'],
  networkInspector: ['network.read']
};

const securityService = {
  name: 'SecurityService',
  state: 'created',

  async initialize() {
    this.state = 'starting';
    logger.info('Initializing SecurityService and Permission Engine');
    this.state = 'running';
    return { success: true };
  },

  async start() {
    this.state = 'running';
    return { success: true };
  },

  async stop() {
    this.state = 'stopped';
    return { success: true };
  },

  healthCheck() {
    return { status: this.state === 'running' ? 'healthy' : 'degraded', service: this.name, state: this.state };
  },

  checkPermission(appId, permission) {
    if (!VALID_PERMISSIONS.has(permission)) {
      return {
        allowed: false,
        error: { code: 'INVALID_PERMISSION', message: `Unknown permission: ${permission}` }
      };
    }

    const appAllowed = APP_PERMISSIONS[appId] || [];
    if (appAllowed.includes(permission) || appId === 'system' || !appId) {
      return { allowed: true };
    }

    logger.warn('SecurityService: Permission denied', { appId, permission });
    return {
      allowed: false,
      error: {
        code: 'PERMISSION_DENIED',
        message: `Application "${appId}" is not granted permission "${permission}".`
      }
    };
  },

  getAppPermissions(appId) {
    return APP_PERMISSIONS[appId] || [];
  }
};

module.exports = { securityService };
