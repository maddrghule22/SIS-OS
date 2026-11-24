import { useEffect, useRef } from 'react';
import { useDesktop } from '../desktopStore.jsx';

export const useKeyboardShortcuts = () => {
  const {
    openWindow,
    toggleShowDesktop,
    isSearchOpen,
    setIsSearchOpen,
    isStartOpen,
    setIsStartOpen,
    isNotificationOpen,
    setIsNotificationOpen,
    isAltTabOpen,
    setIsAltTabOpen,
    cycleAltTab,
    setBootState
  } = useDesktop();

  const isAltHeldRef = useRef(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      // 1. Global Search (Ctrl + K)
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen(prev => !prev);
        setIsStartOpen(false);
        setIsNotificationOpen(false);
        return;
      }

      // 2. Alt + Tab Window Switcher
      if (e.altKey && e.key === 'Tab') {
        e.preventDefault();
        isAltHeldRef.current = true;
        setIsAltTabOpen(true);
        cycleAltTab(e.shiftKey ? -1 : 1);
        return;
      }

      // 3. Escape key (Closes open overlays)
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
        setIsStartOpen(false);
        setIsNotificationOpen(false);
        setIsAltTabOpen(false);
        isAltHeldRef.current = false;
        return;
      }

      // 4. Windows / Meta Hotkeys
      if (e.metaKey || (e.altKey && !e.ctrlKey)) {
        const k = e.key.toLowerCase();
        if (k === 'd') {
          e.preventDefault();
          toggleShowDesktop();
        } else if (k === 'e') {
          e.preventDefault();
          openWindow('fileManager');
        } else if (k === 'r') {
          e.preventDefault();
          openWindow('terminal');
        } else if (k === 'l') {
          e.preventDefault();
          setBootState('locked');
        }
      }

      // 5. Ctrl + Alt + Delete
      if (e.ctrlKey && e.altKey && (e.key === 'Delete' || e.key === 'Backspace')) {
        e.preventDefault();
        openWindow('systemMonitor');
      }
    };

    const handleKeyUp = (e) => {
      if (e.key === 'Alt') {
        isAltHeldRef.current = false;
        setIsAltTabOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    // Listen to global OS hotkey events triggered from Electron main process
    let unsubHotkeys = null;
    if (typeof window !== 'undefined' && window.sisOS?.hotkeys?.onTriggered) {
      unsubHotkeys = window.sisOS.hotkeys.onTriggered(({ action }) => {
        if (action === 'search:toggle') {
          setIsSearchOpen(prev => !prev);
          setIsStartOpen(false);
          setIsNotificationOpen(false);
        } else if (action === 'systemMonitor:open') {
          openWindow('systemMonitor');
        }
      });
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      if (typeof unsubHotkeys === 'function') {
        unsubHotkeys();
      }
    };
  }, [
    openWindow,
    toggleShowDesktop,
    isSearchOpen,
    setIsSearchOpen,
    setIsStartOpen,
    setIsNotificationOpen,
    setIsAltTabOpen,
    cycleAltTab,
    setBootState
  ]);
};

export default useKeyboardShortcuts;
