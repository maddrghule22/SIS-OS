import React from 'react';
import { useOS } from '../context/OSContext';
import * as Icons from 'lucide-react';

export const AltTabSwitcher = () => {
  const { windows, altTabActiveIndex, focusWindow } = useOS();

  if (windows.length === 0) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 999999,
        background: 'rgba(0, 0, 0, 0.65)',
        backdropFilter: 'blur(16px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'none'
      }}
    >
      <div
        style={{
          background: 'rgba(15, 23, 42, 0.95)',
          border: '1px solid var(--glass-border)',
          borderRadius: 'var(--radius-lg)',
          padding: '24px',
          display: 'flex',
          gap: '16px',
          maxWidth: '85vw',
          overflowX: 'auto',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.7)'
        }}
      >
        {windows.map((win, idx) => {
          const isSelected = idx === altTabActiveIndex;
          const IconComp = Icons[win.icon] || Icons.AppWindow;

          return (
            <div
              key={win.id}
              style={{
                width: '160px',
                height: '130px',
                background: isSelected ? 'rgba(0, 242, 254, 0.15)' : 'rgba(255, 255, 255, 0.05)',
                border: isSelected ? '2px solid var(--accent-color)' : '1px solid var(--glass-border)',
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '12px',
                padding: '14px',
                transform: isSelected ? 'scale(1.05)' : 'scale(1)',
                transition: 'all 0.15s ease'
              }}
            >
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 'var(--radius-sm)',
                  background: isSelected ? 'var(--accent-color)' : 'rgba(255,255,255,0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: isSelected ? '#000' : 'var(--text-main)'
                }}
              >
                <IconComp size={24} />
              </div>
              <span
                style={{
                  fontSize: '12px',
                  fontWeight: '600',
                  textAlign: 'center',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  width: '100%',
                  color: isSelected ? 'var(--accent-color)' : 'var(--text-main)'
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
