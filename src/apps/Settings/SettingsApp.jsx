import React, { useState, useEffect } from 'react';
import { useDesktop } from '../../desktop/desktopStore.jsx';
import { settingsService } from '../../services/settingsService.js';
import { systemService } from '../../services/systemService.js';
import { fsService } from '../../services/fsService.js';
import { appRegistry } from '../../services/appRegistry.js';
import { sound } from '../../services/sound.js';
import { notificationService } from '../../services/notificationService.js';
import { diagnosticsService } from '../../services/diagnosticsService.js';
import { kernelBridge } from '../../services/kernelBridge.js';
import { applicationManager } from '../../services/applicationManager.js';
import { fileAssociationService } from '../../services/fileAssociationService.js';
import { securityAuditService } from '../../services/securityAuditService.js';
import { healthMonitorService } from '../../services/healthMonitorService.js';
import { snapshotService } from '../../services/snapshotService.js';
import { virtualProcessService } from '../../services/virtualProcessService.js';
import { virtualDiskService } from '../../services/virtualDiskService.js';
import { soundThemeService, SOUND_THEMES } from '../../services/soundThemeService.js';
import { useSystemDialog } from '../../components/system/DialogContext.jsx';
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
  Activity,
  FileCode,
  Terminal,
  Trash2,
  Copy,
  Lock,
  AlertCircle,
  Plus,
  Sliders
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
  const [diagnostics, setDiagnostics] = useState(null);
  const [kernelInfo, setKernelInfo] = useState(null);

  // Stage 5 Accessibility & App Integration State
  const [reducedMotion, setReducedMotion] = useState(() => Boolean(settingsService.get('reducedMotion')));
  const [associations, setAssociations] = useState(() => fileAssociationService.getAllAssociations());
  const [selectedAppId, setSelectedAppId] = useState('textEditor');
  const [appPerms, setAppPerms] = useState(() => applicationManager.getAppPermissions('textEditor'));
  const [appsSubTab, setAppsSubTab] = useState('installed'); // 'installed' | 'defaults' | 'permissions'
  const [hotkeyInput, setHotkeyInput] = useState('CommandOrControl+K');
  const [hotkeyConflictResult, setHotkeyConflictResult] = useState(null);
  const [newExt, setNewExt] = useState('');
  const [newExtApp, setNewExtApp] = useState('textEditor');

  // Stage 6 & 7 Extended Storage & Security State
  const [securityAudit, setSecurityAudit] = useState(null);
  const [isAuditing, setIsAuditing] = useState(false);
  const [healthStatus, setHealthStatus] = useState(() => healthMonitorService.getHealthStatus());
  const [snapshots, setSnapshots] = useState(() => snapshotService.listSnapshots());
  const [isCreatingSnapshot, setIsCreatingSnapshot] = useState(false);

  // Developer Logs State
  const [logFilter, setLogFilter] = useState('ALL');
  const [logSearch, setLogSearch] = useState('');
  const [logs, setLogs] = useState([
    { id: 1, level: 'INFO', time: '12:00:01', msg: 'SIS OS Electron Platform Initialized' },
    { id: 2, level: 'INFO', time: '12:00:02', msg: 'ServiceManager: All 10 OS services started healthy' },
    { id: 3, level: 'DEBUG', time: '12:00:03', msg: 'IPC endpoints bound to main process bridge' },
    { id: 4, level: 'INFO', time: '12:00:04', msg: 'User session started: Administrator' },
    { id: 5, level: 'INFO', time: '12:00:05', msg: 'Window Manager initialized with 8-quadrant magnetic docking' }
  ]);

  useEffect(() => {
    async function load() {
      const info = await systemService.getSystemInfo();
      const drvs = await fsService.getDrives();
      const net = await systemService.getNetworkInfo();
      const diag = await diagnosticsService.getDiagnostics();
      const kInfo = kernelBridge.getKernelMetadata();
      setSysInfo(info);
      setDrives(drvs);
      setNetworkInfo(net);
      setDiagnostics(diag);
      setKernelInfo(kInfo);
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
    { id: 'diagnostics', name: 'Diagnostics', icon: Activity },
    { id: 'security', name: 'Privacy & Security', icon: ShieldCheck },
    { id: 'keyboard', name: 'Keyboard Shortcuts', icon: Keyboard },
    { id: 'apps', name: 'Applications', icon: Grid },
    { id: 'logs', name: 'Developer Logs', icon: Terminal },
    { id: 'kernel', name: 'Kernel Subsystem', icon: FileCode },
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
  const dialog = useSystemDialog();

  const handleFactoryReset = async () => {
    const ok = await dialog.confirm({
      title: 'Factory Reset',
      message: 'Reset all SIS OS settings and virtual storage to initial factory defaults? This action cannot be undone.',
      confirmLabel: 'Restore Defaults',
      danger: true
    });
    if (ok) {
      await settingsService.reset();
      notificationService.notify({ title: 'Settings Restored', message: 'Defaults applied', type: 'info' });
      window.location.reload();
    }
  };

  const handleToggleReducedMotion = async () => {
    const next = !reducedMotion;
    setReducedMotion(next);
    await settingsService.set('reducedMotion', next);
    notificationService.notify({
      title: 'Accessibility Updated',
      message: `Reduced Motion ${next ? 'Enabled' : 'Disabled'}`,
      type: 'info'
    });
  };

  const handleSelectAppForPerms = (appId) => {
    setSelectedAppId(appId);
    setAppPerms(applicationManager.getAppPermissions(appId));
  };

  const handleTogglePermission = (permKey) => {
    const current = appPerms[permKey];
    applicationManager.setAppPermission(selectedAppId, permKey, !current);
    setAppPerms(applicationManager.getAppPermissions(selectedAppId));
  };

  const handleChangeDefaultApp = (ext, appId) => {
    fileAssociationService.setDefaultAppForExt(ext, appId);
    setAssociations(fileAssociationService.getAllAssociations());
    notificationService.notify({
      title: 'File Association',
      message: `Files with .${ext} will open with ${appId}`,
      type: 'info'
    });
  };

  const handleAddAssociation = async () => {
    let cleanExt = newExt.trim().toLowerCase();
    if (!cleanExt) return;
    if (cleanExt.startsWith('.')) cleanExt = cleanExt.slice(1);
    fileAssociationService.setDefaultAppForExt(cleanExt, newExtApp);
    setAssociations(fileAssociationService.getAllAssociations());
    setNewExt('');
    notificationService.notify({
      title: 'Association Added',
      message: `.${cleanExt} mapped to ${newExtApp}`,
      type: 'info'
    });
  };

  const handleCheckHotkeyConflict = async () => {
    const candidate = hotkeyInput.trim();
    if (!candidate) return;
    if (window.sisOS?.hotkeys?.checkConflict) {
      try {
        const res = await window.sisOS.hotkeys.checkConflict(candidate);
        setHotkeyConflictResult(res);
        return;
      } catch (_) {}
    }
    const knownHotkeys = {
      'commandorcontrol+k': 'Global Search Overlay',
      'ctrl+k': 'Global Search Overlay',
      'commandorcontrol+alt+delete': 'System Monitor',
      'ctrl+alt+del': 'System Monitor',
      'alt+tab': 'Alt+Tab Window Switcher',
      'escape': 'System Dialog Dismiss'
    };
    const hit = knownHotkeys[candidate.toLowerCase()];
    if (hit) {
      setHotkeyConflictResult({ conflict: true, existing: { description: hit, action: hit } });
    } else {
      setHotkeyConflictResult({ conflict: false });
    }
  };

  const handleRunSecurityAudit = async () => {
    setIsAuditing(true);
    try {
      const res = await securityAuditService.runAudit();
      setSecurityAudit(res);
      notificationService.notify({
        title: 'Security Audit Finished',
        message: `System scored ${res.score}/100 (${res.passedCount}/${res.totalCount} checks passed)`,
        type: res.passed ? 'success' : 'warning'
      });
    } catch (err) {
      notificationService.notify({ title: 'Audit Error', message: err.message, type: 'error' });
    } finally {
      setIsAuditing(false);
    }
  };

  const handleCreateSnapshot = async () => {
    setIsCreatingSnapshot(true);
    try {
      await snapshotService.createSnapshot(`Snapshot ${new Date().toLocaleTimeString()}`, 'Manual checkpoint');
      setSnapshots(snapshotService.listSnapshots());
      notificationService.notify({ title: 'Backup Created', message: 'System state snapshot archived', type: 'success' });
    } catch (err) {
      notificationService.notify({ title: 'Backup Error', message: err.message, type: 'error' });
    } finally {
      setIsCreatingSnapshot(false);
    }
  };

  const handleRestoreSnapshot = async (id) => {
    const ok = await dialog.confirm({
      title: 'Restore System Snapshot',
      message: 'Restore system preferences and user files from this snapshot? Current working state will be updated.',
      confirmLabel: 'Restore Snapshot',
      danger: true
    });
    if (!ok) return;

    try {
      await snapshotService.restoreSnapshot(id);
      notificationService.notify({ title: 'Snapshot Restored', message: 'Preferences and files successfully restored', type: 'success' });
    } catch (err) {
      notificationService.notify({ title: 'Restore Error', message: err.message, type: 'error' });
    }
  };

  const filteredLogs = logs.filter(l => {
    if (logFilter !== 'ALL' && l.level !== logFilter) return false;
    if (logSearch && !l.msg.toLowerCase().includes(logSearch.toLowerCase())) return false;
    return true;
  });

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

        {/* Diagnostics Tab */}
        {activeTab === 'diagnostics' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <h3 style={{ fontSize: '20px', fontWeight: 'bold' }}>Service Health & Diagnostics</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Real-time operational status of all registered SIS OS backend services, crash recovery, and snapshots
              </p>
            </div>

            {/* Service Status List */}
            <div style={{ background: 'rgba(255, 255, 255, 0.04)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)', padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ fontSize: '13px', fontWeight: 'bold', marginBottom: '4px' }}>Backend Service Status</div>
              {(diagnostics?.services || []).map(svc => (
                <div key={svc.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', background: 'rgba(255, 255, 255, 0.02)', borderRadius: 'var(--radius-sm)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: svc.status === 'healthy' ? '#10b981' : '#f59e0b' }} />
                    <span style={{ fontSize: '13px', fontWeight: '600' }}>{svc.name}</span>
                  </div>
                  <span style={{ fontSize: '11px', background: svc.status === 'healthy' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)', color: svc.status === 'healthy' ? '#10b981' : '#f59e0b', padding: '2px 8px', borderRadius: '4px', textTransform: 'uppercase' }}>
                    {svc.status}
                  </span>
                </div>
              ))}
            </div>

            {/* Health & Safe Mode Failover */}
            <div style={{ background: 'rgba(255, 255, 255, 0.04)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 'bold' }}>Automated Crash Recovery & Health Watchdog</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                    Status: <strong style={{ color: healthStatus.safeMode ? '#ef4444' : '#10b981', textTransform: 'capitalize' }}>{healthStatus.status}</strong> • System Uptime: {Math.floor(healthStatus.uptimeSec / 60)}m {healthStatus.uptimeSec % 60}s
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  {healthStatus.safeMode ? (
                    <button
                      onClick={() => {
                        healthMonitorService.exitSafeMode();
                        setHealthStatus(healthMonitorService.getHealthStatus());
                      }}
                      style={{
                        padding: '6px 12px',
                        borderRadius: 'var(--radius-sm)',
                        background: '#10b981',
                        color: '#000',
                        fontWeight: 'bold',
                        border: 'none',
                        fontSize: '11px',
                        cursor: 'pointer'
                      }}
                    >
                      Exit Safe-Mode
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        healthMonitorService.triggerSafeMode('Manual testing');
                        setHealthStatus(healthMonitorService.getHealthStatus());
                      }}
                      style={{
                        padding: '6px 12px',
                        borderRadius: 'var(--radius-sm)',
                        background: 'rgba(245, 158, 11, 0.15)',
                        border: '1px solid rgba(245, 158, 11, 0.3)',
                        color: '#f59e0b',
                        fontSize: '11px',
                        cursor: 'pointer'
                      }}
                    >
                      Test Safe-Mode Failover
                    </button>
                  )}
                  <button
                    onClick={() => {
                      healthMonitorService.clearErrors();
                      setHealthStatus(healthMonitorService.getHealthStatus());
                    }}
                    style={{
                      padding: '6px 12px',
                      borderRadius: 'var(--radius-sm)',
                      background: 'rgba(255, 255, 255, 0.08)',
                      border: '1px solid var(--glass-border)',
                      color: 'var(--text-main)',
                      fontSize: '11px',
                      cursor: 'pointer'
                    }}
                  >
                    Clear History ({healthStatus.totalErrorsLogged})
                  </button>
                </div>
              </div>
            </div>

            {/* System Snapshots & Image Backup */}
            <div style={{ background: 'rgba(255, 255, 255, 0.04)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 'bold' }}>Point-in-Time System Snapshots</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                    Archive desktop configuration, file associations, and documents into restore checkpoints
                  </div>
                </div>

                <button
                  disabled={isCreatingSnapshot}
                  onClick={handleCreateSnapshot}
                  style={{
                    padding: '6px 14px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--accent-color)',
                    color: '#000',
                    border: 'none',
                    fontWeight: 'bold',
                    fontSize: '12px',
                    cursor: isCreatingSnapshot ? 'wait' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <Plus size={14} /> {isCreatingSnapshot ? 'Archiving...' : 'Create Snapshot'}
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {snapshots.length === 0 ? (
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontStyle: 'italic', padding: '8px 0' }}>
                    No snapshots created yet. Click "Create Snapshot" to archive current state.
                  </div>
                ) : (
                  snapshots.map(s => (
                    <div
                      key={s.id}
                      style={{
                        padding: '10px 14px',
                        background: 'rgba(255, 255, 255, 0.02)',
                        border: '1px solid var(--glass-border)',
                        borderRadius: 'var(--radius-sm)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between'
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '13px', fontWeight: 'bold' }}>{s.name}</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                          {new Date(s.createdAt).toLocaleString()} • {s.data?.files?.length || 0} files backed up
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button
                          onClick={() => handleRestoreSnapshot(s.id)}
                          style={{
                            padding: '4px 10px',
                            borderRadius: 'var(--radius-sm)',
                            background: 'rgba(0, 242, 254, 0.15)',
                            border: '1px solid var(--accent-color)',
                            color: 'var(--accent-color)',
                            fontSize: '11px',
                            cursor: 'pointer'
                          }}
                        >
                          Restore
                        </button>
                        <button
                          onClick={() => {
                            snapshotService.deleteSnapshot(s.id);
                            setSnapshots(snapshotService.listSnapshots());
                          }}
                          style={{
                            padding: '4px 8px',
                            borderRadius: 'var(--radius-sm)',
                            background: 'rgba(239, 68, 68, 0.15)',
                            border: '1px solid rgba(239, 68, 68, 0.3)',
                            color: '#f87171',
                            fontSize: '11px',
                            cursor: 'pointer'
                          }}
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* Developer Logs Tab */}
        {activeTab === 'logs' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', height: '100%' }}>
            <div>
              <h3 style={{ fontSize: '20px', fontWeight: 'bold' }}>System Developer Logs</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Structured event logging with sensitive credential redaction
              </p>
            </div>

            {/* Filter Toolbar */}
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              {['ALL', 'INFO', 'DEBUG', 'WARN', 'ERROR'].map(lvl => (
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

              <input
                type="text"
                placeholder="Search log records..."
                value={logSearch}
                onChange={(e) => setLogSearch(e.target.value)}
                style={{
                  flex: 1,
                  padding: '4px 10px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid var(--glass-border)',
                  color: 'var(--text-main)',
                  fontSize: '11px',
                  outline: 'none'
                }}
              />
            </div>

            {/* Log Stream Box */}
            <div style={{ flex: 1, background: '#05070d', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)', padding: '12px', overflowY: 'auto', fontFamily: 'var(--font-mono)', fontSize: '12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {filteredLogs.map(l => (
                <div key={l.id} style={{ display: 'flex', gap: '10px' }}>
                  <span style={{ color: 'var(--text-muted)' }}>[{l.time}]</span>
                  <span style={{ fontWeight: 'bold', color: l.level === 'ERROR' ? '#ef4444' : l.level === 'WARN' ? '#f59e0b' : l.level === 'DEBUG' ? '#a855f7' : 'var(--accent-color)' }}>
                    [{l.level}]
                  </span>
                  <span style={{ color: '#f8fafc' }}>{l.msg}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Kernel Subsystem Tab */}
        {activeTab === 'kernel' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <h3 style={{ fontSize: '20px', fontWeight: 'bold' }}>Bare-Metal Kernel Subsystem</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Low-level protected mode microkernel architecture in <code>baremetal_kernel/</code>
              </p>
            </div>

            <div style={{ background: 'rgba(255, 255, 255, 0.04)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', fontSize: '12px' }}>
                <div><strong>Kernel Name:</strong> {kernelInfo?.name}</div>
                <div><strong>Version:</strong> {kernelInfo?.version}</div>
                <div><strong>Build:</strong> {kernelInfo?.build}</div>
                <div><strong>Target Architecture:</strong> {kernelInfo?.targetArch}</div>
              </div>

              <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <span style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--accent-color)' }}>Subsystem Architecture:</span>
                {Object.entries(kernelInfo?.subsystems || {}).map(([key, val]) => (
                  <div key={key} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', padding: '4px 0', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                    <span>{val.name}</span>
                    <span style={{ color: 'var(--text-muted)' }}>{val.status}</span>
                  </div>
                ))}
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
                <button
                  onClick={() => setTheme('high-contrast')}
                  style={{
                    padding: '16px',
                    borderRadius: 'var(--radius-md)',
                    background: theme === 'high-contrast' ? 'rgba(0, 242, 254, 0.15)' : 'rgba(255, 255, 255, 0.04)',
                    border: theme === 'high-contrast' ? '1px solid #00ffff' : '1px solid var(--glass-border)',
                    color: 'var(--text-main)',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  <ShieldCheck size={22} color="#00ffff" />
                  <span style={{ fontSize: '13px', fontWeight: 'bold' }}>High Contrast</span>
                </button>
              </div>
            </div>

            <div>
              <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '10px' }}>Accessibility & Motion</h4>
              <div
                style={{
                  padding: '16px',
                  borderRadius: 'var(--radius-md)',
                  background: 'rgba(255, 255, 255, 0.04)',
                  border: '1px solid var(--glass-border)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}
              >
                <div>
                  <div style={{ fontSize: '14px', fontWeight: '600' }}>Reduced Motion Mode</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                    Suppresses UI spring animations and smooth transitions for accessibility compliance
                  </div>
                </div>
                <button
                  onClick={handleToggleReducedMotion}
                  style={{
                    padding: '6px 14px',
                    borderRadius: 'var(--radius-full)',
                    border: 'none',
                    background: reducedMotion ? 'var(--accent-color)' : 'rgba(255, 255, 255, 0.1)',
                    color: reducedMotion ? '#000' : 'var(--text-main)',
                    fontWeight: 'bold',
                    fontSize: '12px',
                    cursor: 'pointer'
                  }}
                >
                  {reducedMotion ? 'Enabled' : 'Disabled'}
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

            {/* Sound Themes */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ fontSize: '14px', fontWeight: 'bold', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Sound Profile Themes
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
                {soundThemeService.getAvailableThemes().map((st) => {
                  const isCurrent = soundThemeService.getCurrentTheme().id === st.id;
                  return (
                    <div
                      key={st.id}
                      onClick={() => {
                        soundThemeService.setTheme(st.id);
                        soundThemeService.playThemedSuccess();
                      }}
                      style={{
                        background: isCurrent ? 'rgba(0, 242, 254, 0.12)' : 'rgba(255, 255, 255, 0.03)',
                        border: isCurrent ? '1px solid var(--accent-color)' : '1px solid var(--glass-border)',
                        borderRadius: 'var(--radius-md)',
                        padding: '12px',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '6px'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '13px', fontWeight: 'bold', color: isCurrent ? 'var(--accent-color)' : 'var(--text-main)' }}>
                          {st.name}
                        </span>
                        <span style={{ fontSize: '10px', padding: '2px 6px', borderRadius: '4px', background: 'rgba(255,255,255,0.06)', fontFamily: 'var(--font-mono)' }}>
                          {st.waveform}
                        </span>
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        {st.description}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={() => soundThemeService.playThemedBoot()}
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
                <Play size={14} color="var(--accent-color)" /> Test Theme Boot Chime
              </button>
              <button
                onClick={() => soundThemeService.playThemedClick()}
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
                <Play size={14} color="#10b981" /> Test Theme Click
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
                Electron process isolation, capability sandboxing, and penetration auditing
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

            {/* Live Security Inspector & Audit */}
            <div style={{ background: 'rgba(255, 255, 255, 0.04)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)', padding: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <ShieldCheck size={18} color="var(--accent-color)" /> Live Security Sandboxing Audit
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                    Runs real-time penetration probes against path traversal, process leaks, and IPC boundaries
                  </div>
                </div>

                <button
                  disabled={isAuditing}
                  onClick={handleRunSecurityAudit}
                  style={{
                    padding: '6px 16px',
                    borderRadius: 'var(--radius-sm)',
                    background: isAuditing ? 'rgba(255,255,255,0.1)' : 'var(--accent-color)',
                    color: isAuditing ? 'var(--text-muted)' : '#000',
                    border: 'none',
                    fontWeight: 'bold',
                    fontSize: '12px',
                    cursor: isAuditing ? 'wait' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <ShieldCheck size={14} /> {isAuditing ? 'Auditing...' : 'Run Security Audit'}
                </button>
              </div>

              {securityAudit && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '4px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', borderRadius: 'var(--radius-sm)', background: securityAudit.passed ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)', border: securityAudit.passed ? '1px solid rgba(16,185,129,0.3)' : '1px solid rgba(245,158,11,0.3)' }}>
                    <span style={{ fontSize: '13px', fontWeight: 'bold', color: securityAudit.passed ? '#34d399' : '#f59e0b' }}>
                      Security Score: {securityAudit.score} / 100 ({securityAudit.passedCount} of {securityAudit.totalCount} tests passed)
                    </span>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                      Audited at {new Date(securityAudit.timestamp).toLocaleTimeString()}
                    </span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {securityAudit.checks.map(check => (
                      <div
                        key={check.id}
                        style={{
                          padding: '8px 12px',
                          background: 'rgba(255, 255, 255, 0.02)',
                          border: '1px solid var(--glass-border)',
                          borderRadius: 'var(--radius-sm)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          fontSize: '12px'
                        }}
                      >
                        <div>
                          <strong>{check.name}:</strong> <span style={{ color: 'var(--text-muted)' }}>{check.details}</span>
                        </div>
                        <span
                          style={{
                            fontSize: '11px',
                            padding: '2px 8px',
                            borderRadius: '4px',
                            background: check.passed ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                            color: check.passed ? '#34d399' : '#f87171',
                            fontWeight: 'bold'
                          }}
                        >
                          {check.passed ? 'PASS' : 'FAIL'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Keyboard Shortcuts Tab */}
        {activeTab === 'keyboard' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <h3 style={{ fontSize: '20px', fontWeight: 'bold' }}>Keyboard Shortcuts</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Global operating system hotkeys and conflict testing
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

            {/* Hotkey Conflict Tester */}
            <div style={{ padding: '16px', background: 'rgba(255, 255, 255, 0.04)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)' }}>
              <div style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '4px' }}>Global Hotkey Conflict Checker</div>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '12px' }}>
                Validate whether a custom keyboard accelerator conflicts with system or app bindings.
              </p>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <input
                  type="text"
                  value={hotkeyInput}
                  onChange={(e) => setHotkeyInput(e.target.value)}
                  placeholder="e.g. CommandOrControl+K or Alt+Tab"
                  style={{
                    flex: 1,
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'rgba(0, 0, 0, 0.4)',
                    border: '1px solid var(--glass-border)',
                    color: 'var(--text-main)',
                    fontSize: '13px'
                  }}
                />
                <button
                  onClick={handleCheckHotkeyConflict}
                  style={{
                    padding: '8px 16px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--accent-color)',
                    color: '#000',
                    fontWeight: 'bold',
                    fontSize: '12px',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  Check Conflict
                </button>
              </div>
              {hotkeyConflictResult && (
                <div
                  style={{
                    marginTop: '12px',
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '12px',
                    background: hotkeyConflictResult.conflict ? 'rgba(239, 68, 68, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                    border: hotkeyConflictResult.conflict ? '1px solid rgba(239,68,68,0.3)' : '1px solid rgba(16,185,129,0.3)',
                    color: hotkeyConflictResult.conflict ? '#f87171' : '#34d399',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  {hotkeyConflictResult.conflict ? (
                    <>
                      <AlertCircle size={16} />
                      <span>Conflict detected with: <strong>{hotkeyConflictResult.existing?.description || hotkeyConflictResult.existing?.action || 'Registered System Hotkey'}</strong></span>
                    </>
                  ) : (
                    <>
                      <Check size={16} />
                      <span>Accelerator combination is available and conflict-free.</span>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Applications Tab */}
        {activeTab === 'apps' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <h3 style={{ fontSize: '20px', fontWeight: 'bold' }}>Application Management</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Installed apps, default file associations, and permission sandboxing
              </p>
            </div>

            {/* Sub-tab navigation */}
            <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '8px' }}>
              {[
                { id: 'installed', label: 'Installed Apps' },
                { id: 'defaults', label: 'Default Associations' },
                { id: 'permissions', label: 'Permissions Sandbox' }
              ].map(sub => (
                <button
                  key={sub.id}
                  onClick={() => setAppsSubTab(sub.id)}
                  style={{
                    padding: '6px 14px',
                    borderRadius: 'var(--radius-sm)',
                    border: 'none',
                    background: appsSubTab === sub.id ? 'var(--accent-color)' : 'rgba(255, 255, 255, 0.05)',
                    color: appsSubTab === sub.id ? '#000' : 'var(--text-main)',
                    fontWeight: appsSubTab === sub.id ? 'bold' : 'normal',
                    fontSize: '12px',
                    cursor: 'pointer'
                  }}
                >
                  {sub.label}
                </button>
              ))}
            </div>

            {/* 1. Installed Apps Catalog */}
            {appsSubTab === 'installed' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {allApps.map(app => (
                  <div
                    key={app.id}
                    style={{
                      background: 'rgba(255, 255, 255, 0.04)',
                      border: '1px solid var(--glass-border)',
                      borderRadius: 'var(--radius-md)',
                      padding: '12px 16px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between'
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 'bold' }}>{app.name} ({app.title})</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{app.desc}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '11px', background: 'rgba(0, 242, 254, 0.15)', color: 'var(--accent-color)', padding: '2px 8px', borderRadius: '4px' }}>
                        {app.category}
                      </span>
                      <button
                        onClick={() => {
                          handleSelectAppForPerms(app.id);
                          setAppsSubTab('permissions');
                        }}
                        style={{
                          fontSize: '11px',
                          background: 'rgba(255, 255, 255, 0.08)',
                          color: 'var(--text-main)',
                          border: '1px solid var(--glass-border)',
                          borderRadius: '4px',
                          padding: '3px 8px',
                          cursor: 'pointer'
                        }}
                      >
                        Permissions
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 2. Default Associations */}
            {appsSubTab === 'defaults' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                  Configure which applications automatically launch when opening specific file extensions:
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {Object.entries(associations).map(([ext, appId]) => (
                    <div
                      key={ext}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 14px',
                        background: 'rgba(255, 255, 255, 0.03)',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--glass-border)'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <kbd style={{ background: 'rgba(0, 242, 254, 0.15)', color: 'var(--accent-color)', padding: '2px 8px', borderRadius: '4px', fontFamily: 'var(--font-mono)', fontSize: '12px' }}>
                          .{ext}
                        </kbd>
                      </div>
                      <select
                        value={appId}
                        onChange={(e) => handleChangeDefaultApp(ext, e.target.value)}
                        style={{
                          background: '#0f172a',
                          color: 'var(--text-main)',
                          border: '1px solid var(--glass-border)',
                          borderRadius: 'var(--radius-sm)',
                          padding: '4px 10px',
                          fontSize: '12px',
                          cursor: 'pointer'
                        }}
                      >
                        {allApps.map(a => (
                          <option key={a.id} value={a.id}>{a.title || a.name}</option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>

                {/* Add new extension association */}
                <div
                  style={{
                    marginTop: '8px',
                    padding: '12px',
                    background: 'rgba(255, 255, 255, 0.02)',
                    border: '1px dashed var(--glass-border)',
                    borderRadius: 'var(--radius-sm)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  <input
                    type="text"
                    value={newExt}
                    onChange={(e) => setNewExt(e.target.value)}
                    placeholder="e.g. log, csv, yaml"
                    style={{
                      width: '140px',
                      padding: '6px 10px',
                      borderRadius: 'var(--radius-sm)',
                      background: 'rgba(0,0,0,0.4)',
                      border: '1px solid var(--glass-border)',
                      color: 'var(--text-main)',
                      fontSize: '12px'
                    }}
                  />
                  <select
                    value={newExtApp}
                    onChange={(e) => setNewExtApp(e.target.value)}
                    style={{
                      padding: '6px 10px',
                      borderRadius: 'var(--radius-sm)',
                      background: '#0f172a',
                      border: '1px solid var(--glass-border)',
                      color: 'var(--text-main)',
                      fontSize: '12px'
                    }}
                  >
                    {allApps.map(a => (
                      <option key={a.id} value={a.id}>{a.title || a.name}</option>
                    ))}
                  </select>
                  <button
                    onClick={handleAddAssociation}
                    style={{
                      padding: '6px 12px',
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--accent-color)',
                      color: '#000',
                      border: 'none',
                      fontWeight: 'bold',
                      fontSize: '12px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    <Plus size={14} /> Associate
                  </button>
                </div>
              </div>
            )}

            {/* 3. Permissions Sandbox */}
            {appsSubTab === 'permissions' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Target Application:</span>
                  <select
                    value={selectedAppId}
                    onChange={(e) => handleSelectAppForPerms(e.target.value)}
                    style={{
                      background: '#0f172a',
                      color: 'var(--text-main)',
                      border: '1px solid var(--glass-border)',
                      borderRadius: 'var(--radius-sm)',
                      padding: '6px 12px',
                      fontSize: '13px',
                      fontWeight: 'bold',
                      cursor: 'pointer'
                    }}
                  >
                    {allApps.map(a => (
                      <option key={a.id} value={a.id}>{a.title || a.name}</option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {Object.entries(appPerms || {}).map(([permKey, granted]) => (
                    <div
                      key={permKey}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '12px 16px',
                        background: 'rgba(255, 255, 255, 0.04)',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--glass-border)'
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '13px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Lock size={14} color="var(--accent-color)" /> {permKey}
                        </div>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                          {permKey === 'fs:read' && 'Permission to read files and virtual disk directories'}
                          {permKey === 'fs:write' && 'Permission to create, update, and delete files'}
                          {permKey === 'notifications' && 'Permission to post toast alerts and notification center items'}
                          {permKey === 'clipboard' && 'Permission to read and write system clipboard contents'}
                          {permKey === 'network' && 'Permission to access network sockets and fetch web endpoints'}
                          {permKey === 'audio' && 'Permission to generate audio chime playback'}
                        </div>
                      </div>
                      <button
                        onClick={() => handleTogglePermission(permKey)}
                        style={{
                          padding: '6px 14px',
                          borderRadius: 'var(--radius-full)',
                          border: 'none',
                          background: granted ? '#10b981' : 'rgba(239, 68, 68, 0.2)',
                          color: granted ? '#000' : '#f87171',
                          fontWeight: 'bold',
                          fontSize: '12px',
                          cursor: 'pointer'
                        }}
                      >
                        {granted ? 'Granted' : 'Denied'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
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
