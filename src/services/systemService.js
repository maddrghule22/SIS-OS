import { logger } from './logger.js';

/**
 * SIS OS System & Hardware Telemetry Service
 */

const isElectron = Boolean(typeof window !== 'undefined' && window.sisOS?.system);

export const systemService = {
  isNative: isElectron,

  async getSystemInfo() {
    if (isElectron) {
      try {
        const res = await (window.sisOS.system.getInfo?.() || window.sisOS.system.getSystemInfo?.());
        if (res?.data) return res.data;
        if (res) return res;
      } catch (err) {
        logger.error('Failed to get native system info', { error: err.message });
      }
    }

    // Web Fallback Info
    return {
      osName: 'SIS OS Web Runtime',
      version: '2.0.0 Pro',
      hostPlatform: 'Browser Engine',
      hostArch: 'x86_64 Virtual',
      hostRelease: typeof navigator !== 'undefined' ? navigator.userAgent.split(' ')[0] : 'Node',
      hostname: 'sis-virtual-host',
      uptimeSeconds: typeof performance !== 'undefined' ? Math.floor(performance.now() / 1000) : 100,
      cpuModel: `${typeof navigator !== 'undefined' ? navigator.hardwareConcurrency || 8 : 8}-Core Virtual CPU`,
      cpuCores: typeof navigator !== 'undefined' ? navigator.hardwareConcurrency || 8 : 8,
      cpuSpeedMhz: 3200,
      totalMemoryBytes: 8 * 1024 * 1024 * 1024,
      freeMemoryBytes: 5.2 * 1024 * 1024 * 1024,
      userHome: '/home/user',
      tempDir: '/tmp'
    };
  },

  async getInfo() {
    return this.getSystemInfo();
  },

  async getCpuUsage() {
    if (isElectron) {
      try {
        const res = await (window.sisOS.system.getCpu?.() || window.sisOS.system.getCpuUsage?.());
        if (res?.data) return res.data;
        if (res) return res;
      } catch (err) {
        logger.warn('Failed to get native CPU usage', { error: err.message });
      }
    }

    const base = 12 + Math.floor(Math.random() * 15);
    const cores = Array.from({ length: typeof navigator !== 'undefined' ? navigator.hardwareConcurrency || 4 : 4 }, () => 
      Math.max(5, Math.min(100, base + Math.floor(Math.random() * 10) - 5))
    );
    return { overall: base, cores };
  },

  async getCpu() {
    return this.getCpuUsage();
  },

  async getMemoryInfo() {
    if (isElectron) {
      try {
        const res = await (window.sisOS.system.getMemory?.() || window.sisOS.system.getMemoryInfo?.());
        if (res?.data) return res.data;
        if (res) return res;
      } catch (err) {
        logger.warn('Failed to get native Memory info', { error: err.message });
      }
    }

    const total = 8 * 1024 * 1024 * 1024;
    const used = 2.8 * 1024 * 1024 * 1024 + Math.random() * 200 * 1024 * 1024;
    const free = total - used;
    return {
      totalBytes: total,
      freeBytes: free,
      usedBytes: used,
      usagePercent: Math.round((used / total) * 100)
    };
  },

  async getMemory() {
    return this.getMemoryInfo();
  },

  async getNetworkInfo() {
    return [
      { name: 'Ethernet / Wi-Fi', address: '192.168.1.105', netmask: '255.255.255.0', mac: '00:1A:2B:3C:4D:5E' }
    ];
  }
};
