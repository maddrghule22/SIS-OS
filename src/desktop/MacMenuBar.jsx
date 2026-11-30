import React, { useState, useEffect } from 'react';
import { useDesktop } from './desktopStore.jsx';
import { appRegistry } from '../services/appRegistry.js';
import { sessionService } from '../services/sessionService.js';
import {
  Command,
  Search,
  Wifi,
  BatteryCharging,
  SlidersHorizontal,
  Bell,
  ShieldCheck,
  Sparkles
} from 'lucide-react';

export const MacMenuBar = () => {
  const {
    windows,
    activeWindowId,
    openWindow,
    setIsSearchOpen,
    setIsNotificationOpen,
    setBootState,
    unreadCount,
    toggleControlCenter
  } = useDesktop();

  const [now, setNow] = useState(new Date());
  const [appleMenuOpen, setAppleMenuOpen] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(timer);
  }, []);

  const activeWindow = windows.find(w => w.id === activeWindowId && !w.minimized);
  const activeAppDef = activeWindow ? appRegistry.getById(activeWindow.appId || activeWindow.appName) : null;
  const activeAppName = activeAppDef?.name || activeWindow?.title || 'Finder';

  const dateStr = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const timeStr = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

  return (
    <div className="mac-menubar" onClick={(e) => e.stopPropagation()}>
      {/* Left: Apple/SIS Menu + Active App + Standard Menus */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px', position: 'relative' }}>
        <button
          className="mac-menubar-btn"
          onClick={() => setAppleMenuOpen(prev => !prev)}
          aria-label="SIS System Menu"
          style={{ fontWeight: 700, padding: '2px 8px', borderRadius: '4px', background: appleMenuOpen ? 'rgba(255,255,255,0.18)' : 'transparent' }}
        >
          <Command size={14} />
        </button>

        {appleMenuOpen && (
          <div className="mac-dropdown-menu" onMouseLeave={() => setAppleMenuOpen(false)}>
            <button onClick={() => { openWindow('about'); setAppleMenuOpen(false); }}>About SIS OS Pro</button>
            <div className="mac-menu-divider" />
            <button onClick={() => { openWindow('settings'); setAppleMenuOpen(false); }}>System Settings...</button>
            <button onClick={() => { openWindow('antivirus'); setAppleMenuOpen(false); }}>SIS Defender & XProtect</button>
            <button onClick={() => { openWindow('appStore'); setAppleMenuOpen(false); }}>App Store...</button>
            <div className="mac-menu-divider" />
            <button onClick={() => { sessionService.lockSession(); setBootState('locked'); setAppleMenuOpen(false); }}>Lock Screen</button>
            <button onClick={() => { setBootState('booting'); setAppleMenuOpen(false); }}>Restart...</button>
          </div>
        )}

        <span style={{ fontWeight: 700, fontSize: '13px', color: '#fff', letterSpacing: '-0.01em' }}>
          {activeAppName}
        </span>

        <div className="mac-menu-links">
          <span onClick={() => openWindow('fileManager')}>File</span>
          <span onClick={() => openWindow('clipboardManager')}>Edit</span>
          <span onClick={() => openWindow('settings')}>View</span>
          <span onClick={() => openWindow('systemMonitor')}>Window</span>
          <span onClick={() => openWindow('about')}>Help</span>
        </div>
      </div>

      {/* Right: Status Icons + Spotlight + Control Center + Clock */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <button
          className="mac-menubar-btn"
          onClick={() => openWindow('agiCore')}
          title="Summon SIS AGI Core"
          aria-label="SIS AGI Core"
          style={{ gap: '4px', background: 'rgba(168,85,247,0.2)', border: '1px solid rgba(168,85,247,0.35)', padding: '2px 8px', borderRadius: '10px' }}
        >
          <Sparkles size={13} color="#d8b4fe" />
          <span style={{ fontSize: '11px', fontWeight: 600, color: '#e9d5ff' }}>AGI</span>
        </button>

        <button
          className="mac-menubar-btn"
          onClick={() => openWindow('antivirus')}
          title="SIS Defender Active"
          aria-label="Antivirus Status"
        >
          <ShieldCheck size={14} color="#28c840" />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: 'rgba(255,255,255,0.88)' }} title="Battery 100% (AC Power)">
          <BatteryCharging size={15} />
          <span style={{ fontSize: '11px' }}>100%</span>
        </div>

        <Wifi size={14} color="rgba(255,255,255,0.9)" />

        <button
          className="mac-menubar-btn"
          onClick={() => setIsSearchOpen(true)}
          title="Spotlight Search (Ctrl+K)"
          aria-label="Spotlight Search"
        >
          <Search size={14} />
        </button>

        <button
          className="mac-menubar-btn"
          onClick={() => toggleControlCenter?.()}
          title="Control Center"
          aria-label="Control Center"
        >
          <SlidersHorizontal size={14} />
        </button>

        <button
          className="mac-menubar-btn"
          onClick={() => setIsNotificationOpen(prev => !prev)}
          title="Notification Center"
          aria-label="Notifications"
          style={{ position: 'relative' }}
        >
          <Bell size={14} />
          {unreadCount > 0 && (
            <span style={{ position: 'absolute', top: '1px', right: '2px', width: '6px', height: '6px', borderRadius: '50%', background: '#ff5f57' }} />
          )}
        </button>

        <span style={{ fontSize: '12px', fontWeight: 500, color: '#fff', whiteSpace: 'nowrap', marginLeft: '2px' }}>
          {dateStr} &nbsp;{timeStr}
        </span>
      </div>
    </div>
  );
};

export default MacMenuBar;
