import React, { useState } from 'react';
import { Volume2, VolumeX, Headphones } from 'lucide-react';
import { sound } from '../../../services/sound.js';

export const AudioControl = ({ soundEnabled, onToggleSound }) => {
  const [vol, setVol] = useState(() => Math.round(sound.getVolume() * 100));

  const handleChange = (e) => {
    const next = Number(e.target.value);
    setVol(next);
    sound.setVolume(next / 100);
    if (!soundEnabled && next > 0) {
      onToggleSound();
    }
  };

  return (
    <div style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)', padding: '14px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {soundEnabled && vol > 0 ? (
            <Volume2 size={16} color="var(--accent-color)" />
          ) : (
            <VolumeX size={16} color="var(--text-muted)" />
          )}
          <span style={{ fontSize: '13px', fontWeight: '600' }}>Audio Synthesizer</span>
        </div>
        <button
          onClick={onToggleSound}
          style={{
            background: soundEnabled ? 'rgba(0, 242, 254, 0.15)' : 'rgba(255, 255, 255, 0.06)',
            border: soundEnabled ? '1px solid var(--accent-color)' : '1px solid var(--glass-border)',
            color: soundEnabled ? 'var(--accent-color)' : 'var(--text-muted)',
            padding: '3px 8px',
            borderRadius: 'var(--radius-sm)',
            fontSize: '11px',
            cursor: 'pointer'
          }}
        >
          {soundEnabled ? 'Mute' : 'Unmute'}
        </button>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <input
          type="range"
          min="0"
          max="100"
          value={soundEnabled ? vol : 0}
          onChange={handleChange}
          style={{
            flex: 1,
            accentColor: 'var(--accent-color)',
            cursor: 'pointer'
          }}
        />
        <span style={{ fontSize: '12px', fontFamily: 'var(--font-mono)', minWidth: '34px', textAlign: 'right' }}>
          {soundEnabled ? `${vol}%` : 'Muted'}
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--text-muted)', marginTop: '8px' }}>
        <Headphones size={12} />
        <span>Output: Web Audio Default Sink (Stereo)</span>
      </div>
    </div>
  );
};

export default AudioControl;
