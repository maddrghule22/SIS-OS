import { settingsService } from './settingsService.js';
import { logger } from './logger.js';
import { sound } from './sound.js';

/**
 * SIS OS Audio Theme & Synthesizer Engine
 * Coordinates synthesized frequency tables and sound profiles across the desktop shell.
 */

export const SOUND_THEMES = {
  classic: {
    id: 'classic',
    name: 'Classic OS Harmonic',
    description: 'Harmonious major pentatonic chord progressions with smooth exponential decays.',
    waveform: 'sine',
    bootChord: [261.63, 329.63, 392.0, 523.25, 659.25],
    clickFreq: 800,
    snapFreq: 440,
    errorFreq: 130.81,
    successChord: [440, 554.37, 659.25]
  },
  cyberpunk: {
    id: 'cyberpunk',
    name: 'Neon Cyberpunk',
    description: 'Sawtooth wave sweeps, futuristic high-tech telemetry blips and metallic undertones.',
    waveform: 'sawtooth',
    bootChord: [146.83, 220.0, 329.63, 440.0, 880.0],
    clickFreq: 1200,
    snapFreq: 620,
    errorFreq: 98.0,
    successChord: [587.33, 739.99, 880.0]
  },
  retro8bit: {
    id: 'retro8bit',
    name: 'Arcade 8-Bit Chiptune',
    description: 'Crisp square-wave pulse steps reminiscent of vintage computing hardware.',
    waveform: 'square',
    bootChord: [196.0, 261.63, 329.63, 392.0, 523.25],
    clickFreq: 1046.5,
    snapFreq: 523.25,
    errorFreq: 110.0,
    successChord: [523.25, 659.25, 783.99]
  },
  minimalist: {
    id: 'minimalist',
    name: 'Minimalist Soft Ping',
    description: 'Subtle, low-amplitude sine accents designed for zero distraction.',
    waveform: 'sine',
    bootChord: [329.63, 440.0, 523.25],
    clickFreq: 600,
    snapFreq: 350,
    errorFreq: 164.81,
    successChord: [523.25, 659.25]
  }
};

class SoundThemeService {
  constructor() {
    this.currentThemeId = this.loadInitialTheme();
    this.listeners = new Set();
  }

  loadInitialTheme() {
    try {
      const saved = settingsService.get('soundTheme');
      if (saved && SOUND_THEMES[saved]) return saved;
    } catch (_) {}
    return 'classic';
  }

  getCurrentTheme() {
    return SOUND_THEMES[this.currentThemeId] || SOUND_THEMES.classic;
  }

  getAvailableThemes() {
    return Object.values(SOUND_THEMES);
  }

  setTheme(themeId) {
    if (!SOUND_THEMES[themeId]) {
      throw new Error(`Unknown sound theme: ${themeId}`);
    }
    this.currentThemeId = themeId;
    try {
      settingsService.set('soundTheme', themeId);
    } catch (_) {}
    logger.info('Sound theme changed', { theme: themeId });
    this.notify();
    return this.getCurrentTheme();
  }

  playThemedBoot() {
    const theme = this.getCurrentTheme();
    sound.init();
    if (!sound.ctx || !sound.masterGain) return;

    try {
      const now = sound.ctx.currentTime;
      theme.bootChord.forEach((freq, idx) => {
        const osc = sound.ctx.createOscillator();
        const gain = sound.ctx.createGain();

        osc.type = theme.waveform;
        osc.frequency.setValueAtTime(freq, now + idx * 0.1);

        gain.gain.setValueAtTime(0.01, now + idx * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.18, now + idx * 0.1 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.1 + 1.1);

        osc.connect(gain);
        gain.connect(sound.masterGain);

        osc.start(now + idx * 0.1);
        osc.stop(now + idx * 0.1 + 1.2);
      });
    } catch (_) {}
  }

  playThemedClick() {
    const theme = this.getCurrentTheme();
    sound.init();
    if (!sound.ctx || !sound.masterGain) return;

    try {
      const now = sound.ctx.currentTime;
      const osc = sound.ctx.createOscillator();
      const gain = sound.ctx.createGain();

      osc.type = theme.waveform;
      osc.frequency.setValueAtTime(theme.clickFreq, now);

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);

      osc.connect(gain);
      gain.connect(sound.masterGain);

      osc.start(now);
      osc.stop(now + 0.06);
    } catch (_) {}
  }

  playThemedSuccess() {
    const theme = this.getCurrentTheme();
    sound.init();
    if (!sound.ctx || !sound.masterGain) return;

    try {
      const now = sound.ctx.currentTime;
      theme.successChord.forEach((freq, i) => {
        const osc = sound.ctx.createOscillator();
        const gain = sound.ctx.createGain();

        osc.type = theme.waveform;
        osc.frequency.setValueAtTime(freq, now + i * 0.08);

        gain.gain.setValueAtTime(0.1, now + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 0.3);

        osc.connect(gain);
        gain.connect(sound.masterGain);

        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.35);
      });
    } catch (_) {}
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify() {
    const theme = this.getCurrentTheme();
    this.listeners.forEach(cb => {
      try { cb(theme); } catch (_) {}
    });
  }
}

export const soundThemeService = new SoundThemeService();
export default soundThemeService;
