const os = require('os');
const { logger } = require('../utils/logger.cjs');
const { systemService } = require('./systemService.cjs');

let cachedSnapshot = {
  timestamp: Date.now(),
  cpu: { overall: 15, cores: [15, 12, 18, 14] },
  memory: { totalBytes: 8589934592, usedBytes: 3221225472, freeBytes: 5368709120, usagePercent: 37 }
};

let samplingInterval = null;

const resourceSampler = {
  name: 'ResourceSampler',
  state: 'created',

  async initialize() {
    this.state = 'starting';
    logger.info('Initializing ResourceSampler');
    this.sample();
    this.state = 'running';
    return { success: true };
  },

  async start() {
    if (!samplingInterval) {
      samplingInterval = setInterval(() => this.sample(), 2000);
    }
    this.state = 'running';
    return { success: true };
  },

  async stop() {
    if (samplingInterval) {
      clearInterval(samplingInterval);
      samplingInterval = null;
    }
    this.state = 'stopped';
    return { success: true };
  },

  healthCheck() {
    return { status: this.state === 'running' ? 'healthy' : 'degraded', service: this.name, state: this.state };
  },

  async sample() {
    try {
      const cpu = await systemService.getCpuUsage();
      const mem = await systemService.getMemoryInfo();
      cachedSnapshot = {
        timestamp: Date.now(),
        cpu,
        memory: mem
      };
    } catch (err) {
      logger.warn('ResourceSampler sample failed', { error: err.message });
    }
  },

  getSnapshot() {
    return cachedSnapshot;
  }
};

module.exports = { resourceSampler };
