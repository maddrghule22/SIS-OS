import React from 'react';
import { DesktopProvider, useDesktop } from './desktop/desktopStore.jsx';
import { ErrorBoundary } from './components/system/ErrorBoundary.jsx';
import { useKeyboardShortcuts } from './desktop/keyboard/useKeyboardShortcuts.js';
import { BootScreen } from './components/BootScreen.jsx';
import { Desktop } from './desktop/Desktop.jsx';
import { WindowManager } from './desktop/WindowManager.jsx';
import { Taskbar } from './desktop/Taskbar.jsx';
import { SearchOverlay } from './desktop/SearchOverlay.jsx';
import { NotificationCenter } from './desktop/NotificationCenter.jsx';
import { AltTabSwitcher } from './desktop/AltTabSwitcher.jsx';
import { ToastContainer } from './desktop/ToastContainer.jsx';

const DesktopShell = () => {
  const { bootState } = useDesktop();

  // Register Global Keyboard Hotkeys
  useKeyboardShortcuts();

  if (bootState === 'booting') {
    return <BootScreen />;
  }

  return (
    <div className="os-container">
      {/* Desktop Canvas & Dynamic Icon Workspace */}
      <Desktop />

      {/* Internal Application Window Manager & Snapping Engine */}
      <WindowManager />

      {/* Taskbar, Start Menu & System Tray */}
      <Taskbar />

      {/* Global Search Overlay (Ctrl + K) */}
      <SearchOverlay />

      {/* Notification Center Drawer */}
      <NotificationCenter />

      {/* Alt + Tab Window Switcher Carousel */}
      <AltTabSwitcher />

      {/* Toast Notification Container */}
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <DesktopProvider>
        <DesktopShell />
      </DesktopProvider>
    </ErrorBoundary>
  );
}
