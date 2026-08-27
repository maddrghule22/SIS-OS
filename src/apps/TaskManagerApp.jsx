import React, { useState, useEffect } from 'react';
import { useOS } from '../context/OSContext';
import { Activity, Cpu, HardDrive, XCircle } from 'lucide-react';

export const TaskManagerApp = () => {
  const { windows, closeWindow } = useOS();
  const [cpuHistory, setCpuHistory] = useState([15, 20, 25, 18, 30, 22, 19, 24, 28, 20]);
  const [memUsage, setMemUsage] = useState(34);

  useEffect(() => {
    const interval = setInterval(() => {
      const nextCpu = Math.floor(Math.random() * 25) + 12 + windows.length * 3;
      setCpuHistory(prev => [...prev.slice(1), nextCpu]);
      setMemUsage(30 + windows.length * 4);
    }, 1000);
    return () => clearInterval(interval);
  }, [windows.length]);

  const currentCpu = cpuHistory[cpuHistory.length - 1];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#090d16', padding: '16px', gap: '16px' }}>
      {/* Metric Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
        <div style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid var(--glass-border)', padding: '14px', borderRadius: 'var(--radius-md)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '13px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Cpu size={16} color="var(--accent-color)" /> CPU Utilization
            </span>
            <span style={{ fontSize: '14px', fontWeight: 'bold', color: 'var(--accent-color)' }}>{currentCpu}%</span>
          </div>

          {/* SVG Line Graph */}
          <svg viewBox="0 0 100 30" style={{ width: '100%', height: '50px', overflow: 'visible' }}>
            <polyline
              fill="none"
              stroke="var(--accent-color)"
              strokeWidth="2"
              points={cpuHistory.map((val, i) => `${i * 11.1},${30 - (val / 100) * 30}`).join(' ')}
            />
          </svg>
        </div>

        <div style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid var(--glass-border)', padding: '14px', borderRadius: 'var(--radius-md)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '13px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <HardDrive size={16} color="#10b981" /> Memory Usage
            </span>
            <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#10b981' }}>{memUsage}% (1.4 GB / 4 GB)</span>
          </div>

          <div style={{ width: '100%', height: '8px', background: 'rgba(255, 255, 255, 0.1)', borderRadius: '4px', marginTop: '20px' }}>
            <div style={{ width: `${memUsage}%`, height: '100%', background: '#10b981', borderRadius: '4px', transition: 'width 0.5s ease' }} />
          </div>
        </div>
      </div>

      {/* Active Processes Table */}
      <div style={{ flex: 1, background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ padding: '10px 16px', background: 'rgba(15, 23, 42, 0.8)', fontSize: '12px', fontWeight: 'bold', color: 'var(--text-muted)', display: 'grid', gridTemplateColumns: '80px 1fr 100px 80px 80px', borderBottom: '1px solid var(--glass-border)' }}>
          <span>PID</span>
          <span>Process Name</span>
          <span>Status</span>
          <span>CPU</span>
          <span>Action</span>
        </div>

        <div style={{ flex: 1, overflowY: 'auto' }}>
          {windows.map((win, idx) => (
            <div
              key={win.id}
              style={{
                padding: '10px 16px',
                fontSize: '13px',
                display: 'grid',
                gridTemplateColumns: '80px 1fr 100px 80px 80px',
                alignItems: 'center',
                borderBottom: '1px solid rgba(255,255,255,0.05)'
              }}
            >
              <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>104{idx + 2}</span>
              <span style={{ fontWeight: '500' }}>{win.title}</span>
              <span style={{ color: win.minimized ? '#f59e0b' : '#10b981' }}>{win.minimized ? 'Minimized' : 'Running'}</span>
              <span>{Math.floor(Math.random() * 5) + 1}%</span>
              <button
                onClick={() => closeWindow(win.id)}
                style={{
                  background: 'rgba(239, 68, 68, 0.2)',
                  color: '#ef4444',
                  border: 'none',
                  borderRadius: 'var(--radius-sm)',
                  padding: '4px 8px',
                  fontSize: '12px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                <XCircle size={13} /> End
              </button>
            </div>
          ))}

          {windows.length === 0 && (
            <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
              No active user processes. System idle.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
