import { eventBus } from './eventBus.js';
import { logger } from './logger.js';

/**
 * SIS OS System Health Monitor & Automated Crash Recovery Engine
 * Observes runtime stability, manages safe-mode failover, and protects window sessions.
 */

const MAX_ERROR_HISTORY = 40;
const CRASH_BURST_THRESHOLD = 5;
const BURST_WINDOW_MS = 15000;

class HealthMonitorService {
  constructor() {
    this.startTime = Date.now();
    this.errors = [];
    this.safeMode = false;
    this.listeners = new Set();

    // Listen to application crashes and system errors
    eventBus.on('application:crashed', (data) => this.recordError(data.error || 'App crash', { appId: data.appId }));
    eventBus.on('system:error', (data) => this.recordError(data.error || 'System error', data));

    // Global browser error listeners if in window context
    if (typeof window !== 'undefined') {
      window.addEventListener('error', (e) => {
        this.recordError(e.message || 'Window error', { filename: e.filename, lineno: e.lineno });
      });
      window.addEventListener('unhandledrejection', (e) => {
        this.recordError(e.reason?.message || String(e.reason) || 'Unhandled promise rejection');
      });
    }
  }

  recordError(errorMessage, context = {}) {
    const errorEntry = {
      id: `err_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      timestamp: Date.now(),
      message: String(errorMessage),
      context
    };

    this.errors.unshift(errorEntry);
    if (this.errors.length > MAX_ERROR_HISTORY) {
      this.errors.pop();
    }

    logger.warn('HealthMonitor recorded runtime anomaly', { error: errorMessage, context });

    // Check burst threshold for auto safe-mode recovery
    const now = Date.now();
    const recentBurst = this.errors.filter(e => now - e.timestamp <= BURST_WINDOW_MS);
    if (recentBurst.length >= CRASH_BURST_THRESHOLD && !this.safeMode) {
      this.triggerSafeMode('High frequency error burst detected');
    }

    this.notify();
    return errorEntry;
  }

  triggerSafeMode(reason = 'System instability detected') {
    this.safeMode = true;
    logger.error('CRITICAL: Entering Safe-Mode recovery state', { reason });
    eventBus.emit('system:safemode_activated', { reason });
    this.notify();
  }

  exitSafeMode() {
    this.safeMode = false;
    this.errors = [];
    logger.info('System recovered from Safe-Mode to normal state');
    eventBus.emit('system:safemode_deactivated');
    this.notify();
  }

  getHealthStatus() {
    const uptimeSec = Math.floor((Date.now() - this.startTime) / 1000);
    const now = Date.now();
    const recentErrors = this.errors.filter(e => now - e.timestamp <= BURST_WINDOW_MS);

    let status = 'healthy';
    if (this.safeMode) {
      status = 'critical';
    } else if (recentErrors.length > 0) {
      status = 'degraded';
    }

    return {
      status,
      safeMode: this.safeMode,
      uptimeSec,
      totalErrorsLogged: this.errors.length,
      recentErrorsCount: recentErrors.length,
      recentErrors: this.errors.slice(0, 10)
    };
  }

  clearErrors() {
    this.errors = [];
    this.notify();
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify() {
    const status = this.getHealthStatus();
    this.listeners.forEach(cb => {
      try { cb(status); } catch (_) {}
    });
  }
}

export const healthMonitorService = new HealthMonitorService();
export default healthMonitorService;
