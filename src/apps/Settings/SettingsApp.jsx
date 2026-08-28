import React, { useState, useEffect } from 'react';
import { useDesktop } from '../../desktop/desktopStore.jsx';
import { settingsService } from '../../services/settingsService.js';
import { systemService } from '../../services/systemService.js';
import { fsService } from '../../services/fsService.js';
import { appRegistry } from '../../services/appRegistry.js';
import { sound } from '../../services/sound.js';
import { notificationService } from '../../services/notificationService.js';
import {
  Cpu,
  Monitor,
  Palette,
  Layout,
  Volume2,
  Wifi,
  HardDrive,
  ShieldCheck,
  Keyboard,
  Grid,
  Info,
  Search,
  Check,
  Play,
  RotateCcw,
  Moon,
  Sun,
  Zap,
  Sparkles
} from 'lucide-react';

export const SettingsApp = () => {
  const {
    theme,
    setTheme,
    wallpaper,
    setWallpaper,
    accentColor,
    setAccentColor,
    soundEnabled,
    setSoundEnabled
  } = useDesktop();

  const [activeTab, setActiveTab] = useState('system');
  const [searchQuery, setSearchQuery] = useState('');
  const [sysInfo, setSysInfo] = useState(null);
  const [drives, setDrives] = useState([]);
  const [networkInfo, setNetworkInfo] = useState([]);

  useEffect(() => {
    async function load() {
      const info = await systemService.getSystemInfo();
      const drvs = await fsService.getDrives();
      const net = await systemService.getNetworkInfo();
      setSysInfo(info);
      setDrives(drvs);
      setNetworkInfo(net);
    }
    load();
  }, []);

  const navItems = [
    { id: 'system', name: 'System', icon: Cpu },
    { id: 'display', name: 'Display', icon: Monitor },
    { id: 'appearance', name: 'Appearance', icon: Palette },
    { id: 'personalization', name: 'Personalization', icon: Layout },
    { id: 'sound', name: 'Sound', icon: Volume2 },
    { id: 'network', name: 'Network', icon: Wifi },
    { id: 'storage', name: 'Storage', icon: HardDrive },
    { id: 'security', name: 'Privacy & Security', icon: ShieldCheck },
    { id: 'keyboard', name: 'Keyboard Shortcuts', icon: Keyboard },
    { id: 'apps', name: 'Applications', icon: Grid },
    { id: 'about', name: 'About SIS OS', icon: Info }
  ];

  const filteredNav = navItems.filter(item =>
    !searchQuery || item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const wallpapers = [
    { id: 'dynamic', name: 'Dynamic Particle Shift', desc: 'Animated CSS gradient with smooth keyframe transitions' },
    { id: 'nebula', name: 'Cosmic Nebula Space', desc: 'Dark starfield atmospheric radial gradient' },
    { id: 'abstract', name: 'Abstract Cyber Wave', desc: 'Modern high-tech neon blue/indigo spectrum' }
  ];

  const accents = ['#00f2fe', '#4facfe', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];

  const allApps = appRegistry.getAll();

  const handleFactoryReset = async () => {
    if (confirm('Reset all SIS OS settings and virtual storage to initial factory defaults?')) {
      await settingsService.reset();
      notificationService.notify({ title: 'Settings Restored', message: 'Defaults applied', type: 'info' });
      window.location.reload();
    }
  };

  return (
    <div style={{ display: 'flex', height: '100%', background: '#070a12', color: 'var(--text-main)' }}>
      {/* 1. Left Navigation Sidebar */}
      <div
        style={{
          width: '220px',
          background: 'rgba(15, 23, 42, 0.6)',
          borderRight: '1px solid var(--glass-border)',
          display: 'flex',
          flexDirection: 'column',
          padding: '16px 10px',
          gap: '8px'
        }}
      >
        {/* Settings Search */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid var(--glass-border)',
            borderRadius: 'var(--radius-sm)',
            padding: '6px 8px',
            marginBottom: '6px'
          }}
        >
          <Search size={13} color="var(--text-muted)" />
          <input
            type="text"
            placeholder="Search settings..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: 'var(--text-main)',
              fontSize: '11px',
              width: '100%'
            }}
          />
        </div>

        {/* Nav List */}
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '2px' }}>
          {filteredNav.map(item => {
            const IconComp = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '8px 10px',
                  borderRadius: 'var(--radius-sm)',
                  background: isActive ? 'rgba(0, 242, 254, 0.15)' : 'transparent',
                  color: isActive ? 'var(--accent-color)' : 'var(--text-main)',
                  border: 'none',
                  fontSize: '12px',
                  fontWeight: isActive ? '600' : 'normal',
                  cursor: 'pointer',
                  textAlign: 'left'
                }}
              >
                <IconComp size={15} color={isActive ? 'var(--accent-color)' : 'var(--text-muted)'} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Main Selected Settings Page */}
      <div style={{ flex: 1, padding: '24px', overflowY: 'auto' }}>
        {/* System Tab */}
        {activeTab === 'system' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <h3 style={{ fontSize: '20px', fontWeight: 'bold' }}>System Specifications</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Hardware metrics and execution subsystem status
              </p>
            </div>

            <div style={{ background: 'rgba(255, 255, 255, 0.04)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)', padding: '16px', display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
              <div>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Computer Name</span>
                <div style={{ fontSize: '14px', fontWeight: '600' }}>{sysInfo?.hostname || 'sis-workstation'}</div>
              </div>
              <div>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Operating System</span>
                <div style={{ fontSize: '14px', fontWeight: '600' }}>{sysInfo?.osName || 'SIS OS 2.0.0 Pro'}</div>
              </div>
              <div>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Processor Architecture</span>
                <div style={{ fontSize: '14px', fontWeight: '600' }}>{sysInfo?.hostArch || 'x86_64'}</div>
              </div>
              <div>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Processor Model</span>
                <div style={{ fontSize: '14px', fontWeight: '600' }}>{sysInfo?.cpuModel}</div>
              </div>
              <div>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Logical CPU Cores</span>
                <div style={{ fontSize: '14px', fontWeight: '600' }}>{sysInfo?.cpuCores} Cores</div>
              </div>
              <div>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Physical Memory</span>
                <div style={{ fontSize: '14px', fontWeight: '600' }}>{Math.round((sysInfo?.totalMemoryBytes || sysInfo?.memoryTotal || 8589934592) / (1024 * 1024 * 1024))} GB RAM</div>
              </div>
            </div>
          </div>
        )}

        {/* Display Tab */}
        {activeTab === 'display' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <h3 style={{ fontSize: '20px', fontWeight: 'bold' }}>Display Configuration</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Screen resolution and viewport metrics
              </p>
            </div>

            <div style={{ background: 'rgba(255, 255, 255, 0.04)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)', padding: '16px', display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
              <div>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Active Screen Resolution</span>
                <div style={{ fontSize: '14px', fontWeight: '600' }}>{window.innerWidth} × {window.innerHeight} px</div>
              </div>
              <div>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Display Scale Factor</span>
                <div style={{ fontSize: '14px', fontWeight: '600' }}>{window.devicePixelRatio}x (DPI Scaling)</div>
              </div>
              <div>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Color Depth</span>
                <div style={{ fontSize: '14px', fontWeight: '600' }}>24-bit TrueColor (sRGB)</div>
              </div>
              <div>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Primary Display</span>
                <div style={{ fontSize: '14px', fontWeight: '600' }}>Desktop Main Display (Internal Window Manager)</div>
              </div>
            </div>
          </div>
        )}

        {/* Appearance Tab */}
        {activeTab === 'appearance' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div>
              <h3 style={{ fontSize: '20px', fontWeight: 'bold' }}>Theme & Appearance</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Select visual styles and accent glow colors
              </p>
            </div>

            <div>
              <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '10px' }}>Theme Presets</h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
                <button
                  onClick={() => setTheme('dark')}
                  style={{
                    padding: '16px',
                    borderRadius: 'var(--radius-md)',
                    background: theme === 'dark' ? 'rgba(0, 242, 254, 0.15)' : 'rgba(255, 255, 255, 0.04)',
                    border: theme === 'dark' ? '1px solid var(--accent-color)' : '1px solid var(--glass-border)',
                    color: 'var(--text-main)',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  <Moon size={22} color="#00f2fe" />
                  <span style={{ fontSize: '13px', fontWeight: 'bold' }}>Dark Glass</span>
                </button>
                <button
                  onClick={() => setTheme('light')}
                  style={{
                    padding: '16px',
                    borderRadius: 'var(--radius-md)',
                    background: theme === 'light' ? 'rgba(0, 242, 254, 0.15)' : 'rgba(255, 255, 255, 0.04)',
                    border: theme === 'light' ? '1px solid var(--accent-color)' : '1px solid var(--glass-border)',
                    color: 'var(--text-main)',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  <Sun size={22} color="#f59e0b" />
                  <span style={{ fontSize: '13px', fontWeight: 'bold' }}>Light Glass</span>
                </button>
                <button
                  onClick={() => setTheme('cyberpunk')}
                  style={{
                    padding: '16px',
                    borderRadius: 'var(--radius-md)',
                    background: theme === 'cyberpunk' ? 'rgba(0, 242, 254, 0.15)' : 'rgba(255, 255, 255, 0.04)',
                    border: theme === 'cyberpunk' ? '1px solid var(--accent-color)' : '1px solid var(--glass-border)',
                    color: 'var(--text-main)',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  <Zap size={22} color="#ff0055" />
                  <span style={{ fontSize: '13px', fontWeight: 'bold' }}>Cyberpunk</span>
                </button>
              </div>
            </div>

            <div>
              <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '10px' }}>Accent Color Glow</h4>
              <div style={{ display: 'flex', gap: '12px' }}>
                {accents.map(c => (
                  <div
                    key={c}
                    onClick={() => setAccentColor(c)}
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: '50%',
                      background: c,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: accentColor === c ? `0 0 14px ${c}` : 'none'
                    }}
                  >
                    {accentColor === c && <Check size={16} color="#000" />}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Personalization Tab */}
        {activeTab === 'personalization' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <h3 style={{ fontSize: '20px', fontWeight: 'bold' }}>Personalization</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Desktop wallpaper and workspace layouts
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {wallpapers.map(wp => (
                <div
                  key={wp.id}
                  onClick={() => setWallpaper(wp.id)}
                  style={{
                    padding: '14px',
                    borderRadius: 'var(--radius-md)',
                    background: wallpaper === wp.id ? 'rgba(0, 242, 254, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                    border: wallpaper === wp.id ? '1px solid var(--accent-color)' : '1px solid var(--glass-border)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}
                >
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: '600' }}>{wp.name}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>{wp.desc}</div>
                  </div>
                  {wallpaper === wp.id && <Check size={18} color="var(--accent-color)" />}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Sound Tab */}
        {activeTab === 'sound' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <h3 style={{ fontSize: '20px', fontWeight: 'bold' }}>Sound & Audio Synthesizer</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Web Audio API synthesizer chimes and system audio feedback
              </p>
            </div>

            <div style={{ background: 'rgba(255, 255, 255, 0.04)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)', padding: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: '14px', fontWeight: '600' }}>Audio Synthesizer Engine</div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Plays OS boot chime and window snap feedback</div>
              </div>
              <button
                onClick={() => setSoundEnabled(!soundEnabled)}
                style={{
                  padding: '6px 14px',
                  borderRadius: 'var(--radius-full)',
                  border: 'none',
                  background: soundEnabled ? 'var(--accent-color)' : 'rgba(255,255,255,0.1)',
                  color: soundEnabled ? '#000' : 'var(--text-main)',
                  fontWeight: 'bold',
                  fontSize: '12px',
                  cursor: 'pointer'
                }}
              >
                {soundEnabled ? 'Enabled' : 'Muted'}
              </button>
            </div>

            <div>
              <button
                onClick={() => sound.playBootChime()}
                style={{
                  padding: '8px 16px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'rgba(255, 255, 255, 0.08)',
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

        {/* Network Tab */}
        {activeTab === 'network' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <h3 style={{ fontSize: '20px', fontWeight: 'bold' }}>Network Interfaces</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Active IP configuration and connectivity status
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {networkInfo.map((iface, idx) => (
                <div key={idx} style={{ background: 'rgba(255, 255, 255, 0.04)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)', padding: '16px' }}>
                  <div style={{ fontSize: '14px', fontWeight: 'bold', color: 'var(--accent-color)', marginBottom: '8px' }}>{iface.name}</div>
                  <div style={{ fontSize: '12px' }}>IP Address: <code>{iface.address}</code></div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Netmask: {iface.netmask}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>MAC: {iface.mac}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Storage Tab */}
        {activeTab === 'storage' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <h3 style={{ fontSize: '20px', fontWeight: 'bold' }}>Storage & Drives</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Detected volumes and storage reset
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {drives.map(d => (
                <div key={d.path} style={{ background: 'rgba(255, 255, 255, 0.04)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)', padding: '14px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <HardDrive size={22} color="#ec4899" />
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: '600' }}>{d.name}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Mount Path: {d.path}</div>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: '16px', padding: '16px', background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 'var(--radius-md)' }}>
              <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#f87171' }}>Factory Storage Reset</div>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '6px 0 12px 0' }}>
                Restore all settings, window positions, and virtual filesystem files to factory defaults.
              </p>
              <button
                onClick={handleFactoryReset}
                style={{
                  padding: '6px 14px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'rgba(239, 68, 68, 0.2)',
                  border: '1px solid #ef4444',
                  color: '#f87171',
                  fontWeight: 'bold',
                  fontSize: '12px',
                  cursor: 'pointer'
                }}
              >
                <RotateCcw size={13} style={{ display: 'inline', marginRight: '4px' }} /> Restore Factory Defaults
              </button>
            </div>
          </div>
        )}

        {/* Privacy & Security Tab */}
        {activeTab === 'security' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <h3 style={{ fontSize: '20px', fontWeight: 'bold' }}>Privacy & Security</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Electron process isolation and sandbox guarantees
              </p>
            </div>

            <div style={{ background: 'rgba(255, 255, 255, 0.04)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '13px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#10b981' }}>
                <Check size={16} /> <strong>Context Isolation:</strong> Enabled (Renderer isolated from Node.js runtime)
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#10b981' }}>
                <Check size={16} /> <strong>Node Integration:</strong> Disabled in Renderer
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#10b981' }}>
                <Check size={16} /> <strong>Validated IPC Channels:</strong> Strict parameter sanitization active
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#10b981' }}>
                <Check size={16} /> <strong>External Navigation Guards:</strong> Popups and external URLs blocked
              </div>
            </div>
          </div>
        )}

        {/* Keyboard Shortcuts Tab */}
        {activeTab === 'keyboard' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <h3 style={{ fontSize: '20px', fontWeight: 'bold' }}>Keyboard Shortcuts</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Global operating system hotkeys
              </p>
            </div>

            <div style={{ background: 'rgba(255, 255, 255, 0.04)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
              {[
                { key: 'Ctrl + K', desc: 'Open Global Search Overlay' },
                { key: 'Alt + Tab', desc: 'Switch Between Open Application Windows' },
                { key: 'Win + D', desc: 'Toggle Show Desktop (Minimize all / Restore)' },
                { key: 'Win + E', desc: 'Launch Files Explorer' },
                { key: 'Win + R', desc: 'Launch Terminal Shell' },
                { key: 'Win + L', desc: 'Lock Desktop Workstation' },
                { key: 'Ctrl + Alt + Del', desc: 'Launch System Monitor & Task Manager' },
                { key: 'Ctrl + S', desc: 'Save Active File in Text Editor' },
                { key: 'Escape', desc: 'Close open dialogs, menus, and overlays' }
              ].map((row, idx) => (
                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 16px', borderBottom: '1px solid rgba(255,255,255,0.05)', fontSize: '12px' }}>
                  <span style={{ color: 'var(--text-muted)' }}>{row.desc}</span>
                  <kbd style={{ background: 'rgba(255,255,255,0.1)', padding: '2px 8px', borderRadius: '4px', fontFamily: 'var(--font-mono)' }}>{row.key}</kbd>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Applications Tab */}
        {activeTab === 'apps' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <h3 style={{ fontSize: '20px', fontWeight: 'bold' }}>Installed Applications</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Catalog of built-in system applications
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {allApps.map(app => (
                <div key={app.id} style={{ background: 'rgba(255, 255, 255, 0.04)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)', padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 'bold' }}>{app.name} ({app.title})</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{app.desc}</div>
                  </div>
                  <span style={{ fontSize: '11px', background: 'rgba(0, 242, 254, 0.15)', color: 'var(--accent-color)', padding: '2px 8px', borderRadius: '4px' }}>
                    {app.category}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* About Tab */}
        {activeTab === 'about' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <h3 style={{ fontSize: '20px', fontWeight: 'bold' }}>About SIS OS</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
                System build metadata and execution runtime status
              </p>
            </div>

            <div style={{ background: 'rgba(255, 255, 255, 0.04)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)', padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'var(--accent-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: '#000', fontSize: '18px' }}>
                  SIS
                </div>
                <div>
                  <h4 style={{ fontSize: '16px', fontWeight: 'bold' }}>SIS OS Pro Desktop</h4>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Production Build 2026.08</div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', marginTop: '12px', fontSize: '12px' }}>
                <div><strong>Electron Version:</strong> {sysInfo?.electronVersion || '44.0.0'}</div>
                <div><strong>Node.js Version:</strong> {sysInfo?.nodeVersion || '22.15.0'}</div>
                <div><strong>Host Architecture:</strong> {sysInfo?.hostArch || 'x86_64'}</div>
                <div><strong>Host Platform:</strong> {sysInfo?.hostPlatform || 'Windows / Web'}</div>
              </div>

              <div style={{ marginTop: '12px', padding: '12px', background: 'rgba(0, 242, 254, 0.08)', border: '1px solid rgba(0, 242, 254, 0.2)', borderRadius: 'var(--radius-sm)', fontSize: '12px' }}>
                <strong>Bare-Metal Kernel:</strong> Experimental / Development (Protected Mode x86_64 kernel in <code>baremetal_kernel/</code>).
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
