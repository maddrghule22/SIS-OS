import React, { useState } from 'react';
import { useControlCenter } from './hooks/useControlCenter.js';
import { SystemStatus } from './components/SystemStatus.jsx';
import { QuickSettings } from './components/QuickSettings.jsx';
import { Connectivity } from './components/Connectivity.jsx';
import { AudioControl } from './components/AudioControl.jsx';
import { DisplayControl } from './components/DisplayControl.jsx';
import { PowerControl } from './components/PowerControl.jsx';

export const ControlCenter = ({ isOpen, onClose }) => {
  const cc = useControlCenter();
  const [showNetworkDetail, setShowNetworkDetail] = useState(false);

  if (!isOpen) return null;

  const isNetworkConnected = Boolean(cc.networkInfo && cc.networkInfo.length > 0);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99998,
        background: 'transparent'
      }}
      onClick={onClose}
    >
      <div
        style={{
          position: 'absolute',
          bottom: '56px',
          right: '16px',
          width: '380px',
          maxWidth: '94vw',
          background: 'var(--menu-bg)',
          backdropFilter: 'blur(25px)',
          WebkitBackdropFilter: 'blur(25px)',
          border: '1px solid var(--glass-border)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.75)',
          padding: '16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
          animation: 'slideInRight 0.18s cubic-bezier(0.16, 1, 0.3, 1)',
          color: 'var(--text-main)',
          zIndex: 99999
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Status */}
        <SystemStatus
          cpuUsage={cc.cpuUsage}
          memoryInfo={cc.memoryInfo}
          onOpenSettings={() => {
            cc.openWindow('settings');
            onClose();
          }}
        />

        {/* Connectivity Details or Quick Settings */}
        {showNetworkDetail ? (
          <Connectivity
            networkInfo={cc.networkInfo}
            onOpenInspector={() => {
              cc.openWindow('networkInspector');
              onClose();
            }}
            onBack={() => setShowNetworkDetail(false)}
          />
        ) : (
          <QuickSettings
            theme={cc.theme}
            soundEnabled={cc.soundEnabled}
            nightLight={cc.nightLight}
            dnd={cc.dnd}
            networkConnected={isNetworkConnected}
            onToggleTheme={cc.toggleTheme}
            onToggleSound={cc.toggleSound}
            onToggleNightLight={cc.toggleNightLight}
            onToggleDnd={cc.toggleDnd}
            onOpenNetworkDetails={() => setShowNetworkDetail(true)}
          />
        )}

        {/* Audio Output Slider */}
        <AudioControl
          soundEnabled={cc.soundEnabled}
          onToggleSound={cc.toggleSound}
        />

        {/* Display Brightness Slider */}
        <DisplayControl
          brightness={cc.brightness}
          onBrightnessChange={cc.setBrightness}
          nightLight={cc.nightLight}
          onToggleNightLight={cc.toggleNightLight}
        />

        {/* Power Management Actions */}
        <PowerControl
          onLock={() => cc.setBootState('locked')}
          onClose={onClose}
        />
      </div>
    </div>
  );
};

export default ControlCenter;
