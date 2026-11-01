import React, { useState, useEffect } from 'react';
import { virtualDiskService } from '../../services/virtualDiskService.js';
import { notificationService } from '../../services/notificationService.js';
import { useSystemDialog } from '../../components/system/DialogContext.jsx';
import {
  HardDrive,
  Plus,
  Play,
  Square,
  RotateCcw,
  Trash2,
  CheckCircle,
  AlertCircle,
  Database,
  PieChart
} from 'lucide-react';

export const DiskManagerApp = () => {
  const dialog = useSystemDialog();
  const [disks, setDisks] = useState(() => virtualDiskService.getDisks());
  const [newLabel, setNewLabel] = useState('');
  const [newSize, setNewSize] = useState('50');
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    const unsub = virtualDiskService.subscribe(updated => {
      setDisks(updated);
    });
    return unsub;
  }, []);

  const handleCreate = async () => {
    if (!newLabel.trim()) {
      notificationService.notify({ title: 'Validation', message: 'Enter a valid disk label', type: 'warning' });
      return;
    }
    try {
      const sizeMb = parseInt(newSize, 10) || 50;
      await virtualDiskService.createVirtualDisk(newLabel.trim(), sizeMb);
      setNewLabel('');
      setIsCreating(false);
      notificationService.notify({ title: 'Disk Created', message: `Virtual volume "${newLabel}" provisioned`, type: 'success' });
    } catch (err) {
      notificationService.notify({ title: 'Error', message: err.message, type: 'error' });
    }
  };

  const handleMountToggle = async (disk) => {
    try {
      if (disk.status === 'mounted') {
        await virtualDiskService.unmount(disk.id);
        notificationService.notify({ title: 'Dismounted', message: `Volume unmounted from ${disk.mountPoint}`, type: 'info' });
      } else {
        await virtualDiskService.mount(disk.id);
        notificationService.notify({ title: 'Mounted', message: `Volume attached at ${disk.mountPoint}`, type: 'success' });
      }
    } catch (err) {
      notificationService.notify({ title: 'Mount Error', message: err.message, type: 'error' });
    }
  };

  const handleFormat = async (disk) => {
    const ok = await dialog.confirm({
      title: 'Format Virtual Volume',
      message: `Formatting "${disk.label}" will erase all virtual sectors and reset the allocation table. Continue?`,
      confirmLabel: 'Format Volume',
      danger: true
    });
    if (!ok) return;

    try {
      await virtualDiskService.format(disk.id);
      notificationService.notify({ title: 'Volume Formatted', message: `${disk.label} re-initialized with SIS-VFS2`, type: 'success' });
    } catch (err) {
      notificationService.notify({ title: 'Format Error', message: err.message, type: 'error' });
    }
  };

  const handleDelete = async (disk) => {
    const ok = await dialog.confirm({
      title: 'Delete Virtual Disk',
      message: `Permanently delete virtual disk "${disk.label}"? This action cannot be undone.`,
      confirmLabel: 'Delete Disk',
      danger: true
    });
    if (!ok) return;

    try {
      await virtualDiskService.deleteDisk(disk.id);
      notificationService.notify({ title: 'Disk Deleted', message: `Volume ${disk.label} removed`, type: 'info' });
    } catch (err) {
      notificationService.notify({ title: 'Delete Error', message: err.message, type: 'error' });
    }
  };

  const formatBytes = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#070a12', color: 'var(--text-main)', fontFamily: 'var(--font-sans)', padding: '20px', gap: '16px' }}>
      {/* Top Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--glass-border)', paddingBottom: '14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: 36, height: 36, borderRadius: 'var(--radius-sm)', background: 'rgba(236, 72, 153, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <HardDrive size={20} color="#ec4899" />
          </div>
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 'bold' }}>Virtual Disk & Volume Manager</h3>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Mount point allocation, filesystem integrity, and virtual block storage</p>
          </div>
        </div>

        <button
          onClick={() => setIsCreating(!isCreating)}
          style={{
            padding: '6px 14px',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--accent-color)',
            color: '#000',
            border: 'none',
            fontWeight: 'bold',
            fontSize: '12px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <Plus size={14} /> {isCreating ? 'Cancel' : 'Create Virtual Disk'}
        </button>
      </div>

      {/* Creation Drawer */}
      {isCreating && (
        <div style={{ padding: '14px', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)', display: 'flex', gap: '10px', alignItems: 'center' }}>
          <input
            type="text"
            placeholder="Volume Label (e.g. Backups, Games)"
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            style={{
              flex: 1,
              padding: '8px 12px',
              borderRadius: 'var(--radius-sm)',
              background: 'rgba(0, 0, 0, 0.4)',
              border: '1px solid var(--glass-border)',
              color: 'var(--text-main)',
              fontSize: '12px'
            }}
          />
          <select
            value={newSize}
            onChange={(e) => setNewSize(e.target.value)}
            style={{
              padding: '8px 12px',
              borderRadius: 'var(--radius-sm)',
              background: '#0f172a',
              border: '1px solid var(--glass-border)',
              color: 'var(--text-main)',
              fontSize: '12px',
              cursor: 'pointer'
            }}
          >
            <option value="25">25 MB</option>
            <option value="50">50 MB</option>
            <option value="100">100 MB</option>
            <option value="250">250 MB</option>
          </select>
          <button
            onClick={handleCreate}
            style={{
              padding: '8px 16px',
              borderRadius: 'var(--radius-sm)',
              background: '#10b981',
              color: '#000',
              fontWeight: 'bold',
              border: 'none',
              fontSize: '12px',
              cursor: 'pointer'
            }}
          >
            Allocate Volume
          </button>
        </div>
      )}

      {/* Disks List */}
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {disks.map(disk => {
          const usedPct = Math.min(100, Math.round((disk.usedBytes / disk.capacityBytes) * 100));
          const isMounted = disk.status === 'mounted';

          return (
            <div
              key={disk.id}
              style={{
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid var(--glass-border)',
                borderRadius: 'var(--radius-md)',
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Database size={18} color={isMounted ? 'var(--accent-color)' : 'var(--text-muted)'} />
                  <div>
                    <span style={{ fontWeight: 'bold', fontSize: '14px' }}>{disk.label}</span>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginLeft: '8px' }}>
                      ({disk.filesystem} • {disk.mountPoint})
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span
                    style={{
                      fontSize: '11px',
                      padding: '2px 8px',
                      borderRadius: '4px',
                      background: isMounted ? 'rgba(16, 185, 129, 0.15)' : 'rgba(255, 255, 255, 0.08)',
                      color: isMounted ? '#34d399' : 'var(--text-muted)'
                    }}
                  >
                    {isMounted ? 'Mounted' : 'Unmounted'}
                  </span>

                  <button
                    onClick={() => handleMountToggle(disk)}
                    style={{
                      padding: '4px 10px',
                      borderRadius: 'var(--radius-sm)',
                      background: 'rgba(255, 255, 255, 0.08)',
                      border: '1px solid var(--glass-border)',
                      color: 'var(--text-main)',
                      fontSize: '11px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    {isMounted ? <Square size={12} /> : <Play size={12} />}
                    {isMounted ? 'Unmount' : 'Mount'}
                  </button>

                  <button
                    onClick={() => handleFormat(disk)}
                    style={{
                      padding: '4px 10px',
                      borderRadius: 'var(--radius-sm)',
                      background: 'rgba(255, 255, 255, 0.08)',
                      border: '1px solid var(--glass-border)',
                      color: 'var(--text-main)',
                      fontSize: '11px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    <RotateCcw size={12} /> Format
                  </button>

                  <button
                    onClick={() => handleDelete(disk)}
                    style={{
                      padding: '4px 8px',
                      borderRadius: 'var(--radius-sm)',
                      background: 'rgba(239, 68, 68, 0.15)',
                      border: '1px solid rgba(239, 68, 68, 0.3)',
                      color: '#f87171',
                      fontSize: '11px',
                      cursor: 'pointer'
                    }}
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>

              {/* Progress bar */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>
                  <span>Used: {formatBytes(disk.usedBytes)} of {formatBytes(disk.capacityBytes)}</span>
                  <span>{usedPct}% capacity</span>
                </div>
                <div style={{ width: '100%', height: '6px', background: 'rgba(255, 255, 255, 0.08)', borderRadius: '3px', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${usedPct}%`,
                      height: '100%',
                      background: usedPct > 85 ? '#ef4444' : 'var(--accent-color)',
                      transition: 'width 0.2s ease'
                    }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DiskManagerApp;
