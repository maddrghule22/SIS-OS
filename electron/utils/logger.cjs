/**
 * SIS OS Main Process Structured Logger
 * Levels: DEBUG, INFO, WARN, ERROR, FATAL
 */

const SENSITIVE_KEYS = ['password', 'token', 'apikey', 'key', 'secret', 'auth', 'keyring', 'credentials'];

function sanitize(data) {
  if (!data || typeof data !== 'object') return data;
  if (Array.isArray(data)) return data.map(sanitize);

  const clean = {};
  for (const [key, value] of Object.entries(data)) {
    const lower = key.toLowerCase();
    if (SENSITIVE_KEYS.some(k => lower.includes(k))) {
      clean[key] = '[REDACTED]';
    } else if (typeof value === 'object' && value !== null) {
      clean[key] = sanitize(value);
    } else {
      clean[key] = value;
    }
  }
  return clean;
}

function formatLog(level, message, context) {
  const timestamp = new Date().toISOString();
  const ctx = context ? ` ${JSON.stringify(sanitize(context))}` : '';
  return `[${timestamp}] [MAIN:${level}] ${message}${ctx}`;
}

const logger = {
  debug: (msg, ctx) => console.log(formatLog('DEBUG', msg, ctx)),
  info: (msg, ctx) => console.log(formatLog('INFO', msg, ctx)),
  warn: (msg, ctx) => console.warn(formatLog('WARN', msg, ctx)),
  error: (msg, ctx) => console.error(formatLog('ERROR', msg, ctx)),
  fatal: (msg, ctx) => console.error(formatLog('FATAL', msg, ctx))
};

module.exports = { logger };
