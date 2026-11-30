import { eventBus } from './eventBus.js';
import { logger } from './logger.js';
import { telemetryService } from './telemetryService.js';
import { antivirusService } from './antivirusService.js';
import { firewallService } from './firewallService.js';
import { systemdService } from './systemdService.js';
import { containerService } from './containerService.js';
import { packageManagerService } from './packageManagerService.js';
import { workflowService } from './workflowService.js';
import { certService } from './certService.js';
import { appRegistry } from './appRegistry.js';
import { userService } from './userService.js';

/**
 * SIS OS Autonomous General Intelligence Core (SIS AGI)
 * Provides natural-language OS reasoning, multi-step tool execution across all
 * kernel/system subsystems, and autonomous health & security diagnostics.
 */

class AgiService {
  constructor() {
    this.history = [
      {
        id: 'agi_welcome',
        role: 'assistant',
        text: 'SIS AGI Core online. I am connected to all 22+ OS subsystems (Systemd, Firewall, SIS Defender, Containers, SPM Packages, Workflows, TLS CA, and App Launcher). Ask me to diagnose, secure, optimize, or control any part of SIS OS.',
        traces: [],
        timestamp: new Date().toISOString()
      }
    ];
    this.subscribers = new Set();
    this.nextId = 1;
  }

  getHistory() {
    return JSON.parse(JSON.stringify(this.history));
  }

  clearHistory() {
    this.history = [
      {
        id: `agi_${Date.now()}`,
        role: 'assistant',
        text: 'Memory cleared. Ready for new OS directives.',
        traces: [],
        timestamp: new Date().toISOString()
      }
    ];
    this.notifySubscribers();
    return this.getHistory();
  }

  analyzeSystem() {
    const snap = telemetryService.collectSnapshot();
    const av = antivirusService.getStatus();
    const findings = [];
    const recommendations = [];

    if (!av.realTimeProtection) {
      findings.push('SIS Defender Real-Time Shield is disabled.');
      recommendations.push('Enable Real-Time Protection in SIS Defender.');
    }
    if (!snap.subsystems.firewall.enabled) {
      findings.push('Virtual Firewall (UFW) is disabled.');
      recommendations.push('Enable UFW Firewall for packet filtering.');
    }
    if (snap.subsystems.systemd.activeUnits < snap.subsystems.systemd.totalUnits) {
      findings.push(`${snap.subsystems.systemd.totalUnits - snap.subsystems.systemd.activeUnits} systemd unit(s) are inactive (e.g. sshd.service).`);
    }

    return {
      score: snap.readinessScore,
      antivirusProtected: av.realTimeProtection,
      firewallEnabled: snap.subsystems.firewall.enabled,
      findings,
      recommendations
    };
  }

  async processPrompt(rawPrompt) {
    const prompt = String(rawPrompt || '').trim();
    if (!prompt) throw new Error('Prompt cannot be empty.');

    const userMsg = {
      id: `usr_${this.nextId++}`,
      role: 'user',
      text: prompt,
      timestamp: new Date().toISOString()
    };
    this.history.push(userMsg);

    const lower = prompt.toLowerCase();
    const traces = [];
    let replyText = '';
    let launchAppId = null;

    // 1. Antivirus / Security Scan
    if (/\b(scan|antivirus|virus|malware|defender|xprotect)\b/.test(lower)) {
      const scanType = lower.includes('full') ? 'full' : 'quick';
      traces.push({ tool: `antivirusService.runScan('${scanType}')`, status: 'ok' });
      const res = await antivirusService.runScan(scanType);
      const avStatus = antivirusService.getStatus();
      replyText = `Completed ${scanType.toUpperCase()} Antivirus scan via SIS Defender (v${avStatus.definitionsVersion}).\n` +
        `• Files scanned: ${res.scannedFiles}\n` +
        `• Threats detected: ${res.threatsFound}\n` +
        `• Real-Time Shield: ${avStatus.realTimeProtection ? 'ACTIVE' : 'PAUSED'}\n` +
        `• Exclusions allowlist: ${avStatus.exclusionsCount} verified paths (including DOOM/DOSBox WASM).`;
    }
    // 2. Launch / Open App
    else if (/^(open|launch|run|start)\s+(.+)$/i.test(lower) && !lower.includes('workflow') && !lower.includes('service') && !lower.includes('sshd') && !lower.includes('dockerd')) {
      const target = lower.replace(/^(open|launch|run|start)\s+/i, '').trim();
      traces.push({ tool: `appRegistry.search('${target}')`, status: 'ok' });
      const matches = appRegistry.search(target);
      if (matches.length > 0) {
        const app = matches[0];
        launchAppId = app.id;
        traces.push({ tool: `desktop.openWindow('${app.id}')`, status: 'ok' });
        eventBus.emit('agi:launch_app', { appId: app.id });
        replyText = `Launching **${app.name}** (${app.title}) for you now.`;
      } else {
        replyText = `I couldn't find an installed application matching "${target}". Try asking me to list apps or open Terminal, DOOM, SIS Defender, or Settings.`;
      }
    }
    // 3. System Health / Diagnostics / Telemetry
    else if (/\b(health|diagnos|telemetry|status|score|report|sysdiag)\b/.test(lower)) {
      traces.push({ tool: 'telemetryService.collectSnapshot()', status: 'ok' });
      traces.push({ tool: 'agiService.analyzeSystem()', status: 'ok' });
      const snap = telemetryService.collectSnapshot();
      const analysis = this.analyzeSystem();
      const s = snap.subsystems;
      replyText = `**System Telemetry & Health Report** (Readiness Score: **${snap.readinessScore}/100**)\n` +
        `• Systemd Units: ${s.systemd.activeUnits}/${s.systemd.totalUnits} active\n` +
        `• Firewall: ${s.firewall.enabled ? 'ACTIVE' : 'DISABLED'} (${s.firewall.profile} profile, ${s.firewall.rulesCount} rules)\n` +
        `• SIS Defender AV: ${analysis.antivirusProtected ? 'PROTECTED' : 'PAUSED'}\n` +
        `• Containers: ${s.containers.running}/${s.containers.total} running\n` +
        `• Packages (SPM): ${s.packages.installedCount} installed\n` +
        `• TLS Certificates: ${s.certificates.valid}/${s.certificates.total} valid\n` +
        `• Active User: @${s.users.activeUser}`;
      if (analysis.findings.length > 0) {
        replyText += `\n\nNotes:\n- ${analysis.findings.join('\n- ')}`;
      }
    }
    // 4. Optimize / Performance / Lockdown Workflows
    else if (/\b(optimize|performance|lockdown|workflow)\b/.test(lower)) {
      const wfId = lower.includes('lockdown') ? 'wf_lockdown' : 'wf_dev_mode';
      traces.push({ tool: `workflowService.runWorkflow('${wfId}')`, status: 'ok' });
      const res = await workflowService.runWorkflow(wfId);
      replyText = `Executed autonomous workflow **${res.workflowName}**:\n` +
        res.stepResults.map(r => `• ${r.outcome}`).join('\n');
    }
    // 5. Containers / Docker
    else if (/\b(container|docker|podman|microvm)\b/.test(lower)) {
      traces.push({ tool: 'containerService.getContainers(true)', status: 'ok' });
      const list = containerService.getContainers(true);
      replyText = `Found **${list.length}** container(s) in the runtime:\n` +
        list.map(c => `• **${c.name}** (${c.image}) — ${c.status.toUpperCase()} | CPU ${c.cpuPercent}% | RAM ${c.memoryMb} MB`).join('\n');
    }
    // 6. Systemd Services
    else if (/\b(service|systemd|systemctl|sshd|dockerd)\b/.test(lower)) {
      if (lower.includes('start sshd')) {
        traces.push({ tool: "systemdService.startUnit('sshd')", status: 'ok' });
        const u = systemdService.startUnit('sshd');
        replyText = `Started **${u.unit}** (PID: ${u.pid}, state: ${u.activeState}/${u.subState}).`;
      } else if (lower.includes('stop sshd')) {
        traces.push({ tool: "systemdService.stopUnit('sshd')", status: 'ok' });
        const u = systemdService.stopUnit('sshd');
        replyText = `Stopped **${u.unit}** (state: ${u.activeState}/${u.subState}).`;
      } else {
        traces.push({ tool: 'systemdService.listUnits()', status: 'ok' });
        const units = systemdService.listUnits();
        replyText = `**Systemd Units (${units.length})**:\n` +
          units.map(u => `• \`${u.unit}\` — ${u.activeState} (${u.subState})`).join('\n');
      }
    }
    // 7. Install Package
    else if (/\binstall\s+([a-z0-9_-]+)/i.test(lower)) {
      const pkg = lower.match(/\binstall\s+([a-z0-9_-]+)/i)[1];
      traces.push({ tool: `packageManagerService.install('${pkg}')`, status: 'ok' });
      try {
        const res = await packageManagerService.install(pkg);
        replyText = res.alreadyInstalled
          ? `Package **${pkg}** is already installed and up to date.`
          : `Installed **${res.package}** along with ${res.installedCount} package(s) in dependency chain: \`${res.installedChain.join(', ')}\`.`;
      } catch (err) {
        traces[traces.length - 1].status = 'error';
        replyText = `Package installation error: ${err.message}`;
      }
    }
    // 8. Firewall
    else if (/\b(firewall|ufw|ports?)\b/.test(lower)) {
      if (lower.includes('enable')) {
        traces.push({ tool: 'firewallService.enable()', status: 'ok' });
        firewallService.enable();
      }
      traces.push({ tool: 'firewallService.getRules()', status: 'ok' });
      const pol = firewallService.getDefaultPolicies();
      const rules = firewallService.getRules();
      replyText = `**Virtual Firewall (UFW)** is **${firewallService.isEnabled() ? 'ACTIVE' : 'DISABLED'}**\n` +
        `• Profile: \`${pol.profile}\` | Default: IN=${pol.incoming}, OUT=${pol.outgoing}\n` +
        `• Active Rules: ${rules.filter(r => r.enabled).length}/${rules.length}`;
    }
    // 9. List Apps / Capabilities
    else if (/\b(apps|applications|help|what can you do|capabilities)\b/.test(lower)) {
      traces.push({ tool: 'appRegistry.getAll()', status: 'ok' });
      const apps = appRegistry.getAll();
      replyText = `I have direct control over **${apps.length} applications** and all OS kernel subsystems. You can ask me:\n` +
        `• *"Diagnose system health"* — Run live telemetry & readiness check\n` +
        `• *"Scan for viruses"* — Trigger SIS Defender & XProtect scan\n` +
        `• *"Optimize performance"* — Run Developer High-Performance workflow\n` +
        `• *"Open DOOM"* / *"Open Terminal"* — Launch any OS application\n` +
        `• *"List containers"* / *"Install curl-virtual"* / *"Start sshd"*`;
    }
    // Fallback intelligent response
    else {
      const curUser = userService.getCurrentUser();
      traces.push({ tool: 'telemetryService.collectSnapshot()', status: 'ok' });
      const snap = telemetryService.collectSnapshot();
      replyText = `Acknowledged, @${curUser?.username || 'user'}. System Readiness is currently **${snap.readinessScore}/100** (${snap.subsystems.systemd.activeUnits} active services, Firewall ${snap.subsystems.firewall.enabled ? 'ON' : 'OFF'}).\n` +
        `Ask me to **diagnose health**, **scan for viruses**, **optimize performance**, **list containers**, or **open <app>**!`;
    }

    const assistantMsg = {
      id: `agi_${this.nextId++}`,
      role: 'assistant',
      text: replyText,
      traces,
      launchAppId,
      timestamp: new Date().toISOString()
    };

    this.history.push(assistantMsg);
    logger.info('SIS AGI processed directive', { prompt, tracesCount: traces.length, launchAppId });
    eventBus.emit('agi:response', assistantMsg);
    this.notifySubscribers();
    return assistantMsg;
  }

  subscribe(cb) {
    this.subscribers.add(cb);
    return () => this.subscribers.delete(cb);
  }

  notifySubscribers() {
    const snap = this.getHistory();
    this.subscribers.forEach(cb => {
      try { cb(snap); } catch (_) {}
    });
  }
}

export const agiService = new AgiService();
export default agiService;
