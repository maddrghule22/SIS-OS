const os = require('os');

/**
 * System & Hardware Telemetry IPC Handlers
 * Real CPU, Memory, Network, and Platform Diagnostics.
 */

// Track previous CPU times for accurate delta load calculation
let prevCpuTimes = null;

function getCpuAverage() {
  const cpus = os.cpus();
  let idleMs = 0;
  let totalMs = 0;

  for (const cpu of cpus) {
    for (const type in cpu.times) {
      totalMs += cpu.times[type];
    }
    idleMs += cpu.times.idle;
  }

  return {
    idle: idleMs / cpus.length,
    total: totalMs / cpus.length
  };
}

function calculateCpuUsage() {
  const current = getCpuAverage();
  if (!prevCpuTimes) {
    prevCpuTimes = current;
    return { overall: 15, cores: os.cpus().map(() => 15) };
  }

  const idleDelta = current.idle - prevCpuTimes.idle;
  const totalDelta = current.total - prevCpuTimes.total;
  prevCpuTimes = current;

  const usagePercent = totalDelta > 0 ? Math.max(0, Math.min(100, Math.round((1 - idleDelta / totalDelta) * 100))) : 0;
  
  // Per core stats
  const cpus = os.cpus();
  const cores = cpus.map(c => {
    const total = Object.values(c.times).reduce((a, b) => a + b, 0);
    const idle = c.times.idle;
    return Math.round(((total - idle) / total) * 100);
  });

  return { overall: usagePercent, cores };
}

function registerSystemHandlers(ipcMain) {
  // General System Specs
  ipcMain.handle('sis:sys:getInfo', async () => {
    const cpus = os.cpus();
    return {
      osName: 'SIS OS (Desktop Platform)',
      version: '2.0.0 Pro',
      hostPlatform: os.platform(),
      hostArch: os.arch(),
      hostRelease: os.release(),
      hostname: os.hostname(),
      uptimeSeconds: os.uptime(),
      cpuModel: cpus[0]?.model || 'Generic x86-64 Processor',
      cpuCores: cpus.length,
      cpuSpeedMhz: cpus[0]?.speed || 2400,
      totalMemoryBytes: os.totalmem(),
      freeMemoryBytes: os.freemem(),
      userHome: os.homedir(),
      tempDir: os.tmpdir()
    };
  });

  // Real-time CPU Usage
  ipcMain.handle('sis:sys:getCpuUsage', async () => {
    return calculateCpuUsage();
  });

  // Real-time Memory Breakdown
  ipcMain.handle('sis:sys:getMemoryInfo', async () => {
    const total = os.totalmem();
    const free = os.freemem();
    const used = total - free;
    const percent = Math.round((used / total) * 100);

    return {
      totalBytes: total,
      freeBytes: free,
      usedBytes: used,
      usagePercent: percent
    };
  });

  // Network Interfaces
  ipcMain.handle('sis:sys:getNetworkInfo', async () => {
    const nets = os.networkInterfaces();
    const results = [];
    for (const name of Object.keys(nets)) {
      for (const net of nets[name]) {
        if (!net.internal && net.family === 'IPv4') {
          results.push({
            name,
            address: net.address,
            netmask: net.netmask,
            mac: net.mac
          });
        }
      }
    }
    return results;
  });
}

module.exports = { registerSystemHandlers };
