import React, { useState, useEffect } from 'react';
import { useOS } from '../context/OSContext';
import {
  Folder,
  FileText,
  ChevronRight,
  ArrowLeft,
  Plus,
  Trash2,
  FileCode,
  HardDrive,
  Home,
  Monitor as DesktopIcon
} from 'lucide-react';

export const FileManagerApp = ({ props = {} }) => {
  const { vfs, openWindow } = useOS();
  const [currentPath, setCurrentPath] = useState(props.path || '/home/user');
  const [items, setItems] = useState([]);
  const [selectedPath, setSelectedPath] = useState(null);

  const refreshDir = () => {
    const list = vfs.readDir(currentPath);
    setItems(list);
  };

  useEffect(() => {
    refreshDir();
  }, [currentPath]);

  const handleNavigate = (path) => {
    setCurrentPath(path);
    setSelectedPath(null);
  };

  const handleGoUp = () => {
    const item = vfs.getItem(currentPath);
    if (item && item.parent) {
      setCurrentPath(item.parent);
    }
  };

  const handleCreateFile = () => {
    const fileName = prompt('Enter new file name:', 'file.txt');
    if (fileName) {
      const fullPath = `${currentPath}/${fileName}`;
      vfs.writeFile(fullPath, 'New file content');
      refreshDir();
    }
  };

  const handleCreateFolder = () => {
    const folderName = prompt('Enter new folder name:', 'NewFolder');
    if (folderName) {
      const fullPath = `${currentPath}/${folderName}`;
      vfs.mkdir(fullPath);
      refreshDir();
    }
  };

  const handleDelete = (path) => {
    if (confirm(`Delete ${path}?`)) {
      vfs.rm(path);
      refreshDir();
    }
  };

  return (
    <div style={{ display: 'flex', height: '100%', background: 'rgba(10, 15, 26, 0.6)' }}>
      {/* Sidebar Navigation */}
      <div
        style={{
          width: '180px',
          borderRight: '1px solid var(--glass-border)',
          padding: '12px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px'
        }}
      >
        <span style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
          Quick Access
        </span>
        <button
          onClick={() => handleNavigate('/home/user')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '8px 10px',
            borderRadius: 'var(--radius-sm)',
            border: 'none',
            background: currentPath === '/home/user' ? 'rgba(0, 242, 254, 0.2)' : 'transparent',
            color: 'var(--text-main)',
            fontSize: '13px',
            cursor: 'pointer',
            textAlign: 'left'
          }}
        >
          <Home size={15} color="#3b82f6" /> Home
        </button>
        <button
          onClick={() => handleNavigate('/home/user/Desktop')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '8px 10px',
            borderRadius: 'var(--radius-sm)',
            border: 'none',
            background: currentPath === '/home/user/Desktop' ? 'rgba(0, 242, 254, 0.2)' : 'transparent',
            color: 'var(--text-main)',
            fontSize: '13px',
            cursor: 'pointer',
            textAlign: 'left'
          }}
        >
          <DesktopIcon size={15} color="#10b981" /> Desktop
        </button>
        <button
          onClick={() => handleNavigate('/home/user/Documents')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '8px 10px',
            borderRadius: 'var(--radius-sm)',
            border: 'none',
            background: currentPath === '/home/user/Documents' ? 'rgba(0, 242, 254, 0.2)' : 'transparent',
            color: 'var(--text-main)',
            fontSize: '13px',
            cursor: 'pointer',
            textAlign: 'left'
          }}
        >
          <Folder size={15} color="#f59e0b" /> Documents
        </button>
        <button
          onClick={() => handleNavigate('/home/user/System')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '8px 10px',
            borderRadius: 'var(--radius-sm)',
            border: 'none',
            background: currentPath === '/home/user/System' ? 'rgba(0, 242, 254, 0.2)' : 'transparent',
            color: 'var(--text-main)',
            fontSize: '13px',
            cursor: 'pointer',
            textAlign: 'left'
          }}
        >
          <HardDrive size={15} color="#ec4899" /> System
        </button>
      </div>

      {/* Main File View Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* Navigation Bar */}
        <div
          style={{
            height: '42px',
            borderBottom: '1px solid var(--glass-border)',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '0 12px'
          }}
        >
          <button
            onClick={handleGoUp}
            disabled={currentPath === '/'}
            style={{
              padding: '4px 8px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--glass-border)',
              background: 'rgba(255,255,255,0.05)',
              color: 'var(--text-main)',
              cursor: 'pointer',
              opacity: currentPath === '/' ? 0.4 : 1
            }}
          >
            <ArrowLeft size={14} />
          </button>

          {/* Breadcrumb Path */}
          <div
            style={{
              flex: 1,
              background: 'rgba(0,0,0,0.3)',
              padding: '6px 12px',
              borderRadius: 'var(--radius-sm)',
              fontSize: '12px',
              fontFamily: 'var(--font-mono)',
              border: '1px solid var(--glass-border)'
            }}
          >
            {currentPath}
          </div>

          <button
            onClick={handleCreateFile}
            style={{
              padding: '6px 10px',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--accent-color)',
              color: '#000',
              border: 'none',
              fontSize: '12px',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <Plus size={14} /> New File
          </button>
          <button
            onClick={handleCreateFolder}
            style={{
              padding: '6px 10px',
              borderRadius: 'var(--radius-sm)',
              background: 'rgba(255,255,255,0.1)',
              color: 'var(--text-main)',
              border: '1px solid var(--glass-border)',
              fontSize: '12px',
              cursor: 'pointer'
            }}
          >
            New Folder
          </button>
        </div>

        {/* Files Grid */}
        <div
          style={{
            flex: 1,
            padding: '16px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))',
            gap: '16px',
            alignContent: 'start',
            overflowY: 'auto'
          }}
        >
          {items.map((item) => {
            const isDir = item.type === 'dir';
            const isSelected = selectedPath === item.path;

            return (
              <div
                key={item.path}
                onClick={() => setSelectedPath(item.path)}
                onDoubleClick={() => {
                  if (isDir) {
                    handleNavigate(item.path);
                  } else {
                    openWindow('textEditor', { filePath: item.path });
                  }
                }}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  padding: '10px',
                  borderRadius: 'var(--radius-md)',
                  background: isSelected ? 'rgba(0, 242, 254, 0.2)' : 'transparent',
                  border: isSelected ? '1px solid var(--accent-color)' : '1px solid transparent',
                  cursor: 'pointer',
                  position: 'relative'
                }}
              >
                {isDir ? (
                  <Folder size={40} color="#3b82f6" />
                ) : (
                  <FileText size={40} color="#f59e0b" />
                )}
                <span
                  style={{
                    fontSize: '12px',
                    textAlign: 'center',
                    marginTop: '6px',
                    wordBreak: 'break-word',
                    lineHeight: '1.2'
                  }}
                >
                  {item.name}
                </span>

                {isSelected && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(item.path);
                    }}
                    style={{
                      position: 'absolute',
                      top: 4,
                      right: 4,
                      background: '#ef4444',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '50%',
                      width: 20,
                      height: 20,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer'
                    }}
                    title="Delete"
                  >
                    <Trash2 size={11} />
                  </button>
                )}
              </div>
            );
          })}

          {items.length === 0 && (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', color: 'var(--text-muted)', paddingTop: '40px' }}>
              Directory is empty
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
