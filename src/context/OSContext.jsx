import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { appRegistry } from '../services/appRegistry';
import { settingsService } from '../services/settingsService';
import { notificationService } from '../services/notificationService';
import { sound } from '../services/sound';
import { logger } from '../services/logger';

const OSContext = createContext();

export const OSProvider = ({ children }) => {
  const [bootState, setBootState] = useState('booting'); // 'booting' | 'locked' | 'desktop'
  const [theme, setTheme] = useState(() => settingsService.get('theme'));
  const [wallpaper, setWallpaper] = useState(() => settingsService.get('wallpaper'));
  const [accentColor, setAccentColor] = useState(() => settingsService.get('accentColor'));
  const [soundEnabled, setSoundEnabled] = useState(() => settingsService.get('soundEnabled'));

  const [windows, setWindows] = useState([]);
  const [activeWindowId, setActiveWindowId] = useState(null);
  const [topZIndex, setTopZIndex] = useState(100);

  const [isStartOpen, setIsStartOpen] = useState(false);
  const [isControlOpen, setIsControlOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAltTabOpen, setIsAltTabOpen] = useState(false);
  const [altTabActiveIndex, setAltTabActiveIndex] = useState(0);

  const [contextMenu, setContextMenu] = useState(null);
  const [notifications, setNotifications] = useState([]);

  const showDesktopRef = useRef({ isShowing: false, previousStates: new Map() });

  // Subscribe to settings changes
  useEffect(() => {
    const unsub = settingsService.subscribe((key, val) => {
      if (key === 'theme' || key === '*') setTheme(settingsService.get('theme'));
      if (key === 'wallpaper' || key === '*') setWallpaper(settingsService.get('wallpaper'));
      if (key === 'accentColor' || key === '*') setAccentColor(settingsService.get('accentColor'));
      if (key === 'soundEnabled' || key === '*') setSoundEnabled(settingsService.get('soundEnabled'));
    });
    return unsub;
  }, []);

  // Subscribe to notification updates
  useEffect(() => {
    const unsub = notificationService.subscribe((list) => {
      setNotifications(list);
    });
    return unsub;
  }, []);

  const openWindow = useCallback((appId, props = {}, customTitle = null, customIcon = null) => {
    if (soundEnabled) sound.playClick();
    logger.info('OSContext.openWindow', { appId, props });

    const appDef = appRegistry.getById(appId) || {
      id: appId,
      name: appId,
      title: customTitle || appId,
      icon: customIcon || 'AppWindow',
      defaultWidth: 780,
      defaultHeight: 520,
      minWidth: 400,
      minHeight: 300
    };

    // If single instance and already open with same props, focus it
    const existing = windows.find(w => w.appName === appId && !w.props?.filePath);
    if (existing) {
      focusWindow(existing.id);
      if (existing.minimized) {
        restoreWindow(existing.id);
      }
      setIsStartOpen(false);
      setIsSearchOpen(false);
      return;
    }

    setTopZIndex(prev => {
      const nextZ = prev + 1;
      const windowId = `${appId}_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`;
      
      const newWindow = {
        id: windowId,
        appName: appId,
        title: customTitle || appDef.title,
        icon: customIcon || appDef.icon,
        props,
        x: Math.max(40, 80 + (windows.length * 35) % 250),
        y: Math.max(30, 60 + (windows.length * 35) % 180),
        width: appDef.defaultWidth || 780,
        height: appDef.defaultHeight || 520,
        minWidth: appDef.minWidth || 360,
        minHeight: appDef.minHeight || 260,
        minimized: false,
        maximized: false,
        snapState: 'none',
        zIndex: nextZ
      };

      setWindows(curr => [...curr, newWindow]);
      setActiveWindowId(windowId);
      return nextZ;
    });

    setIsStartOpen(false);
    setIsSearchOpen(false);
  }, [windows, soundEnabled]);

  const closeWindow = useCallback((id) => {
    if (soundEnabled) sound.playClick();
    logger.info('OSContext.closeWindow', { id });
    
    setWindows(prev => {
      const next = prev.filter(w => w.id !== id);
      if (activeWindowId === id) {
        if (next.length > 0) {
          const topWin = next.reduce((acc, curr) => curr.zIndex > acc.zIndex ? curr : acc, next[0]);
          setActiveWindowId(topWin.id);
        } else {
          setActiveWindowId(null);
        }
      }
      return next;
    });
  }, [activeWindowId, soundEnabled]);

  const focusWindow = useCallback((id) => {
    if (activeWindowId === id) return;
    setTopZIndex(prev => {
      const nextZ = prev + 1;
      setActiveWindowId(id);
      setWindows(curr => curr.map(w => w.id === id ? { ...w, zIndex: nextZ, minimized: false } : w));
      return nextZ;
    });
  }, [activeWindowId]);

  const minimizeWindow = useCallback((id) => {
    if (soundEnabled) sound.playSnap();
    setWindows(prev => prev.map(w => w.id === id ? { ...w, minimized: true } : w));
    setActiveWindowId(curr => (curr === id ? null : curr));
  }, [soundEnabled]);

  const maximizeWindow = useCallback((id) => {
    if (soundEnabled) sound.playSnap();
    setWindows(prev => prev.map(w => w.id === id ? { ...w, maximized: !w.maximized, snapState: 'none' } : w));
  }, [soundEnabled]);

  const restoreWindow = useCallback((id) => {
    setWindows(prev => prev.map(w => w.id === id ? { ...w, minimized: false } : w));
    focusWindow(id);
  }, [focusWindow]);

  const snapWindow = useCallback((id, snapState) => {
    if (soundEnabled) sound.playSnap();
    setWindows(prev => prev.map(w => w.id === id ? { ...w, snapState, maximized: false } : w));
  }, [soundEnabled]);

  const toggleShowDesktop = useCallback(() => {
    if (!showDesktopRef.current.isShowing) {
      // Minimize all and store previous states
      const map = new Map();
      windows.forEach(w => map.set(w.id, w.minimized));
      showDesktopRef.current = { isShowing: true, previousStates: map };
      setWindows(prev => prev.map(w => ({ ...w, minimized: true })));
      setActiveWindowId(null);
    } else {
      // Restore previous states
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
      x: Math.min(e.clientX, window.innerWidth - 200),
      y: Math.min(e.clientY, window.innerHeight - 240),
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
        setTheme: (t) => settingsService.set('theme', t),
        wallpaper,
        setWallpaper: (wp) => settingsService.set('wallpaper', wp),
        accentColor,
        setAccentColor: (c) => settingsService.set('accentColor', c),
        soundEnabled,
        setSoundEnabled: (s) => settingsService.set('soundEnabled', s),
        windows,
        activeWindowId,
        openWindow,
        closeWindow,
        focusWindow,
        minimizeWindow,
        maximizeWindow,
        restoreWindow,
        snapWindow,
        toggleShowDesktop,
        isStartOpen,
        setIsStartOpen,
        isControlOpen,
        setIsControlOpen,
        isNotificationOpen,
        setIsNotificationOpen,
        isSearchOpen,
        setIsSearchOpen,
        isAltTabOpen,
        setIsAltTabOpen,
        altTabActiveIndex,
        cycleAltTab,
        contextMenu,
        handleContextMenu,
        closeContextMenu,
        notifications
      }}
    >
      {children}
    </OSContext.Provider>
  );
};

export const useOS = () => useContext(OSContext);
