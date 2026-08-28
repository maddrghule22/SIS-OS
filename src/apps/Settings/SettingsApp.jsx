import React, { useState, useEffect } from 'react';
import { useOS } from '../../context/OSContext';
import { settingsService } from '../../services/settingsService';
import { systemService } from '../../services/systemService';
import { fsService } from '../../services/fsService';
import { sound } from '../../services/sound';
import { logger } from '../../services/logger';
import { notificationService } from '../../services/notificationService';
import {
  Monitor,
  Palette,
  Volume2,
  HardDrive,
  Cpu,
  Terminal,
  Shield,
  Moon,
  Sun,
  Zap,
  RotateCcw,
  Check,
  Play
} from 'lucide-react';

export const SettingsApp = () => {
  const { theme, setTheme, wallpaper, setWallpaper, accentColor, setAccentColor, soundEnabled, setSoundEnabled } = useOS();
  const [activeTab, setActiveTab] = useState('system');
  const [sysInfo, setSysInfo] = useState(null);
  const [drives, setDrives] = useState([]);
  const [logs, setLogs] = useState([]);
  const [logFilter, setLogFilter] = useState('ALL');

  useEffect(() => {
    async function loadData() {
      const info = await systemService.getSystemInfo();
      const driveList = await fsService.getDrives();
      setSysInfo(info);
      setDrives(driveList);
      setLogs(logger.getLogs());
    }
    loadData();

    const unsubLogs = logger.subscribe(() => {
      setLogs(logger.getLogs());
    });
    return unsubLogs;
  }, []);

  const wallpapers = [
    { id: 'dynamic', name: 'Dynamic Particle Gradient' },
    { id: 'nebula', name: 'Cosmic Nebula Space' },
    { id: 'abstract', name: 'Abstract Cyber Wave' }
  ];

  const accents = ['#00f2fe', '#4facfe', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];

  const filteredLogs = logs.filter(l => logFilter === 'ALL' || l.level === logFilter);

  const handleReset = async () => {
    if (confirm('Reset all SIS OS settings and virtual storage to initial factory defaults?')) {
      await settingsService.reset();
      notificationService.notify({ title: 'Settings Reset', message: 'Restored factory defaults', type: 'info' });
      window.location.reload();
    }
  };

  return (
    <div style={{ display: 'flex', height: '100%', background: '#070a12', color: 'var(--text-main)' }}>
      {/* Category Sidebar */}
      <div
        style={{
          width: '200px',
          borderRight: '1px solid var(--glass-border)',
          background: 'rgba(15, 23, 42, 0.5)',
          padding: '16px 10px',
          display: 'flex',
          flexDirection: 'column',
          gap: '4px'
        }}
      >
        <span style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-muted)', textTransform: 'uppercase', paddingLeft: '8px', marginBottom: '8px' }}>
          Settings
        </span>

        <button onClick={() => setActiveTab('system')} className={`settings-tab-btn ${activeTab === 'system' ? 'active' : ''}`}>
          <Cpu size={15} color="#3b82f6" /> System Specs
        </button>
        <button onClick={() => setActiveTab('appearance')} className={`settings-tab-btn ${activeTab === 'appearance' ? 'active' : ''}`}>
          <Palette size={15} color="var(--accent-color)" /> Appearance & Theme
        </button>
        <button onClick={() => setActiveTab('sound')} className={`settings-tab-btn ${activeTab === 'sound' ? 'active' : ''}`}>
          <Volume2 size={15} color="#10b981" /> Audio Synthesizer
        </button>
        <button onClick={() => setActiveTab('storage')} className={`settings-tab-btn ${activeTab === 'storage' ? 'active' : ''}`}>
          <HardDrive size={15} color="#ec4899" /> Storage & Drives
        </button>
        <button onClick={() => setActiveTab('developer')} className={`settings-tab-btn ${activeTab === 'developer' ? 'active' : ''}`}>
          <Terminal size={15} color="#f59e0b" /> Developer Logs
        </button>
      </div>

      {/* Settings Content Area */}
      <div style={{ flex: 1, padding: '24px', overflowY: 'auto' }}>
        {/* System Specs Tab */}
        {activeTab === 'system' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ background: 'rgba(255, 255, 255, 0.04)', border: '1px solid var(--glass-border)', padding: '20px', borderRadius: 'var(--radius-md)' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '6px' }}>{sysInfo?.osName || 'SIS OS'}</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Version: {sysInfo?.version || '2.0.0 Pro'}</p>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Platform: {sysInfo?.hostPlatform} ({sysInfo?.hostArch})</p>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Hostname: {sysInfo?.hostname}</p>
            </div>

            <div style={{ background: 'rgba(255, 255, 255, 0.04)', border: '1px solid var(--glass-border)', padding: '20px', borderRadius: 'var(--radius-md)' }}>
              <h4 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '12px' }}>Hardware Specifications</h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '14px' }}>
                <div>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Processor Model</span>
                  <div style={{ fontSize: '13px', fontWeight: '500' }}>{sysInfo?.cpuModel}</div>
                </div>
                <div>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Active CPU Cores</span>
                  <div style={{ fontSize: '13px', fontWeight: '500' }}>{sysInfo?.cpuCores} Cores</div>
                </div>
                <div>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Physical Memory</span>
                  <div style={{ fontSize: '13px', fontWeight: '500' }}>{Math.round((sysInfo?.totalMemoryBytes || 0) / (1024 * 1024 * 1024))} GB RAM</div>
                </div>
                <div>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Kernel Runtime</span>
                  <div style={{ fontSize: '13px', fontWeight: '500' }}>Protected Mode Execution</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Appearance & Theme Tab */}
        {activeTab === 'appearance' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div>
              <h4 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '10px' }}>Theme Mode</h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
                <button
                  onClick={() => setTheme('dark')}
                  className={`theme-card ${theme === 'dark' ? 'active' : ''}`}
                >
                  <Moon size={22} color="#00f2fe" />
                  <span>Dark Glass</span>
                </button>
                <button
                  onClick={() => setTheme('light')}
                  className={`theme-card ${theme === 'light' ? 'active' : ''}`}
                >
                  <Sun size={22} color="#f59e0b" />
                  <span>Light Glass</span>
                </button>
                <button
                  onClick={() => setTheme('cyberpunk')}
                  className={`theme-card ${theme === 'cyberpunk' ? 'active' : ''}`}
                >
                  <Zap size={22} color="#ff0055" />
                  <span>Cyberpunk</span>
                </button>
              </div>
            </div>

            <div>
              <h4 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '10px' }}>Desktop Wallpaper</h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
                {wallpapers.map(wp => (
                  <button
                    key={wp.id}
                    onClick={() => setWallpaper(wp.id)}
                    className={`theme-card ${wallpaper === wp.id ? 'active' : ''}`}
                  >
                    <span>{wp.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h4 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '10px' }}>Accent Color Glow</h4>
              <div style={{ display: 'flex', gap: '12px' }}>
                {accents.map(c => (
                  <div
                    key={c}
                    onClick={() => setAccentColor(c)}
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: '50%',
                      background: c,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: accentColor === c ? `0 0 12px ${c}` : 'none'
                    }}
                  >
                    {accentColor === c && <Check size={16} color="#000" />}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Audio Synthesizer Tab */}
        {activeTab === 'sound' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ background: 'rgba(255, 255, 255, 0.04)', border: '1px solid var(--glass-border)', padding: '20px', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <h4 style={{ fontSize: '15px', fontWeight: '600' }}>Web Audio Synthesizer</h4>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Plays OS boot chimes and window snap click interactions</p>
              </div>
              <button
                onClick={() => setSoundEnabled(!soundEnabled)}
                style={{
                  padding: '8px 16px',
                  borderRadius: 'var(--radius-full)',
                  border: 'none',
                  background: soundEnabled ? 'var(--accent-color)' : 'rgba(255,255,255,0.1)',
                  color: soundEnabled ? '#000' : 'var(--text-main)',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                {soundEnabled ? 'Enabled' : 'Muted'}
              </button>
            </div>

            <div style={{ background: 'rgba(255, 255, 255, 0.04)', border: '1px solid var(--glass-border)', padding: '20px', borderRadius: 'var(--radius-md)' }}>
              <h4 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '12px' }}>Sound Test</h4>
              <button
                onClick={() => sound.playBootChime()}
                style={{
                  padding: '8px 14px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid var(--glass-border)',
                  color: 'var(--text-main)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '13px'
                }}
              >
                <Play size={14} color="var(--accent-color)" /> Test Boot Chime Arpeggio
              </button>
            </div>
          </div>
        )}

        {/* Storage Tab */}
        {activeTab === 'storage' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ background: 'rgba(255, 255, 255, 0.04)', border: '1px solid var(--glass-border)', padding: '20px', borderRadius: 'var(--radius-md)' }}>
              <h4 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '12px' }}>Detected Drives</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {drives.map(d => (
                  <div key={d.path} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px', background: 'rgba(0,0,0,0.3)', borderRadius: 'var(--radius-sm)' }}>
                    <HardDrive size={18} color="#ec4899" />
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: '600' }}>{d.name}</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Mount: {d.path}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ background: 'rgba(255, 255, 255, 0.04)', border: '1px solid var(--glass-border)', padding: '20px', borderRadius: 'var(--radius-md)' }}>
              <h4 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '8px', color: '#ef4444' }}>Factory Reset</h4>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '14px' }}>
                Clear all persistent virtual files, window states, and settings.
              </p>
              <button
                onClick={handleReset}
                style={{
                  padding: '8px 16px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'rgba(239,68,68,0.2)',
                  border: '1px solid #ef4444',
                  color: '#f87171',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontWeight: '600',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <RotateCcw size={14} /> Factory Reset SIS OS
              </button>
            </div>
          </div>
        )}

        {/* Developer Logs Tab */}
        {activeTab === 'developer' && (
          <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', gap: '6px' }}>
                {['ALL', 'INFO', 'WARN', 'ERROR'].map(lvl => (
                  <button
                    key={lvl}
                    onClick={() => setLogFilter(lvl)}
                    style={{
                      padding: '4px 10px',
                      borderRadius: 'var(--radius-sm)',
                      background: logFilter === lvl ? 'var(--accent-color)' : 'rgba(255,255,255,0.06)',
                      color: logFilter === lvl ? '#000' : 'var(--text-main)',
                      border: 'none',
                      fontSize: '11px',
                      fontWeight: '600',
                      cursor: 'pointer'
                    }}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
              <button
                onClick={() => { logger.clearLogs(); setLogs([]); }}
                style={{
                  padding: '4px 10px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid var(--glass-border)',
                  color: 'var(--text-main)',
                  fontSize: '11px',
                  cursor: 'pointer'
                }}
              >
                Clear Log Buffer
              </button>
            </div>

            {/* Log Stream Output */}
            <div
              style={{
                flex: 1,
                background: '#040711',
                border: '1px solid var(--glass-border)',
                borderRadius: 'var(--radius-md)',
                padding: '12px',
                fontFamily: 'var(--font-mono)',
                fontSize: '11px',
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px'
              }}
            >
              {filteredLogs.map(l => {
                let color = '#94a3b8';
                if (l.level === 'INFO') color = '#00f2fe';
                if (l.level === 'WARN') color = '#f59e0b';
                if (l.level === 'ERROR') color = '#ef4444';

                return (
                  <div key={l.id} style={{ display: 'flex', gap: '8px', wordBreak: 'break-all' }}>
                    <span style={{ color: 'var(--text-muted)' }}>{l.timestamp.split('T')[1].slice(0, 8)}</span>
                    <span style={{ color, fontWeight: 'bold' }}>[{l.level}]</span>
                    <span style={{ color: '#f0f4f8' }}>{l.message}</span>
                    {l.context && <span style={{ color: 'var(--text-muted)' }}>{JSON.stringify(l.context)}</span>}
                  </div>
                );
              })}

              {filteredLogs.length === 0 && (
                <div style={{ color: 'var(--text-muted)', textAlign: 'center', paddingTop: '40px' }}>
                  No logs in buffer
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <style>{`
        .settings-tab-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px;
          border-radius: var(--radius-sm);
          border: none;
          background: transparent;
          color: var(--text-main);
          font-size: 13px;
          cursor: pointer;
          text-align: left;
          transition: background 0.15s ease;
        }
        .settings-tab-btn:hover { background: rgba(255, 255, 255, 0.08); }
        .settings-tab-btn.active { background: rgba(0, 242, 254, 0.2); color: var(--accent-color); font-weight: 600; }
        .theme-card {
          padding: 16px;
          border-radius: var(--radius-md);
          border: 1px solid var(--glass-border);
          background: rgba(255, 255, 255, 0.04);
          color: var(--text-main);
          cursor: pointer;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          font-weight: 500;
        }
        .theme-card.active { border-color: var(--accent-color); background: rgba(0, 242, 254, 0.15); color: var(--accent-color); }
      `}</style>
    </div>
  );
};
