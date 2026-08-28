import React, { useState, useEffect } from 'react';
import { useDesktop } from './desktopStore.jsx';
import { Wifi, Volume2, VolumeX, Bell, Check } from 'lucide-react';

export const SystemTray = () => {
  const {
    soundEnabled,
    setSoundEnabled,
    isNotificationOpen,
    setIsNotificationOpen,
    notifications
  } = useDesktop();

  const [timeStr, setTimeStr] = useState('');
  const [dateStr, setDateStr] = useState('');
  const [showVolumePopup, setShowVolumePopup] = useState(false);
  const [showNetworkPopup, setShowNetworkPopup] = useState(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      setDateStr(now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' }));
    };
    updateTime();
    const timer = setInterval(updateTime, 10000); // Efficient 10s tick
    return () => clearInterval(timer);
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', position: 'relative' }}>
      {/* Network Tray Button */}
      <button
        onClick={() => {
          setShowNetworkPopup(!showNetworkPopup);
          setShowVolumePopup(false);
        }}
        style={{
          background: 'transparent',
          border: 'none',
          color: 'var(--text-main)',
          padding: '6px',
          borderRadius: 'var(--radius-sm)',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center'
        }}
        aria-label="Network Status"
        title="Network: Connected"
      >
        <Wifi size={16} color="#10b981" />
      </button>

      {/* Network Flyout Popup */}
      {showNetworkPopup && (
        <div
          style={{
            position: 'absolute',
            bottom: '50px',
            right: '120px',
            background: 'var(--menu-bg)',
            backdropFilter: 'blur(20px)',
            border: '1px solid var(--glass-border)',
            borderRadius: 'var(--radius-md)',
            padding: '12px',
            width: '200px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.6)',
            zIndex: 99999
          }}
        >
          <div style={{ fontSize: '12px', fontWeight: 'bold', marginBottom: '4px' }}>Ethernet / Wi-Fi</div>
          <div style={{ fontSize: '11px', color: '#10b981', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Check size={12} /> Connected (1000 Mbps)
          </div>
          <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '4px' }}>IPv4 Gateway: 192.168.1.1</div>
        </div>
      )}

      {/* Audio Synthesizer Tray Button */}
      <button
        onClick={() => {
          setShowVolumePopup(!showVolumePopup);
          setShowNetworkPopup(false);
        }}
        style={{
          background: 'transparent',
          border: 'none',
          color: soundEnabled ? 'var(--text-main)' : 'var(--text-muted)',
          padding: '6px',
          borderRadius: 'var(--radius-sm)',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center'
        }}
        aria-label="Audio Synthesizer"
        title={soundEnabled ? 'Sound: Enabled' : 'Sound: Muted'}
      >
        {soundEnabled ? <Volume2 size={16} color="var(--accent-color)" /> : <VolumeX size={16} />}
      </button>

      {/* Audio Flyout Popup */}
      {showVolumePopup && (
        <div
          style={{
            position: 'absolute',
            bottom: '50px',
            right: '90px',
            background: 'var(--menu-bg)',
            backdropFilter: 'blur(20px)',
            border: '1px solid var(--glass-border)',
            borderRadius: 'var(--radius-md)',
            padding: '12px',
            width: '180px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.6)',
            zIndex: 99999
          }}
        >
          <div style={{ fontSize: '12px', fontWeight: 'bold', marginBottom: '8px' }}>Web Audio Synthesizer</div>
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            style={{
              width: '100%',
              padding: '6px',
              borderRadius: 'var(--radius-sm)',
              background: soundEnabled ? 'var(--accent-color)' : 'rgba(255,255,255,0.1)',
              color: soundEnabled ? '#000' : 'var(--text-main)',
              border: 'none',
              fontWeight: '600',
              fontSize: '11px',
              cursor: 'pointer'
            }}
          >
            {soundEnabled ? 'Mute Sounds' : 'Enable Sounds'}
          </button>
        </div>
      )}

      {/* Notification Center Trigger */}
      <button
        onClick={() => setIsNotificationOpen(!isNotificationOpen)}
        style={{
          background: 'transparent',
          border: 'none',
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
