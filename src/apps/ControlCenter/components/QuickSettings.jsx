import React from 'react';
import { Wifi, Volume2, VolumeX, Bluetooth, Moon, Sun, Sunset, BellOff, BatteryCharging, Plane } from 'lucide-react';

export const QuickSettings = ({
  theme,
  soundEnabled,
  nightLight,
  dnd,
  networkConnected,
  onToggleTheme,
  onToggleSound,
  onToggleNightLight,
  onToggleDnd,
  onOpenNetworkDetails
}) => {
  const tiles = [
    {
      id: 'network',
      label: 'Network',
      status: networkConnected ? 'Connected' : 'Offline',
      active: networkConnected,
      icon: Wifi,
      available: true,
      onClick: onOpenNetworkDetails
    },
    {
      id: 'sound',
      label: 'Audio Synth',
      status: soundEnabled ? 'On' : 'Muted',
      active: soundEnabled,
      icon: soundEnabled ? Volume2 : VolumeX,
      available: true,
      onClick: onToggleSound
    },
    {
      id: 'theme',
      label: 'Dark Mode',
      status: theme === 'dark' ? 'Active' : 'Light Mode',
      active: theme === 'dark',
      icon: theme === 'dark' ? Moon : Sun,
      available: true,
      onClick: onToggleTheme
    },
    {
      id: 'nightlight',
      label: 'Night Light',
      status: nightLight ? 'Active' : 'Off',
      active: nightLight,
      icon: Sunset,
      available: true,
      onClick: onToggleNightLight
    },
    {
      id: 'dnd',
      label: 'Do Not Disturb',
      status: dnd ? 'Silenced' : 'Off',
      active: dnd,
      icon: BellOff,
      available: true,
      onClick: onToggleDnd
    },
    {
      id: 'bluetooth',
      label: 'Bluetooth',
      status: 'Unavailable',
      active: false,
      icon: Bluetooth,
      available: false,
      onClick: null
    },
    {
      id: 'powersaver',
      label: 'Battery Saver',
      status: 'AC Powered',
      active: false,
      icon: BatteryCharging,
      available: false,
      onClick: null
    },
    {
      id: 'airplane',
      label: 'Airplane Mode',
      status: 'Unavailable',
      active: false,
      icon: Plane,
      available: false,
      onClick: null
    }
  ];

  return (
    <div>
      <div style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
        Quick Settings
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
        {tiles.map(tile => {
          const Icon = tile.icon;
          return (
            <button
              key={tile.id}
              onClick={tile.available ? tile.onClick : undefined}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '10px 12px',
                borderRadius: 'var(--radius-md)',
                background: tile.active ? 'rgba(0, 242, 254, 0.16)' : 'rgba(255, 255, 255, 0.05)',
                border: tile.active ? '1px solid var(--accent-color)' : '1px solid var(--glass-border)',
                color: tile.active ? 'var(--accent-color)' : (tile.available ? 'var(--text-main)' : 'var(--text-muted)'),
                cursor: tile.available ? 'pointer' : 'not-allowed',
                opacity: tile.available ? 1 : 0.6,
                textAlign: 'left',
                transition: 'all 0.15s ease'
              }}
              title={!tile.available ? 'Unavailable on this workstation platform' : undefined}
            >
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 'var(--radius-sm)',
                  background: tile.active ? 'var(--accent-color)' : 'rgba(255, 255, 255, 0.08)',
                  color: tile.active ? '#070a12' : 'inherit',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                <Icon size={16} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '12px', fontWeight: '600', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {tile.label}
                </div>
                <div style={{ fontSize: '10px', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {tile.status}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default QuickSettings;
