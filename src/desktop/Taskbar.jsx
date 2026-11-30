import React from 'react';
import { useDesktop } from './desktopStore.jsx';
import { SystemTray } from './SystemTray.jsx';
import { StartMenu } from './StartMenu.jsx';
import { appRegistry } from '../services/appRegistry.js';
import {
  LayoutGrid,
  Search,
  Folder,
  Terminal,
  Activity,
  Settings,
  FileCode,
  Calculator,
  Palette,
  Globe,
  Music,
  Wifi,
  Gamepad2,
  Layers,
  ShieldCheck,
  Sparkles,
  ShoppingBag,
  HardDrive,
  Gauge,
  FileText,
  Cpu,
  Archive,
  Users,
  Boxes,
  Container,
  Clipboard,
  Server,
  KeyRound,
  Workflow,
  BadgeCheck,
  Stethoscope
} from 'lucide-react';

const ICON_MAP = {
  Folder,
  Terminal,
  Activity,
  Settings,
  FileCode,
  Calculator,
  Palette,
  Globe,
  Music,
  Wifi,
  Gamepad2,
  ShieldCheck,
  Sparkles,
  ShoppingBag,
  HardDrive,
  Gauge,
  FileText,
  Cpu,
  Archive,
  Users,
  Boxes,
  Container,
  Clipboard,
  Server,
  KeyRound,
  Workflow,
  BadgeCheck,
  Stethoscope
};

export const Taskbar = () => {
  const {
    windows,
    activeWindowId,
    openWindow,
    focusWindow,
    minimizeWindow,
    restoreWindow,
    isStartOpen,
    setIsStartOpen,
    isSearchOpen,
    setIsSearchOpen,
    toggleShowDesktop
  } = useDesktop();

  const pinnedDockApps = [
    { id: 'fileManager', title: 'Finder / Files', icon: Folder, bg: 'linear-gradient(135deg, #38bdf8, #0284c7)' },
    { id: 'agiCore', title: 'SIS AGI Core', icon: Sparkles, bg: 'linear-gradient(135deg, #a855f7, #6366f1)' },
    { id: 'terminal', title: 'Terminal', icon: Terminal, bg: 'linear-gradient(135deg, #1e293b, #0f172a)' },
    { id: 'antivirus', title: 'SIS Defender', icon: ShieldCheck, bg: 'linear-gradient(135deg, #28c840, #15803d)' },
    { id: 'doom', title: 'DOOM (1993)', icon: Gamepad2, bg: 'linear-gradient(135deg, #ef4444, #991b1b)' },
    { id: 'settings', title: 'System Settings', icon: Settings, bg: 'linear-gradient(135deg, #64748b, #334155)' }
  ];

  const handleRunningWindowClick = (win) => {
    if (win.id === activeWindowId && !win.minimized) {
      minimizeWindow(win.id);
    } else if (win.minimized) {
      restoreWindow(win.id);
    } else {
      focusWindow(win.id);
    }
  };

  return (
    <>
      <StartMenu />

      <div className="taskbar">
        {/* Start Menu Trigger */}
        <button
          className={`taskbar-item ${isStartOpen ? 'active' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            setIsStartOpen(!isStartOpen);
          }}
          aria-label="Start Menu"
          title="Start Menu"
        >
          <LayoutGrid size={20} color="var(--accent-color)" />
        </button>

        {/* Global Search Trigger (Ctrl + K) */}
        <button
          className={`taskbar-item ${isSearchOpen ? 'active' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            setIsSearchOpen(!isSearchOpen);
          }}
          aria-label="Global Search (Ctrl+K)"
          title="Search (Ctrl + K)"
        >
          <Search size={18} />
        </button>

        <div className="taskbar-divider" />

        {/* Pinned macOS Dock Apps */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {pinnedDockApps.map(p => {
            const PIcon = p.icon;
            const isOpen = windows.some(w => (w.appId || w.appName) === p.id);
            return (
              <button
                key={p.id}
                className={`taskbar-item ${isOpen ? 'active' : ''}`}
                onClick={() => openWindow(p.id)}
                title={p.title}
                aria-label={p.title}
                style={{
                  background: p.bg,
                  borderRadius: '12px',
                  border: '1px solid rgba(255,255,255,0.22)',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.35)'
                }}
              >
                <PIcon size={20} color="#fff" />
              </button>
            );
          })}
        </div>

        {windows.length > 0 && <div className="taskbar-divider" />}

        {/* Running Windows Taskbar Icons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {windows.filter(w => !pinnedDockApps.some(p => p.id === (w.appId || w.appName))).map((win) => {
            const appDef = appRegistry.getById(win.appId || win.appName);
            const IconComp = ICON_MAP[appDef?.icon || win.icon] || Folder;
            const isActive = win.id === activeWindowId && !win.minimized;
            const isMin = win.minimized;

            return (
              <button
                key={win.id}
                className={`taskbar-item ${isActive ? 'active' : ''}`}
                onClick={() => handleRunningWindowClick(win)}
                style={{
                  opacity: isMin ? 0.65 : 1,
                  background: 'rgba(255,255,255,0.1)',
                  borderRadius: '12px',
                  border: '1px solid rgba(255,255,255,0.16)'
                }}
                aria-label={`Window: ${win.title}`}
                title={win.title}
              >
                <IconComp size={18} color={isActive ? '#fff' : 'var(--text-main)'} />
              </button>
            );
          })}
        </div>

        <div className="taskbar-divider" />

        {/* System Tray Component */}
        <SystemTray />

        {/* Show Desktop Peak Strip */}
        <button
          onClick={toggleShowDesktop}
          style={{
            width: '12px',
            height: '100%',
            background: 'transparent',
            border: 'none',
            borderLeft: '1px solid var(--glass-border)',
            cursor: 'pointer',
            marginLeft: '4px',
            padding: 0
          }}
          title="Show Desktop (Win + D)"
          aria-label="Show Desktop"
        />
      </div>
    </>
  );
};
