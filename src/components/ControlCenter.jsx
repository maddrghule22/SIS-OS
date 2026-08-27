import React from 'react';
import { useOS } from '../context/OSContext';
import { Volume2, Moon, Sun, Zap, VolumeX, Image, RefreshCw, Power } from 'lucide-react';

export const ControlCenter = () => {
  const {
    theme,
    setTheme,
    wallpaper,
    setWallpaper,
    soundEnabled,
    setSoundEnabled,
    setBootState,
    vfs
  } = useOS();

  const handleResetVFS = () => {
    if (window.confirm('Reset Virtual File System to initial factory state?')) {
      vfs.reset();
      window.location.reload();
    }
  };

  return (
    <div className="glass-panel control-center">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h4 style={{ fontSize: '14px', fontWeight: '600' }}>Control Center</h4>
        <button
          onClick={() => setBootState('booting')}
          style={{
            background: 'rgba(255, 95, 86, 0.2)',
            color: '#ff5f56',
            border: '1px solid rgba(255, 95, 86, 0.4)',
            borderRadius: 'var(--radius-sm)',
            padding: '4px 8px',
            fontSize: '12px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}
        >
          <Power size={13} />
          <span>Restart</span>
        </button>
      </div>

      {/* Theme Toggles */}
      <div>
        <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>
          Visual Theme
        </span>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
          <button
            onClick={() => setTheme('dark')}
            style={{
              padding: '8px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--glass-border)',
              background: theme === 'dark' ? 'var(--accent-color)' : 'rgba(255,255,255,0.05)',
              color: theme === 'dark' ? '#000' : 'var(--text-main)',
              fontSize: '12px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '4px'
            }}
          >
            <Moon size={14} /> Dark
          </button>
          <button
            onClick={() => setTheme('light')}
            style={{
              padding: '8px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--glass-border)',
              background: theme === 'light' ? 'var(--accent-color)' : 'rgba(255,255,255,0.05)',
              color: theme === 'light' ? '#000' : 'var(--text-main)',
              fontSize: '12px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '4px'
            }}
          >
            <Sun size={14} /> Light
          </button>
          <button
            onClick={() => setTheme('cyberpunk')}
            style={{
              padding: '8px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--glass-border)',
              background: theme === 'cyberpunk' ? 'var(--accent-color)' : 'rgba(255,255,255,0.05)',
              color: theme === 'cyberpunk' ? '#000' : 'var(--text-main)',
              fontSize: '12px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '4px'
            }}
          >
            <Zap size={14} /> Cyber
          </button>
        </div>
      </div>

      {/* Sound Toggle */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '13px' }}>Web Audio Synthesizer</span>
        <button
          onClick={() => setSoundEnabled(prev => !prev)}
          style={{
            background: soundEnabled ? 'var(--accent-color)' : 'rgba(255,255,255,0.1)',
            color: soundEnabled ? '#000' : 'var(--text-main)',
            border: 'none',
            borderRadius: 'var(--radius-full)',
            padding: '6px 12px',
            fontSize: '12px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
          <span>{soundEnabled ? 'Enabled' : 'Muted'}</span>
        </button>
      </div>

      {/* Wallpaper quick picker */}
      <div>
        <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>
          Wallpaper Style
        </span>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
          <button
            onClick={() => setWallpaper('dynamic')}
            style={{
              padding: '8px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--glass-border)',
              background: wallpaper === 'dynamic' ? 'rgba(0, 242, 254, 0.2)' : 'rgba(255,255,255,0.05)',
              color: 'var(--text-main)',
              fontSize: '12px',
              cursor: 'pointer'
            }}
          >
            Dynamic Mesh
          </button>
          <button
            onClick={() => setWallpaper('nebula')}
            style={{
              padding: '8px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--glass-border)',
              background: wallpaper === 'nebula' ? 'rgba(0, 242, 254, 0.2)' : 'rgba(255,255,255,0.05)',
              color: 'var(--text-main)',
              fontSize: '12px',
              cursor: 'pointer'
            }}
          >
            Cosmic Nebula
          </button>
        </div>
      </div>

      {/* Reset VFS button */}
      <button
        onClick={handleResetVFS}
        style={{
          marginTop: '6px',
          padding: '8px',
          borderRadius: 'var(--radius-sm)',
          background: 'rgba(239, 68, 68, 0.15)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          color: '#f87171',
          fontSize: '12px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '6px'
        }}
      >
        <RefreshCw size={13} /> Reset Factory Storage
      </button>
    </div>
  );
};
