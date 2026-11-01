import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { appRegistry } from '../services/appRegistry.js';
import { settingsService } from '../services/settingsService.js';
import { notificationService } from '../services/notificationService.js';
import { sound } from '../services/sound.js';
import { logger } from '../services/logger.js';

const DesktopContext = createContext();

const DEFAULT_DESKTOP_ICONS = [
  { id: 'icon_files', name: 'This PC / Files', type: 'app', target: 'fileManager', icon: 'HardDrive', x: 20, y: 20 },
  { id: 'icon_terminal', name: 'Terminal', type: 'app', target: 'terminal', icon: 'Terminal', x: 20, y: 120 },
  { id: 'icon_monitor', name: 'Task Manager', type: 'app', target: 'systemMonitor', icon: 'Activity', x: 20, y: 220 },
  { id: 'icon_editor', name: 'Code Editor', type: 'app', target: 'textEditor', icon: 'FileCode', x: 20, y: 320 },
  { id: 'icon_settings', name: 'Settings', type: 'app', target: 'settings', icon: 'Settings', x: 20, y: 420 },
  { id: 'icon_media', name: 'Media Player', type: 'app', target: 'mediaPlayer', icon: 'Music', x: 120, y: 20 },
  { id: 'icon_network', name: 'Network', type: 'app', target: 'networkInspector', icon: 'Wifi', x: 120, y: 120 },
  { id: 'icon_browser', name: 'Browser', type: 'app', target: 'browser', icon: 'Globe', x: 120, y: 220 },
  { id: 'icon_appstore', name: 'App Store', type: 'app', target: 'appStore', icon: 'ShoppingBag', x: 120, y: 320 },
  { id: 'icon_benchmark', name: 'Benchmark', type: 'app', target: 'benchmark', icon: 'Gauge', x: 120, y: 420 }
];

export const DesktopProvider = ({ children }) => {
  const [bootState, setBootState] = useState('booting'); // 'booting' | 'locked' | 'desktop'
  const [theme, setThemeState] = useState(() => settingsService.get('theme'));
  const [wallpaper, setWallpaperState] = useState(() => settingsService.get('wallpaper'));
  const [accentColor, setAccentColorState] = useState(() => settingsService.get('accentColor'));
  const [soundEnabled, setSoundEnabledState] = useState(() => settingsService.get('soundEnabled'));
  const [desktopIcons, setDesktopIcons] = useState(() => {
    try {
      const saved = localStorage.getItem('SIS_DESKTOP_ICONS');
      return saved ? JSON.parse(saved) : DEFAULT_DESKTOP_ICONS;
    } catch (_) {
      return DEFAULT_DESKTOP_ICONS;
    }
  });

  const [windows, setWindows] = useState([]);
  const [activeWindowId, setActiveWindowId] = useState(null);
  const [topZIndex, setTopZIndex] = useState(100);
  const [snapPreview, setSnapPreview] = useState(null); // 'left' | 'right' | 'top' | 'bottom' | 'top-left' ...

  // Desktop Overlays
  const [isStartOpen, setIsStartOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isControlCenterOpen, setIsControlCenterOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAltTabOpen, setIsAltTabOpen] = useState(false);
  const [altTabActiveIndex, setAltTabActiveIndex] = useState(0);
  const [contextMenu, setContextMenu] = useState(null);
  const [notifications, setNotifications] = useState([]);

  const showDesktopRef = useRef({ isShowing: false, previousStates: new Map() });

  // Subscribe to live settings updates
  useEffect(() => {
    const unsub = settingsService.subscribe((key) => {
      if (key === 'theme' || key === '*') setThemeState(settingsService.get('theme'));
      if (key === 'wallpaper' || key === '*') setWallpaperState(settingsService.get('wallpaper'));
      if (key === 'accentColor' || key === '*') setAccentColorState(settingsService.get('accentColor'));
      if (key === 'soundEnabled' || key === '*') setSoundEnabledState(settingsService.get('soundEnabled'));
    });
    return unsub;
  }, []);

  // Subscribe to notifications
  useEffect(() => {
    const unsub = notificationService.subscribe((list) => {
      setNotifications(list);
    });
    return unsub;
  }, []);

  const setTheme = (t) => {
    setThemeState(t);
    settingsService.set('theme', t);
  };

  const setWallpaper = (wp) => {
    setWallpaperState(wp);
    settingsService.set('wallpaper', wp);
  };

  const setAccentColor = (c) => {
    setAccentColorState(c);
    settingsService.set('accentColor', c);
  };

  const setSoundEnabled = (s) => {
    setSoundEnabledState(s);
    settingsService.set('soundEnabled', s);
  };

  const updateIconPosition = useCallback((iconId, x, y) => {
    setDesktopIcons(prev => {
      const next = prev.map(icon => icon.id === iconId ? { ...icon, x, y } : icon);
      try {
        localStorage.setItem('SIS_DESKTOP_ICONS', JSON.stringify(next));
      } catch (_) {}
      return next;
    });
  }, []);

  // ----------------------------------------------------
  // WINDOW MANAGER LIFECYCLE
  // ----------------------------------------------------

  const openWindow = useCallback((appId, props = {}, customTitle = null, customIcon = null) => {
    if (soundEnabled) sound.playClick();
    logger.info('DesktopStore.openWindow', { appId, props });

    const appDef = appRegistry.getById(appId) || {
      id: appId,
      name: appId,
      title: customTitle || appId,
      icon: customIcon || 'AppWindow',
      defaultWidth: 780,
      defaultHeight: 520,
      minWidth: 380,
      minHeight: 280
    };

    // If single-instance app already open without file props, focus it
    const existing = windows.find(w => w.appId === appId && !w.props?.filePath);
    if (existing) {
      focusWindow(existing.id);
      if (existing.minimized) {
        restoreWindow(existing.id);
      }
      setIsStartOpen(false);
      setIsSearchOpen(false);
      return existing.id;
    }

    const windowId = `${appId}_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`;
    
    setTopZIndex(prevZ => {
      const nextZ = prevZ + 1;
      const initialWidth = Math.min(window.innerWidth - 60, appDef.defaultWidth || 780);
      const initialHeight = Math.min(window.innerHeight - 100, appDef.defaultHeight || 520);
      const offset = (windows.length * 30) % 180;

      const newWindow = {
        id: windowId,
        appId: appId,
        appName: appId, // compatibility
        title: customTitle || appDef.title || appDef.name,
        icon: customIcon || appDef.icon,
        props,
        x: Math.max(30, 80 + offset),
        y: Math.max(30, 50 + offset),
        width: initialWidth,
        height: initialHeight,
        minWidth: appDef.minWidth || 360,
        minHeight: appDef.minHeight || 260,
        prevGeometry: { x: 80 + offset, y: 50 + offset, width: initialWidth, height: initialHeight },
        zIndex: nextZ,
        minimized: false,
        maximized: false,
        fullscreen: false,
        focused: true,
        resizable: true,
        movable: true,
        closable: true,
        snapState: 'none'
      };

      setWindows(curr => [...curr.map(w => ({ ...w, focused: false })), newWindow]);
      setActiveWindowId(windowId);
      return nextZ;
    });

    setIsStartOpen(false);
    setIsSearchOpen(false);
    return windowId;
  }, [windows, soundEnabled]);

  const closeWindow = useCallback((id) => {
    if (soundEnabled) sound.playClick();
    logger.info('DesktopStore.closeWindow', { id });

    setWindows(prev => {
      const next = prev.filter(w => w.id !== id);
      if (activeWindowId === id) {
        if (next.length > 0) {
          const topWin = next.reduce((acc, curr) => curr.zIndex > acc.zIndex ? curr : acc, next[0]);
          setActiveWindowId(topWin.id);
          return next.map(w => w.id === topWin.id ? { ...w, focused: true } : { ...w, focused: false });
        } else {
          setActiveWindowId(null);
        }
      }
      return next;
    });
  }, [activeWindowId, soundEnabled]);

  const focusWindow = useCallback((id) => {
    setTopZIndex(prevZ => {
      const nextZ = prevZ + 1;
      setActiveWindowId(id);
      setWindows(curr => curr.map(w => 
        w.id === id 
          ? { ...w, zIndex: nextZ, focused: true, minimized: false } 
          : { ...w, focused: false }
      ));
      return nextZ;
    });
  }, []);

  const moveWindow = useCallback((id, x, y) => {
    setWindows(prev => prev.map(w => {
      if (w.id !== id) return w;
      const safeX = Math.max(-w.width + 100, Math.min(window.innerWidth - 100, x));
      const safeY = Math.max(0, Math.min(window.innerHeight - 80, y));
      return { ...w, x: safeX, y: safeY, snapState: 'none' };
    }));
  }, []);

  const resizeWindow = useCallback((id, width, height, x = null, y = null) => {
    setWindows(prev => prev.map(w => {
      if (w.id !== id) return w;
      const newWidth = Math.max(w.minWidth, width);
      const newHeight = Math.max(w.minHeight, height);
      return {
        ...w,
        width: newWidth,
        height: newHeight,
        x: x !== null ? x : w.x,
        y: y !== null ? y : w.y,
        snapState: 'none'
      };
    }));
  }, []);

  const minimizeWindow = useCallback((id) => {
    if (soundEnabled) sound.playSnap();
    setWindows(prev => prev.map(w => w.id === id ? { ...w, minimized: true, focused: false } : w));
    setActiveWindowId(curr => (curr === id ? null : curr));
  }, [soundEnabled]);

  const restoreWindow = useCallback((id) => {
    setWindows(prev => prev.map(w => w.id === id ? { ...w, minimized: false } : w));
    focusWindow(id);
  }, [focusWindow]);

  const maximizeWindow = useCallback((id) => {
    if (soundEnabled) sound.playSnap();
    setWindows(prev => prev.map(w => {
      if (w.id !== id) return w;
      if (!w.maximized) {
        // Save current geometry before maximize
        return {
          ...w,
          maximized: true,
          snapState: 'none',
          prevGeometry: { x: w.x, y: w.y, width: w.width, height: w.height }
        };
      } else {
        // Restore geometry
        const g = w.prevGeometry || { x: 80, y: 60, width: 780, height: 520 };
        return {
          ...w,
          maximized: false,
          snapState: 'none',
          x: g.x,
          y: g.y,
          width: g.width,
          height: g.height
        };
      }
    }));
  }, [soundEnabled]);

  const unmaximizeWindow = useCallback((id) => {
    setWindows(prev => prev.map(w => {
      if (w.id !== id || !w.maximized) return w;
      const g = w.prevGeometry || { x: 80, y: 60, width: 780, height: 520 };
      return { ...w, maximized: false, snapState: 'none', x: g.x, y: g.y, width: g.width, height: g.height };
    }));
  }, []);

  const toggleFullscreen = useCallback((id) => {
    setWindows(prev => prev.map(w => w.id === id ? { ...w, fullscreen: !w.fullscreen } : w));
  }, []);

  const snapWindow = useCallback((id, snapState) => {
    if (soundEnabled) sound.playSnap();
    setWindows(prev => prev.map(w => {
      if (w.id !== id) return w;
      return {
        ...w,
        snapState,
        maximized: false,
        prevGeometry: !w.maximized && w.snapState === 'none' ? { x: w.x, y: w.y, width: w.width, height: w.height } : w.prevGeometry
      };
    }));
  }, [soundEnabled]);

  const toggleShowDesktop = useCallback(() => {
    if (!showDesktopRef.current.isShowing) {
      const map = new Map();
      windows.forEach(w => map.set(w.id, w.minimized));
      showDesktopRef.current = { isShowing: true, previousStates: map };
      setWindows(prev => prev.map(w => ({ ...w, minimized: true, focused: false })));
      setActiveWindowId(null);
    } else {
      const map = showDesktopRef.current.previousStates;
      setWindows(prev => prev.map(w => ({ ...w, minimized: map.get(w.id) ?? false })));
      showDesktopRef.current = { isShowing: false, previousStates: new Map() };
    }
  }, [windows]);

  const cycleAltTab = useCallback((direction = 1) => {
    if (windows.length === 0) return;
    setAltTabActiveIndex(prev => {
      const nextIndex = (prev + direction + windows.length) % windows.length;
      const targetWin = windows[nextIndex];
      if (targetWin) focusWindow(targetWin.id);
      return nextIndex;
    });
  }, [windows, focusWindow]);

  const handleContextMenu = (e, items = []) => {
    e.preventDefault();
    setContextMenu({
      x: Math.min(e.clientX, window.innerWidth - 220),
      y: Math.min(e.clientY, window.innerHeight - 260),
      items
    });
  };

  const closeContextMenu = () => {
    if (contextMenu) setContextMenu(null);
  };

  return (
    <DesktopContext.Provider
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
        desktopIcons,
        updateIconPosition,
        windows,
        activeWindowId,
        snapPreview,
        setSnapPreview,
        openWindow,
        closeWindow,
        focusWindow,
        moveWindow,
        resizeWindow,
        minimizeWindow,
        restoreWindow,
        maximizeWindow,
        unmaximizeWindow,
        toggleFullscreen,
        snapWindow,
        toggleShowDesktop,
        cycleAltTab,
        isStartOpen,
        setIsStartOpen,
        isNotificationOpen,
        setIsNotificationOpen,
        isControlCenterOpen,
        setIsControlCenterOpen,
        isSearchOpen,
        setIsSearchOpen,
        isAltTabOpen,
        setIsAltTabOpen,
        altTabActiveIndex,
        contextMenu,
        handleContextMenu,
        closeContextMenu,
        notifications
      }}
    >
      {children}
    </DesktopContext.Provider>
  );
};

export const useDesktop = () => useContext(DesktopContext);
export const useOS = useDesktop;
