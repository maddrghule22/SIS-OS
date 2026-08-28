import React from 'react';
import { OSProvider, useOS } from './context/OSContext';
import { ErrorBoundary } from './components/system/ErrorBoundary';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { BootScreen } from './components/BootScreen';
import { Desktop } from './components/Desktop';
import { Taskbar } from './components/Taskbar';
import { Window } from './components/Window';
import { GlobalSearch } from './components/GlobalSearch';
import { AltTabSwitcher } from './components/AltTabSwitcher';
import { ToastContainer } from './components/ToastContainer';
import { getAppComponent } from './apps/registry.js';

const AppContent = () => {
  const { bootState, windows, closeWindow } = useOS();

  // Register Global Hotkeys
  useKeyboardShortcuts();

  if (bootState === 'booting') {
    return <BootScreen />;
  }

  const renderAppContent = (win) => {
    const Component = getAppComponent(win.appName);
    if (!Component) {
      return (
        <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>
          Application not found: <code>{win.appName}</code>
        </div>
      );
    }

    return (
      <ErrorBoundary onClose={() => closeWindow(win.id)}>
        <Component props={win.props} />
      </ErrorBoundary>
    );
  };

  return (
    <div className="os-container">
      {/* Desktop Workspace & Grid */}
      <Desktop />

      {/* Render Active Windows with Window Manager Engine */}
      {windows.map((win) => (
        <Window key={win.id} window={win}>
          {renderAppContent(win)}
        </Window>
      ))}

      {/* Taskbar, Start Menu & System Tray */}
      <Taskbar />

      {/* Global Search Modal (Ctrl + K) */}
      <GlobalSearch />

      {/* Alt + Tab Window Switcher */}
      <AltTabSwitcher />

      {/* Toast Notification Container */}
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <OSProvider>
        <AppContent />
      </OSProvider>
    </ErrorBoundary>
  );
}
