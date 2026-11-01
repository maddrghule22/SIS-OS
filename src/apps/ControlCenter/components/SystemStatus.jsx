import React from 'react';
import { Cpu, Activity, Settings as SettingsIcon } from 'lucide-react';

export const SystemStatus = ({ cpuUsage, memoryInfo, onOpenSettings }) => {
  const now = new Date();
  const dateStr = now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });

  const memPercent = memoryInfo && memoryInfo.total > 0
    ? Math.round((memoryInfo.used / memoryInfo.total) * 100)
    : 0;

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px solid var(--glass-border)' }}>
      <div>
        <div style={{ fontSize: '15px', fontWeight: 'bold', color: 'var(--text-main)', letterSpacing: '0.3px' }}>
          SIS OS
        </div>
        <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
          {dateStr}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '10px', color: 'var(--text-muted)' }} title="CPU Utilization">
          <Cpu size={12} color="var(--accent-color)" />
          <span>{cpuUsage}%</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '10px', color: 'var(--text-muted)' }} title="Memory Load">
          <Activity size={12} color="#10b981" />
          <span>{memPercent}%</span>
        </div>
        {onOpenSettings && (
          <button
            onClick={onOpenSettings}
            style={{
              background: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid var(--glass-border)',
              borderRadius: 'var(--radius-sm)',
              padding: '6px',
              color: 'var(--text-main)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            title="Open System Settings"
          >
            <SettingsIcon size={14} />
          </button>
        )}
      </div>
    </div>
  );
};

export default SystemStatus;
