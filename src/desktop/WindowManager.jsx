import React from 'react';
import { useDesktop } from './desktopStore.jsx';
import { Window } from './Window.jsx';
import { SnapPreview } from './SnapPreview.jsx';
import { ErrorBoundary } from '../components/system/ErrorBoundary.jsx';
import { getAppComponent } from '../apps/registry.js';

export const WindowManager = () => {
  const { windows, closeWindow, contextMenu, closeContextMenu } = useDesktop();

  return (
    <>
      {/* Snap Preview Highlight */}
      <SnapPreview />

      {/* Render Active Desktop Windows */}
      {windows.map((win) => {
        const Component = getAppComponent(win.appId || win.appName);

        return (
          <Window key={win.id} window={win}>
            <ErrorBoundary onClose={() => closeWindow(win.id)}>
              {Component ? (
                <Component props={win.props} />
              ) : (
                <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  Application component not found: <code>{win.appId || win.appName}</code>
                </div>
              )}
            </ErrorBoundary>
          </Window>
        );
      })}

      {/* Desktop & Window Right-Click Context Menu */}
      {contextMenu && (
        <div
          style={{
            position: 'fixed',
            top: contextMenu.y,
            left: contextMenu.x,
            zIndex: 999999,
            background: 'var(--menu-bg)',
            backdropFilter: 'blur(20px)',
            border: '1px solid var(--glass-border)',
            borderRadius: 'var(--radius-md)',
            boxShadow: '0 12px 36px rgba(0, 0, 0, 0.65)',
            padding: '6px',
            minWidth: '180px',
            animation: 'slideInRight 0.12s ease'
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {contextMenu.items.map((item, idx) => {
            if (item.divider) {
              return <div key={idx} style={{ height: '1px', background: 'var(--glass-border)', margin: '4px 0' }} />;
            }

            return (
              <button
                key={idx}
                onClick={() => {
                  if (item.action) item.action();
                  closeContextMenu();
                }}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '7px 10px',
                  borderRadius: 'var(--radius-sm)',
                  border: 'none',
                  background: 'transparent',
                  color: item.danger ? '#ef4444' : 'var(--text-main)',
                  fontSize: '12px',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'background 0.12s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = item.danger ? 'rgba(239,68,68,0.15)' : 'rgba(255, 255, 255, 0.08)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent';
                }}
              >
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </>
  );
};
