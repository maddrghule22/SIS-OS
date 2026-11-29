import { fsService } from './fsService.js';
import { logger } from './logger.js';
import { eventBus } from './eventBus.js';
import { systemdService } from './systemdService.js';
import { firewallService } from './firewallService.js';
import { containerService } from './containerService.js';
import { packageManagerService } from './packageManagerService.js';
import { userService } from './userService.js';
import { certService } from './certService.js';

/**
 * SIS OS System Telemetry Profiler & Diagnostic Bundle Exporter (Stage 22)
 * Aggregates live cross-subsystem health telemetry, calculates readiness scores, and exports diagnostic bundles.
 */

class TelemetryService {
  collectSnapshot() {
    const units = systemdService.listUnits();
    const activeUnits = units.filter(u => u.activeState === 'active').length;
    const firewallEnabled = firewallService.isEnabled();
    const containers = containerService.getContainers(true);
    const runningContainers = containers.filter(c => c.status === 'running').length;
    const installedPackages = packageManagerService.getInstalledPackages().length;
    const users = userService.getUsers();
    const currentUser = userService.getCurrentUser();
    const certs = certService.listCertificates();
    const validCerts = certs.filter(c => !c.revoked).length;

    let score = 60;
    if (firewallEnabled) score += 15;
    if (activeUnits >= 4) score += 10;
    if (validCerts >= 1) score += 10;
    if (installedPackages >= 2) score += 5;
    score = Math.min(100, score);

    return {
      generatedAt: new Date().toISOString(),
      readinessScore: score,
      subsystems: {
        systemd: { totalUnits: units.length, activeUnits },
        firewall: { enabled: firewallEnabled, rulesCount: firewallService.getRules().length, profile: firewallService.getDefaultPolicies().profile },
        containers: { total: containers.length, running: runningContainers },
        packages: { installedCount: installedPackages },
        users: { totalAccounts: users.length, activeUser: currentUser?.username || 'user' },
        certificates: { total: certs.length, valid: validCerts }
      }
    };
  }

  async exportDiagnosticBundle(targetPath = null) {
    const snapshot = this.collectSnapshot();
    const home = await fsService.getHomeDirectory();
    const filePath = targetPath || `${home}/sis-diagnostics-${Date.now()}.json`;

    const payload = JSON.stringify(snapshot, null, 2);
    await fsService.writeFile(filePath, payload);

    logger.info('Diagnostic telemetry bundle exported', { filePath, score: snapshot.readinessScore });
    eventBus.emit('telemetry:exported', { filePath, score: snapshot.readinessScore });
    return { filePath, snapshot };
  }
}

export const telemetryService = new TelemetryService();
export default telemetryService;
