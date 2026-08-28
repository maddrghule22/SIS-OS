import React from 'react';
import { useDesktop } from './desktopStore.jsx';
import { appRegistry } from '../services/appRegistry.js';
import { Folder, Terminal, Activity, Settings, FileCode, Music, Globe } from 'lucide-react';

const ICON_MAP = {
  Folder,
  Terminal,
  Activity,
  Settings,
  FileCode,
  Music,
  Globe
};

export const AltTabSwitcher = () => {
  const { windows, isAltTabOpen, altTabActiveIndex } = useDesktop();

  if (!isAltTabOpen || windows.length === 0) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 999999,
        background: 'rgba(0, 0, 0, 0.4)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'none'
      }}
    >
      <div
        style={{
          background: 'var(--menu-bg)',
          border: '1px solid var(--glass-border)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.8)',
          padding: '16px',
          display: 'flex',
          gap: '12px',
          maxWidth: '85vw',
          overflowX: 'auto',
          animation: 'slideInRight 0.1s ease'
        }}
      >
        {windows.map((win, index) => {
          const appDef = appRegistry.getById(win.appId || win.appName);
          const IconComp = ICON_MAP[appDef?.icon || win.icon] || Folder;
          const isSelected = index === altTabActiveIndex;

          return (
            <div
              key={win.id}
              style={{
                width: '130px',
                height: '110px',
                borderRadius: 'var(--radius-md)',
                background: isSelected ? 'rgba(0, 242, 254, 0.2)' : 'rgba(255, 255, 255, 0.04)',
                border: isSelected ? '2px solid var(--accent-color)' : '1px solid var(--glass-border)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '10px',
                gap: '8px',
                boxShadow: isSelected ? '0 0 20px var(--accent-glow)' : 'none',
                transform: isSelected ? 'scale(1.05)' : 'scale(1)',
                transition: 'all 0.15s ease'
              }}
            >
              <div style={{ width: 38, height: 38, borderRadius: 'var(--radius-sm)', background: 'rgba(0, 242, 254, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <IconComp size={22} color="var(--accent-color)" />
              </div>
              <span
                style={{
                  fontSize: '12px',
                  fontWeight: isSelected ? 'bold' : 'normal',
                  color: isSelected ? 'var(--accent-color)' : 'var(--text-main)',
                  textAlign: 'center',
                  lineHeight: '1.2',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  maxWidth: '100%'
                }}
              >
                {win.title}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
