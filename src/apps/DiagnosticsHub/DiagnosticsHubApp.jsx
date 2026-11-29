import React, { useState } from 'react';
import { telemetryService } from '../../services/telemetryService.js';
import { notificationService } from '../../services/notificationService.js';
import { Stethoscope, RefreshCw, Download, ShieldCheck, Server, Container, Boxes, Users, BadgeCheck } from 'lucide-react';

export const DiagnosticsHubApp = () => {
  const [snapshot, setSnapshot] = useState(() => telemetryService.collectSnapshot());
  const [lastExport, setLastExport] = useState(null);

  const handleRefresh = () => {
    setSnapshot(telemetryService.collectSnapshot());
  };

  const handleExport = async () => {
    try {
      const res = await telemetryService.exportDiagnosticBundle();
      setLastExport(res.filePath);
      notificationService.notify({
        title: 'Diagnostics Exported',
        message: `Saved bundle to ${res.filePath}`,
        type: 'success'
      });
    } catch (err) {
      notificationService.notify({ title: 'Export Error', message: err.message, type: 'error' });
    }
  };

  const s = snapshot.subsystems;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#0a0d14', color: '#f3f4f6', fontFamily: 'var(--font-sans, sans-serif)' }}>
      <div style={{ padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)', background: 'rgba(15, 23, 42, 0.6)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Stethoscope size={20} color="#10b981" />
          <span style={{ fontWeight: 600, fontSize: '15px' }}>System Telemetry & Diagnostics Hub</span>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={handleRefresh} style={{ padding: '6px 12px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', color: '#cbd5e1', fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <RefreshCw size={13} /> Refresh
          </button>
          <button onClick={handleExport} style={{ padding: '6px 12px', background: '#10b981', border: 'none', borderRadius: '6px', color: '#000', fontWeight: 600, fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Download size={13} /> Export Bundle
          </button>
        </div>
      </div>

      <div style={{ padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.25)', borderRadius: '10px', padding: '18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: '12px', color: '#86efac', fontWeight: 600 }}>OS READINESS & HEALTH SCORE</div>
            <div style={{ fontSize: '13px', color: '#cbd5e1', marginTop: '4px' }}>Sampled at {new Date(snapshot.generatedAt).toLocaleString()}</div>
            {lastExport && <div style={{ fontSize: '11px', color: '#38bdf8', marginTop: '4px', fontFamily: 'monospace' }}>Last export: {lastExport}</div>}
          </div>
          <div style={{ fontSize: '36px', fontWeight: 800, color: '#10b981' }}>{snapshot.readinessScore}/100</div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
          <div style={{ background: 'rgba(15,23,42,0.6)', padding: '14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#38bdf8', fontSize: '13px', fontWeight: 600 }}><Server size={15} /> Systemd Units</div>
            <div style={{ fontSize: '20px', fontWeight: 700, marginTop: '6px' }}>{s.systemd.activeUnits} / {s.systemd.totalUnits} active</div>
          </div>
          <div style={{ background: 'rgba(15,23,42,0.6)', padding: '14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#10b981', fontSize: '13px', fontWeight: 600 }}><ShieldCheck size={15} /> Firewall Engine</div>
            <div style={{ fontSize: '20px', fontWeight: 700, marginTop: '6px' }}>{s.firewall.enabled ? 'ACTIVE' : 'DISABLED'} ({s.firewall.rulesCount} rules)</div>
          </div>
          <div style={{ background: 'rgba(15,23,42,0.6)', padding: '14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#0ea5e9', fontSize: '13px', fontWeight: 600 }}><Container size={15} /> Containers</div>
            <div style={{ fontSize: '20px', fontWeight: 700, marginTop: '6px' }}>{s.containers.running} / {s.containers.total} running</div>
          </div>
          <div style={{ background: 'rgba(15,23,42,0.6)', padding: '14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#06b6d4', fontSize: '13px', fontWeight: 600 }}><Boxes size={15} /> Packages (SPM)</div>
            <div style={{ fontSize: '20px', fontWeight: 700, marginTop: '6px' }}>{s.packages.installedCount} installed</div>
          </div>
          <div style={{ background: 'rgba(15,23,42,0.6)', padding: '14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#818cf8', fontSize: '13px', fontWeight: 600 }}><Users size={15} /> Active Session</div>
            <div style={{ fontSize: '20px', fontWeight: 700, marginTop: '6px' }}>@{s.users.activeUser} ({s.users.totalAccounts} accts)</div>
          </div>
          <div style={{ background: 'rgba(15,23,42,0.6)', padding: '14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#10b981', fontSize: '13px', fontWeight: 600 }}><BadgeCheck size={15} /> TLS Trust Store</div>
            <div style={{ fontSize: '20px', fontWeight: 700, marginTop: '6px' }}>{s.certificates.valid} / {s.certificates.total} valid</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DiagnosticsHubApp;
