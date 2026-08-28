import React, { useState, useEffect } from 'react';
import { useDesktop } from './desktopStore.jsx';
import { sessionService } from '../services/sessionService.js';
import { powerService } from '../services/powerService.js';
import { Lock, Unlock, Moon, RotateCcw, Power, Shield } from 'lucide-react';

export const LockScreen = () => {
  const { setBootState } = useDesktop();
  const [session, setSession] = useState(null);
  const [timeStr, setTimeStr] = useState('');
  const [dateStr, setDateStr] = useState('');

  useEffect(() => {
    async function load() {
      const sess = await sessionService.getSession();
      setSession(sess);
    }
    load();

    const updateClock = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }));
      setDateStr(now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }));
    };

    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleUnlock = async () => {
    await sessionService.unlockSession();
    setBootState('desktop');
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999999,
        background: 'radial-gradient(ellipse at center, #0f172a 0%, #030712 100%)',
        color: 'var(--text-main)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '60px 20px 40px 20px',
        animation: 'fadeIn 0.3s ease'
      }}
    >
      {/* 1. Large Digital Clock Header */}
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '72px', fontWeight: '800', fontFamily: 'var(--font-heading)', letterSpacing: '2px', color: '#fff' }}>
          {timeStr}
        </div>
        <div style={{ fontSize: '18px', color: 'var(--accent-color)', fontWeight: '500', marginTop: '6px' }}>
          {dateStr}
        </div>
      </div>

      {/* 2. User Profile Card & Unlock Action */}
      <div
        style={{
          background: 'rgba(255, 255, 255, 0.04)',
          backdropFilter: 'blur(20px)',
          border: '1px solid var(--glass-border)',
          borderRadius: 'var(--radius-lg)',
          padding: '30px 40px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '18px',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.8)',
          maxWidth: '380px',
          width: '90%'
        }}
      >
        <div
          style={{
            width: 70,
            height: 70,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #00f2fe, #4facfe)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 30px var(--accent-glow)'
          }}
        >
          <Lock size={32} color="#070a12" />
        </div>

        <div style={{ textAlign: 'center' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 'bold' }}>
            {session?.user?.username || 'Administrator'}
          </h3>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
            {session?.user?.hostname || 'sis-workstation'} (Session Locked)
          </p>
        </div>

        <button
          onClick={handleUnlock}
          style={{
            width: '100%',
            padding: '12px',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--accent-color)',
            border: 'none',
            color: '#000',
            fontWeight: 'bold',
            fontSize: '14px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            boxShadow: '0 4px 15px var(--accent-glow)'
          }}
        >
          <Unlock size={16} /> Unlock Workstation
        </button>

        <div style={{ fontSize: '11px', color: 'var(--text-muted)', textAlign: 'center', display: 'flex', alignItems: 'center', gap: '4px' }}>
          <Shield size={12} color="var(--accent-color)" /> Protected SIS OS Desktop Session
        </div>
      </div>

      {/* 3. Bottom Power Actions */}
      <div style={{ display: 'flex', gap: '16px' }}>
        <button
          onClick={() => powerService.sleep()}
          style={powerBtnStyle}
          title="Display Sleep"
        >
          <Moon size={16} /> Sleep
        </button>
        <button
          onClick={() => powerService.restart()}
          style={powerBtnStyle}
          title="Restart Session"
        >
          <RotateCcw size={16} /> Restart
        </button>
        <button
          onClick={() => powerService.shutdown()}
          style={powerBtnStyle}
          title="Shut Down"
        >
          <Power size={16} color="#ef4444" /> Shut Down
        </button>
      </div>
    </div>
  );
};

const powerBtnStyle = {
  background: 'rgba(255, 255, 255, 0.06)',
  border: '1px solid var(--glass-border)',
  borderRadius: 'var(--radius-sm)',
  color: 'var(--text-main)',
  padding: '8px 16px',
  display: 'flex',
  alignItems: 'center',
  gap: '6px',
  fontSize: '13px',
  cursor: 'pointer'
};
