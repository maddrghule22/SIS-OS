import { useState, useEffect } from 'react';
import { useDesktop } from '../../../desktop/desktopStore.jsx';
import { systemService } from '../../../services/systemService.js';
import { settingsService } from '../../../services/settingsService.js';
import { powerService } from '../../../services/powerService.js';
import { sound } from '../../../services/sound.js';
import { notificationService } from '../../../services/notificationService.js';

export function useControlCenter() {
  const desktop = useDesktop();
  const [networkInfo, setNetworkInfo] = useState([]);
  const [cpuUsage, setCpuUsage] = useState(0);
  const [memoryInfo, setMemoryInfo] = useState(null);
  const [brightness, setBrightness] = useState(100);
  const [nightLight, setNightLight] = useState(false);
  const [dnd, setDnd] = useState(() => notificationService.isDndEnabled ? notificationService.isDndEnabled() : false);

  useEffect(() => {
    let mounted = true;
    async function loadData() {
      try {
        const net = await systemService.getNetworkInfo();
        const cpu = await systemService.getCpuUsage();
        const mem = await systemService.getMemoryBreakdown();
        if (mounted) {
          setNetworkInfo(net || []);
          setCpuUsage(cpu || 0);
          setMemoryInfo(mem || null);
        }
      } catch (_) {}
    }

    loadData();
    const interval = setInterval(loadData, 5000);
    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  const toggleSound = () => {
    desktop.setSoundEnabled(!desktop.soundEnabled);
  };

  const toggleTheme = () => {
    const nextTheme = desktop.theme === 'dark' ? 'light' : 'dark';
    desktop.setTheme(nextTheme);
  };

  const toggleDnd = () => {
    const next = !dnd;
    setDnd(next);
    if (notificationService.setDnd) {
      notificationService.setDnd(next);
    }
  };

  const toggleNightLight = () => {
    const next = !nightLight;
    setNightLight(next);
    // Apply warm filter on root
    const root = document.documentElement;
    if (next) {
      root.style.filter = 'sepia(0.2) saturate(0.95)';
    } else {
      root.style.filter = '';
    }
  };

  const handleBrightnessChange = (val) => {
    const num = Math.min(100, Math.max(30, Number(val)));
    setBrightness(num);
    document.documentElement.style.filter = `brightness(${num}%) ${nightLight ? 'sepia(0.2)' : ''}`;
  };

  return {
    ...desktop,
    networkInfo,
    cpuUsage,
    memoryInfo,
    brightness,
    setBrightness: handleBrightnessChange,
    nightLight,
    toggleNightLight,
    dnd,
    toggleDnd,
    toggleSound,
    toggleTheme
  };
}
