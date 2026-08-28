const { spawn, exec } = require('child_process');
const os = require('os');

/**
 * Process & Terminal Shell IPC Handlers
 * Manages controlled streaming shell sessions and OS process management.
 */

const activeShellSessions = new Map();

function registerProcessHandlers(ipcMain, getMainWindow) {
  // Spawn Controlled Shell Session
  ipcMain.handle('sis:shell:start', async (_, options = {}) => {
    const sessionId = `shell_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
    const isWindows = process.platform === 'win32';
    
    // Choose shell executable: powershell.exe or cmd.exe on Windows, $SHELL or /bin/bash on Unix
    const shellExec = isWindows 
      ? (process.env.COMSPEC || 'powershell.exe')
      : (process.env.SHELL || '/bin/bash');

    const cwd = options.cwd || os.homedir();
    
    try {
      const child = spawn(shellExec, isWindows && shellExec.includes('powershell') ? ['-NoLogo'] : [], {
        cwd,
        env: { ...process.env, TERM: 'xterm-256color', SIS_OS: '1' },
        shell: false
      });

      activeShellSessions.set(sessionId, child);

      const sendToRenderer = (channel, payload) => {
        const win = getMainWindow();
        if (win && !win.isDestroyed()) {
          win.webContents.send(channel, payload);
        }
      };

      child.stdout.on('data', (chunk) => {
        sendToRenderer('sis:shell:data', {
          sessionId,
          data: chunk.toString('utf-8')
        });
      });

      child.stderr.on('data', (chunk) => {
        sendToRenderer('sis:shell:data', {
          sessionId,
          data: chunk.toString('utf-8')
        });
      });

      child.on('exit', (exitCode) => {
        activeShellSessions.delete(sessionId);
        sendToRenderer('sis:shell:exit', { sessionId, exitCode });
      });

      child.on('error', (err) => {
        sendToRenderer('sis:shell:data', {
          sessionId,
          data: `\r\n[Process Error: ${err.message}]\r\n`
        });
      });

      return { success: true, sessionId, shell: shellExec, cwd };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  // Write Shell Stdin
  ipcMain.handle('sis:shell:input', async (_, sessionId, data) => {
    const child = activeShellSessions.get(sessionId);
    if (!child || child.killed) {
      return { success: false, error: 'Session not active' };
    }
    try {
      child.stdin.write(data);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  // Kill Shell Session
  ipcMain.handle('sis:shell:kill', async (_, sessionId) => {
    const child = activeShellSessions.get(sessionId);
    if (child) {
      child.kill('SIGTERM');
      activeShellSessions.delete(sessionId);
      return { success: true };
    }
    return { success: false, error: 'Session not found' };
  });

  // Real OS Process List
  ipcMain.handle('sis:proc:list', async () => {
    return new Promise((resolve) => {
      const isWindows = process.platform === 'win32';
      const cmd = isWindows 
        ? 'tasklist /FO CSV /NH'
        : 'ps -eo pid,pcpu,pmem,comm --sort=-pmem';

      exec(cmd, { maxBuffer: 1024 * 1024 * 4 }, (err, stdout) => {
        if (err || !stdout) {
          resolve({ success: false, processes: [] });
          return;
        }

        const processes = [];
        if (isWindows) {
          const lines = stdout.trim().split('\r\n');
          for (const line of lines) {
            // Format: "Image Name","PID","Session Name","Session#","Mem Usage"
            const match = line.match(/^"([^"]+)","([^"]+)","([^"]+)","([^"]+)","([^"]+)"/);
            if (match) {
              processes.push({
                name: match[1],
                pid: parseInt(match[2], 10),
                mem: match[5],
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
                mem: `${parts[2]}%`,
                name: parts.slice(3).join(' ')
              });
            }
          }
        }

        resolve({ success: true, processes: processes.slice(0, 100) });
      });
    });
  });

  // Kill Process by PID
  ipcMain.handle('sis:proc:kill', async (_, pid) => {
    return new Promise((resolve) => {
      if (!pid || typeof pid !== 'number') {
        resolve({ success: false, error: 'Invalid PID' });
        return;
      }
      try {
        process.kill(pid, 'SIGTERM');
        resolve({ success: true, pid });
      } catch (err) {
        resolve({ success: false, error: err.message });
      }
    });
  });
}

module.exports = { registerProcessHandlers };
