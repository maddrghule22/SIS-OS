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
  Layers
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
  Gamepad2
};

export const Taskbar = () => {
  const {
    windows,
    activeWindowId,
    focusWindow,
    minimizeWindow,
    restoreWindow,
    isStartOpen,
    setIsStartOpen,
    isSearchOpen,
    setIsSearchOpen,
    toggleShowDesktop
  } = useDesktop();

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

        {/* Running Windows Taskbar Icons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {windows.map((win) => {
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
                  borderBottom: isActive ? '2px solid var(--accent-color)' : 'none'
                }}
                aria-label={`Window: ${win.title}`}
                title={win.title}
              >
                <IconComp size={18} color={isActive ? 'var(--accent-color)' : 'var(--text-main)'} />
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
