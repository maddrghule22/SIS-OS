import { eventBus } from './eventBus.js';
import { logger } from './logger.js';
import { firewallService } from './firewallService.js';
import { deviceManagerService } from './deviceManagerService.js';
import { systemdService } from './systemdService.js';
import { snapshotService } from './snapshotService.js';

/**
 * SIS OS Task & Workspace Automation Engine (Stage 20)
 * Executes multi-step OS workflows across firewall, power, systemd, and snapshot subsystems.
 */

const DEFAULT_WORKFLOWS = [
  {
    id: 'wf_dev_mode',
    name: 'Developer High-Performance Setup',
    description: 'Switch ACPI to performance, ensure dockerd is active, and apply desktop firewall profile.',
    enabled: true,
    trigger: 'manual',
    runCount: 0,
    lastRunAt: null,
    steps: [
      { type: 'power.setPlan', params: { plan: 'performance' } },
      { type: 'systemd.start', params: { unit: 'dockerd.service' } },
      { type: 'firewall.profile', params: { profile: 'desktop' } }
    ]
  },
  {
    id: 'wf_lockdown',
    name: 'Zero-Trust Security Lockdown',
    description: 'Enable strict firewall profile, stop SSH daemon, and switch to balanced power.',
    enabled: true,
    trigger: 'manual',
    runCount: 0,
    lastRunAt: null,
    steps: [
      { type: 'firewall.enable', params: {} },
      { type: 'firewall.profile', params: { profile: 'strict' } },
      { type: 'systemd.stop', params: { unit: 'sshd.service' } }
    ]
  },
  {
    id: 'wf_backup_snap',
    name: 'Pre-Maintenance Snapshot',
    description: 'Capture a system recovery snapshot before major upgrades.',
    enabled: true,
    trigger: 'manual',
    runCount: 0,
    lastRunAt: null,
    steps: [
      { type: 'snapshot.create', params: { label: 'Automated Workflow Snapshot' } }
    ]
  }
];

class WorkflowService {
  constructor() {
    this.workflows = JSON.parse(JSON.stringify(DEFAULT_WORKFLOWS));
    this.executionLogs = [];
    this.subscribers = new Set();
    this.nextSeq = 1;
  }

  getWorkflows() {
    return JSON.parse(JSON.stringify(this.workflows));
  }

  getWorkflow(id) {
    const wf = this.workflows.find(w => w.id === id);
    return wf ? JSON.parse(JSON.stringify(wf)) : null;
  }

  getExecutionLogs() {
    return [...this.executionLogs];
  }

  createWorkflow({ name, description = '', trigger = 'manual', steps = [] }) {
    if (!name || typeof name !== 'string') {
      throw new Error('Workflow name is required.');
    }
    if (!Array.isArray(steps) || steps.length === 0) {
      throw new Error('Workflow must contain at least one step.');
    }

    const wf = {
      id: `wf_custom_${this.nextSeq++}`,
      name: name.trim(),
      description,
      enabled: true,
      trigger,
      runCount: 0,
      lastRunAt: null,
      steps: JSON.parse(JSON.stringify(steps))
    };

    this.workflows.push(wf);
    logger.info('Workflow created', { id: wf.id, name: wf.name });
    eventBus.emit('workflow:created', JSON.parse(JSON.stringify(wf)));
    this.notifySubscribers();
    return JSON.parse(JSON.stringify(wf));
  }

  toggleWorkflow(id) {
    const wf = this.workflows.find(w => w.id === id);
    if (!wf) throw new Error(`Workflow '${id}' not found.`);
    wf.enabled = !wf.enabled;
    this.notifySubscribers();
    return JSON.parse(JSON.stringify(wf));
  }

  deleteWorkflow(id) {
    const idx = this.workflows.findIndex(w => w.id === id);
    if (idx === -1) throw new Error(`Workflow '${id}' not found.`);
    this.workflows.splice(idx, 1);
    this.notifySubscribers();
    return true;
  }

  async executeStep(step) {
    const { type, params = {} } = step;
    switch (type) {
      case 'power.setPlan':
        deviceManagerService.setPowerPlan(params.plan || 'balanced');
        return `Set ACPI power plan to ${params.plan}`;
      case 'firewall.enable':
        firewallService.enable();
        return 'Firewall enabled';
      case 'firewall.profile':
        firewallService.applyProfile(params.profile || 'desktop');
        return `Applied firewall profile ${params.profile}`;
      case 'systemd.start':
        systemdService.startUnit(params.unit);
        return `Started unit ${params.unit}`;
      case 'systemd.stop':
        systemdService.stopUnit(params.unit);
        return `Stopped unit ${params.unit}`;
      case 'snapshot.create':
        await snapshotService.createSnapshot(params.label || 'Workflow Snapshot');
        return `Created snapshot '${params.label || 'Workflow Snapshot'}'`;
      case 'log':
        logger.info(params.message || 'Workflow log step');
        return `Logged: ${params.message}`;
      default:
        throw new Error(`Unknown workflow step type: ${type}`);
    }
  }

  async runWorkflow(id) {
    const wf = this.workflows.find(w => w.id === id);
    if (!wf) throw new Error(`Workflow '${id}' not found.`);
    if (!wf.enabled) throw new Error(`Workflow '${wf.name}' is disabled.`);

    const stepResults = [];
    for (const step of wf.steps) {
      const outcome = await this.executeStep(step);
      stepResults.push({ step: step.type, status: 'ok', outcome });
    }

    wf.runCount++;
    wf.lastRunAt = new Date().toISOString();

    const logEntry = {
      workflowId: wf.id,
      workflowName: wf.name,
      timestamp: wf.lastRunAt,
      status: 'success',
      stepResults
    };
    this.executionLogs.unshift(logEntry);
    if (this.executionLogs.length > 50) this.executionLogs.pop();

    logger.info('Workflow executed', { id: wf.id, steps: stepResults.length });
    eventBus.emit('workflow:executed', logEntry);
    this.notifySubscribers();
    return logEntry;
  }

  subscribe(cb) {
    this.subscribers.add(cb);
    return () => this.subscribers.delete(cb);
  }

  notifySubscribers() {
    const state = { workflows: this.getWorkflows(), logs: this.getExecutionLogs() };
    this.subscribers.forEach(cb => {
      try { cb(state); } catch (_) {}
    });
  }
}

export const workflowService = new WorkflowService();
export default workflowService;
