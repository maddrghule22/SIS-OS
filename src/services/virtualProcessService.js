import { eventBus } from './eventBus.js';
import { logger } from './logger.js';

/**
 * SIS OS Virtual Process Scheduler & Execution Sandbox
 * Manages virtual OS tasks, simulated CPU quantum scheduling, resource quotas, and lifecycle states.
 */

let nextPid = 1000;

export const PROCESS_STATES = {
  READY: 'READY',
  RUNNING: 'RUNNING',
  SLEEPING: 'SLEEPING',
  BLOCKED: 'BLOCKED',
  TERMINATED: 'TERMINATED'
};

class VirtualProcessService {
  constructor() {
    this.processes = new Map();
    this.schedulerInterval = null;
    this.isScheduling = false;
    this.tickCount = 0;
    this.listeners = new Set();

    // Initialize core system daemons
    this.initCoreDaemons();
    this.startScheduler();
  }

  initCoreDaemons() {
    this.spawn('systemd', 'Core OS init daemon', { priority: 'high', memoryQuota: 64, isSystem: true });
    this.spawn('kswapd0', 'Virtual memory paging daemon', { priority: 'low', memoryQuota: 32, isSystem: true });
    this.spawn('window-compositor', 'Desktop window z-index manager', { priority: 'normal', memoryQuota: 96, isSystem: true });
    this.spawn('audio-daemon', 'Web Audio synthesizer output mixer', { priority: 'normal', memoryQuota: 48, isSystem: true });
  }

  startScheduler(intervalMs = 1000) {
    if (this.schedulerInterval) return;
    this.schedulerInterval = setInterval(() => this.schedulerTick(), intervalMs);
    if (this.schedulerInterval?.unref) {
      this.schedulerInterval.unref();
    }
    this.isScheduling = true;
    logger.info('VirtualProcessService scheduler started');
  }

  stopScheduler() {
    if (this.schedulerInterval) {
      clearInterval(this.schedulerInterval);
      this.schedulerInterval = null;
    }
    this.isScheduling = false;
  }

  schedulerTick() {
    this.tickCount++;
    for (const proc of this.processes.values()) {
      if (proc.state === PROCESS_STATES.TERMINATED) continue;

      // Update CPU usage variation for realistic task monitoring
      if (proc.state === PROCESS_STATES.RUNNING || proc.state === PROCESS_STATES.READY) {
        proc.cpuTime += 1;
        const baseCpu = proc.priority === 'high' ? 8 : (proc.priority === 'normal' ? 3 : 1);
        proc.cpuUsage = Math.min(100, Math.max(0.1, Number((baseCpu + (Math.random() * 4 - 2)).toFixed(1))));
      } else {
        proc.cpuUsage = 0;
      }
    }
    this.notify();
  }

  spawn(name, description = '', options = {}) {
    const pid = nextPid++;
    const proc = {
      pid,
      name,
      description,
      state: PROCESS_STATES.READY,
      priority: options.priority || 'normal', // 'low' | 'normal' | 'high'
      memoryQuota: options.memoryQuota || 64, // MB
      memoryUsed: Number((Math.max(8, (options.memoryQuota || 64) * 0.4 + (Math.random() * 8))).toFixed(1)),
      cpuUsage: 0.5,
      cpuTime: 0,
      isSystem: !!options.isSystem,
      startTime: new Date().toISOString(),
      permissions: options.permissions || []
    };

    this.processes.set(pid, proc);
    logger.info('Virtual process spawned', { pid, name });
    eventBus.emit('process:spawned', { pid, name });
    this.notify();
    return proc;
  }

  kill(pid, signal = 'SIGTERM') {
    const proc = this.processes.get(Number(pid));
    if (!proc) {
      throw new Error(`Process with PID ${pid} not found`);
    }

    if (proc.isSystem && signal !== 'SIGKILL_FORCE') {
      throw new Error(`Permission denied: Cannot terminate critical system process ${proc.name} (PID ${pid})`);
    }

    proc.state = PROCESS_STATES.TERMINATED;
    proc.cpuUsage = 0;
    this.processes.delete(Number(pid));

    logger.warn('Virtual process terminated', { pid, name: proc.name, signal });
    eventBus.emit('process:terminated', { pid, name: proc.name, signal });
    this.notify();
    return true;
  }

  getProcess(pid) {
    return this.processes.get(Number(pid)) || null;
  }

  listProcesses() {
    return Array.from(this.processes.values());
  }

  setPriority(pid, priority) {
    const proc = this.processes.get(Number(pid));
    if (!proc) throw new Error(`Process with PID ${pid} not found`);
    proc.priority = priority;
    this.notify();
    return proc;
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify() {
    this.listeners.forEach(cb => {
      try { cb(this.listProcesses()); } catch (_) {}
    });
  }
}

export const virtualProcessService = new VirtualProcessService();
export default virtualProcessService;
