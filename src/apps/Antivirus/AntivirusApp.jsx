import React, { useState, useEffect } from 'react';
import { antivirusService } from '../../services/antivirusService.js';
import { notificationService } from '../../services/notificationService.js';
import { ShieldCheck, ShieldAlert, Search, Trash2, RotateCcw, Plus, CheckCircle2, Lock } from 'lucide-react';

export const AntivirusApp = () => {
  const [status, setStatus] = useState(() => antivirusService.getStatus());
  const [quarantine, setQuarantine] = useState(() => antivirusService.getQuarantine());
  const [exclusions, setExclusions] = useState(() => antivirusService.getExclusions());
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'quarantine' | 'exclusions'
  const [scanning, setScanning] = useState(false);
  const [newExclPath, setNewExclPath] = useState('');

  useEffect(() => {
    return antivirusService.subscribe((state) => {
      setStatus(state.status);
      setQuarantine(state.quarantine);
      setExclusions(state.exclusions);
    });
  }, []);

  const handleScan = async (type) => {
    setScanning(true);
    try {
      const res = await antivirusService.runScan(type);
      notificationService.notify({
        title: res.clean ? 'System Clean' : 'Threats Quarantined',
        message: `Scanned ${res.scannedFiles} file(s), ${res.threatsFound} threat(s) found.`,
        type: res.clean ? 'success' : 'warning'
      });
    } catch (err) {
      notificationService.notify({ title: 'Scan Error', message: err.message, type: 'error' });
    } finally {
      setScanning(false);
    }
  };

  const handleAddExclusion = () => {
    if (!newExclPath.trim()) return;
    try {
      antivirusService.addExclusion(newExclPath.trim(), 'Manual AV Compatibility Exclusion');
      setNewExclPath('');
    } catch (err) {
      notificationService.notify({ title: 'Exclusion Error', message: err.message, type: 'error' });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#0b101b', color: '#f3f4f6', fontFamily: 'var(--font-sans, sans-serif)' }}>
      {/* Header */}
      <div style={{ padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)', background: 'rgba(15,23,42,0.65)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {status.realTimeProtection ? <ShieldCheck size={22} color="#28c840" /> : <ShieldAlert size={22} color="#ff5f57" />}
          <div>
            <div style={{ fontWeight: 600, fontSize: '15px' }}>SIS Defender & XProtect</div>
            <div style={{ fontSize: '11px', color: '#94a3b8' }}>Definitions v{status.definitionsVersion} • Antivirus Compatibility Engine</div>
          </div>
        </div>
        <button
          onClick={() => antivirusService.toggleRealTimeProtection()}
          style={{
            padding: '6px 14px',
            borderRadius: '8px',
            border: `1px solid ${status.realTimeProtection ? '#28c840' : '#ff5f57'}`,
            background: status.realTimeProtection ? 'rgba(40,200,64,0.15)' : 'rgba(255,95,87,0.15)',
            color: status.realTimeProtection ? '#86efac' : '#fca5a5',
            fontWeight: 600,
            fontSize: '12px',
            cursor: 'pointer'
          }}
        >
          {status.realTimeProtection ? 'Real-Time Shield: ON' : 'Real-Time Shield: OFF'}
        </button>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '8px', padding: '10px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        {[
          { id: 'overview', label: 'Protection & Scan' },
          { id: 'exclusions', label: `AV Compatibility Allowlist (${exclusions.length})` },
          { id: 'quarantine', label: `Quarantine (${quarantine.length})` }
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            style={{
              padding: '5px 12px',
              borderRadius: '6px',
              border: 'none',
              background: activeTab === t.id ? 'rgba(255,255,255,0.14)' : 'transparent',
              color: activeTab === t.id ? '#fff' : '#94a3b8',
              fontWeight: activeTab === t.id ? 600 : 400,
              fontSize: '12px',
              cursor: 'pointer'
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div style={{ flex: 1, padding: '20px', overflowY: 'auto' }}>
        {activeTab === 'overview' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ background: 'rgba(40,200,64,0.08)', border: '1px solid rgba(40,200,64,0.25)', borderRadius: '12px', padding: '18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '16px', fontWeight: 600, color: '#fff' }}>
                  {status.realTimeProtection ? 'Endpoint Protection Active' : 'Real-Time Protection Paused'}
                </div>
                <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>
                  {status.lastScanAt
                    ? `Last ${status.lastScanType} scan: ${status.lastScanResult?.scannedFiles} files, ${status.lastScanResult?.threatsFound} threats (${new Date(status.lastScanAt).toLocaleTimeString()})`
                    : 'No scan run in current session yet.'}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={() => handleScan('quick')} disabled={scanning} style={{ padding: '8px 14px', background: '#0ea5e9', border: 'none', borderRadius: '8px', color: '#000', fontWeight: 600, fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Search size={14} /> {scanning ? 'Scanning...' : 'Quick Scan'}
                </button>
                <button onClick={() => handleScan('full')} disabled={scanning} style={{ padding: '8px 14px', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '8px', color: '#fff', fontWeight: 600, fontSize: '12px', cursor: 'pointer' }}>
                  Full Scan
                </button>
              </div>
            </div>

            <div style={{ background: 'rgba(15,23,42,0.5)', borderRadius: '10px', padding: '16px', border: '1px solid rgba(255,255,255,0.06)', fontSize: '12px', color: '#cbd5e1', lineHeight: '1.6' }}>
              <div style={{ fontWeight: 600, color: '#fff', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Lock size={14} color="#38bdf8" /> Windows Defender & macOS XProtect Compatibility
              </div>
              SIS OS Electron IPC runs with strict Context Isolation, Sandbox Enforcement, Content Security Policy (CSP), and zero dynamic <code>eval()</code> calls so host antivirus engines verify SIS OS and its WebAssembly runtimes without false-positive flags.
            </div>
          </div>
        )}

        {activeTab === 'exclusions' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="text"
                value={newExclPath}
                onChange={e => setNewExclPath(e.target.value)}
                placeholder="Path to whitelist (e.g. /home/user/custom.wasm)"
                style={{ flex: 1, padding: '8px 10px', background: '#05070d', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
              />
              <button onClick={handleAddExclusion} style={{ padding: '8px 14px', background: '#28c840', border: 'none', borderRadius: '8px', color: '#000', fontWeight: 600, fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Plus size={14} /> Add Exclusion
              </button>
            </div>
            {exclusions.map(ex => (
              <div key={ex.path} style={{ padding: '10px 14px', borderRadius: '8px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontFamily: 'monospace', fontSize: '12px', color: '#38bdf8' }}>{ex.path}</div>
                  <div style={{ fontSize: '11px', color: '#94a3b8' }}>{ex.reason}</div>
                </div>
                <button onClick={() => antivirusService.removeExclusion(ex.path)} style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer' }}><Trash2 size={14} /></button>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'quarantine' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {quarantine.length === 0 ? (
              <div style={{ textAlign: 'center', color: '#64748b', marginTop: '36px', fontSize: '13px' }}>
                <CheckCircle2 size={32} color="#28c840" style={{ marginBottom: '8px' }} />
                <div>Quarantine vault is empty. No active threats.</div>
              </div>
            ) : (
              quarantine.map(q => (
                <div key={q.id} style={{ padding: '12px 14px', borderRadius: '8px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '13px', color: '#fca5a5' }}>{q.threatName}</div>
                    <div style={{ fontSize: '11px', fontFamily: 'monospace', color: '#cbd5e1' }}>{q.originalPath}</div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button onClick={() => antivirusService.restoreFromQuarantine(q.id)} style={{ padding: '4px 10px', background: 'rgba(255,255,255,0.08)', border: 'none', borderRadius: '6px', color: '#fff', fontSize: '11px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <RotateCcw size={12} /> Restore
                    </button>
                    <button onClick={() => antivirusService.deleteQuarantined(q.id)} style={{ padding: '4px 10px', background: 'rgba(239,68,68,0.2)', border: 'none', borderRadius: '6px', color: '#fca5a5', fontSize: '11px', cursor: 'pointer' }}>
                      Purge
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AntivirusApp;
