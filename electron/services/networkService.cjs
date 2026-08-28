const os = require('os');
const { logger } = require('../utils/logger.cjs');

const networkService = {
  name: 'NetworkService',
  state: 'created',

  async initialize() {
    this.state = 'starting';
    logger.info('Initializing NetworkService');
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

  getNetworkStatus() {
    const interfaces = os.networkInterfaces();
    const activeList = [];

    for (const [name, addrs] of Object.entries(interfaces)) {
      for (const addr of addrs || []) {
        if (!addr.internal && addr.family === 'IPv4') {
          activeList.push({
            name,
            address: addr.address,
            netmask: addr.netmask,
            mac: addr.mac
          });
        }
      }
    }

    if (activeList.length === 0) {
      activeList.push({
        name: 'Loopback / Local Host',
        address: '127.0.0.1',
        netmask: '255.0.0.0',
        mac: '00:00:00:00:00:00'
      });
    }

    return {
      success: true,
      online: activeList.length > 0,
      interfaces: activeList
    };
  }
};

module.exports = { networkService };
