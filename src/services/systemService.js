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
        return await window.sisOS.system.getSystemInfo();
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
      hostRelease: navigator.userAgent.split(' ')[0],
      hostname: 'sis-virtual-host',
      uptimeSeconds: Math.floor(performance.now() / 1000),
      cpuModel: `${navigator.hardwareConcurrency || 8}-Core Virtual CPU`,
      cpuCores: navigator.hardwareConcurrency || 8,
      cpuSpeedMhz: 3200,
      totalMemoryBytes: 8 * 1024 * 1024 * 1024,
      freeMemoryBytes: 5.2 * 1024 * 1024 * 1024,
      userHome: '/home/user',
      tempDir: '/tmp'
    };
  },

  async getCpuUsage() {
    if (isElectron) {
      try {
        return await window.sisOS.system.getCpuUsage();
      } catch (err) {
        logger.warn('Failed to get native CPU usage', { error: err.message });
      }
    }

    // Simulated realistic load based on active DOM/app count
    const base = 12 + Math.floor(Math.random() * 15);
    const cores = Array.from({ length: navigator.hardwareConcurrency || 4 }, () => 
      Math.max(5, Math.min(100, base + Math.floor(Math.random() * 10) - 5))
    );
    return { overall: base, cores };
  },

  async getMemoryInfo() {
    if (isElectron) {
      try {
        return await window.sisOS.system.getMemoryInfo();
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

  async getNetworkInfo() {
    if (isElectron) {
      try {
        return await window.sisOS.system.getNetworkInfo();
      } catch (err) {
        logger.warn('Failed to get native Network info', { error: err.message });
      }
    }

    return [
      { name: 'Ethernet / Wi-Fi', address: '192.168.1.105', netmask: '255.255.255.0', mac: '00:1A:2B:3C:4D:5E' }
    ];
  }
};
