import React, { useState, useEffect, useRef } from 'react';
import { useOS } from '../context/OSContext';
import { appRegistry } from '../services/appRegistry';
import * as Icons from 'lucide-react';
import { Search, Command, ArrowRight, CornerDownLeft } from 'lucide-react';

export const GlobalSearch = () => {
  const { isSearchOpen, setIsSearchOpen, openWindow } = useOS();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isSearchOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isSearchOpen]);

  // Search Results aggregation
  const matchedApps = appRegistry.search(query);
  const settingsShortcuts = [
    { id: 'settings', title: 'Display Settings', desc: 'Change wallpaper, theme, resolution', icon: 'Monitor' },
    { id: 'settings', title: 'Audio & Sound Settings', desc: 'Configure sound synthesizer and volume', icon: 'Volume2' },
    { id: 'settings', title: 'Storage & Disk Management', desc: 'Inspect drives and storage quotas', icon: 'HardDrive' },
    { id: 'settings', title: 'System Diagnostics & Logs', desc: 'View structured OS logs and debug metrics', icon: 'Terminal' }
  ].filter(s => !query || s.title.toLowerCase().includes(query.toLowerCase()) || s.desc.toLowerCase().includes(query.toLowerCase()));

  const totalResults = [...matchedApps.map(a => ({ type: 'app', data: a })), ...settingsShortcuts.map(s => ({ type: 'setting', data: s }))];

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setIsSearchOpen(false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % Math.max(1, totalResults.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + totalResults.length) % Math.max(1, totalResults.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const selected = totalResults[selectedIndex];
      if (selected) {
        if (selected.type === 'app') {
          openWindow(selected.data.id);
        } else {
          openWindow('settings');
        }
        setIsSearchOpen(false);
      }
    }
  };

  if (!isSearchOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 999999,
        background: 'rgba(0, 0, 0, 0.55)',
        backdropFilter: 'blur(12px)',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        paddingTop: '15vh'
      }}
      onClick={() => setIsSearchOpen(false)}
    >
      <div
        style={{
          width: '580px',
          background: 'var(--menu-bg)',
          border: '1px solid var(--glass-border)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: '0 25px 60px rgba(0,0,0,0.7)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Box */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '16px 20px',
            borderBottom: '1px solid var(--glass-border)'
          }}
        >
          <Search size={20} color="var(--accent-color)" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search applications, settings, files, and commands..."
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: 'var(--text-main)',
              fontSize: '15px',
              fontFamily: 'var(--font-sans)'
            }}
          />
          <div
            style={{
              padding: '3px 8px',
              borderRadius: 'var(--radius-sm)',
              background: 'rgba(255,255,255,0.1)',
              fontSize: '11px',
              color: 'var(--text-muted)',
              fontFamily: 'var(--font-mono)'
            }}
          >
            ESC
          </div>
        </div>

        {/* Search Results List */}
        <div style={{ maxHeight: '380px', overflowY: 'auto', padding: '8px' }}>
          {totalResults.map((item, idx) => {
            const isSelected = idx === selectedIndex;
            const IconComp = Icons[item.data.icon] || Icons.AppWindow;

            return (
              <div
                key={idx}
                onClick={() => {
                  if (item.type === 'app') openWindow(item.data.id);
                  else openWindow('settings');
                  setIsSearchOpen(false);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '14px',
                  padding: '12px 16px',
                  borderRadius: 'var(--radius-md)',
                  background: isSelected ? 'rgba(0, 242, 254, 0.15)' : 'transparent',
                  border: isSelected ? '1px solid var(--accent-color)' : '1px solid transparent',
                  cursor: 'pointer',
                  transition: 'background 0.1s ease'
                }}
              >
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 'var(--radius-sm)',
                    background: item.data.color || 'var(--accent-color)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#fff'
                  }}
                >
                  <IconComp size={18} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '14px', fontWeight: '600', color: isSelected ? 'var(--accent-color)' : 'var(--text-main)' }}>
                    {item.data.name || item.data.title}
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                    {item.data.desc}
                  </div>
                </div>
                <div style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.05)', padding: '2px 6px', borderRadius: '4px' }}>
                  {item.type}
                </div>
                {isSelected && <CornerDownLeft size={14} color="var(--accent-color)" />}
              </div>
            );
          })}

          {totalResults.length === 0 && (
            <div style={{ padding: '30px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
              No results found for "{query}"
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
