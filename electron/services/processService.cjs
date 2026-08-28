const { exec } = require('child_process');

/**
 * Process Service (Read-only monitoring foundation + controlled management)
 */

const processService = {
  async list() {
    return new Promise((resolve) => {
      const isWindows = process.platform === 'win32';
      const cmd = isWindows 
        ? 'tasklist /FO CSV /NH'
        : 'ps -eo pid,pcpu,pmem,comm --sort=-pmem';

      exec(cmd, { maxBuffer: 1024 * 1024 * 4 }, (err, stdout) => {
        if (err || !stdout) {
          resolve({ success: false, processes: [], error: { code: 'EXEC_ERROR', message: err?.message || 'Could not query process list' } });
          return;
        }

        const processes = [];
        if (isWindows) {
          const lines = stdout.trim().split('\r\n');
          for (const line of lines) {
            const match = line.match(/^"([^"]+)","([^"]+)","([^"]+)","([^"]+)","([^"]+)"/);
            if (match) {
              processes.push({
                pid: parseInt(match[2], 10),
                name: match[1],
                memory: match[5],
                cpu: '0%'
              });
            }
          }
        } else {
          const lines = stdout.trim().split('\n').slice(1);
          for (const line of lines) {
            const parts = line.trim().split(/\s+/);
            if (parts.length >= 4) {
              processes.push({
                pid: parseInt(parts[0], 10),
                cpu: `${parts[1]}%`,
                memory: `${parts[2]}%`,
                name: parts.slice(3).join(' ')
              });
            }
          }
        }

        resolve({ success: true, processes: processes.slice(0, 100) });
      });
    });
  },

  async get(pid) {
    if (typeof pid !== 'number' || isNaN(pid)) {
      return { success: false, error: { code: 'INVALID_PID', message: 'PID must be a valid integer' } };
    }

    const listRes = await this.list();
    if (!listRes.success) return listRes;

    const proc = listRes.processes.find(p => p.pid === pid);
    if (proc) {
      return { success: true, process: proc };
    }
    return { success: false, error: { code: 'NOT_FOUND', message: `Process with PID ${pid} was not found` } };
  },

  async kill(pid) {
    if (typeof pid !== 'number' || isNaN(pid)) {
      return { success: false, error: { code: 'INVALID_PID', message: 'PID must be a valid integer' } };
    }

    try {
      process.kill(pid, 'SIGTERM');
      return { success: true, pid };
    } catch (err) {
      return { success: false, error: { code: 'KILL_FAILED', message: err.message } };
    }
  }
};

module.exports = { processService };
