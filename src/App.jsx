import React from 'react';
import { OSProvider, useOS } from './context/OSContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { BootScreen } from './components/BootScreen';
import { Desktop } from './components/Desktop';
import { Taskbar } from './components/Taskbar';
import { Window } from './components/Window';
import { GlobalSearch } from './components/GlobalSearch';
import { AltTabSwitcher } from './components/AltTabSwitcher';
import { ToastContainer } from './components/ToastContainer';

// Production Modular Applications
import { FileManagerApp } from './apps/Files/FileManagerApp';
import { TerminalApp } from './apps/Terminal/TerminalApp';
import { TaskManagerApp } from './apps/SystemMonitor/TaskManagerApp';
import { SettingsApp } from './apps/Settings/SettingsApp';
import { TextEditorApp } from './apps/TextEditor/TextEditorApp';
import { CalculatorApp } from './apps/Calculator/CalculatorApp';
import { PaintApp } from './apps/PaintApp';
import { SnakeApp } from './apps/SnakeApp';
import { BrowserApp } from './apps/BrowserApp';
import { MediaPlayerApp } from './apps/MediaPlayer/MediaPlayerApp';
import { NetworkInspectorApp } from './apps/NetworkInspector/NetworkInspectorApp';

const AppContent = () => {
  const { bootState, windows } = useOS();

  // Register Global Hotkeys
  useKeyboardShortcuts();

  if (bootState === 'booting') {
    return <BootScreen />;
  }

  const renderAppContent = (win) => {
    switch (win.appName) {
      case 'fileManager':
        return <FileManagerApp props={win.props} />;
      case 'terminal':
        return <TerminalApp />;
      case 'systemMonitor':
        return <TaskManagerApp />;
      case 'settings':
        return <SettingsApp />;
      case 'textEditor':
        return <TextEditorApp props={win.props} />;
      case 'calculator':
        return <CalculatorApp />;
      case 'paint':
        return <PaintApp />;
      case 'snake':
        return <SnakeApp />;
      case 'browser':
        return <BrowserApp />;
      case 'mediaPlayer':
        return <MediaPlayerApp />;
      case 'networkInspector':
        return <NetworkInspectorApp />;
      default:
        return <div style={{ padding: 20 }}>Application Component Not Found: {win.appName}</div>;
    }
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
