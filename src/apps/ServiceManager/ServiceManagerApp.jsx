import React, { useState, useEffect } from 'react';
import { systemdService } from '../../services/systemdService.js';
import { notificationService } from '../../services/notificationService.js';
import { Server, Play, Square, RotateCw, CheckCircle2, XCircle } from 'lucide-react';

export const ServiceManagerApp = () => {
  const [units, setUnits] = useState(() => systemdService.listUnits());
  const [selectedUnitName, setSelectedUnitName] = useState('journald.service');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    return systemdService.subscribe((updated) => setUnits(updated));
  }, []);

  const filtered = units.filter(u => {
    if (filter === 'active') return u.activeState === 'active';
    if (filter === 'inactive') return u.activeState !== 'active';
    return true;
  });

  const selected = units.find(u => u.unit === selectedUnitName) || filtered[0] || null;

  const runAction = (fn, unitName, label) => {
    try {
      fn(unitName);
      notificationService.notify({ title: 'Service Manager', message: `${label}: ${unitName}`, type: 'info' });
    } catch (err) {
      notificationService.notify({ title: 'Systemd Error', message: err.message, type: 'error' });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#0a0d14', color: '#f3f4f6', fontFamily: 'var(--font-sans, sans-serif)' }}>
      <div style={{ padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)', background: 'rgba(15, 23, 42, 0.6)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Server size={20} color="#38bdf8" />
          <span style={{ fontWeight: 600, fontSize: '15px' }}>Systemd Service & Daemon Manager</span>
        </div>
        <div style={{ display: 'flex', gap: '6px' }}>
          {['all', 'active', 'inactive'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                padding: '4px 10px',
                borderRadius: '4px',
                border: 'none',
                background: filter === f ? 'var(--accent-color, #00f2fe)' : 'rgba(255,255,255,0.06)',
                color: filter === f ? '#000' : '#94a3b8',
                fontWeight: 600,
                fontSize: '11px',
                textTransform: 'capitalize',
                cursor: 'pointer'
              }}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        <div style={{ width: '380px', borderRight: '1px solid rgba(255,255,255,0.08)', overflowY: 'auto', padding: '10px' }}>
          {filtered.map(u => {
            const isSel = selected?.unit === u.unit;
            const isAct = u.activeState === 'active';
            return (
              <div
                key={u.unit}
                onClick={() => setSelectedUnitName(u.unit)}
                style={{
                  padding: '10px 12px',
                  borderRadius: '6px',
                  marginBottom: '6px',
                  cursor: 'pointer',
                  background: isSel ? 'rgba(56, 189, 248, 0.12)' : 'rgba(255,255,255,0.02)',
                  border: isSel ? '1px solid rgba(56, 189, 248, 0.3)' : '1px solid rgba(255,255,255,0.05)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 600, fontSize: '13px', fontFamily: 'monospace' }}>{u.unit}</span>
                  <span style={{ fontSize: '10px', fontWeight: 700, padding: '2px 6px', borderRadius: '4px', background: isAct ? 'rgba(16,185,129,0.15)' : 'rgba(148,163,184,0.15)', color: isAct ? '#10b981' : '#94a3b8' }}>
                    {u.subState.toUpperCase()}
                  </span>
                </div>
                <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>{u.description}</div>
              </div>
            );
          })}
        </div>

        <div style={{ flex: 1, padding: '20px', overflowY: 'auto' }}>
          {selected && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: '18px', fontFamily: 'monospace' }}>{selected.unit}</h2>
                  <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>{selected.description}</div>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {selected.activeState === 'active' ? (
                    <button onClick={() => runAction((n) => systemdService.stopUnit(n), selected.unit, 'Stopped')} style={{ padding: '6px 12px', background: 'rgba(239,68,68,0.2)', border: '1px solid #ef4444', color: '#fca5a5', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Square size={13} /> Stop
                    </button>
                  ) : (
                    <button onClick={() => runAction((n) => systemdService.startUnit(n), selected.unit, 'Started')} style={{ padding: '6px 12px', background: 'rgba(16,185,129,0.2)', border: '1px solid #10b981', color: '#86efac', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Play size={13} /> Start
                    </button>
                  )}
                  <button onClick={() => runAction((n) => systemdService.restartUnit(n), selected.unit, 'Restarted')} style={{ padding: '6px 12px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <RotateCw size={13} /> Restart
                  </button>
                  <button
                    onClick={() => runAction((n) => selected.enabled ? systemdService.disableUnit(n) : systemdService.enableUnit(n), selected.unit, selected.enabled ? 'Disabled' : 'Enabled')}
                    style={{ padding: '6px 12px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.15)', color: selected.enabled ? '#10b981' : '#94a3b8', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}
                  >
                    {selected.enabled ? <CheckCircle2 size={13} /> : <XCircle size={13} />} {selected.enabled ? 'Enabled' : 'Disabled'}
                  </button>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
                <div style={{ background: 'rgba(15,23,42,0.6)', padding: '12px', borderRadius: '6px' }}>
                  <div style={{ fontSize: '11px', color: '#94a3b8' }}>Main PID</div>
                  <div style={{ fontSize: '15px', fontWeight: 700 }}>{selected.pid || 'N/A'}</div>
                </div>
                <div style={{ background: 'rgba(15,23,42,0.6)', padding: '12px', borderRadius: '6px' }}>
                  <div style={{ fontSize: '11px', color: '#94a3b8' }}>Memory Usage</div>
                  <div style={{ fontSize: '15px', fontWeight: 700, color: '#00f2fe' }}>{selected.memoryMb} MB</div>
                </div>
                <div style={{ background: 'rgba(15,23,42,0.6)', padding: '12px', borderRadius: '6px' }}>
                  <div style={{ fontSize: '11px', color: '#94a3b8' }}>Boot Preset</div>
                  <div style={{ fontSize: '15px', fontWeight: 700, color: selected.enabled ? '#10b981' : '#f59e0b' }}>{selected.enabled ? 'enabled' : 'disabled'}</div>
                </div>
              </div>

              <div style={{ background: '#05070d', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', padding: '14px', fontFamily: 'monospace', fontSize: '12px', color: '#cbd5e1' }}>
                <div style={{ color: '#94a3b8', marginBottom: '8px', fontSize: '11px' }}>UNIT JOURNAL OUTPUT</div>
                {selected.logs.map((l, idx) => (
                  <div key={idx} style={{ marginBottom: '4px' }}>{l}</div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ServiceManagerApp;
