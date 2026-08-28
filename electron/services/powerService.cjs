const { app } = require('electron');
const { logger } = require('../utils/logger.cjs');
const { sessionService } = require('./sessionService.cjs');

const powerService = {
  name: 'PowerService',
  state: 'created',

  async initialize() {
    this.state = 'starting';
    logger.info('Initializing PowerService');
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

  lock() {
    logger.info('PowerService: Locking session');
    return sessionService.lockSession();
  },

  sleep() {
    logger.info('PowerService: Initiating low-power display sleep');
    return { success: true, mode: 'display-sleep' };
  },

  restart() {
    logger.warn('PowerService: Restarting application session');
    app.relaunch();
    app.exit(0);
    return { success: true };
  },

  shutdown() {
    logger.warn('PowerService: Shutting down SIS OS application');
    app.quit();
    return { success: true };
  }
};

module.exports = { powerService };
