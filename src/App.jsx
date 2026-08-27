import React from 'react';
import { OSProvider, useOS } from './context/OSContext';
import { BootScreen } from './components/BootScreen';
import { Desktop } from './components/Desktop';
import { Taskbar } from './components/Taskbar';
import { Window } from './components/Window';

import { FileManagerApp } from './apps/FileManagerApp';
import { TerminalApp } from './apps/TerminalApp';
import { TextEditorApp } from './apps/TextEditorApp';
import { SettingsApp } from './apps/SettingsApp';
import { TaskManagerApp } from './apps/TaskManagerApp';
import { BrowserApp } from './apps/BrowserApp';
import { CalculatorApp } from './apps/CalculatorApp';
import { PaintApp } from './apps/PaintApp';
import { SnakeApp } from './apps/SnakeApp';

const AppContent = () => {
  const { bootState, windows } = useOS();

  if (bootState === 'booting') {
    return <BootScreen />;
  }

  const renderAppContent = (win) => {
    switch (win.appName) {
      case 'fileManager':
        return <FileManagerApp props={win.props} />;
      case 'terminal':
        return <TerminalApp />;
      case 'textEditor':
        return <TextEditorApp props={win.props} />;
      case 'settings':
        return <SettingsApp />;
      case 'taskManager':
        return <TaskManagerApp />;
      case 'browser':
        return <BrowserApp />;
      case 'calculator':
        return <CalculatorApp />;
      case 'paint':
        return <PaintApp />;
      case 'snake':
        return <SnakeApp />;
      default:
        return <div style={{ padding: 20 }}>App Content Not Found</div>;
    }
  };

  return (
    <div className="os-container">
      {/* Desktop Workspace */}
      <Desktop />

      {/* Render Active Windows */}
      {windows.map((win) => (
        <Window key={win.id} window={win}>
          {renderAppContent(win)}
        </Window>
      ))}

      {/* Taskbar & Dock */}
      <Taskbar />
    </div>
  );
};

export default function App() {
  return (
    <OSProvider>
      <AppContent />
    </OSProvider>
  );
}
