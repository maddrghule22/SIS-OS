import React, { useEffect, useState } from 'react';
import { useDesktop } from '../desktop/desktopStore.jsx';
import { sound } from '../services/sound';
import { Cpu, ShieldCheck, Terminal, Disc } from 'lucide-react';

export const BootScreen = () => {
  const { setBootState, soundEnabled } = useDesktop();
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('Initializing SIS OS Kernel...');

  useEffect(() => {
    soundEnabled && sound.playBootChime();

    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => setBootState('desktop'), 400);
          return 100;
        }
        const next = prev + 15;
        if (next === 30) setStatusText('Mounting Virtual File System (VFS)...');
        if (next === 60) setStatusText('Initializing Glassmorphic Desktop Shell...');
        if (next === 90) setStatusText('Starting User Session...');
        return next;
      });
    }, 220);

    return () => clearInterval(interval);
  }, []);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        background: '#070a12',
        color: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '30px'
      }}
    >
      <div
        style={{
          width: 90,
          height: 90,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #00f2fe, #4facfe)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 0 40px rgba(0, 242, 254, 0.6)',
          animation: 'pulse 2s infinite'
        }}
      >
        <Cpu size={48} color="#070a12" />
      </div>

      <div style={{ textAlign: 'center' }}>
        <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '32px', fontWeight: '700', letterSpacing: '2px' }}>
          SIS OS
        </h1>
        <p style={{ color: 'var(--accent-color)', fontSize: '13px', letterSpacing: '1px', marginTop: '4px' }}>
          VERSION 1.0.0 WEB EDITION
        </p>
      </div>

      <div style={{ width: '280px', display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'center' }}>
        <div
          style={{
            width: '100%',
            height: '6px',
            background: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '4px',
            overflow: 'hidden'
          }}
        >
          <div
            style={{
              width: `${progress}%`,
              height: '100%',
              background: 'linear-gradient(90deg, #00f2fe, #4facfe)',
              transition: 'width 0.2s ease'
            }}
          />
        </div>
        <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{statusText}</span>
      </div>
    </div>
  );
};
