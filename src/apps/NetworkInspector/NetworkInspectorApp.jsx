import React, { useState, useEffect } from 'react';
import { virtualNetworkService } from '../../services/virtualNetworkService.js';
import {
  Wifi,
  Activity,
  Globe,
  RefreshCw,
  Radio,
  CheckCircle2,
  XCircle,
  Play,
  Square,
  Trash2,
  Search,
  Layers,
  ArrowDownUp,
  Cpu
} from 'lucide-react';

const PROTO_COLORS = {
  TCP: '#00f2fe',
  UDP: '#f59e0b',
  ICMP: '#10b981',
  DNS: '#8b5cf6',
  HTTP: '#ec4899'
};

export const NetworkInspectorApp = () => {
  const [activeTab, setActiveTab] = useState('adapters'); // 'adapters' | 'sniffer' | 'ping'
  const [interfaces, setInterfaces] = useState(() => virtualNetworkService.getInterfaces());
  const [packets, setPackets] = useState(() => virtualNetworkService.getPacketHistory());
  const [isSniffing, setIsSniffing] = useState(false);
  const [protoFilter, setProtoFilter] = useState('ALL');

  // Ping & DNS State
  const [targetHost, setTargetHost] = useState('store.sis-os.org');
  const [pingReport, setPingReport] = useState(null);
  const [isPinging, setIsPinging] = useState(false);
  const [dnsResult, setDnsResult] = useState(null);

  useEffect(() => {
    const unsub = virtualNetworkService.subscribe(data => {
      setInterfaces([...data.interfaces]);
      setPackets([...data.packets]);
      setIsSniffing(data.isSniffing);
    });
    return unsub;
  }, []);

  const handleToggleInterface = (name, currentStatus) => {
    const next = currentStatus === 'up' ? 'down' : 'up';
    virtualNetworkService.setInterfaceStatus(name, next);
  };

  const toggleSniffer = () => {
    if (isSniffing) {
      virtualNetworkService.stopPacketSniffer();
    } else {
      virtualNetworkService.startPacketSniffer(1000);
    }
  };

  const handleClearPackets = () => {
    virtualNetworkService.clearPacketHistory();
  };

  const handleRunPing = async () => {
    if (!targetHost.trim()) return;
    setIsPinging(true);
    setPingReport(null);
    try {
      const res = await virtualNetworkService.ping(targetHost.trim(), 4);
      setPingReport(res);
    } finally {
      setIsPinging(false);
    }
  };

  const handleResolveDns = () => {
    if (!targetHost.trim()) return;
    const resolved = virtualNetworkService.resolveDns(targetHost.trim());
    setDnsResult({ host: targetHost.trim(), ip: resolved });
  };

  const filteredPackets = protoFilter === 'ALL'
    ? packets
    : packets.filter(p => p.protocol === protoFilter);

  const activeInterfacesCount = interfaces.filter(i => i.status === 'up').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#070a12', color: 'var(--text-main)' }}>
      {/* Top Header Card */}
      <div
        style={{
          padding: '12px 16px',
          background: 'rgba(255, 255, 255, 0.03)',
          borderBottom: '1px solid var(--glass-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: '8px',
              background: activeInterfacesCount > 0 ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Wifi size={20} color={activeInterfacesCount > 0 ? '#10b981' : '#ef4444'} />
          </div>
          <div>
            <div style={{ fontSize: '14px', fontWeight: 'bold' }}>
              {activeInterfacesCount > 0 ? 'Virtual Network Gateway Active' : 'All Interfaces Offline'}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
              {activeInterfacesCount} of {interfaces.length} network adapters online
            </div>
          </div>
        </div>

        {/* Tab Selector */}
        <div style={{ display: 'flex', gap: '6px', background: 'rgba(0,0,0,0.3)', padding: '3px', borderRadius: 'var(--radius-md)' }}>
          <button
            onClick={() => setActiveTab('adapters')}
            style={{
              padding: '5px 12px',
              borderRadius: 'var(--radius-sm)',
              background: activeTab === 'adapters' ? 'var(--accent-color)' : 'transparent',
              color: activeTab === 'adapters' ? '#000' : 'var(--text-muted)',
              border: 'none',
              fontWeight: '600',
              fontSize: '12px',
              cursor: 'pointer'
            }}
          >
            Adapters
          </button>
          <button
            onClick={() => setActiveTab('sniffer')}
            style={{
              padding: '5px 12px',
              borderRadius: 'var(--radius-sm)',
              background: activeTab === 'sniffer' ? 'var(--accent-color)' : 'transparent',
              color: activeTab === 'sniffer' ? '#000' : 'var(--text-muted)',
              border: 'none',
              fontWeight: '600',
              fontSize: '12px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            Packet Sniffer {isSniffing && <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#ef4444', display: 'inline-block' }} />}
          </button>
          <button
            onClick={() => setActiveTab('ping')}
            style={{
              padding: '5px 12px',
              borderRadius: 'var(--radius-sm)',
              background: activeTab === 'ping' ? 'var(--accent-color)' : 'transparent',
              color: activeTab === 'ping' ? '#000' : 'var(--text-muted)',
              border: 'none',
              fontWeight: '600',
              fontSize: '12px',
              cursor: 'pointer'
            }}
          >
            Diagnostics & DNS
          </button>
        </div>
      </div>

      {/* Main Content Body */}
      <div style={{ flex: 1, padding: '16px', overflowY: 'auto' }}>
        {activeTab === 'adapters' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
            {interfaces.map((iface) => (
              <div
                key={iface.name}
                style={{
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid var(--glass-border)',
                  borderRadius: 'var(--radius-md)',
                  padding: '14px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '15px', fontWeight: 'bold', color: 'var(--accent-color)' }}>
                      {iface.name}
                    </span>
                    <span style={{ fontSize: '10px', textTransform: 'uppercase', padding: '2px 6px', borderRadius: '4px', background: 'rgba(255,255,255,0.06)' }}>
                      {iface.type}
                    </span>
                  </div>

                  <button
                    onClick={() => handleToggleInterface(iface.name, iface.status)}
                    style={{
                      padding: '3px 8px',
                      borderRadius: 'var(--radius-sm)',
                      background: iface.status === 'up' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                      border: `1px solid ${iface.status === 'up' ? '#10b981' : '#ef4444'}`,
                      color: iface.status === 'up' ? '#10b981' : '#ef4444',
                      fontSize: '11px',
                      fontWeight: 'bold',
                      cursor: 'pointer'
                    }}
                  >
                    {iface.status.toUpperCase()}
                  </button>
                </div>

                <div style={{ fontSize: '12px', display: 'flex', flexDirection: 'column', gap: '4px', fontFamily: 'var(--font-mono)' }}>
                  <div>IP: <span style={{ color: 'var(--text-main)' }}>{iface.ip}</span></div>
                  <div>Mask: <span style={{ color: 'var(--text-muted)' }}>{iface.netmask}</span></div>
                  <div>MAC: <span style={{ color: 'var(--text-muted)' }}>{iface.mac}</span></div>
                  {iface.gateway && <div>GW: <span style={{ color: 'var(--text-muted)' }}>{iface.gateway}</span></div>}
                  {iface.ssid && <div>SSID: <span style={{ color: '#00f2fe' }}>{iface.ssid} ({iface.signalStrength} dBm)</span></div>}
                </div>

                <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '6px', display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-muted)' }}>
                  <span>RX: {(iface.rxBytes / (1024 * 1024)).toFixed(1)} MB</span>
                  <span>TX: {(iface.txBytes / (1024 * 1024)).toFixed(1)} MB</span>
                  <span>MTU: {iface.mtu}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'sniffer' && (
          <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '10px' }}>
            {/* Sniffer Controls */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  onClick={toggleSniffer}
                  style={{
                    padding: '6px 14px',
                    borderRadius: 'var(--radius-sm)',
                    background: isSniffing ? '#ef4444' : '#10b981',
                    color: '#fff',
                    fontWeight: 'bold',
                    fontSize: '12px',
                    border: 'none',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  {isSniffing ? <Square size={13} /> : <Play size={13} />}
                  {isSniffing ? 'Pause Sniffer' : 'Capture Packets'}
                </button>
                <button
                  onClick={handleClearPackets}
                  style={{
                    padding: '6px 12px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'rgba(255,255,255,0.08)',
                    border: '1px solid var(--glass-border)',
                    color: 'var(--text-main)',
                    fontSize: '12px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <Trash2 size={13} /> Clear
                </button>
              </div>

              {/* Protocol Filter */}
              <div style={{ display: 'flex', gap: '4px', fontSize: '11px' }}>
                {['ALL', 'TCP', 'UDP', 'ICMP', 'DNS', 'HTTP'].map(p => (
                  <button
                    key={p}
                    onClick={() => setProtoFilter(p)}
                    style={{
                      padding: '3px 8px',
                      borderRadius: '4px',
                      background: protoFilter === p ? 'var(--accent-color)' : 'rgba(255,255,255,0.06)',
                      color: protoFilter === p ? '#000' : 'var(--text-muted)',
                      border: 'none',
                      fontWeight: 'bold',
                      cursor: 'pointer'
                    }}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            {/* Packet Table */}
            <div
              style={{
                flex: 1,
                background: 'rgba(0,0,0,0.4)',
                border: '1px solid var(--glass-border)',
                borderRadius: 'var(--radius-md)',
                overflowY: 'auto',
                fontFamily: 'var(--font-mono)',
                fontSize: '11px'
              }}
            >
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)', borderBottom: '1px solid var(--glass-border)' }}>
                    <th style={{ padding: '8px' }}>Proto</th>
                    <th style={{ padding: '8px' }}>Source</th>
                    <th style={{ padding: '8px' }}>Destination</th>
                    <th style={{ padding: '8px' }}>Port</th>
                    <th style={{ padding: '8px' }}>Size</th>
                    <th style={{ padding: '8px' }}>Info</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPackets.map(pkt => (
                    <tr key={pkt.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                      <td style={{ padding: '6px 8px' }}>
                        <span style={{ padding: '2px 6px', borderRadius: '3px', background: `${PROTO_COLORS[pkt.protocol] || '#888'}22`, color: PROTO_COLORS[pkt.protocol] || '#fff', fontWeight: 'bold' }}>
                          {pkt.protocol}
                        </span>
                      </td>
                      <td style={{ padding: '6px 8px' }}>{pkt.src}</td>
                      <td style={{ padding: '6px 8px' }}>{pkt.dst}</td>
                      <td style={{ padding: '6px 8px' }}>{pkt.port || '-'}</td>
                      <td style={{ padding: '6px 8px' }}>{pkt.size} B</td>
                      <td style={{ padding: '6px 8px', color: 'var(--text-muted)' }}>{pkt.info}</td>
                    </tr>
                  ))}
                  {filteredPackets.length === 0 && (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                        No packets captured. Click "Capture Packets" to begin live sniffing.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'ping' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <input
                type="text"
                value={targetHost}
                onChange={e => setTargetHost(e.target.value)}
                placeholder="Domain or IP address (e.g. store.sis-os.org, 1.1.1.1)"
                style={{
                  flex: 1,
                  minWidth: '220px',
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid var(--glass-border)',
                  color: 'var(--text-main)',
                  fontSize: '12px',
                  outline: 'none',
                  fontFamily: 'var(--font-mono)'
                }}
              />
              <button
                onClick={handleRunPing}
                disabled={isPinging}
                style={{
                  padding: '8px 16px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--accent-color)',
                  color: '#000',
                  fontWeight: 'bold',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '12px'
                }}
              >
                {isPinging ? 'Pinging...' : 'Send ICMP Ping'}
              </button>
              <button
                onClick={handleResolveDns}
                style={{
                  padding: '8px 16px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid var(--glass-border)',
                  color: 'var(--text-main)',
                  fontWeight: 'bold',
                  fontSize: '12px',
                  cursor: 'pointer'
                }}
              >
                Resolve DNS
              </button>
            </div>

            {dnsResult && (
              <div style={{ background: 'rgba(139, 92, 246, 0.15)', border: '1px solid #8b5cf6', borderRadius: 'var(--radius-sm)', padding: '10px 14px', fontSize: '12px', fontFamily: 'var(--font-mono)' }}>
                DNS A-Record: <strong>{dnsResult.host}</strong> &rarr; <span style={{ color: '#00f2fe' }}>{dnsResult.ip}</span>
              </div>
            )}

            {pingReport && (
              <div style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)', padding: '14px', display: 'flex', flexDirection: 'column', gap: '8px', fontFamily: 'var(--font-mono)', fontSize: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--glass-border)', paddingBottom: '6px' }}>
                  <span>Target: {pingReport.target} ({pingReport.ip})</span>
                  <span>Loss: {pingReport.packetLossPercent}%</span>
                  <span>Avg Latency: {pingReport.avgLatencyMs ? `${pingReport.avgLatencyMs} ms` : 'N/A'}</span>
                </div>
                {pingReport.pings.map(p => (
                  <div key={p.seq} style={{ color: p.timeMs ? '#10b981' : '#ef4444' }}>
                    Reply from {p.ip}: seq={p.seq} time={p.timeMs ? `${p.timeMs}ms` : 'timeout'} [{p.status}]
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default NetworkInspectorApp;
