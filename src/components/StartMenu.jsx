import React, { useState } from 'react';
import { useOS } from '../context/OSContext';
import { appRegistry } from '../services/appRegistry';
import * as Icons from 'lucide-react';
import { Search, Power, Lock, RotateCw, User, Sparkles } from 'lucide-react';

export const StartMenu = () => {
  const { isStartOpen, setIsStartOpen, openWindow, setBootState } = useOS();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  if (!isStartOpen) return null;

  const categories = [
    { id: 'all', label: 'All' },
    { id: 'system', label: 'System' },
    { id: 'productivity', label: 'Work' },
    { id: 'utilities', label: 'Utilities' },
    { id: 'games', label: 'Arcade' }
  ];

  let apps = appRegistry.getAll();
  if (selectedCategory !== 'all') {
    apps = apps.filter(a => a.category === selectedCategory);
  }
  if (searchQuery) {
    apps = appRegistry.search(searchQuery);
  }

  return (
    <div
      className="glass-panel start-menu"
      style={{
        position: 'absolute',
        bottom: '62px',
        left: '50%',
        transform: 'translateX(-50%)',
        width: '520px',
        maxHeight: '600px',
        zIndex: 1000,
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6)'
      }}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Search Bar */}
      <div style={{ position: 'relative' }}>
        <input
          type="text"
          className="start-menu-search"
          placeholder="Search applications, files, and tools..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          autoFocus
          style={{ width: '100%', padding: '10px 14px 10px 36px' }}
        />
        <Search size={16} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--text-muted)' }} />
      </div>

      {/* Category Tabs */}
      {!searchQuery && (
        <div style={{ display: 'flex', gap: '6px' }}>
          {categories.map(c => (
            <button
              key={c.id}
              onClick={() => setSelectedCategory(c.id)}
              style={{
                padding: '5px 12px',
                borderRadius: 'var(--radius-full)',
                border: 'none',
                background: selectedCategory === c.id ? 'var(--accent-color)' : 'rgba(255,255,255,0.06)',
                color: selectedCategory === c.id ? '#000' : 'var(--text-main)',
                fontSize: '12px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              {c.label}
            </button>
          ))}
        </div>
      )}

      {/* App Grid */}
      <div
        className="start-apps-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '12px',
          maxHeight: '340px',
          overflowY: 'auto',
          padding: '4px 0'
        }}
      >
        {apps.map(app => {
          const IconComp = Icons[app.icon] || Icons.AppWindow;
          return (
            <div
              key={app.id}
              className="start-app-card"
              onClick={() => {
                openWindow(app.id);
                setIsStartOpen(false);
              }}
            >
              <div className="start-app-icon" style={{ background: app.color }}>
                <IconComp size={22} color="#ffffff" />
              </div>
              <span style={{ fontSize: '12px', fontWeight: '500', textAlign: 'center', lineHeight: '1.2' }}>
                {app.name}
              </span>
            </div>
          );
        })}
      </div>

      {/* Footer User Bar & Power Actions */}
      <div
        style={{
          borderTop: '1px solid var(--glass-border)',
          paddingTop: '14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #00f2fe, #4facfe)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#000',
              fontWeight: 'bold',
              fontSize: '13px'
            }}
          >
            <User size={16} />
          </div>
          <div>
            <div style={{ fontSize: '13px', fontWeight: '600' }}>Administrator</div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>SIS OS Session</div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '6px' }}>
          <button
            onClick={() => { setBootState('locked'); setIsStartOpen(false); }}
            title="Lock OS"
            style={{
              background: 'rgba(255,255,255,0.08)',
              border: 'none',
              borderRadius: 'var(--radius-sm)',
              padding: '6px 10px',
              color: 'var(--text-main)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '12px'
            }}
          >
            <Lock size={13} /> Lock
          </button>
          <button
            onClick={() => { setBootState('booting'); setIsStartOpen(false); }}
            title="Restart SIS OS"
            style={{
              background: 'rgba(239, 68, 68, 0.2)',
              border: 'none',
              borderRadius: 'var(--radius-sm)',
              padding: '6px 10px',
              color: '#ef4444',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '12px',
              fontWeight: '600'
            }}
          >
            <Power size={13} /> Power
          </button>
        </div>
      </div>
    </div>
  );
};
