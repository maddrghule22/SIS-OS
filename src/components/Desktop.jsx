import React, { useState } from 'react';
import { useOS } from '../context/OSContext';
import * as Icons from 'lucide-react';
import { ControlCenter } from './ControlCenter';
import {
  Folder,
  Terminal,
  FileText,
  Settings,
  Activity,
  Globe,
  Calculator,
  Palette,
  Gamepad2,
  Plus,
  RefreshCw,
  Image,
  Info
} from 'lucide-react';

const DESKTOP_ICONS = [
  { id: 'fileManager', label: 'File Explorer', icon: 'Folder', color: '#3b82f6' },
  { id: 'terminal', label: 'Terminal', icon: 'Terminal', color: '#10b981' },
  { id: 'textEditor', label: 'Text Editor', icon: 'FileText', color: '#f59e0b' },
  { id: 'browser', label: 'Web Browser', icon: 'Globe', color: '#06b6d4' },
  { id: 'calculator', label: 'Calculator', icon: 'Calculator', color: '#ec4899' },
  { id: 'paint', label: 'Canvas Paint', icon: 'Palette', color: '#8b5cf6' },
  { id: 'snake', label: 'Snake Game', icon: 'Gamepad2', color: '#10b981' },
  { id: 'taskManager', label: 'Task Manager', icon: 'Activity', color: '#ef4444' },
  { id: 'settings', label: 'Settings', icon: 'Settings', color: '#6366f1' }
];

export const Desktop = () => {
  const {
    openWindow,
    wallpaper,
    contextMenu,
    handleContextMenu,
    closeContextMenu,
    isControlOpen,
    setIsStartOpen,
    vfs
  } = useOS();

  const [selectedIcon, setSelectedIcon] = useState(null);

  const onDesktopContextMenu = (e) => {
    handleContextMenu(e, [
      {
        label: 'New Text File',
        icon: 'FileText',
        action: () => {
          const path = `/home/user/Desktop/NewFile_${Date.now().toString().slice(-4)}.txt`;
          vfs.writeFile(path, 'New text file content');
          openWindow('textEditor', { filePath: path });
        }
      },
      {
        label: 'New Folder',
        icon: 'Folder',
        action: () => {
          const path = `/home/user/Desktop/NewFolder_${Date.now().toString().slice(-4)}`;
          vfs.mkdir(path);
          openWindow('fileManager', { path: '/home/user/Desktop' });
        }
      },
      {
        label: 'Refresh Desktop',
        icon: 'RefreshCw',
        action: () => {}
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
      }
    ]);
  };

  const handleDesktopClick = (e) => {
    if (e.target.classList.contains('desktop-area')) {
      setSelectedIcon(null);
      closeContextMenu();
      setIsStartOpen(false);
    }
  };

  return (
    <div
      className={`wallpaper-layer ${wallpaper === 'dynamic' ? 'wallpaper-dynamic' : ''}`}
      style={{
        backgroundImage: wallpaper !== 'dynamic' ? `url(${wallpaper === 'nebula' ? 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?q=80&w=2000&auto=format&fit=crop' : 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2000&auto=format&fit=crop'})` : undefined
      }}
      onClick={handleDesktopClick}
      onContextMenu={onDesktopContextMenu}
    >
      {/* Desktop Grid Area */}
      <div className="desktop-area">
        {DESKTOP_ICONS.map((item) => {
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
            >
              <div className="desktop-icon-img" style={{ background: item.color }}>
                <IconComp size={24} color="#ffffff" />
              </div>
              <span className="desktop-icon-label">{item.label}</span>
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

      {/* Control Center Popup */}
      {isControlOpen && <ControlCenter />}
    </div>
  );
};
