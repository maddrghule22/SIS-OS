import React, { useState } from 'react';
import { useOS } from '../context/OSContext';
import { Palette, Monitor, Cpu, HardDrive, RefreshCw, Moon, Sun, Zap, Check } from 'lucide-react';

export const SettingsApp = () => {
  const {
    theme,
    setTheme,
    wallpaper,
    setWallpaper,
    accentColor,
    setAccentColor,
    vfs
  } = useOS();

  const [activeTab, setActiveTab] = useState('appearance');

  const wallpapersList = [
    { id: 'dynamic', name: 'Dynamic Animated Gradient' },
    { id: 'nebula', name: 'Cosmic Nebula Space' },
    { id: 'abstract', name: 'Abstract Cyber Wave' }
  ];

  const accents = ['#00f2fe', '#4facfe', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];

  return (
    <div style={{ display: 'flex', height: '100%', background: '#0b0f19' }}>
      {/* Settings Navigation Sidebar */}
      <div
        style={{
          width: '180px',
          borderRight: '1px solid var(--glass-border)',
          padding: '16px 12px',
          display: 'flex',
          flexDirection: 'column',
          gap: '6px'
        }}
      >
        <span style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>
          Settings Category
        </span>
        <button
          onClick={() => setActiveTab('appearance')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px',
            borderRadius: 'var(--radius-sm)',
            border: 'none',
            background: activeTab === 'appearance' ? 'rgba(0, 242, 254, 0.2)' : 'transparent',
            color: 'var(--text-main)',
            fontSize: '13px',
            cursor: 'pointer',
            textAlign: 'left'
          }}
        >
          <Palette size={16} color="var(--accent-color)" /> Appearance
        </button>
        <button
          onClick={() => setActiveTab('system')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px',
            borderRadius: 'var(--radius-sm)',
            border: 'none',
            background: activeTab === 'system' ? 'rgba(0, 242, 254, 0.2)' : 'transparent',
            color: 'var(--text-main)',
            fontSize: '13px',
            cursor: 'pointer',
            textAlign: 'left'
          }}
        >
          <Cpu size={16} color="#10b981" /> System Info
        </button>
      </div>

      {/* Main Settings Content */}
      <div style={{ flex: 1, padding: '24px', overflowY: 'auto' }}>
        {activeTab === 'appearance' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '4px' }}>Theme Mode</h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '12px' }}>
                Select overall color scheme
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
                <div
                  onClick={() => setTheme('dark')}
                  style={{
                    padding: '16px',
                    borderRadius: 'var(--radius-md)',
                    border: theme === 'dark' ? '2px solid var(--accent-color)' : '1px solid var(--glass-border)',
                    background: 'rgba(15, 23, 42, 0.8)',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  <Moon size={24} color="#00f2fe" />
                  <span style={{ fontSize: '13px', fontWeight: '500' }}>Dark Glass</span>
                </div>

                <div
                  onClick={() => setTheme('light')}
                  style={{
                    padding: '16px',
                    borderRadius: 'var(--radius-md)',
                    border: theme === 'light' ? '2px solid var(--accent-color)' : '1px solid var(--glass-border)',
                    background: 'rgba(241, 245, 249, 0.9)',
                    color: '#000',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  <Sun size={24} color="#f59e0b" />
                  <span style={{ fontSize: '13px', fontWeight: '500' }}>Light Glass</span>
                </div>

                <div
                  onClick={() => setTheme('cyberpunk')}
                  style={{
                    padding: '16px',
                    borderRadius: 'var(--radius-md)',
                    border: theme === 'cyberpunk' ? '2px solid #ff0055' : '1px solid var(--glass-border)',
                    background: '#0d0221',
                    color: '#00ffcc',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  <Zap size={24} color="#ff0055" />
                  <span style={{ fontSize: '13px', fontWeight: '500' }}>Cyberpunk</span>
                </div>
              </div>
            </div>

            {/* Desktop Wallpaper Picker */}
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '4px' }}>Desktop Background</h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '12px' }}>
                Choose dynamic or photographic wallpaper
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
                {wallpapersList.map(wp => (
                  <div
                    key={wp.id}
                    onClick={() => setWallpaper(wp.id)}
                    style={{
                      padding: '14px',
                      borderRadius: 'var(--radius-md)',
                      border: wallpaper === wp.id ? '2px solid var(--accent-color)' : '1px solid var(--glass-border)',
                      background: 'rgba(255, 255, 255, 0.05)',
                      cursor: 'pointer',
                      fontSize: '13px',
                      fontWeight: '500',
                      textAlign: 'center'
                    }}
                  >
                    {wp.name}
                  </div>
                ))}
              </div>
            </div>

            {/* Accent Color Picker */}
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '8px' }}>Accent Glow Color</h3>
              <div style={{ display: 'flex', gap: '12px' }}>
                {accents.map(color => (
                  <div
                    key={color}
                    onClick={() => setAccentColor(color)}
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: '50%',
                      background: color,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: accentColor === color ? `0 0 12px ${color}` : 'none'
                    }}
                  >
                    {accentColor === color && <Check size={16} color="#000" />}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'system' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ background: 'rgba(255, 255, 255, 0.05)', padding: '20px', borderRadius: 'var(--radius-md)' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '8px' }}>SIS OS Web Edition</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Version: 1.0.0 (Build 2026.08)</p>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Kernel: SIS-VFS React Core</p>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Architecture: x86_64 Virtual Browser Engine</p>
            </div>

            <div style={{ background: 'rgba(255, 255, 255, 0.05)', padding: '20px', borderRadius: 'var(--radius-md)' }}>
              <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>Virtual Storage & Memory</h4>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '12px' }}>
                All user files, settings, and documents are stored in local browser VFS storage.
              </p>
              <button
                onClick={() => {
                  if (confirm('Factory reset all VFS files and settings?')) {
                    vfs.reset();
                    window.location.reload();
                  }
                }}
                style={{
                  padding: '8px 16px',
                  borderRadius: 'var(--radius-sm)',
                  background: '#ef4444',
                  color: '#fff',
                  border: 'none',
                  fontSize: '13px',
                  cursor: 'pointer',
                  fontWeight: '600',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <RefreshCw size={14} /> Factory Reset OS
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
