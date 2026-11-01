import React, { useState } from 'react';
import { useDesktop } from './desktopStore.jsx';
import { notificationService } from '../services/notificationService.js';
import { appRegistry } from '../services/appRegistry.js';
import {
  Bell,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Info,
  Trash2,
  X,
  BellOff,
  ChevronDown,
  ChevronRight,
  CheckCheck,
  ExternalLink
} from 'lucide-react';

export const NotificationCenter = () => {
  const { isNotificationOpen, setIsNotificationOpen, notifications, openWindow } = useDesktop();
  const [dnd, setDnd] = useState(() => notificationService.isDndEnabled());
  const [collapsedGroups, setCollapsedGroups] = useState({});

  if (!isNotificationOpen) return null;

  const toggleGroup = (appId) => {
    setCollapsedGroups(prev => ({
      ...prev,
      [appId]: !prev[appId]
    }));
  };

  const handleToggleDnd = () => {
    const next = !dnd;
    setDnd(next);
    notificationService.setDnd(next);
  };

  const getIcon = (type) => {
    switch (type) {
      case 'success': return <CheckCircle2 size={16} color="#10b981" />;
      case 'warning': return <AlertTriangle size={16} color="#f59e0b" />;
      case 'error': return <AlertCircle size={16} color="#ef4444" />;
      default: return <Info size={16} color="var(--accent-color)" />;
    }
  };

  // Group notifications by appId
  const groups = {};
  for (const notif of notifications) {
    const appId = notif.appId || 'system';
    if (!groups[appId]) groups[appId] = [];
    groups[appId].push(notif);
  }

  const groupKeys = Object.keys(groups);

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        right: 0,
        bottom: '54px',
        width: '380px',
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
          <span style={{ fontSize: '11px', background: 'rgba(255,255,255,0.1)', padding: '2px 8px', borderRadius: '10px' }}>
            {notifications.length}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {notifications.length > 0 && (
            <>
              <button
                onClick={() => notificationService.markAllRead()}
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
                title="Mark all as read"
              >
                <CheckCheck size={14} />
              </button>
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
                <Trash2 size={13} />
              </button>
            </>
          )}
          <button
            onClick={() => setIsNotificationOpen(false)}
            style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '4px' }}
            aria-label="Close notification center"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Do Not Disturb Strip */}
      <div
        style={{
          padding: '10px 16px',
          background: dnd ? 'rgba(239, 68, 68, 0.12)' : 'rgba(255, 255, 255, 0.03)',
          borderBottom: '1px solid var(--glass-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '12px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <BellOff size={15} color={dnd ? '#ef4444' : 'var(--text-muted)'} />
          <span>Do Not Disturb</span>
        </div>
        <button
          onClick={handleToggleDnd}
          style={{
            background: dnd ? '#ef4444' : 'rgba(255, 255, 255, 0.1)',
            border: 'none',
            borderRadius: '12px',
            padding: '2px 10px',
            fontSize: '11px',
            fontWeight: '600',
            color: '#fff',
            cursor: 'pointer'
          }}
        >
          {dnd ? 'On' : 'Off'}
        </button>
      </div>

      {/* Notifications Grouped List */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '12px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {groupKeys.map(appId => {
          const appMeta = appRegistry.getById(appId);
          const appName = appMeta ? appMeta.name : (appId === 'system' ? 'System' : appId);
          const appNotifs = groups[appId];
          const isCollapsed = !!collapsedGroups[appId];

          return (
            <div key={appId} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {/* Group Header */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '4px 6px',
                  cursor: 'pointer',
                  userSelect: 'none'
                }}
                onClick={() => toggleGroup(appId)}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  {isCollapsed ? <ChevronRight size={14} color="var(--text-muted)" /> : <ChevronDown size={14} color="var(--text-muted)" />}
                  <span style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--accent-color)' }}>
                    {appName}
                  </span>
                  <span style={{ fontSize: '10px', background: 'rgba(255,255,255,0.08)', padding: '1px 6px', borderRadius: '6px', color: 'var(--text-muted)' }}>
                    {appNotifs.length}
                  </span>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    notificationService.dismissGroup(appId);
                  }}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--text-muted)',
                    fontSize: '10px',
                    cursor: 'pointer'
                  }}
                >
                  Clear Group
                </button>
              </div>

              {/* Group Items */}
              {!isCollapsed && appNotifs.map(n => (
                <div
                  key={n.id}
                  style={{
                    background: n.priority === 'high' ? 'rgba(239, 68, 68, 0.08)' : 'rgba(255, 255, 255, 0.04)',
                    border: n.priority === 'high' ? '1px solid rgba(239, 68, 68, 0.3)' : '1px solid var(--glass-border)',
                    borderRadius: 'var(--radius-md)',
                    padding: '12px',
                    display: 'flex',
                    gap: '10px',
                    position: 'relative'
                  }}
                >
                  <div style={{ marginTop: '2px' }}>{getIcon(n.type)}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-main)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {n.title}
                      </span>
                      <span style={{ fontSize: '10px', color: 'var(--text-muted)', flexShrink: 0 }}>
                        {n.timestamp}
                      </span>
                    </div>

                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px', lineHeight: '1.4' }}>
                      {n.body || n.message}
                    </div>

                    {/* App Open Action */}
                    {appMeta && (
                      <div style={{ marginTop: '8px' }}>
                        <button
                          onClick={() => {
                            openWindow(appId);
                            setIsNotificationOpen(false);
                          }}
                          style={{
                            background: 'rgba(255, 255, 255, 0.08)',
                            border: '1px solid var(--glass-border)',
                            borderRadius: 'var(--radius-sm)',
                            padding: '3px 8px',
                            color: 'var(--text-main)',
                            fontSize: '10px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px'
                          }}
                        >
                          <ExternalLink size={10} />
                          <span>Open {appName}</span>
                        </button>
                      </div>
                    )}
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
                    aria-label="Dismiss notification"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
          );
        })}

        {notifications.length === 0 && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', gap: '8px', padding: '60px 0' }}>
            <Bell size={32} opacity={0.3} />
            <span style={{ fontSize: '13px' }}>No new notifications</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationCenter;
