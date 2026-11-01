import React, { useState, useEffect } from 'react';
import { useDesktop } from './desktopStore.jsx';
import { Wifi, Volume2, VolumeX, Bell, Sliders } from 'lucide-react';
import { ControlCenter } from '../apps/ControlCenter/ControlCenter.jsx';

export const SystemTray = () => {
  const {
    soundEnabled,
    isNotificationOpen,
    setIsNotificationOpen,
    isControlCenterOpen,
    setIsControlCenterOpen,
    notifications
  } = useDesktop();

  const [timeStr, setTimeStr] = useState('');
  const [dateStr, setDateStr] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      setDateStr(now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' }));
    };
    updateTime();
    const timer = setInterval(updateTime, 10000); // 10s tick
    return () => clearInterval(timer);
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', position: 'relative' }}>
      {/* Unified Control Center Trigger Pill */}
      <button
        onClick={() => {
          setIsControlCenterOpen(!isControlCenterOpen);
          setIsNotificationOpen(false);
        }}
        style={{
          background: isControlCenterOpen ? 'rgba(0, 242, 254, 0.18)' : 'rgba(255, 255, 255, 0.05)',
          border: isControlCenterOpen ? '1px solid var(--accent-color)' : '1px solid var(--glass-border)',
          color: 'var(--text-main)',
          padding: '5px 10px',
          borderRadius: 'var(--radius-md)',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          transition: 'all 0.15s ease'
        }}
        aria-label="Control Center"
        title="Open Control Center"
      >
        <Wifi size={14} color="#10b981" />
        {soundEnabled ? (
          <Volume2 size={14} color="var(--accent-color)" />
        ) : (
          <VolumeX size={14} color="var(--text-muted)" />
        )}
        <Sliders size={13} color="var(--text-muted)" />
      </button>

      {/* Control Center Flyout Modal */}
      <ControlCenter
        isOpen={isControlCenterOpen}
        onClose={() => setIsControlCenterOpen(false)}
      />

      {/* Notification Center Trigger */}
      <button
        onClick={() => {
          setIsNotificationOpen(!isNotificationOpen);
          setIsControlCenterOpen(false);
        }}
        style={{
          background: isNotificationOpen ? 'rgba(0, 242, 254, 0.18)' : 'transparent',
          border: isNotificationOpen ? '1px solid var(--accent-color)' : 'none',
          color: 'var(--text-main)',
          padding: '6px',
          borderRadius: 'var(--radius-sm)',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          position: 'relative'
        }}
        aria-label="Notifications"
        title="Notifications"
      >
        <Bell size={16} />
        {unreadCount > 0 && (
          <span
            style={{
              position: 'absolute',
              top: '2px',
              right: '2px',
              width: '14px',
              height: '14px',
              borderRadius: '50%',
              background: '#ef4444',
              color: '#fff',
              fontSize: '9px',
              fontWeight: 'bold',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            {unreadCount}
          </span>
        )}
      </button>

      {/* Clock Display */}
      <div
        style={{
          fontSize: '12px',
          fontWeight: '500',
          color: 'var(--text-main)',
          padding: '0 6px',
          cursor: 'default',
          letterSpacing: '0.3px',
          userSelect: 'none'
        }}
        title={dateStr}
      >
        {timeStr}
      </div>
    </div>
  );
};

export default SystemTray;
