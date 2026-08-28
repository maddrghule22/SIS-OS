import React from 'react';
import { useOS } from '../context/OSContext';
import { notificationService } from '../services/notificationService';
import { Bell, Trash2, CheckCheck, X, Info, CheckCircle2, AlertTriangle, AlertCircle } from 'lucide-react';

export const NotificationCenter = () => {
  const { isNotificationOpen, setIsNotificationOpen, notifications } = useOS();

  if (!isNotificationOpen) return null;

  const getIcon = (type) => {
    switch (type) {
      case 'success': return <CheckCircle2 size={16} color="#10b981" />;
      case 'warning': return <AlertTriangle size={16} color="#f59e0b" />;
      case 'error': return <AlertCircle size={16} color="#ef4444" />;
      default: return <Info size={16} color="#00f2fe" />;
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        right: 0,
        bottom: 54,
        width: '360px',
        zIndex: 9999,
        background: 'var(--menu-bg)',
        backdropFilter: 'blur(24px)',
        borderLeft: '1px solid var(--glass-border)',
        boxShadow: '-10px 0 30px rgba(0, 0, 0, 0.5)',
        display: 'flex',
        flexDirection: 'column',
        animation: 'slideLeft 0.25s cubic-bezier(0.16, 1, 0.3, 1)'
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '16px',
          borderBottom: '1px solid var(--glass-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Bell size={18} color="var(--accent-color)" />
          <h3 style={{ fontSize: '15px', fontWeight: '600' }}>Notification Center</h3>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={() => notificationService.markAllRead()}
            title="Mark all as read"
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: '4px'
            }}
          >
            <CheckCheck size={16} />
          </button>
          <button
            onClick={() => notificationService.clearAll()}
            title="Clear all notifications"
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: '4px'
            }}
          >
            <Trash2 size={16} />
          </button>
          <button
            onClick={() => setIsNotificationOpen(false)}
            title="Close panel"
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: '4px'
            }}
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Notifications List */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '12px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {notifications.map((n) => (
          <div
            key={n.id}
            style={{
              background: n.read ? 'rgba(255, 255, 255, 0.03)' : 'rgba(255, 255, 255, 0.08)',
              border: '1px solid var(--glass-border)',
              borderRadius: 'var(--radius-md)',
              padding: '12px',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              position: 'relative'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {getIcon(n.type)}
                <span style={{ fontSize: '13px', fontWeight: '600' }}>{n.title}</span>
              </div>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{n.timestamp}</span>
            </div>

            <p style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: '1.4' }}>
              {n.message}
            </p>

            <button
              onClick={() => notificationService.dismiss(n.id)}
              style={{
                position: 'absolute',
                top: 8,
                right: 8,
                background: 'transparent',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer'
              }}
            >
              <X size={12} />
            </button>
          </div>
        ))}

        {notifications.length === 0 && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', gap: '8px' }}>
            <Bell size={32} opacity={0.3} />
            <span style={{ fontSize: '13px' }}>No new notifications</span>
          </div>
        )}
      </div>
    </div>
  );
};
