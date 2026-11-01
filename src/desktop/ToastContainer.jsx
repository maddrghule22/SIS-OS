import React, { useState, useEffect } from 'react';
import { notificationService } from '../services/notificationService.js';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';

export const ToastContainer = () => {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const unsub = notificationService.subscribe((list) => {
      const isDnd = notificationService.isDndEnabled();
      const active = list
        .filter(n => !n.read && (!isDnd || n.priority === 'high'))
        .slice(0, 3);
      setToasts(active);
    });
    return unsub;
  }, []);

  const getIcon = (type) => {
    switch (type) {
      case 'success': return <CheckCircle2 size={16} color="#10b981" />;
      case 'warning': return <AlertTriangle size={16} color="#f59e0b" />;
      case 'error': return <AlertCircle size={16} color="#ef4444" />;
      default: return <Info size={16} color="var(--accent-color)" />;
    }
  };

  if (toasts.length === 0) return null;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '64px',
        right: '16px',
        zIndex: 99999,
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        maxWidth: '340px'
      }}
    >
      {toasts.map(toast => (
        <div
          key={toast.id}
          style={{
            background: 'var(--menu-bg)',
            backdropFilter: 'blur(16px)',
            border: '1px solid var(--glass-border)',
            borderRadius: 'var(--radius-md)',
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5)',
            padding: '12px 14px',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '10px',
            animation: 'slideInRight 0.25s ease'
          }}
        >
          <div style={{ marginTop: '2px' }}>{getIcon(toast.type)}</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-main)' }}>{toast.title}</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px', lineHeight: '1.3' }}>{toast.message}</div>
          </div>
          <button
            onClick={() => notificationService.dismiss(toast.id)}
            style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 0 }}
          >
            <X size={13} />
          </button>
        </div>
      ))}
    </div>
  );
};
