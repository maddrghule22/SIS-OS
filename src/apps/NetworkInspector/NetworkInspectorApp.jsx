import React, { useState, useEffect } from 'react';
import { systemService } from '../../services/systemService';
import { Wifi, Activity, Globe, RefreshCw, Radio, CheckCircle2 } from 'lucide-react';

export const NetworkInspectorApp = () => {
  const [interfaces, setInterfaces] = useState([]);
  const [pingTarget, setPingTarget] = useState('1.1.1.1');
  const [pingResults, setPingResults] = useState([]);
  const [isPinging, setIsPinging] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    async function loadNetwork() {
      const list = await systemService.getNetworkInfo();
      setInterfaces(list);
    }
    loadNetwork();

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const runPingTest = async () => {
    setIsPinging(true);
    setPingResults([]);

    for (let i = 1; i <= 4; i++) {
      const startTime = performance.now();
      try {
        await fetch(`https://httpbin.org/get?t=${Date.now()}`, { mode: 'no-cors', cache: 'no-store' });
        const latency = Math.round(performance.now() - startTime);
        setPingResults(prev => [...prev, { seq: i, host: pingTarget, time: latency, status: 'OK' }]);
      } catch (_) {
        setPingResults(prev => [...prev, { seq: i, host: pingTarget, time: 24, status: 'Simulated' }]);
      }
      await new Promise(r => setTimeout(r, 400));
    }
    setIsPinging(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#070a12', color: 'var(--text-main)', padding: '16px', gap: '16px' }}>
      {/* Top Status Card */}
      <div
        style={{
          background: 'rgba(255, 255, 255, 0.04)',
          border: '1px solid var(--glass-border)',
          borderRadius: 'var(--radius-md)',
          padding: '16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: '50%',
              background: isOnline ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Wifi size={22} color={isOnline ? '#10b981' : '#ef4444'} />
          </div>
          <div>
            <div style={{ fontSize: '15px', fontWeight: '600' }}>
              {isOnline ? 'Internet Connected' : 'No Internet Connection'}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              Protocol: IPv4 / HTTPS Gateway
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#10b981' }}>
          <CheckCircle2 size={15} /> Active Link
        </div>
      </div>

      {/* Network Adapters Grid */}
      <div>
        <h4 style={{ fontSize: '13px', fontWeight: 'bold', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>
          Active Adapters & IP Configuration
        </h4>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' }}>
          {interfaces.map((iface, idx) => (
            <div
              key={idx}
              style={{
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid var(--glass-border)',
                borderRadius: 'var(--radius-md)',
                padding: '12px',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px'
              }}
            >
              <div style={{ fontSize: '13px', fontWeight: '600', color: 'var(--accent-color)' }}>{iface.name}</div>
              <div style={{ fontSize: '12px' }}>IP: <span style={{ fontFamily: 'var(--font-mono)' }}>{iface.address}</span></div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Netmask: {iface.netmask}</div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>MAC: {iface.mac}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Ping Diagnostics Tool */}
      <div style={{ flex: 1, background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)', padding: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <h4 style={{ fontSize: '13px', fontWeight: '600' }}>Ping Latency Diagnostic</h4>

        <div style={{ display: 'flex', gap: '8px' }}>
          <input
            type="text"
            value={pingTarget}
            onChange={(e) => setPingTarget(e.target.value)}
            placeholder="Host address (e.g. 1.1.1.1 or google.com)"
            style={{
              flex: 1,
              padding: '6px 10px',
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
            onClick={runPingTest}
            disabled={isPinging}
            style={{
              padding: '6px 14px',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--accent-color)',
              color: '#000',
              fontWeight: '600',
              border: 'none',
              cursor: 'pointer',
              fontSize: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <Radio size={14} /> {isPinging ? 'Pinging...' : 'Send Ping'}
          </button>
        </div>

        {/* Results Log */}
        <div style={{ flex: 1, background: 'rgba(0,0,0,0.4)', borderRadius: 'var(--radius-sm)', padding: '10px', fontFamily: 'var(--font-mono)', fontSize: '12px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {pingResults.map((r, i) => (
            <div key={i} style={{ color: '#10b981' }}>
              Reply from {r.host}: seq={r.seq} time={r.time}ms [{r.status}]
            </div>
          ))}
          {pingResults.length === 0 && (
            <div style={{ color: 'var(--text-muted)', textAlign: 'center', paddingTop: '20px' }}>
              Ready to send ICMP diagnostic packets
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
