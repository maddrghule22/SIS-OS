import React, { createContext, useContext, useState, useEffect } from 'react';
import { vfs } from '../services/vfs';
import { sound } from '../services/sound';

const OSContext = createContext();

const DEFAULT_APPS = {
  fileManager: { name: 'File Explorer', icon: 'Folder', title: 'File Explorer' },
  terminal: { name: 'Terminal', icon: 'Terminal', title: 'SIS Shell' },
  textEditor: { name: 'Text Editor', icon: 'FileText', title: 'SIS Code' },
  settings: { name: 'Settings', icon: 'Settings', title: 'Settings' },
  taskManager: { name: 'Task Manager', icon: 'Activity', title: 'Task Manager' },
  browser: { name: 'Browser', icon: 'Globe', title: 'SIS Web Browser' },
  calculator: { name: 'Calculator', icon: 'Calculator', title: 'Calculator' },
  paint: { name: 'Canvas Paint', icon: 'Palette', title: 'SIS Paint' },
  snake: { name: 'Snake Arcade', icon: 'Gamepad2', title: 'Retro Snake Game' }
};

export const OSProvider = ({ children }) => {
  const [bootState, setBootState] = useState('booting'); // booting -> locked -> desktop
  const [theme, setTheme] = useState(() => localStorage.getItem('SIS_THEME') || 'dark');
  const [wallpaper, setWallpaper] = useState(() => localStorage.getItem('SIS_WALLPAPER') || 'dynamic');
  const [accentColor, setAccentColor] = useState('#00f2fe');
  const [soundEnabled, setSoundEnabled] = useState(true);

  const [windows, setWindows] = useState([]);
  const [activeWindowId, setActiveWindowId] = useState(null);
  const [topZIndex, setTopZIndex] = useState(100);

  const [isStartOpen, setIsStartOpen] = useState(false);
  const [isControlOpen, setIsControlOpen] = useState(false);
  const [contextMenu, setContextMenu] = useState(null);

  // Apply theme to document element
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('SIS_THEME', theme);
  }, [theme]);

  // Apply wallpaper preference
  useEffect(() => {
    localStorage.setItem('SIS_WALLPAPER', wallpaper);
  }, [wallpaper]);

  const openWindow = (appName, props = {}, customTitle = null, customIcon = null) => {
    soundEnabled && sound.playClick();
    
    // Check if window of appName is already open (if single instance preferred)
    const existing = windows.find(w => w.appName === appName && !w.props?.filePath);
    if (existing) {
      focusWindow(existing.id);
      if (existing.minimized) {
        restoreWindow(existing.id);
      }
      return;
    }

    const appDef = DEFAULT_APPS[appName] || { name: appName, icon: 'AppWindow', title: appName };
    const newZ = topZIndex + 1;
    setTopZIndex(newZ);

    const windowId = `${appName}-${Date.now()}`;
    const newWindow = {
      id: windowId,
      appName,
      title: customTitle || appDef.title,
      icon: customIcon || appDef.icon,
      props,
      x: 60 + (windows.length * 30) % 200,
      y: 50 + (windows.length * 30) % 150,
      width: 780,
      height: 520,
      minimized: false,
      maximized: false,
      zIndex: newZ
    };

    setWindows(prev => [...prev, newWindow]);
    setActiveWindowId(windowId);
    setIsStartOpen(false);
  };

  const closeWindow = (id) => {
    soundEnabled && sound.playClick();
    setWindows(prev => prev.filter(w => w.id !== id));
    if (activeWindowId === id) {
      const remaining = windows.filter(w => w.id !== id);
      if (remaining.length > 0) {
        const highest = remaining.reduce((prev, curr) => curr.zIndex > prev.zIndex ? curr : prev, remaining[0]);
        setActiveWindowId(highest.id);
      } else {
        setActiveWindowId(null);
      }
    }
  };

  const focusWindow = (id) => {
    if (activeWindowId === id) return;
    const newZ = topZIndex + 1;
    setTopZIndex(newZ);
    setActiveWindowId(id);
    setWindows(prev => prev.map(w => w.id === id ? { ...w, zIndex: newZ, minimized: false } : w));
  };

  const minimizeWindow = (id) => {
    soundEnabled && sound.playSnap();
    setWindows(prev => prev.map(w => w.id === id ? { ...w, minimized: true } : w));
    if (activeWindowId === id) {
      setActiveWindowId(null);
    }
  };

  const maximizeWindow = (id) => {
    soundEnabled && sound.playSnap();
    setWindows(prev => prev.map(w => w.id === id ? { ...w, maximized: !w.maximized } : w));
  };

  const restoreWindow = (id) => {
    setWindows(prev => prev.map(w => w.id === id ? { ...w, minimized: false } : w));
    focusWindow(id);
  };

  const toggleStartMenu = () => {
    soundEnabled && sound.playClick();
    setIsStartOpen(prev => !prev);
    setIsControlOpen(false);
  };

  const toggleControlCenter = () => {
    soundEnabled && sound.playClick();
    setIsControlOpen(prev => !prev);
    setIsStartOpen(false);
  };

  const handleContextMenu = (e, items = []) => {
    e.preventDefault();
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      items
    });
  };

  const closeContextMenu = () => {
    if (contextMenu) setContextMenu(null);
  };

  return (
    <OSContext.Provider
      value={{
        bootState,
        setBootState,
        theme,
        setTheme,
        wallpaper,
        setWallpaper,
        accentColor,
        setAccentColor,
        soundEnabled,
        setSoundEnabled,
        windows,
        activeWindowId,
        openWindow,
        closeWindow,
        focusWindow,
        minimizeWindow,
        maximizeWindow,
        restoreWindow,
        isStartOpen,
        toggleStartMenu,
        setIsStartOpen,
        isControlOpen,
        toggleControlCenter,
        setIsControlOpen,
        contextMenu,
        handleContextMenu,
        closeContextMenu,
        vfs
      }}
    >
      {children}
    </OSContext.Provider>
  );
};

export const useOS = () => useContext(OSContext);
