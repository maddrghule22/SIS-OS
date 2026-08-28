import { logger } from './logger.js';

/**
 * SIS OS Process & Terminal Shell Service
 */

const isElectron = Boolean(typeof window !== 'undefined' && window.sisOS?.processes);

export const processService = {
  isNative: isElectron,

  async getProcessList() {
    if (isElectron) {
      try {
        const res = await window.sisOS.processes.getProcessList();
        if (res.success) return res.processes;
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

  async killProcess(pid) {
    logger.warn('processService.killProcess', { pid });
    if (isElectron) {
      return await window.sisOS.processes.killProcess(pid);
    }
    return { success: true, pid };
  },

  async startShell(options = {}) {
    logger.info('processService.startShell', options);
    if (isElectron) {
      return await window.sisOS.processes.startShell(options);
    }
    
    // Virtual Shell session for web mode
    const sessionId = `vshell_${Date.now()}`;
    return {
      success: true,
      sessionId,
      isVirtual: true,
      shell: 'SIS Virtual Shell'
    };
  },

  async sendShellInput(sessionId, data) {
    if (isElectron) {
      return await window.sisOS.processes.sendShellInput(sessionId, data);
    }
    return { success: true };
  },

  async killShell(sessionId) {
    if (isElectron) {
      return await window.sisOS.processes.killShell(sessionId);
    }
    return { success: true };
  },

  onShellData(callback) {
    if (isElectron) {
      return window.sisOS.processes.onShellData(callback);
    }
    return () => {};
  },

  onShellExit(callback) {
    if (isElectron) {
      return window.sisOS.processes.onShellExit(callback);
    }
    return () => {};
  }
};
