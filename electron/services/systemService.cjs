const os = require('os');
const { app } = require('electron');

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
    return { overall: 10, cores: os.cpus().map(() => 10) };
  }

  const idleDelta = current.idle - prevCpuTimes.idle;
  const totalDelta = current.total - prevCpuTimes.total;
  prevCpuTimes = current;

  const usagePercent = totalDelta > 0 ? Math.max(0, Math.min(100, Math.round((1 - idleDelta / totalDelta) * 100))) : 0;
  
  const cpus = os.cpus();
  const cores = cpus.map(c => {
    const total = Object.values(c.times).reduce((a, b) => a + b, 0);
    const idle = c.times.idle;
    return Math.round(((total - idle) / total) * 100);
  });

  return { overall: usagePercent, cores };
}

const systemService = {
  getSystemInfo() {
    const cpus = os.cpus();
    return {
      osName: 'SIS OS Desktop Host',
      platform: os.platform(),
      architecture: os.arch(),
      release: os.release(),
      hostname: os.hostname(),
      uptime: os.uptime(),
      cpuModel: cpus[0]?.model || 'x86-64 Multi-Core Processor',
      cpuCores: cpus.length,
      cpuSpeedMhz: cpus[0]?.speed || 2400,
      memoryTotal: os.totalmem(),
      memoryFree: os.freemem(),
      electronVersion: process.versions.electron,
      nodeVersion: process.versions.node,
      appVersion: app.getVersion()
    };
  },

  getCpuUsage() {
    return calculateCpuUsage();
  },

  getMemoryInfo() {
    const total = os.totalmem();
    const free = os.freemem();
    const used = total - free;
    return {
      totalBytes: total,
      freeBytes: free,
      usedBytes: used,
      usagePercent: Math.round((used / total) * 100)
    };
  }
};

module.exports = { systemService };
