import { useEffect } from 'react';
import { useOS } from '../context/OSContext';

/**
 * Global OS Keyboard Shortcuts Manager
 * Handles Alt+Tab, Win+D, Win+E, Win+R, Win+L, Ctrl+K, Ctrl+Alt+Delete
 */
export const useKeyboardShortcuts = () => {
  const {
    openWindow,
    toggleShowDesktop,
    setBootState,
    setIsSearchOpen,
    isAltTabOpen,
    setIsAltTabOpen,
    cycleAltTab
  } = useOS();

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Don't intercept if typing in input/textarea unless it's a global combo
      const isInput = ['INPUT', 'TEXTAREA'].includes(e.target.tagName);

      // Ctrl + K -> Global Search
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen(prev => !prev);
        return;
      }

      // Alt + Tab -> Window Switcher
      if (e.altKey && e.key === 'Tab') {
        e.preventDefault();
        if (!isAltTabOpen) {
          setIsAltTabOpen(true);
        }
        cycleAltTab(e.shiftKey ? -1 : 1);
        return;
      }

      // Win / Meta shortcuts
      if (e.metaKey || (e.altKey && e.code === 'KeyD')) {
        // Win + D -> Show Desktop
        if (e.key.toLowerCase() === 'd') {
          e.preventDefault();
          toggleShowDesktop();
          return;
        }

        // Win + E -> File Explorer
        if (e.key.toLowerCase() === 'e') {
          e.preventDefault();
          openWindow('fileManager');
          return;
        }

        // Win + R -> Terminal / Run
        if (e.key.toLowerCase() === 'r') {
          e.preventDefault();
          openWindow('terminal');
          return;
        }

        // Win + L -> Lock Screen
        if (e.key.toLowerCase() === 'l') {
          e.preventDefault();
          setBootState('locked');
          return;
        }
      }

      // Ctrl + Alt + Delete -> Task Manager
      if (e.ctrlKey && e.altKey && (e.key === 'Delete' || e.key === 'Backspace')) {
        e.preventDefault();
        openWindow('systemMonitor');
        return;
      }
    };

    const handleKeyUp = (e) => {
      // Release Alt closes Alt+Tab switcher
      if (e.key === 'Alt' && isAltTabOpen) {
        setIsAltTabOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [openWindow, toggleShowDesktop, setBootState, setIsSearchOpen, isAltTabOpen, cycleAltTab]);
};
