import { eventBus } from './eventBus.js';
import { logger } from './logger.js';

/**
 * SIS OS Virtual Service & Daemon Manager (systemd / systemctl)
 * Manages background OS units, boot enablement, PIDs, resource usage, and unit logs.
 */

const DEFAULT_UNITS = [
  {
    unit: 'journald.service',
    description: 'SIS Structured System Journal Daemon',
    activeState: 'active',
    subState: 'running',
    enabled: true,
    pid: 102,
    memoryMb: 12.4,
    startedAt: '2026-01-01T00:00:01.000Z',
    logs: ['Started SIS Structured System Journal Daemon.', 'Ring buffer initialized (max 2000 entries).']
  },
  {
    unit: 'network-manager.service',
    description: 'Virtual Network & DNS Resolver Controller',
    activeState: 'active',
    subState: 'running',
    enabled: true,
    pid: 214,
    memoryMb: 18.2,
    startedAt: '2026-01-01T00:00:02.000Z',
    logs: ['eth0 link UP (1000Mb/s Full Duplex).', 'DNS resolver listening on 127.0.0.53.']
  },
  {
    unit: 'ufw-firewall.service',
    description: 'Stateful Packet Filter & UFW Engine',
    activeState: 'active',
    subState: 'running',
    enabled: true,
    pid: 248,
    memoryMb: 9.6,
    startedAt: '2026-01-01T00:00:02.500Z',
    logs: ['Loaded desktop balanced policy.', 'Packet inspection hook attached.']
  },
  {
    unit: 'cron-daemon.service',
    description: 'Scheduled Background Task Runner',
    activeState: 'active',
    subState: 'running',
    enabled: true,
    pid: 310,
    memoryMb: 6.1,
    startedAt: '2026-01-01T00:00:03.000Z',
    logs: ['Cron daemon ready. 3 jobs scheduled.']
  },
  {
    unit: 'dockerd.service',
    description: 'SIS Container & MicroVM Runtime Daemon',
    activeState: 'active',
    subState: 'running',
    enabled: true,
    pid: 405,
    memoryMb: 44.8,
    startedAt: '2026-01-01T00:00:04.000Z',
    logs: ['containerd shim initialized.', 'API listening on /var/run/docker.sock.']
  },
  {
    unit: 'sshd.service',
    description: 'OpenSSH Virtual Remote Shell Server',
    activeState: 'inactive',
    subState: 'dead',
    enabled: false,
    pid: null,
    memoryMb: 0,
    startedAt: null,
    logs: ['Service disabled on boot by default security policy.']
  }
];

class SystemdService {
  constructor() {
    this.units = JSON.parse(JSON.stringify(DEFAULT_UNITS));
    this.subscribers = new Set();
    this.nextPid = 510;
  }

  normalizeUnitName(name) {
    if (!name) throw new Error('Unit name is required.');
    const trimmed = name.trim();
    return trimmed.endsWith('.service') ? trimmed : `${trimmed}.service`;
  }

  listUnits(filter = 'all') {
    const list = this.units.filter(u => {
      if (filter === 'active') return u.activeState === 'active';
      if (filter === 'inactive') return u.activeState !== 'active';
      if (filter === 'enabled') return u.enabled;
      return true;
    });
    return JSON.parse(JSON.stringify(list));
  }

  getUnit(name) {
    const unitName = this.normalizeUnitName(name);
    const u = this.units.find(item => item.unit === unitName);
    return u ? JSON.parse(JSON.stringify(u)) : null;
  }

  startUnit(name) {
    const unitName = this.normalizeUnitName(name);
    const u = this.units.find(item => item.unit === unitName);
    if (!u) throw new Error(`Unit ${unitName} not found.`);
    if (u.activeState === 'active') return JSON.parse(JSON.stringify(u));

    u.activeState = 'active';
    u.subState = 'running';
    u.pid = this.nextPid++;
    u.memoryMb = Number((Math.random() * 15 + 8).toFixed(1));
    u.startedAt = new Date().toISOString();
    u.logs.push(`[${u.startedAt}] Started ${u.description} (PID ${u.pid}).`);

    logger.info('systemd unit started', { unit: u.unit, pid: u.pid });
    eventBus.emit('systemd:started', { unit: u.unit, pid: u.pid });
    this.notifySubscribers();
    return JSON.parse(JSON.stringify(u));
  }

  stopUnit(name) {
    const unitName = this.normalizeUnitName(name);
    const u = this.units.find(item => item.unit === unitName);
    if (!u) throw new Error(`Unit ${unitName} not found.`);
    if (u.activeState !== 'active') return JSON.parse(JSON.stringify(u));

    const now = new Date().toISOString();
    u.activeState = 'inactive';
    u.subState = 'dead';
    u.pid = null;
    u.memoryMb = 0;
    u.startedAt = null;
    u.logs.push(`[${now}] Stopped ${u.description}.`);

    logger.info('systemd unit stopped', { unit: u.unit });
    eventBus.emit('systemd:stopped', { unit: u.unit });
    this.notifySubscribers();
    return JSON.parse(JSON.stringify(u));
  }

  restartUnit(name) {
    this.stopUnit(name);
    return this.startUnit(name);
  }

  enableUnit(name) {
    const unitName = this.normalizeUnitName(name);
    const u = this.units.find(item => item.unit === unitName);
    if (!u) throw new Error(`Unit ${unitName} not found.`);
    u.enabled = true;
    u.logs.push(`[${new Date().toISOString()}] Created symlink /etc/systemd/system/multi-user.target.wants/${u.unit}.`);
    this.notifySubscribers();
    return JSON.parse(JSON.stringify(u));
  }

  disableUnit(name) {
    const unitName = this.normalizeUnitName(name);
    const u = this.units.find(item => item.unit === unitName);
    if (!u) throw new Error(`Unit ${unitName} not found.`);
    u.enabled = false;
    u.logs.push(`[${new Date().toISOString()}] Removed symlink /etc/systemd/system/multi-user.target.wants/${u.unit}.`);
    this.notifySubscribers();
    return JSON.parse(JSON.stringify(u));
  }

  registerUnit({ unit, description }) {
    const unitName = this.normalizeUnitName(unit);
    if (this.units.some(u => u.unit === unitName)) {
      throw new Error(`Unit ${unitName} already exists.`);
    }
    const newUnit = {
      unit: unitName,
      description: description || `Custom service ${unitName}`,
      activeState: 'inactive',
      subState: 'dead',
      enabled: false,
      pid: null,
      memoryMb: 0,
      startedAt: null,
      logs: [`[${new Date().toISOString()}] Registered unit ${unitName}.`]
    };
    this.units.push(newUnit);
    this.notifySubscribers();
    return JSON.parse(JSON.stringify(newUnit));
  }

  subscribe(callback) {
    this.subscribers.add(callback);
    return () => this.subscribers.delete(callback);
  }

  notifySubscribers() {
    const list = this.listUnits();
    this.subscribers.forEach(cb => {
      try { cb(list); } catch (_) {}
    });
  }
}

export const systemdService = new SystemdService();
export default systemdService;
