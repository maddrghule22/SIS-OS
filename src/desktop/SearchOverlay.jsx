import React, { useState, useEffect } from 'react';
import { useDesktop } from './desktopStore.jsx';
import { appRegistry } from '../services/appRegistry.js';
import { Search, Folder, Settings, Terminal, Activity, FileCode, Music, Globe, ChevronRight } from 'lucide-react';

const ICON_MAP = {
  fileManager: Folder,
  terminal: Terminal,
  systemMonitor: Activity,
  settings: Settings,
  textEditor: FileCode,
  mediaPlayer: Music,
  browser: Globe
};

export const SearchOverlay = () => {
  const { isSearchOpen, setIsSearchOpen, openWindow } = useDesktop();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  if (!isSearchOpen) return null;

  const results = appRegistry.search(query);

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % Math.max(1, results.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + results.length) % Math.max(1, results.length));
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      e.preventDefault();
      openWindow(results[selectedIndex].id);
      setIsSearchOpen(false);
    } else if (e.key === 'Escape') {
      setIsSearchOpen(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 999999,
        background: 'rgba(0, 0, 0, 0.65)',
        backdropFilter: 'blur(10px)',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        paddingTop: '12vh'
      }}
      onClick={() => setIsSearchOpen(false)}
    >
      <div
        style={{
          width: '560px',
          maxWidth: '90vw',
          background: 'var(--menu-bg)',
          border: '1px solid var(--glass-border)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: '0 25px 70px rgba(0, 0, 0, 0.8)',
          overflow: 'hidden',
          animation: 'slideInRight 0.15s ease'
        }}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Search Input Bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px 20px', borderBottom: '1px solid var(--glass-border)' }}>
          <Search size={20} color="var(--accent-color)" />
          <input
            type="text"
            placeholder="Search applications, settings, documents, and tools..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: 'var(--text-main)',
              fontSize: '15px',
              fontWeight: '500'
            }}
            autoFocus
          />
          <span style={{ fontSize: '11px', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.08)', padding: '2px 6px', borderRadius: '4px' }}>
            ESC
          </span>
        </div>

        {/* Results List */}
        <div style={{ maxHeight: '360px', overflowY: 'auto', padding: '8px' }}>
          {results.map((item, index) => {
            const IconComp = ICON_MAP[item.id] || Folder;
            const isSelected = index === selectedIndex;

            return (
              <div
                key={item.id}
                onClick={() => {
                  openWindow(item.id);
                  setIsSearchOpen(false);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-md)',
                  background: isSelected ? 'rgba(0, 242, 254, 0.15)' : 'transparent',
                  border: isSelected ? '1px solid var(--accent-color)' : '1px solid transparent',
                  cursor: 'pointer',
                  transition: 'background 0.1s ease'
                }}
                onMouseEnter={() => setSelectedIndex(index)}
              >
                <div style={{ width: 32, height: 32, borderRadius: 'var(--radius-sm)', background: 'rgba(0, 242, 254, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <IconComp size={18} color="var(--accent-color)" />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-main)' }}>{item.name}</div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{item.desc}</div>
                </div>
                <ChevronRight size={15} color="var(--text-muted)" />
              </div>
            );
          })}

          {results.length === 0 && (
            <div style={{ padding: '30px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
              No matching applications or settings found
            </div>
          )}
        </div>

        {/* Footer Hints */}
        <div style={{ padding: '8px 16px', background: 'rgba(15, 23, 42, 0.6)', borderTop: '1px solid var(--glass-border)', fontSize: '11px', color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between' }}>
          <span>Navigation: <kbd>↑</kbd> <kbd>↓</kbd></span>
          <span>Open: <kbd>Enter</kbd></span>
          <span>Close: <kbd>Esc</kbd></span>
        </div>
      </div>
    </div>
  );
};
