import { logger } from './logger.js';

/**
 * SIS OS Process & Terminal Shell Service
 */

const isElectron = Boolean(typeof window !== 'undefined' && window.sisOS?.processes);

export const processService = {
  isNative: isElectron,

  async list() {
    if (isElectron) {
      try {
        const res = await (window.sisOS.processes.list?.() || window.sisOS.processes.getProcessList?.());
        if (res?.processes) return res.processes;
        if (Array.isArray(res)) return res;
      } catch (err) {
        logger.error('Failed to get native processes', { error: err.message });
      }
    }

    // Default System Processes for Web Mode
    return [
      { pid: 1001, name: 'sis-kernel-core.service', mem: '45 MB', cpu: '1.2%' },
      { pid: 1002, name: 'sis-desktop-shell.process', mem: '68 MB', cpu: '2.5%' },
      { pid: 1003, name: 'sis-vfs-daemon', mem: '18 MB', cpu: '0.4%' },
      { pid: 1004, name: 'sis-audio-synth', mem: '12 MB', cpu: '0.1%' },
      { pid: 1005, name: 'sis-window-compositor', mem: '34 MB', cpu: '1.8%' }
    ];
  },

  async getProcessList() {
    return this.list();
  },

  async get(pid) {
    if (isElectron) {
      try {
        const res = await window.sisOS.processes.get?.(pid);
        if (res?.process) return res.process;
      } catch (err) {
        logger.error('Failed to query process', { pid, error: err.message });
      }
    }
    const all = await this.list();
    return all.find(p => p.pid === pid) || null;
  },

  async kill(pid) {
    logger.warn('processService.kill', { pid });
    if (isElectron) {
      return await (window.sisOS.processes.kill?.(pid) || window.sisOS.processes.killProcess?.(pid));
    }
    return { success: true, pid };
  },

  async killProcess(pid) {
    return this.kill(pid);
  }
};
