import React, { useState } from 'react';
import { useOS } from '../context/OSContext';
import { appRegistry } from '../services/appRegistry';
import { fsService } from '../services/fsService';
import { ControlCenter } from './ControlCenter';
import { NotificationCenter } from './NotificationCenter';
import * as Icons from 'lucide-react';

export const Desktop = () => {
  const {
    openWindow,
    wallpaper,
    contextMenu,
    handleContextMenu,
    closeContextMenu,
    isControlOpen,
    setIsStartOpen
  } = useOS();

  const [selectedIcon, setSelectedIcon] = useState(null);
  const desktopApps = appRegistry.getAll();

  const onDesktopContextMenu = (e) => {
    handleContextMenu(e, [
      {
        label: 'New Text File',
        icon: 'FileCode',
        action: async () => {
          try {
            const home = await fsService.getUserHome();
            const fileName = `Note_${Date.now().toString().slice(-4)}.txt`;
            const filePath = `${home}/${fileName}`;
            await fsService.writeFile(filePath, 'Welcome to SIS OS Text Editor.\n');
            openWindow('textEditor', { filePath });
          } catch (err) {
            console.error('Failed to create file:', err);
          }
        }
      },
      {
        label: 'New Folder',
        icon: 'Folder',
        action: async () => {
          try {
            const home = await fsService.getUserHome();
            const folderName = `Folder_${Date.now().toString().slice(-4)}`;
            const dirPath = `${home}/${folderName}`;
            await fsService.mkdir(dirPath);
            openWindow('fileManager', { path: home });
          } catch (err) {
            console.error('Failed to create directory:', err);
          }
        }
      },
      {
        label: 'Open Terminal',
        icon: 'Terminal',
        action: () => openWindow('terminal')
      },
      {
        label: 'System Settings',
        icon: 'Settings',
        action: () => openWindow('settings')
      },
      {
        label: 'Refresh Desktop',
        icon: 'RefreshCw',
        action: () => {}
      }
    ]);
  };

  const handleDesktopClick = (e) => {
    if (e.target.classList.contains('desktop-area') || e.target.classList.contains('wallpaper-layer')) {
      setSelectedIcon(null);
      closeContextMenu();
      setIsStartOpen(false);
    }
  };

  const getWallpaperStyle = () => {
    if (wallpaper === 'nebula') {
      return { backgroundImage: 'url(https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?q=80&w=2000&auto=format&fit=crop)' };
    }
    if (wallpaper === 'abstract') {
      return { backgroundImage: 'url(https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2000&auto=format&fit=crop)' };
    }
    return {};
  };

  return (
    <div
      className={`wallpaper-layer ${wallpaper === 'dynamic' ? 'wallpaper-dynamic' : ''}`}
      style={getWallpaperStyle()}
      onClick={handleDesktopClick}
      onContextMenu={onDesktopContextMenu}
    >
      {/* Desktop Icons Grid */}
      <div className="desktop-area">
        {desktopApps.map((item) => {
          const IconComp = Icons[item.icon] || Icons.AppWindow;
          const isSelected = selectedIcon === item.id;

          return (
            <div
              key={item.id}
              className={`desktop-icon ${isSelected ? 'selected' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                setSelectedIcon(item.id);
                closeContextMenu();
              }}
              onDoubleClick={(e) => {
                e.stopPropagation();
                openWindow(item.id);
              }}
              role="button"
              tabIndex={0}
              aria-label={item.name}
            >
              <div className="desktop-icon-img" style={{ background: item.color }}>
                <IconComp size={22} color="#ffffff" />
              </div>
              <span className="desktop-icon-label">{item.name}</span>
            </div>
          );
        })}
      </div>

      {/* Right Click Context Menu */}
      {contextMenu && (
        <div
          className="context-menu"
          style={{ top: `${contextMenu.y}px`, left: `${contextMenu.x}px` }}
          onClick={(e) => e.stopPropagation()}
        >
          {contextMenu.items.map((item, idx) => {
            const IconComp = Icons[item.icon] || Icons.ChevronRight;
            return (
              <div
                key={idx}
                className="context-menu-item"
                onClick={() => {
                  item.action();
                  closeContextMenu();
                }}
              >
                <IconComp size={14} />
                <span>{item.label}</span>
              </div>
            );
          })}
        </div>
      )}

      {/* Control Center Modal */}
      {isControlOpen && <ControlCenter />}

      {/* Notification Center Slideout */}
      <NotificationCenter />
    </div>
  );
};
