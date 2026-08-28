/**
 * SIS OS Structured Logging System
 * Levels: DEBUG, INFO, WARN, ERROR, FATAL
 */

const LOG_LEVELS = {
  DEBUG: 0,
  INFO: 1,
  WARN: 2,
  ERROR: 3,
  FATAL: 4
};

const MAX_LOG_BUFFER = 500;
const logBuffer = [];
const logListeners = new Set();

function sanitizeContext(context) {
  if (!context || typeof context !== 'object') return context;
  const sanitized = { ...context };
  const sensitiveKeys = ['password', 'token', 'apikey', 'key', 'secret', 'auth', 'keyring'];
  
  for (const key of Object.keys(sanitized)) {
    const lower = key.toLowerCase();
    if (sensitiveKeys.some(s => lower.includes(s))) {
      sanitized[key] = '[REDACTED]';
    } else if (typeof sanitized[key] === 'object' && sanitized[key] !== null) {
      sanitized[key] = sanitizeContext(sanitized[key]);
    }
  }
  return sanitized;
}

function writeLog(level, message, context = null) {
  const entry = {
    id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
    timestamp: new Date().toISOString(),
    level,
    message,
    context: sanitizeContext(context)
  };

  logBuffer.push(entry);
  if (logBuffer.length > MAX_LOG_BUFFER) {
    logBuffer.shift();
  }

  // Console output in dev
  const prefix = `[SIS-OS:${level}]`;
  if (level === 'ERROR' || level === 'FATAL') {
    console.error(prefix, message, entry.context || '');
  } else if (level === 'WARN') {
    console.warn(prefix, message, entry.context || '');
  } else {
    console.log(prefix, message, entry.context || '');
  }

  // Notify listeners
  logListeners.forEach(listener => {
    try { listener(entry); } catch (_) {}
  });

  return entry;
}

export const logger = {
  debug: (msg, ctx) => writeLog('DEBUG', msg, ctx),
  info: (msg, ctx) => writeLog('INFO', msg, ctx),
  warn: (msg, ctx) => writeLog('WARN', msg, ctx),
  error: (msg, ctx) => writeLog('ERROR', msg, ctx),
  fatal: (msg, ctx) => writeLog('FATAL', msg, ctx),

  getLogs: () => [...logBuffer],
  
  subscribe: (callback) => {
    logListeners.add(callback);
    return () => logListeners.delete(callback);
  },

  clearLogs: () => {
    logBuffer.length = 0;
  }
};
