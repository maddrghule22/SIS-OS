import React, { useState, useEffect } from 'react';
import { useDesktop } from './desktopStore.jsx';
import { searchService } from '../services/searchService.js';
import { recentItemsService } from '../services/recentItemsService.js';
import { agiService } from '../services/agiService.js';
import {
  Search,
  Folder,
  Settings,
  Terminal,
  Activity,
  FileCode,
  Music,
  Globe,
  ChevronRight,
  Sliders,
  Power,
  RotateCcw,
  Lock,
  Clock,
  ExternalLink,
  Sparkles
} from 'lucide-react';

const ICON_BY_TYPE = {
  Application: Folder,
  Settings: Sliders,
  Command: Power,
  Recent: Clock,
  AGI: Sparkles
};

export const SearchOverlay = () => {
  const { isSearchOpen, setIsSearchOpen, openWindow, setBootState } = useDesktop();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    let active = true;
    searchService.search(query).then(res => {
      if (active) {
        const base = Array.isArray(res) ? res : (res?.results || []);
        const trimmed = query.trim();
        if (trimmed.length >= 3) {
          base.push({
            id: 'agi_spotlight',
            type: 'AGI',
            title: `Ask SIS AGI: "${trimmed}"`,
            subtitle: 'Execute autonomous OS reasoning & diagnostics',
            target: { prompt: trimmed.replace(/^\?\s*/, '') }
          });
        }
        setResults(base);
        setSelectedIndex(0);
      }
    });
    return () => { active = false; };
  }, [query, isSearchOpen]);

  if (!isSearchOpen) return null;

  const handleSelect = (item) => {
    if (!item) return;

    if (item.type === 'Application') {
      openWindow(item.target.launchId);
      recentItemsService.recordItem({
        type: 'app',
        id: item.target.launchId,
        name: item.title,
        icon: item.target.icon
      });
    } else if (item.type === 'Settings') {
      openWindow('settings');
      recentItemsService.recordItem({
        type: 'folder',
        name: item.title,
        path: `Settings → ${item.target.tab}`
      });
    } else if (item.type === 'Command') {
      const act = item.target.commandAction;
      if (act === 'lock') setBootState('locked');
      else if (act === 'restart') window.location.reload();
      else if (act === 'shutdown') setBootState('locked');
      else if (act === 'terminal') openWindow('terminal');
      else if (act === 'files') openWindow('fileManager');
      else if (act === 'monitor') openWindow('systemMonitor');
    } else if (item.type === 'Recent') {
      if (item.target.type === 'app') {
        openWindow(item.target.id);
      } else if (item.target.path) {
        openWindow('fileManager', { initialPath: item.target.path });
      }
    } else if (item.type === 'AGI') {
      openWindow('agiCore');
      agiService.processPrompt(item.target.prompt).then(reply => {
        if (reply?.launchAppId) openWindow(reply.launchAppId);
      });
    }

    setIsSearchOpen(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % Math.max(1, results.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + results.length) % Math.max(1, results.length));
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      e.preventDefault();
      handleSelect(results[selectedIndex]);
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
          width: '580px',
          maxWidth: '92vw',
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
            placeholder="Search apps, settings, commands, and files..."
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
        <div style={{ maxHeight: '380px', overflowY: 'auto', padding: '8px' }}>
          {results.map((item, index) => {
            const IconComp = ICON_BY_TYPE[item.type] || Folder;
            const isSelected = index === selectedIndex;

            return (
              <div
                key={item.id}
                onClick={() => handleSelect(item)}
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
                <div style={{ width: 34, height: 34, borderRadius: 'var(--radius-sm)', background: 'rgba(0, 242, 254, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <IconComp size={18} color="var(--accent-color)" />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-main)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {item.title}
                    </span>
                    <span style={{ fontSize: '10px', background: 'rgba(255,255,255,0.08)', color: 'var(--text-muted)', padding: '1px 6px', borderRadius: '4px' }}>
                      {item.type}
                    </span>
                  </div>
                  {item.subtitle && (
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: '2px' }}>
                      {item.subtitle}
                    </div>
                  )}
                </div>
                <ChevronRight size={15} color="var(--text-muted)" />
              </div>
            );
          })}

          {results.length === 0 && (
            <div style={{ padding: '36px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
              No matching applications, settings, commands, or files found
            </div>
          )}
        </div>

        {/* Footer Hints */}
        <div style={{ padding: '8px 16px', background: 'rgba(15, 23, 42, 0.6)', borderTop: '1px solid var(--glass-border)', fontSize: '11px', color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between' }}>
          <span>Navigate: <kbd>↑</kbd> <kbd>↓</kbd></span>
          <span>Select: <kbd>Enter</kbd></span>
          <span>Dismiss: <kbd>Esc</kbd></span>
        </div>
      </div>
    </div>
  );
};

export default SearchOverlay;
