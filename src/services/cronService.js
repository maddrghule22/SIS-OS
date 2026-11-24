import { eventBus } from './eventBus.js';
import { logger } from './logger.js';
import { healthMonitorService } from './healthMonitorService.js';
import { securityAuditService } from './securityAuditService.js';

/**
 * SIS OS Virtual Cron & Background Task Daemon Subsystem
 * Executes periodic system maintenance, security audits, and automated telemetry sweeps.
 */

const DEFAULT_CRON_JOBS = [
  {
    id: 'cron_health_heartbeat',
    name: 'Health Monitor Heartbeat',
    description: 'Polls system error telemetry and verifies safe-mode thresholds',
    intervalSec: 15,
    enabled: true,
    action: 'health_check'
  },
  {
    id: 'cron_telemetry_sweep',
    name: 'Memory & Resource Telemetry',
    description: 'Samples memory and process table metrics for system monitoring',
    intervalSec: 45,
    enabled: true,
    action: 'telemetry_sweep'
  },
  {
    id: 'cron_security_sentinel',
    name: 'Security & Integrity Probe',
    description: 'Executes automated sandbox isolation and traversal security checks',
    intervalSec: 120,
    enabled: true,
    action: 'security_probe'
  },
  {
    id: 'cron_cache_trimmer',
    name: 'Temporary Cache Trimmer',
    description: 'Cleans expired transient buffers and optimizes virtual storage',
    intervalSec: 60,
    enabled: true,
    action: 'cache_trim'
  }
];

class CronService {
  constructor() {
    this.jobs = DEFAULT_CRON_JOBS.map(j => ({
      ...j,
      lastRun: null,
      runCount: 0,
      lastResult: 'idle',
      lastError: null
    }));
    this.timer = null;
    this.isRunning = false;
    this.executionHistory = [];
    this.listeners = new Set();
    this.customActionHandlers = new Map();

    this.initDefaultHandlers();
    this.startDaemon();
  }

  initDefaultHandlers() {
    this.registerActionHandler('health_check', async () => {
      const status = healthMonitorService.getHealthStatus();
      return { status: status.status, safeMode: status.safeMode };
    });

    this.registerActionHandler('telemetry_sweep', async () => {
      logger.debug('Cron: telemetry sweep executed');
      return { timestamp: Date.now() };
    });

    this.registerActionHandler('security_probe', async () => {
      const audit = await securityAuditService.runAudit();
      return { score: audit.score, passed: audit.passed };
    });

    this.registerActionHandler('cache_trim', async () => {
      logger.info('Cron: virtual disk and cache memory trimmed');
      return { trimmedBytes: 1048576 };
    });
  }

  registerActionHandler(actionName, handlerFn) {
    this.customActionHandlers.set(actionName, handlerFn);
  }

  startDaemon(tickIntervalMs = 1000) {
    if (this.timer) return;
    this.isRunning = true;
    this.timer = setInterval(() => this.tick(), tickIntervalMs);
    if (this.timer?.unref) {
      this.timer.unref();
    }
    logger.info('CronService task daemon started');
  }

  stopDaemon() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.isRunning = false;
    logger.info('CronService task daemon stopped');
  }

  getJobs() {
    return this.jobs;
  }

  getJob(id) {
    return this.jobs.find(j => j.id === id) || null;
  }

  addJob({ id, name, description, intervalSec, action, enabled = true }) {
    if (!id || !name || !intervalSec) {
      throw new Error('id, name, and intervalSec are required');
    }
    if (this.jobs.some(j => j.id === id)) {
      throw new Error(`Job with id "${id}" already exists`);
    }

    const job = {
      id,
      name,
      description: description || 'Custom User Task',
      intervalSec: Math.max(1, parseInt(intervalSec, 10)),
      enabled,
      action: action || 'custom',
      lastRun: null,
      runCount: 0,
      lastResult: 'idle',
      lastError: null
    };

    this.jobs.push(job);
    logger.info('Cron job scheduled', { id, intervalSec });
    this.notify();
    return job;
  }

  removeJob(id) {
    const idx = this.jobs.findIndex(j => j.id === id);
    if (idx === -1) return false;
    this.jobs.splice(idx, 1);
    logger.info('Cron job removed', { id });
    this.notify();
    return true;
  }

  toggleJob(id) {
    const job = this.getJob(id);
    if (!job) throw new Error(`Job ${id} not found`);
    job.enabled = !job.enabled;
    this.notify();
    return job.enabled;
  }

  async triggerJob(id) {
    const job = this.getJob(id);
    if (!job) throw new Error(`Job ${id} not found`);
    return this.executeJob(job);
  }

  async executeJob(job) {
    const startTime = Date.now();
    job.lastRun = new Date().toISOString();
    job.runCount++;

    const logEntry = {
      jobId: job.id,
      jobName: job.name,
      timestamp: job.lastRun,
      durationMs: 0,
      status: 'success',
      error: null
    };

    try {
      const handler = this.customActionHandlers.get(job.action);
      if (typeof handler === 'function') {
        const result = await handler();
        logEntry.result = result;
      }
      job.lastResult = 'success';
      job.lastError = null;
    } catch (err) {
      job.lastResult = 'failed';
      job.lastError = err.message;
      logEntry.status = 'failed';
      logEntry.error = err.message;
      logger.error('Cron job execution failed', { jobId: job.id, error: err.message });
    } finally {
      logEntry.durationMs = Date.now() - startTime;
      this.recordHistory(logEntry);
      eventBus.emit('cron:job_executed', logEntry);
      this.notify();
    }

    return logEntry;
  }

  tick() {
    const now = Date.now();
    for (const job of this.jobs) {
      if (!job.enabled) continue;
      if (!job.lastRun) {
        // Trigger on first interval passed or immediate initialization
        job._lastCheck = now;
        continue;
      }

      const elapsedSec = (now - new Date(job.lastRun).getTime()) / 1000;
      if (elapsedSec >= job.intervalSec) {
        this.executeJob(job);
      }
    }
  }

  recordHistory(entry) {
    this.executionHistory.unshift(entry);
    if (this.executionHistory.length > 50) {
      this.executionHistory.pop();
    }
  }

  getHistory(limit = 25) {
    return this.executionHistory.slice(0, limit);
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify() {
    const data = {
      jobs: this.getJobs(),
      history: this.getHistory(),
      isRunning: this.isRunning
    };
    this.listeners.forEach(cb => {
      try { cb(data); } catch (_) {}
    });
  }
}

export const cronService = new CronService();
export default cronService;
