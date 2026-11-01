import React, { useEffect } from 'react';
import { DesktopProvider, useDesktop } from './desktop/desktopStore.jsx';
import { ErrorBoundary } from './components/system/ErrorBoundary.jsx';
import { DialogProvider } from './components/system/DialogContext.jsx';
import { useKeyboardShortcuts } from './desktop/keyboard/useKeyboardShortcuts.js';
import { BootScreen } from './components/BootScreen.jsx';
import { LockScreen } from './desktop/LockScreen.jsx';
import { Desktop } from './desktop/Desktop.jsx';
import { WindowManager } from './desktop/WindowManager.jsx';
import { Taskbar } from './desktop/Taskbar.jsx';
import { SearchOverlay } from './desktop/SearchOverlay.jsx';
import { NotificationCenter } from './desktop/NotificationCenter.jsx';
import { AltTabSwitcher } from './desktop/AltTabSwitcher.jsx';
import { ToastContainer } from './desktop/ToastContainer.jsx';
import { applicationManager } from './services/applicationManager.js';

const DesktopShell = () => {
  const desktopStore = useDesktop();
  const { bootState } = desktopStore;

  // Bind desktop store to Application Manager
  useEffect(() => {
    applicationManager.bindStore(desktopStore);
  }, [desktopStore]);

  // Register Global Keyboard Hotkeys
  useKeyboardShortcuts();

  if (bootState === 'booting') {
    return <BootScreen />;
  }

  if (bootState === 'locked') {
    return <LockScreen />;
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
        <DialogProvider>
          <DesktopShell />
        </DialogProvider>
      </DesktopProvider>
    </ErrorBoundary>
  );
}
