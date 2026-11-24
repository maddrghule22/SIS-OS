const { logger } = require('../utils/logger.cjs');
const { systemService } = require('./systemService.cjs');
const { fileService } = require('./fileService.cjs');
const { processService } = require('./processService.cjs');
const { settingsService } = require('./settingsService.cjs');
const { sessionService } = require('./sessionService.cjs');
const { networkService } = require('./networkService.cjs');
const { storageService } = require('./storageService.cjs');
const { powerService } = require('./powerService.cjs');
const { securityService } = require('./securityService.cjs');
const { resourceSampler } = require('./resourceSampler.cjs');
const { clipboardService } = require('./clipboardService.cjs');

const services = [
  systemService,
  fileService,
  processService,
  settingsService,
  sessionService,
  networkService,
  storageService,
  powerService,
  securityService,
  resourceSampler,
  clipboardService
];

const serviceManager = {
  async initializeAll() {
    logger.info('ServiceManager: Starting initialization of all OS services');
    const results = {};

    for (const s of services) {
      try {
        if (typeof s.initialize === 'function') {
          results[s.name] = await s.initialize();
        }
      } catch (err) {
        logger.error(`ServiceManager: Failed to initialize service ${s.name}`, { error: err.message });
        results[s.name] = { success: false, error: err.message };
      }
    }

    return results;
  },

  async startAll() {
    for (const s of services) {
      try {
        if (typeof s.start === 'function') {
          await s.start();
        }
      } catch (err) {
        logger.error(`ServiceManager: Failed to start service ${s.name}`, { error: err.message });
      }
    }
  },

  async stopAll() {
    logger.info('ServiceManager: Stopping all services');
    for (const s of services.slice().reverse()) {
      try {
        if (typeof s.stop === 'function') {
          await s.stop();
        }
      } catch (err) {
        logger.warn(`ServiceManager: Error stopping service ${s.name}`, { error: err.message });
      }
    }
  },

  getDiagnostics() {
    const reports = [];
    for (const s of services) {
      const check = typeof s.healthCheck === 'function' ? s.healthCheck() : { status: 'healthy', service: s.name };
      reports.push({
        name: s.name,
        state: s.state || 'running',
        status: check.status || 'healthy'
      });
    }
    return {
      timestamp: Date.now(),
      services: reports,
      healthy: reports.every(r => r.status === 'healthy')
    };
  }
};

module.exports = { serviceManager };
