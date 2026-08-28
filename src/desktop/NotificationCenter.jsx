import React from 'react';
import { useDesktop } from './desktopStore.jsx';
import { notificationService } from '../services/notificationService.js';
import { Bell, CheckCircle2, AlertTriangle, AlertCircle, Info, Trash2, X } from 'lucide-react';

export const NotificationCenter = () => {
  const { isNotificationOpen, setIsNotificationOpen, notifications } = useDesktop();

  if (!isNotificationOpen) return null;

  const getIcon = (type) => {
    switch (type) {
      case 'success': return <CheckCircle2 size={16} color="#10b981" />;
      case 'warning': return <AlertTriangle size={16} color="#f59e0b" />;
      case 'error': return <AlertCircle size={16} color="#ef4444" />;
      default: return <Info size={16} color="var(--accent-color)" />;
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        right: 0,
        bottom: '54px',
        width: '360px',
        maxWidth: '100vw',
        zIndex: 99999,
        background: 'var(--menu-bg)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        borderLeft: '1px solid var(--glass-border)',
        boxShadow: '-10px 0 30px rgba(0, 0, 0, 0.6)',
        display: 'flex',
        flexDirection: 'column',
        animation: 'slideLeft 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
      }}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Header */}
      <div style={{ padding: '16px', borderBottom: '1px solid var(--glass-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Bell size={18} color="var(--accent-color)" />
          <span style={{ fontSize: '14px', fontWeight: 'bold' }}>Notifications</span>
          <span style={{ fontSize: '11px', background: 'rgba(255,255,255,0.1)', padding: '2px 6px', borderRadius: '10px' }}>
            {notifications.length}
          </span>
        </div>

        <div style={{ display: 'flex', gap: '6px' }}>
          {notifications.length > 0 && (
            <button
              onClick={() => notificationService.clearAll()}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                padding: '4px',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '11px'
              }}
              title="Clear All Notifications"
            >
              <Trash2 size={13} /> Clear
            </button>
          )}
          <button
            onClick={() => setIsNotificationOpen(false)}
            style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '4px' }}
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Notifications List */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {notifications.map((n) => (
          <div
            key={n.id}
            style={{
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid var(--glass-border)',
              borderRadius: 'var(--radius-md)',
              padding: '12px',
              display: 'flex',
              gap: '10px',
              position: 'relative'
            }}
          >
            <div style={{ marginTop: '2px' }}>{getIcon(n.type)}</div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '13px', fontWeight: '600' }}>{n.title}</span>
                <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{n.timestamp}</span>
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px', lineHeight: '1.3' }}>
                {n.message}
              </div>
            </div>
            <button
              onClick={() => notificationService.dismiss(n.id)}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                padding: 0,
                alignSelf: 'flex-start'
              }}
            >
              <X size={12} />
            </button>
          </div>
        ))}

        {notifications.length === 0 && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', gap: '8px' }}>
            <Bell size={28} opacity={0.4} />
            <span style={{ fontSize: '13px' }}>No new notifications</span>
          </div>
        )}
      </div>
    </div>
  );
};
