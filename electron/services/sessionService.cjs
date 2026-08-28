const os = require('os');
const { logger } = require('../utils/logger.cjs');

let currentSession = {
  sessionId: `sis_sess_${Date.now()}`,
  startedAt: new Date().toISOString(),
  user: {
    username: os.userInfo?.()?.username || 'Administrator',
    role: 'admin',
    hostname: os.hostname()
  },
  state: 'active' // 'active' | 'locked' | 'suspended' | 'ending' | 'ended'
};

const sessionService = {
  name: 'SessionService',
  state: 'created',

  async initialize() {
    this.state = 'starting';
    logger.info('Initializing SessionService', { sessionId: currentSession.sessionId });
    this.state = 'running';
    return { success: true };
  },

  async start() {
    this.state = 'running';
    return { success: true };
  },

  async stop() {
    this.state = 'stopped';
    currentSession.state = 'ended';
    return { success: true };
  },

  healthCheck() {
    return { status: this.state === 'running' ? 'healthy' : 'degraded', service: this.name, state: this.state };
  },

  getSession() {
    return { ...currentSession };
  },

  lockSession() {
    currentSession.state = 'locked';
    logger.info('Session locked');
    return { success: true, state: 'locked' };
  },

  unlockSession() {
    currentSession.state = 'active';
    logger.info('Session unlocked');
    return { success: true, state: 'active' };
  }
};

module.exports = { sessionService };
