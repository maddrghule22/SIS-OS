import React from 'react';
import { Sun, Sunset } from 'lucide-react';

export const DisplayControl = ({ brightness, onBrightnessChange, nightLight, onToggleNightLight }) => {
  return (
    <div style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)', padding: '14px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Sun size={16} color="var(--accent-color)" />
          <span style={{ fontSize: '13px', fontWeight: '600' }}>Display Brightness</span>
        </div>
        <button
          onClick={onToggleNightLight}
          style={{
            background: nightLight ? 'rgba(245, 158, 11, 0.2)' : 'rgba(255, 255, 255, 0.06)',
            border: nightLight ? '1px solid #f59e0b' : '1px solid var(--glass-border)',
            color: nightLight ? '#f59e0b' : 'var(--text-muted)',
            padding: '3px 8px',
            borderRadius: 'var(--radius-sm)',
            fontSize: '11px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}
        >
          <Sunset size={12} />
          <span>{nightLight ? 'Night Light On' : 'Night Light'}</span>
        </button>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <input
          type="range"
          min="30"
          max="100"
          value={brightness}
          onChange={(e) => onBrightnessChange(e.target.value)}
          style={{
            flex: 1,
            accentColor: 'var(--accent-color)',
            cursor: 'pointer'
          }}
        />
        <span style={{ fontSize: '12px', fontFamily: 'var(--font-mono)', minWidth: '34px', textAlign: 'right' }}>
          {brightness}%
        </span>
      </div>
    </div>
  );
};

export default DisplayControl;
