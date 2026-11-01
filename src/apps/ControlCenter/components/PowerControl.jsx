import React from 'react';
import { Lock, Moon, RotateCcw, Power } from 'lucide-react';
import { powerService } from '../../../services/powerService.js';
import { useSystemDialog } from '../../../components/system/DialogContext.jsx';
import { notificationService } from '../../../services/notificationService.js';

export const PowerControl = ({ onLock, onClose }) => {
  const dialog = useSystemDialog();

  const handleRestart = async () => {
    const ok = await dialog.confirm({
      title: 'Restart Workstation',
      message: 'Are you sure you want to restart SIS OS? Any unsaved application changes will be lost.',
      confirmLabel: 'Restart Now',
      danger: true
    });
    if (ok) {
      if (onClose) onClose();
      await powerService.restart();
    }
  };

  const handleShutdown = async () => {
    const ok = await dialog.confirm({
      title: 'Shutdown Session',
      message: 'Are you sure you want to shut down SIS OS session?',
      confirmLabel: 'Shutdown',
      danger: true
    });
    if (ok) {
      if (onClose) onClose();
      await powerService.shutdown();
      if (onLock) onLock();
    }
  };

  const handleSleep = async () => {
    await powerService.sleep();
    notificationService.notify({ title: 'System Standby', message: 'Workstation entered low power state', type: 'info' });
    if (onClose) onClose();
  };

  const handleLock = async () => {
    await powerService.lock();
    if (onClose) onClose();
    if (onLock) onLock();
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
      <button
        onClick={handleLock}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '6px',
          padding: '10px 4px',
          borderRadius: 'var(--radius-sm)',
          background: 'rgba(255, 255, 255, 0.05)',
          border: '1px solid var(--glass-border)',
          color: 'var(--text-main)',
          fontSize: '11px',
          cursor: 'pointer'
        }}
        title="Lock workstation screen"
      >
        <Lock size={15} />
        <span>Lock</span>
      </button>

      <button
        onClick={handleSleep}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '6px',
          padding: '10px 4px',
          borderRadius: 'var(--radius-sm)',
          background: 'rgba(255, 255, 255, 0.05)',
          border: '1px solid var(--glass-border)',
          color: 'var(--text-main)',
          fontSize: '11px',
          cursor: 'pointer'
        }}
        title="Sleep standby mode"
      >
        <Moon size={15} />
        <span>Sleep</span>
      </button>

      <button
        onClick={handleRestart}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '6px',
          padding: '10px 4px',
          borderRadius: 'var(--radius-sm)',
          background: 'rgba(255, 255, 255, 0.05)',
          border: '1px solid var(--glass-border)',
          color: 'var(--text-main)',
          fontSize: '11px',
          cursor: 'pointer'
        }}
        title="Restart operating system"
      >
        <RotateCcw size={15} />
        <span>Restart</span>
      </button>

      <button
        onClick={handleShutdown}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '6px',
          padding: '10px 4px',
          borderRadius: 'var(--radius-sm)',
          background: 'rgba(239, 68, 68, 0.12)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          color: '#ef4444',
          fontSize: '11px',
          cursor: 'pointer'
        }}
        title="Shutdown session"
      >
        <Power size={15} />
        <span>Power</span>
      </button>
    </div>
  );
};

export default PowerControl;
