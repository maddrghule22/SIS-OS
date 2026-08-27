import React, { useState, useEffect } from 'react';
import { useOS } from '../context/OSContext';
import * as Icons from 'lucide-react';
import {
  Search,
  Folder,
  Terminal,
  FileText,
  Settings,
  Activity,
  Globe,
  Calculator,
  Palette,
  Gamepad2,
  Sliders,
  Wifi,
  Volume2,
  BatteryCharging
} from 'lucide-react';

const APPS_LIST = [
  { id: 'fileManager', name: 'File Explorer', icon: 'Folder', color: '#3b82f6', desc: 'Browse Virtual File System' },
  { id: 'terminal', name: 'Terminal', icon: 'Terminal', color: '#10b981', desc: 'SIS Shell CLI Interface' },
  { id: 'textEditor', name: 'Text Editor', icon: 'FileText', color: '#f59e0b', desc: 'Edit text and code files' },
  { id: 'settings', name: 'Settings', icon: 'Settings', color: '#6366f1', desc: 'Customization & Specs' },
  { id: 'taskManager', name: 'Task Manager', icon: 'Activity', color: '#ef4444', desc: 'Monitor CPU, RAM & Processes' },
  { id: 'browser', name: 'Web Browser', icon: 'Globe', color: '#06b6d4', desc: 'Simulated Web Browser' },
  { id: 'calculator', name: 'Calculator', icon: 'Calculator', color: '#ec4899', desc: 'Scientific Glass Calculator' },
  { id: 'paint', name: 'Canvas Paint', icon: 'Palette', color: '#8b5cf6', desc: 'Freehand Drawing Tool' },
  { id: 'snake', name: 'Snake Arcade', icon: 'Gamepad2', color: '#10b981', desc: 'Retro Arcade Game' }
];

export const Taskbar = () => {
  const {
    windows,
    activeWindowId,
    openWindow,
    restoreWindow,
    minimizeWindow,
    isStartOpen,
    toggleStartMenu,
    toggleControlCenter
  } = useOS();

  const [time, setTime] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const filteredApps = APPS_LIST.filter(app =>
    app.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    app.desc.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      {/* Start Menu Popover */}
      {isStartOpen && (
        <div className="glass-panel start-menu">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #00f2fe, #4facfe)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#000',
                fontWeight: 'bold',
                fontSize: '14px'
              }}
            >
              SIS
            </div>
            <div>
              <h3 style={{ fontSize: '15px', fontWeight: '600' }}>SIS OS Applications</h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Search and launch built-in apps</p>
            </div>
          </div>

          <div style={{ position: 'relative' }}>
            <input
              type="text"
              className="start-menu-search"
              placeholder="Search apps, tools, settings..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus
            />
            <Search size={16} style={{ position: 'absolute', right: 14, top: 12, color: 'var(--text-muted)' }} />
          </div>

          <div className="start-apps-grid">
            {filteredApps.map(app => {
              const IconComp = Icons[app.icon] || Icons.AppWindow;
              return (
                <div
                  key={app.id}
                  className="start-app-card"
                  onClick={() => openWindow(app.id)}
                >
                  <div className="start-app-icon" style={{ background: app.color }}>
                    <IconComp size={22} color="#ffffff" />
                  </div>
                  <span style={{ fontSize: '12px', fontWeight: '500', textAlign: 'center' }}>
                    {app.name}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Dock / Taskbar */}
      <div className="taskbar">
        {/* Start Button */}
        <button
          className={`taskbar-item ${isStartOpen ? 'active' : ''}`}
          onClick={toggleStartMenu}
          title="Start Menu"
        >
          <div
            style={{
              width: 26,
              height: 26,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #00f2fe, #4facfe)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 'bold',
              fontSize: '11px',
              color: '#000'
            }}
          >
            S
          </div>
        </button>

        <div className="taskbar-divider" />

        {/* Pinned App Launchers */}
        {APPS_LIST.slice(0, 5).map(app => {
          const IconComp = Icons[app.icon] || Icons.AppWindow;
          const openWin = windows.find(w => w.appName === app.id);
          const isActive = openWin && openWin.id === activeWindowId && !openWin.minimized;

          return (
            <button
              key={app.id}
              className={`taskbar-item ${openWin ? 'active' : ''}`}
              onClick={() => {
                if (openWin) {
                  if (openWin.minimized) restoreWindow(openWin.id);
                  else if (openWin.id === activeWindowId) minimizeWindow(openWin.id);
                  else restoreWindow(openWin.id);
                } else {
                  openWindow(app.id);
                }
              }}
              title={app.name}
            >
              <IconComp size={22} color={app.color} />
            </button>
          );
        })}

        <div className="taskbar-divider" />

        {/* Dynamic Running Windows not in pinned list */}
        {windows
          .filter(w => !APPS_LIST.slice(0, 5).some(a => a.id === w.appName))
          .map(w => {
            const IconComp = Icons[w.icon] || Icons.AppWindow;
            return (
              <button
                key={w.id}
                className={`taskbar-item ${w.id === activeWindowId && !w.minimized ? 'active' : ''}`}
                onClick={() => {
                  if (w.minimized) restoreWindow(w.id);
                  else if (w.id === activeWindowId) minimizeWindow(w.id);
                  else restoreWindow(w.id);
                }}
                title={w.title}
              >
                <IconComp size={22} style={{ color: 'var(--accent-color)' }} />
              </button>
            );
          })}

        {/* System Tray */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginLeft: 'auto', paddingLeft: '8px' }}>
          <div
            onClick={toggleControlCenter}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 12px',
              borderRadius: 'var(--radius-full)',
              background: 'rgba(255, 255, 255, 0.08)',
              cursor: 'pointer',
              fontSize: '12px'
            }}
            title="Control Center & Tray"
          >
            <Wifi size={14} color="#10b981" />
            <Volume2 size={14} />
            <BatteryCharging size={14} color="#00f2fe" />
            <span style={{ fontWeight: '600', marginLeft: '4px' }}>{time}</span>
          </div>
        </div>
      </div>
    </>
  );
};
