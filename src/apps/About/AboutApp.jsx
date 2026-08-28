import React, { useState, useEffect } from 'react';
import { systemService } from '../../services/systemService.js';
import { Cpu, ShieldCheck, Terminal, Disc, ExternalLink } from 'lucide-react';

export const AboutApp = () => {
  const [sysInfo, setSysInfo] = useState(null);

  useEffect(() => {
    async function load() {
      const info = await systemService.getSystemInfo();
      setSysInfo(info);
    }
    load();
  }, []);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
        background: '#070a12',
        color: 'var(--text-main)',
        padding: '24px',
        textAlign: 'center',
        gap: '16px'
      }}
    >
      {/* Brand Icon Badge */}
      <div
        style={{
          width: 72,
          height: 72,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #00f2fe, #4facfe)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 0 35px var(--accent-glow)'
        }}
      >
        <Cpu size={38} color="#070a12" />
      </div>

      <div>
        <h2 style={{ fontSize: '22px', fontWeight: 'bold', letterSpacing: '1px' }}>SIS OS</h2>
        <div style={{ fontSize: '13px', color: 'var(--accent-color)', fontWeight: '600', marginTop: '2px' }}>
          Version 2.0.0 Pro (Desktop Edition)
        </div>
        <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
          Build 2026.08 • Protected Mode Execution
        </div>
      </div>

      {/* Hardware & Platform Specs Grid */}
      <div
        style={{
          background: 'rgba(255, 255, 255, 0.04)',
          border: '1px solid var(--glass-border)',
          borderRadius: 'var(--radius-md)',
          padding: '16px',
          maxWidth: '440px',
          width: '100%',
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '10px',
          fontSize: '12px',
          textAlign: 'left'
        }}
      >
        <div>
          <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>Host Platform</span>
          <div style={{ fontWeight: '600' }}>{sysInfo?.hostPlatform || 'Windows / Web'}</div>
        </div>
        <div>
          <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>Architecture</span>
          <div style={{ fontWeight: '600' }}>{sysInfo?.hostArch || 'x86_64'}</div>
        </div>
        <div>
          <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>Electron Host</span>
          <div style={{ fontWeight: '600' }}>v{sysInfo?.electronVersion || '44.0.0'}</div>
        </div>
        <div>
          <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>Node.js Engine</span>
          <div style={{ fontWeight: '600' }}>v{sysInfo?.nodeVersion || '22.15.0'}</div>
        </div>
      </div>

      {/* Honest Kernel Status */}
      <div
        style={{
          background: 'rgba(0, 242, 254, 0.06)',
          border: '1px solid rgba(0, 242, 254, 0.2)',
          borderRadius: 'var(--radius-sm)',
          padding: '10px 14px',
          maxWidth: '440px',
          width: '100%',
          fontSize: '11px',
          color: 'var(--text-muted)',
          textAlign: 'left',
          lineHeight: '1.4'
        }}
      >
        <strong style={{ color: 'var(--accent-color)' }}>Bare-Metal Kernel Status:</strong> Experimental / Development (x86_64 protected mode kernel residing in <code>baremetal_kernel/</code>).
      </div>
    </div>
  );
};
