import React, { useState, useEffect } from 'react';
import { useOS } from '../context/OSContext';
import { appRegistry } from '../services/appRegistry';
import { StartMenu } from './StartMenu';
import * as Icons from 'lucide-react';
import {
  Search,
  Wifi,
  Volume2,
  BatteryCharging,
  Bell,
  Sliders,
  Minus
} from 'lucide-react';

export const Taskbar = () => {
  const {
    windows,
    activeWindowId,
    openWindow,
    restoreWindow,
    minimizeWindow,
    isStartOpen,
    setIsStartOpen,
    toggleControlCenter,
    isNotificationOpen,
    setIsNotificationOpen,
    setIsSearchOpen,
    toggleShowDesktop,
    notifications
  } = useOS();

  const [time, setTime] = useState('');
  const [date, setDate] = useState('');

  const unreadCount = notifications.filter(n => !n.read).length;
  const pinnedApps = appRegistry.getAll().filter(a => a.pinnedByDefault);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      setDate(now.toLocaleDateString([], { month: 'short', day: 'numeric' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      <StartMenu />

      <div className="taskbar">
        {/* Start Button */}
        <button
          className={`taskbar-item ${isStartOpen ? 'active' : ''}`}
          onClick={() => setIsStartOpen(prev => !prev)}
          title="Start Menu (Win)"
          aria-label="Start Menu"
        >
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #00f2fe, #4facfe)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 'bold',
              fontSize: '12px',
              color: '#000',
              boxShadow: '0 0 10px rgba(0, 242, 254, 0.4)'
            }}
          >
            S
          </div>
        </button>

        {/* Global Search Button */}
        <button
          className="taskbar-item"
          onClick={() => setIsSearchOpen(true)}
          title="Global Search (Ctrl + K)"
          aria-label="Global Search"
        >
          <Search size={18} color="var(--text-muted)" />
        </button>

        <div className="taskbar-divider" />

        {/* Pinned Application Icons */}
        {pinnedApps.map(app => {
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
              aria-label={app.name}
            >
              <IconComp size={20} color={app.color} />
            </button>
          );
        })}

        <div className="taskbar-divider" />

        {/* Running Windows not pinned */}
        {windows
          .filter(w => !pinnedApps.some(p => p.id === w.appName))
          .map(w => {
            const IconComp = Icons[w.icon] || Icons.AppWindow;
            const isActive = w.id === activeWindowId && !w.minimized;

            return (
              <button
                key={w.id}
                className={`taskbar-item ${isActive ? 'active' : ''}`}
                onClick={() => {
                  if (w.minimized) restoreWindow(w.id);
                  else if (w.id === activeWindowId) minimizeWindow(w.id);
                  else restoreWindow(w.id);
                }}
                title={w.title}
                aria-label={w.title}
              >
                <IconComp size={20} style={{ color: 'var(--accent-color)' }} />
              </button>
            );
          })}

        {/* System Tray Area */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: 'auto', paddingLeft: '8px' }}>
          {/* Quick Settings / Control Center Toggle */}
          <div
            onClick={toggleControlCenter}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 10px',
              borderRadius: 'var(--radius-full)',
              background: 'rgba(255, 255, 255, 0.08)',
              cursor: 'pointer',
              fontSize: '12px'
            }}
            title="System Tray & Quick Controls"
          >
            <Wifi size={14} color="#10b981" />
            <Volume2 size={14} />
            <BatteryCharging size={14} color="#00f2fe" />
          </div>

          {/* Clock & Date */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-end',
              cursor: 'pointer',
              padding: '2px 6px',
              lineHeight: '1.2'
            }}
            title={`${date}, ${time}`}
          >
            <span style={{ fontSize: '12px', fontWeight: '600' }}>{time}</span>
            <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{date}</span>
          </div>

          {/* Notification Center Bell */}
          <button
            onClick={() => setIsNotificationOpen(prev => !prev)}
            style={{
              position: 'relative',
              background: 'transparent',
              border: 'none',
              color: 'var(--text-main)',
              cursor: 'pointer',
              padding: '6px'
            }}
            title="Notification Center"
          >
            <Bell size={16} />
            {unreadCount > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: 2,
                  right: 2,
                  background: 'var(--accent-color)',
                  color: '#000',
                  borderRadius: '50%',
                  fontSize: '9px',
                  fontWeight: 'bold',
                  width: 14,
                  height: 14,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                {unreadCount}
              </span>
            )}
          </button>

          {/* Show Desktop Sliver */}
          <div
            onClick={toggleShowDesktop}
            style={{
              width: '6px',
              height: '28px',
              borderRadius: '2px',
              background: 'rgba(255, 255, 255, 0.2)',
              cursor: 'pointer',
              marginLeft: '4px'
            }}
            title="Show Desktop (Win + D)"
          />
        </div>
      </div>
    </>
  );
};
