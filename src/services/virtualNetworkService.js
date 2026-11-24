import { eventBus } from './eventBus.js';
import { logger } from './logger.js';

/**
 * SIS OS Virtual Network & Packet Inspector Engine
 * Emulates virtual interfaces, DNS resolution, ICMP routing, and packet capture telemetry.
 */

const DEFAULT_INTERFACES = [
  {
    name: 'lo',
    type: 'loopback',
    ip: '127.0.0.1',
    netmask: '255.0.0.0',
    mac: '00:00:00:00:00:00',
    status: 'up',
    mtu: 65536,
    rxBytes: 1048576,
    txBytes: 1048576,
    rxPackets: 2048,
    txPackets: 2048
  },
  {
    name: 'eth0',
    type: 'ethernet',
    ip: '192.168.1.150',
    netmask: '255.255.255.0',
    gateway: '192.168.1.1',
    mac: '52:54:00:12:34:56',
    status: 'up',
    mtu: 1500,
    rxBytes: 52428800,
    txBytes: 12582912,
    rxPackets: 45210,
    txPackets: 18450
  },
  {
    name: 'wlan0',
    type: 'wireless',
    ip: '10.0.0.45',
    netmask: '255.255.255.0',
    gateway: '10.0.0.1',
    mac: 'b8:27:eb:aa:bb:cc',
    status: 'up',
    ssid: 'SIS-Secure-Mesh',
    signalStrength: -48,
    mtu: 1500,
    rxBytes: 8388608,
    txBytes: 2097152,
    rxPackets: 9200,
    txPackets: 3100
  }
];

const DEFAULT_DNS_HOSTS = {
  'localhost': '127.0.0.1',
  'sis-os.internal': '10.0.0.1',
  'gateway.local': '192.168.1.1',
  'kernel.sis': '127.0.0.1',
  'store.sis-os.org': '104.21.55.2',
  'updates.sis-os.org': '104.21.55.3',
  'dns.google': '8.8.8.8',
  'one.one.one.one': '1.1.1.1'
};

const MAX_PACKET_HISTORY = 100;

class VirtualNetworkService {
  constructor() {
    this.interfaces = [...DEFAULT_INTERFACES.map(i => ({ ...i }))];
    this.dnsTable = new Map(Object.entries(DEFAULT_DNS_HOSTS));
    this.packetHistory = [];
    this.listeners = new Set();
    this.isSniffing = false;
    this.packetInterval = null;

    // Seed initial packet telemetry
    this.seedInitialPackets();
  }

  seedInitialPackets() {
    const protocols = ['TCP', 'UDP', 'DNS', 'HTTP', 'ICMP'];
    const now = Date.now();
    for (let i = 0; i < 12; i++) {
      const proto = protocols[i % protocols.length];
      this.recordPacket({
        id: `pkt_${now - (12 - i) * 500}_${i}`,
        protocol: proto,
        src: i % 2 === 0 ? '192.168.1.150' : '1.1.1.1',
        dst: i % 2 === 0 ? '1.1.1.1' : '192.168.1.150',
        port: proto === 'HTTP' ? 80 : (proto === 'DNS' ? 53 : (proto === 'TCP' ? 443 : 0)),
        size: Math.floor(64 + Math.random() * 1400),
        timestamp: now - (12 - i) * 500,
        info: proto === 'DNS' ? 'Standard query A store.sis-os.org' : `${proto} Transmission`
      });
    }
  }

  getInterfaces() {
    return this.interfaces;
  }

  getInterfaceByName(name) {
    return this.interfaces.find(i => i.name === name) || null;
  }

  setInterfaceStatus(name, status) {
    const iface = this.getInterfaceByName(name);
    if (!iface) throw new Error(`Interface ${name} not found`);
    iface.status = status === 'up' ? 'up' : 'down';
    logger.info('Network interface status changed', { name, status: iface.status });
    eventBus.emit('network:interface_changed', { name, status: iface.status });
    this.notify();
    return iface;
  }

  resolveDns(hostname) {
    if (!hostname) return null;
    const clean = hostname.trim().toLowerCase();
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(clean)) {
      return clean; // Already IP
    }
    if (this.dnsTable.has(clean)) {
      return this.dnsTable.get(clean);
    }
    // Pseudo-deterministic fallback resolution
    let hash = 0;
    for (let i = 0; i < clean.length; i++) {
      hash = ((hash << 5) - hash) + clean.charCodeAt(i);
      hash |= 0;
    }
    const ip = `198.51.100.${Math.abs(hash) % 250 + 1}`;
    this.dnsTable.set(clean, ip);
    return ip;
  }

  addDnsRecord(hostname, ip) {
    if (!hostname || !ip) throw new Error('Hostname and IP required');
    this.dnsTable.set(hostname.trim().toLowerCase(), ip.trim());
    this.notify();
  }

  async ping(target, count = 4) {
    const ip = this.resolveDns(target) || target;
    const results = [];
    let sent = 0;
    let received = 0;
    let totalLatency = 0;

    for (let seq = 1; seq <= count; seq++) {
      sent++;
      // Check if external interface is down
      const eth0 = this.getInterfaceByName('eth0');
      const wlan0 = this.getInterfaceByName('wlan0');
      const isOnline = (eth0 && eth0.status === 'up') || (wlan0 && wlan0.status === 'up') || ip === '127.0.0.1';

      if (!isOnline) {
        results.push({
          seq,
          host: target,
          ip,
          bytes: 64,
          ttl: 0,
          timeMs: null,
          status: 'Network Unreachable'
        });
        continue;
      }

      // Simulated latency with small realistic jitter
      const baseLatency = ip === '127.0.0.1' ? 0.3 : 14;
      const jitter = Math.random() * 8;
      const latency = Number((baseLatency + jitter).toFixed(2));
      totalLatency += latency;
      received++;

      const pkt = {
        seq,
        host: target,
        ip,
        bytes: 64,
        ttl: 64,
        timeMs: latency,
        status: 'Echo Reply (Success)'
      };
      results.push(pkt);

      this.recordPacket({
        id: `icmp_${Date.now()}_${seq}`,
        protocol: 'ICMP',
        src: '192.168.1.150',
        dst: ip,
        port: 0,
        size: 64,
        timestamp: Date.now(),
        info: `ICMP Echo Request/Reply seq=${seq} time=${latency}ms`
      });
    }

    const avg = received > 0 ? Number((totalLatency / received).toFixed(2)) : null;
    return {
      target,
      ip,
      sent,
      received,
      packetLossPercent: Math.round(((sent - received) / sent) * 100),
      avgLatencyMs: avg,
      pings: results
    };
  }

  recordPacket(packet) {
    this.packetHistory.unshift(packet);
    if (this.packetHistory.length > MAX_PACKET_HISTORY) {
      this.packetHistory.pop();
    }
    eventBus.emit('network:packet', packet);
    this.notify();
    return packet;
  }

  getPacketHistory(limit = 50) {
    return this.packetHistory.slice(0, limit);
  }

  clearPacketHistory() {
    this.packetHistory = [];
    this.notify();
  }

  startPacketSniffer(intervalMs = 1200) {
    if (this.packetInterval) return;
    this.isSniffing = true;
    this.packetInterval = setInterval(() => {
      const protocols = ['TCP', 'UDP', 'HTTP', 'DNS'];
      const proto = protocols[Math.floor(Math.random() * protocols.length)];
      const ports = { TCP: 443, UDP: 8888, HTTP: 80, DNS: 53 };
      this.recordPacket({
        id: `pkt_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
        protocol: proto,
        src: '192.168.1.150',
        dst: `104.21.${Math.floor(Math.random() * 50)}.${Math.floor(Math.random() * 200)}`,
        port: ports[proto] || 80,
        size: Math.floor(80 + Math.random() * 1200),
        timestamp: Date.now(),
        info: `${proto} Background Telemetry Stream`
      });
    }, intervalMs);

    if (this.packetInterval?.unref) {
      this.packetInterval.unref();
    }
  }

  stopPacketSniffer() {
    if (this.packetInterval) {
      clearInterval(this.packetInterval);
      this.packetInterval = null;
    }
    this.isSniffing = false;
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify() {
    const data = {
      interfaces: this.getInterfaces(),
      packets: this.getPacketHistory(),
      isSniffing: this.isSniffing
    };
    this.listeners.forEach(cb => {
      try { cb(data); } catch (_) {}
    });
  }
}

export const virtualNetworkService = new VirtualNetworkService();
export default virtualNetworkService;
