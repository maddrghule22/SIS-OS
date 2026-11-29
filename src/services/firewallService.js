import { eventBus } from './eventBus.js';
import { logger } from './logger.js';

/**
 * SIS OS Virtual Firewall & Packet Filtering Subsystem (UFW / iptables)
 * Provides stateful virtual packet inspection, priority rule chains, security profiles, and traffic filtering.
 */

const DEFAULT_RULES = [
  {
    id: 'rule_http',
    name: 'Allow HTTP Web Traffic',
    direction: 'IN',
    protocol: 'TCP',
    port: 80,
    action: 'ALLOW',
    source: 'ANY',
    enabled: true,
    hits: 142
  },
  {
    id: 'rule_https',
    name: 'Allow HTTPS Secure Traffic',
    direction: 'IN',
    protocol: 'TCP',
    port: 443,
    action: 'ALLOW',
    source: 'ANY',
    enabled: true,
    hits: 580
  },
  {
    id: 'rule_ssh',
    name: 'Allow SSH Remote Shell',
    direction: 'IN',
    protocol: 'TCP',
    port: 22,
    action: 'ALLOW',
    source: '192.168.1.0/24',
    enabled: true,
    hits: 24
  },
  {
    id: 'rule_dns',
    name: 'Allow Outbound DNS Resolution',
    direction: 'OUT',
    protocol: 'UDP',
    port: 53,
    action: 'ALLOW',
    source: 'ANY',
    enabled: true,
    hits: 1205
  },
  {
    id: 'rule_telnet',
    name: 'Drop Legacy Insecure Telnet',
    direction: 'IN',
    protocol: 'TCP',
    port: 23,
    action: 'DENY',
    source: 'ANY',
    enabled: true,
    hits: 19
  }
];

export const FIREWALL_PROFILES = {
  desktop: {
    id: 'desktop',
    name: 'Desktop Balanced',
    description: 'Allow standard outbound traffic; deny unsolicited incoming connections except standard web ports.',
    defaultIncoming: 'DENY',
    defaultOutgoing: 'ALLOW'
  },
  strict: {
    id: 'strict',
    name: 'Strict / High Security',
    description: 'Deny all unsolicited inbound traffic; restrict outbound to verified web (80, 443) and DNS (53) only.',
    defaultIncoming: 'DENY',
    defaultOutgoing: 'DENY'
  },
  server: {
    id: 'server',
    name: 'Protected Server',
    description: 'Permit web and SSH server connections; allow unrestricted outbound traffic.',
    defaultIncoming: 'DENY',
    defaultOutgoing: 'ALLOW'
  },
  permissive: {
    id: 'permissive',
    name: 'Permissive / Testing',
    description: 'Allow all incoming and outgoing packets without packet filtering.',
    defaultIncoming: 'ALLOW',
    defaultOutgoing: 'ALLOW'
  }
};

class FirewallService {
  constructor() {
    this.enabled = true;
    this.defaultIncoming = 'DENY';
    this.defaultOutgoing = 'ALLOW';
    this.activeProfile = 'desktop';
    this.rules = JSON.parse(JSON.stringify(DEFAULT_RULES));
    this.subscribers = new Set();
    this.nextRuleId = 10;
  }

  isEnabled() {
    return this.enabled;
  }

  enable() {
    this.enabled = true;
    logger.info('Virtual firewall enabled');
    eventBus.emit('firewall:status_changed', { enabled: true });
    this.notifySubscribers();
    return true;
  }

  disable() {
    this.enabled = false;
    logger.warn('Virtual firewall disabled');
    eventBus.emit('firewall:status_changed', { enabled: false });
    this.notifySubscribers();
    return false;
  }

  toggle() {
    return this.enabled ? this.disable() : this.enable();
  }

  getDefaultPolicies() {
    return {
      incoming: this.defaultIncoming,
      outgoing: this.defaultOutgoing,
      profile: this.activeProfile
    };
  }

  setDefaultPolicies(incoming, outgoing) {
    if (incoming) this.defaultIncoming = incoming.toUpperCase();
    if (outgoing) this.defaultOutgoing = outgoing.toUpperCase();
    this.notifySubscribers();
    return this.getDefaultPolicies();
  }

  getRules() {
    return JSON.parse(JSON.stringify(this.rules));
  }

  getRuleById(id) {
    return this.rules.find(r => r.id === id) || null;
  }

  addRule({ name, direction = 'IN', protocol = 'TCP', port = 'ALL', action = 'ALLOW', source = 'ANY', enabled = true }) {
    if (!name || typeof name !== 'string') {
      throw new Error('Rule name is required.');
    }

    const dirUpper = direction.toUpperCase();
    if (!['IN', 'OUT'].includes(dirUpper)) {
      throw new Error("Invalid direction: must be 'IN' or 'OUT'.");
    }

    const actUpper = action.toUpperCase();
    if (!['ALLOW', 'DENY', 'REJECT'].includes(actUpper)) {
      throw new Error("Invalid action: must be 'ALLOW', 'DENY', or 'REJECT'.");
    }

    const protoUpper = protocol.toUpperCase();
    if (!['TCP', 'UDP', 'ICMP', 'ALL'].includes(protoUpper)) {
      throw new Error("Invalid protocol: must be 'TCP', 'UDP', 'ICMP', or 'ALL'.");
    }

    let parsedPort = port;
    if (port !== 'ALL' && port !== undefined) {
      const num = Number(port);
      if (isNaN(num) || num < 1 || num > 65535) {
        throw new Error('Port must be a valid integer between 1 and 65535, or ALL.');
      }
      parsedPort = num;
    } else {
      parsedPort = 'ALL';
    }

    const newRule = {
      id: `rule_${this.nextRuleId++}`,
      name: name.trim(),
      direction: dirUpper,
      protocol: protoUpper,
      port: parsedPort,
      action: actUpper,
      source: source || 'ANY',
      enabled: Boolean(enabled),
      hits: 0
    };

    this.rules.push(newRule);
    logger.info('Firewall rule added', { id: newRule.id, name: newRule.name });
    eventBus.emit('firewall:rule_added', newRule);
    this.notifySubscribers();
    return newRule;
  }

  removeRule(id) {
    const idx = this.rules.findIndex(r => r.id === id);
    if (idx === -1) {
      throw new Error(`Firewall rule with ID '${id}' not found.`);
    }

    const removed = this.rules.splice(idx, 1)[0];
    logger.info('Firewall rule removed', { id: removed.id, name: removed.name });
    eventBus.emit('firewall:rule_removed', removed);
    this.notifySubscribers();
    return true;
  }

  toggleRule(id, forceState = null) {
    const rule = this.rules.find(r => r.id === id);
    if (!rule) {
      throw new Error(`Rule with ID '${id}' not found.`);
    }
    rule.enabled = forceState !== null ? Boolean(forceState) : !rule.enabled;
    this.notifySubscribers();
    return rule;
  }

  evaluatePacket({ direction = 'IN', protocol = 'TCP', port = 80, source = '127.0.0.1', destination = '127.0.0.1' }) {
    if (!this.enabled) {
      return {
        verdict: 'ALLOW',
        reason: 'Firewall is disabled (Bypass mode)',
        matchedRule: null
      };
    }

    const dirUpper = direction.toUpperCase();
    const protoUpper = protocol.toUpperCase();
    const portNum = Number(port);

    // Evaluate active rules in order
    for (const rule of this.rules) {
      if (!rule.enabled) continue;
      if (rule.direction !== dirUpper) continue;
      if (rule.protocol !== 'ALL' && rule.protocol !== protoUpper) continue;
      if (rule.port !== 'ALL' && Number(rule.port) !== portNum) continue;

      // Match found
      rule.hits++;
      const verdict = rule.action;

      if (verdict === 'DENY' || verdict === 'REJECT') {
        logger.warn('Firewall packet blocked', { rule: rule.id, port: portNum, protocol: protoUpper, direction: dirUpper });
        eventBus.emit('firewall:packet_blocked', { rule: rule.id, port: portNum, protocol: protoUpper, direction: dirUpper, source });
      }

      this.notifySubscribers();
      return {
        verdict,
        reason: `Matched rule: ${rule.name} (#${rule.id})`,
        matchedRule: rule
      };
    }

    // Default policy fallback
    const fallbackVerdict = dirUpper === 'IN' ? this.defaultIncoming : this.defaultOutgoing;
    if (fallbackVerdict === 'DENY' || fallbackVerdict === 'REJECT') {
      logger.warn('Firewall packet dropped by default policy', { direction: dirUpper, port: portNum });
      eventBus.emit('firewall:packet_blocked', { rule: 'DEFAULT_POLICY', port: portNum, protocol: protoUpper, direction: dirUpper, source });
    }

    return {
      verdict: fallbackVerdict,
      reason: `Default ${dirUpper === 'IN' ? 'Incoming' : 'Outgoing'} policy (${fallbackVerdict})`,
      matchedRule: null
    };
  }

  applyProfile(profileKey) {
    const profile = FIREWALL_PROFILES[profileKey];
    if (!profile) {
      throw new Error(`Unknown firewall profile '${profileKey}'. Available: desktop, strict, server, permissive.`);
    }

    this.activeProfile = profileKey;
    this.defaultIncoming = profile.defaultIncoming;
    this.defaultOutgoing = profile.defaultOutgoing;

    logger.info('Applied firewall profile', { profile: profile.name });
    eventBus.emit('firewall:profile_applied', profile);
    this.notifySubscribers();
    return profile;
  }

  resetDefaults() {
    this.enabled = true;
    this.defaultIncoming = 'DENY';
    this.defaultOutgoing = 'ALLOW';
    this.activeProfile = 'desktop';
    this.rules = JSON.parse(JSON.stringify(DEFAULT_RULES));
    this.notifySubscribers();
    return true;
  }

  subscribe(callback) {
    this.subscribers.add(callback);
    return () => this.subscribers.delete(callback);
  }

  notifySubscribers() {
    const state = {
      enabled: this.enabled,
      defaultIncoming: this.defaultIncoming,
      defaultOutgoing: this.defaultOutgoing,
      profile: this.activeProfile,
      rules: this.getRules()
    };
    this.subscribers.forEach(cb => {
      try { cb(state); } catch (_) {}
    });
  }
}

export const firewallService = new FirewallService();
export default firewallService;