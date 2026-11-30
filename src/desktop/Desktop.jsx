import React, { useState, useRef } from 'react';
import { useDesktop } from './desktopStore.jsx';
import { fsService } from '../services/fsService.js';
import { notificationService } from '../services/notificationService.js';
import { MacMenuBar } from './MacMenuBar.jsx';
import {
  HardDrive,
  Terminal,
  Activity,
  FileCode,
  Settings,
  Music,
  Wifi,
  Globe,
  Folder,
  FileText,
  Gamepad2,
  Palette,
  Calculator,
  ShoppingBag,
  Gauge
} from 'lucide-react';

const ICON_MAP = {
  HardDrive,
  Terminal,
  Activity,
  FileCode,
  Settings,
  Music,
  Wifi,
  Globe,
  Folder,
  FileText,
  Gamepad2,
  Palette,
  Calculator,
  ShoppingBag,
  Gauge
};

export const Desktop = () => {
  const {
    wallpaper,
    desktopIcons,
    updateIconPosition,
    openWindow,
    handleContextMenu,
    closeContextMenu,
    setIsStartOpen,
    setIsNotificationOpen,
    setIsSearchOpen
  } = useDesktop();

  const [selectedIconId, setSelectedIconId] = useState(null);
  const dragIconRef = useRef(null);

  const handleDesktopClick = (e) => {
    if (e.target === e.currentTarget) {
      setSelectedIconId(null);
      closeContextMenu();
      setIsStartOpen(false);
      setIsNotificationOpen(false);
      setIsSearchOpen(false);
    }
  };

  const handleDesktopContextMenu = (e) => {
    if (e.target !== e.currentTarget && !e.target.classList.contains('desktop-area')) return;

    handleContextMenu(e, [
      {
        label: 'New Folder',
        action: async () => {
          const home = await fsService.getHomeDirectory();
          const sep = home.includes('\\') ? '\\' : '/';
          const name = `New Folder (${Date.now().toString().slice(-4)})`;
          await fsService.createDirectory(`${home}${sep}${name}`);
          notificationService.notify({ title: 'Directory Created', message: name, type: 'success' });
        }
      },
      {
        label: 'New Text Document',
        action: async () => {
          const home = await fsService.getHomeDirectory();
          const sep = home.includes('\\') ? '\\' : '/';
          const name = `Document_${Date.now().toString().slice(-4)}.txt`;
          await fsService.writeFile(`${home}${sep}${name}`, '');
          notificationService.notify({ title: 'Document Created', message: name, type: 'success' });
          openWindow('textEditor', { filePath: `${home}${sep}${name}` });
        }
      },
      { divider: true },
      { label: 'Refresh Desktop', action: () => notificationService.notify({ title: 'Desktop Refreshed', type: 'info' }) },
      { label: 'Display & Appearance', action: () => openWindow('settings') },
      { label: 'Personalize Wallpaper', action: () => openWindow('settings') }
    ]);
  };

  // Icon Drag & Drop Logic
  const handleIconPointerDown = (e, icon) => {
    e.stopPropagation();
    setSelectedIconId(icon.id);
    dragIconRef.current = {
      id: icon.id,
      startX: e.clientX,
      startY: e.clientY,
      initialX: icon.x,
      initialY: icon.y
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleIconPointerMove = (e) => {
    if (!dragIconRef.current) return;
    const deltaX = e.clientX - dragIconRef.current.startX;
    const deltaY = e.clientY - dragIconRef.current.startY;
    const newX = Math.max(10, Math.min(window.innerWidth - 100, dragIconRef.current.initialX + deltaX));
    const newY = Math.max(10, Math.min(window.innerHeight - 150, dragIconRef.current.initialY + deltaY));
    updateIconPosition(dragIconRef.current.id, newX, newY);
  };

  const handleIconPointerUp = (e) => {
    if (dragIconRef.current) {
      dragIconRef.current = null;
      try { e.currentTarget.releasePointerCapture(e.pointerId); } catch (_) {}
    }
  };

  const renderWallpaperStyle = () => {
    if (wallpaper === 'nebula') {
      return { background: 'radial-gradient(ellipse at bottom, #1B2735 0%, #090A0F 100%)' };
    }
    if (wallpaper === 'abstract') {
      return { background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0369a1 100%)' };
    }
    return {};
  };

  return (
    <div
      className={`wallpaper-layer ${wallpaper === 'dynamic' ? 'wallpaper-dynamic' : ''}`}
      style={renderWallpaperStyle()}
      onClick={handleDesktopClick}
      onContextMenu={handleDesktopContextMenu}
    >
      {/* macOS Top Menu Bar */}
      <MacMenuBar />

      {/* Desktop Workspace Grid for Icons */}
      <div
        className="desktop-area"
        onClick={handleDesktopClick}
        onContextMenu={handleDesktopContextMenu}
      >
        {desktopIcons.map((icon) => {
          const IconComp = ICON_MAP[icon.icon] || Folder;
          const isSelected = selectedIconId === icon.id;

          return (
            <div
              key={icon.id}
              className={`desktop-icon ${isSelected ? 'selected' : ''}`}
              style={{
                position: 'absolute',
                left: icon.x,
                top: icon.y
              }}
              onPointerDown={(e) => handleIconPointerDown(e, icon)}
              onPointerMove={handleIconPointerMove}
              onPointerUp={handleIconPointerUp}
              onDoubleClick={(e) => {
                e.stopPropagation();
                openWindow(icon.target);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.stopPropagation();
                  openWindow(icon.target);
                }
              }}
              tabIndex={0}
              role="button"
              aria-label={icon.name}
            >
              <div className="desktop-icon-img" style={{ background: 'linear-gradient(145deg, rgba(255,255,255,0.18), rgba(255,255,255,0.05))', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '14px', boxShadow: '0 6px 16px rgba(0,0,0,0.35)' }}>
                <IconComp size={24} color="#fff" />
              </div>
              <span className="desktop-icon-label">{icon.name}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
