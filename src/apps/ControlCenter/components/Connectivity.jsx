import React from 'react';
import { Wifi, Check, ExternalLink, ShieldCheck } from 'lucide-react';

export const Connectivity = ({ networkInfo, onOpenInspector, onBack }) => {
  const primaryIface = (networkInfo && networkInfo.length > 0) ? networkInfo[0] : null;

  return (
    <div style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)', padding: '14px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Wifi size={16} color="var(--accent-color)" />
          <span style={{ fontSize: '13px', fontWeight: '600' }}>Active Connection</span>
        </div>
        {onBack && (
          <button
            onClick={onBack}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--accent-color)',
              fontSize: '11px',
              cursor: 'pointer'
            }}
          >
            Done
          </button>
        )}
      </div>

      {primaryIface ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '11px', color: 'var(--text-muted)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Adapter:</span>
            <strong style={{ color: 'var(--text-main)' }}>{primaryIface.name}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>IPv4 Address:</span>
            <code style={{ color: 'var(--accent-color)' }}>{primaryIface.address}</code>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Subnet Mask:</span>
            <span style={{ color: 'var(--text-main)' }}>{primaryIface.netmask}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Hardware MAC:</span>
            <span style={{ color: 'var(--text-main)' }}>{primaryIface.mac}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#10b981', marginTop: '4px' }}>
            <Check size={13} />
            <span>Link operational (Gigabit Ethernet / Wi-Fi)</span>
          </div>
        </div>
      ) : (
        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
          No active network adapters detected.
        </div>
      )}

      {onOpenInspector && (
        <button
          onClick={onOpenInspector}
          style={{
            marginTop: '12px',
            width: '100%',
            padding: '7px 10px',
            borderRadius: 'var(--radius-sm)',
            background: 'rgba(255, 255, 255, 0.08)',
            border: '1px solid var(--glass-border)',
            color: 'var(--text-main)',
            fontSize: '11px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px'
          }}
        >
          <span>Open Network Inspector</span>
          <ExternalLink size={12} />
        </button>
      )}
    </div>
  );
};

export default Connectivity;
