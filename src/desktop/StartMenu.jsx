import React, { useState } from 'react';
import { useDesktop } from './desktopStore.jsx';
import { appRegistry } from '../services/appRegistry.js';
import { notificationService } from '../services/notificationService.js';
import { userService } from '../services/userService.js';
import { useSystemDialog } from '../components/system/DialogContext.jsx';
import {
  Search,
  Power,
  Lock,
  RotateCcw,
  Moon,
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
  ShoppingBag,
  HardDrive,
  Gauge,
  FileText,
  Cpu,
  Archive,
  Users,
  Boxes,
  ShieldCheck,
  Container,
  Clipboard,
  Server,
  KeyRound,
  Workflow,
  BadgeCheck,
  Stethoscope,
  Sparkles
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
  Gamepad2,
  ShoppingBag,
  HardDrive,
  Gauge,
  FileText,
  Cpu,
  Archive,
  Users,
  Boxes,
  ShieldCheck,
  Container,
  Clipboard,
  Server,
  KeyRound,
  Workflow,
  BadgeCheck,
  Stethoscope,
  Sparkles
};

export const StartMenu = () => {
  const { isStartOpen, setIsStartOpen, openWindow, setBootState } = useDesktop();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const dialog = useSystemDialog();

  if (!isStartOpen) return null;

  const allApps = appRegistry.getAll();
  const filteredApps = allApps.filter(app => {
    const matchesCat = activeCategory === 'all' || app.category === activeCategory;
    const matchesSearch = !searchQuery || 
      app.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.desc.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const categories = [
    { id: 'all', label: 'All' },
    { id: 'system', label: 'System' },
    { id: 'productivity', label: 'Work' },
    { id: 'media', label: 'Media' },
    { id: 'utilities', label: 'Tools' },
    { id: 'games', label: 'Games' }
  ];

  const handlePowerAction = async (action) => {
    switch (action) {
      case 'lock':
        setBootState('locked');
        setIsStartOpen(false);
        break;
      case 'sleep':
        notificationService.notify({ title: 'Power Saving', message: 'Entering low power display standby', type: 'info' });
        setIsStartOpen(false);
        break;
      case 'restart': {
        const ok = await dialog.confirm({
          title: 'Restart System',
          message: 'Restart SIS OS environment? Any unsaved work will be lost.',
          confirmLabel: 'Restart',
          danger: true
        });
        if (ok) {
          window.location.reload();
        }
        break;
      }
      case 'shutdown': {
        const ok = await dialog.confirm({
          title: 'Shutdown Session',
          message: 'Shutdown SIS OS session and lock workstation?',
          confirmLabel: 'Shutdown',
          danger: true
        });
        if (ok) {
          setBootState('locked');
          setIsStartOpen(false);
        }
        break;
      }
    }
  };

  return (
    <div
      style={{
        position: 'absolute',
        bottom: '64px',
        left: '16px',
        zIndex: 99999,
        width: '420px',
        height: '520px',
        background: 'var(--menu-bg)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        border: '1px solid var(--glass-border)',
        borderRadius: 'var(--radius-lg)',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.75)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        animation: 'slideInRight 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
      }}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Header & Search */}
      <div style={{ padding: '16px 16px 12px 16px', borderBottom: '1px solid var(--glass-border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              background: 'var(--accent-color)',
              color: '#000',
              fontWeight: 'bold',
              fontSize: '14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            SIS
          </div>
          <div>
            <div style={{ fontSize: '13px', fontWeight: 'bold' }}>Administrator User</div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>SIS OS Workstation</div>
          </div>
        </div>

        {/* Search Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: 'rgba(255, 255, 255, 0.06)',
            border: '1px solid var(--glass-border)',
            borderRadius: 'var(--radius-sm)',
            padding: '6px 10px'
          }}
        >
          <Search size={14} color="var(--text-muted)" />
          <input
            type="text"
            placeholder="Type to search apps..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: 'var(--text-main)',
              fontSize: '12px',
              width: '100%'
            }}
            autoFocus
          />
        </div>

        {/* Category Filter Pills */}
        <div style={{ display: 'flex', gap: '6px', marginTop: '10px', overflowX: 'auto' }}>
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              style={{
                padding: '4px 10px',
                borderRadius: 'var(--radius-full)',
                border: 'none',
                background: activeCategory === cat.id ? 'var(--accent-color)' : 'rgba(255, 255, 255, 0.05)',
                color: activeCategory === cat.id ? '#000' : 'var(--text-muted)',
                fontSize: '11px',
                fontWeight: '600',
                cursor: 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Applications Grid Area */}
      <div style={{ flex: 1, padding: '14px', overflowY: 'auto', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', alignContent: 'start' }}>
        {filteredApps.map(app => {
          const IconComp = ICON_MAP[app.icon] || Folder;
          return (
            <button
              key={app.id}
              onClick={() => {
                openWindow(app.id);
                setIsStartOpen(false);
              }}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '10px 4px',
                borderRadius: 'var(--radius-md)',
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid transparent',
                color: 'var(--text-main)',
                cursor: 'pointer',
                gap: '6px',
                transition: 'all 0.15s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                e.currentTarget.style.borderColor = 'var(--glass-border)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)';
                e.currentTarget.style.borderColor = 'transparent';
              }}
            >
              <div style={{ width: 34, height: 34, borderRadius: 'var(--radius-sm)', background: 'rgba(0, 242, 254, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <IconComp size={18} color="var(--accent-color)" />
              </div>
              <span style={{ fontSize: '11px', textAlign: 'center', lineHeight: '1.2', maxWidth: '80px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {app.name}
              </span>
            </button>
          );
        })}
      </div>

      {/* Power Footer */}
      <div
        style={{
          height: '48px',
          background: 'rgba(15, 23, 42, 0.8)',
          borderTop: '1px solid var(--glass-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 16px'
        }}
      >
        <div
          onClick={() => {
            openWindow('usersManager');
            setIsStartOpen(false);
          }}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
          title="Manage User Accounts"
        >
          <div style={{ width: '22px', height: '22px', borderRadius: '50%', background: 'rgba(0, 242, 254, 0.15)', border: '1px solid var(--accent-color)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Users size={12} color="var(--accent-color)" />
          </div>
          <span style={{ fontSize: '12px', fontWeight: 500, color: '#f1f5f9' }}>
            {userService.getCurrentUser()?.displayName || userService.getCurrentUser()?.username || 'SIS User'}
          </span>
        </div>
        
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={() => handlePowerAction('lock')}
            style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '6px' }}
            title="Lock Session"
            aria-label="Lock Session"
          >
            <Lock size={15} />
          </button>
          <button
            onClick={() => handlePowerAction('sleep')}
            style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '6px' }}
            title="Sleep Standby"
            aria-label="Sleep"
          >
            <Moon size={15} />
          </button>
          <button
            onClick={() => handlePowerAction('restart')}
            style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '6px' }}
            title="Restart OS"
            aria-label="Restart"
          >
            <RotateCcw size={15} />
          </button>
          <button
            onClick={() => handlePowerAction('shutdown')}
            style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '6px' }}
            title="Shutdown Session"
            aria-label="Shutdown"
          >
            <Power size={15} />
          </button>
        </div>
      </div>
    </div>
  );
};
