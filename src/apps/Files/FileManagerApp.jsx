import React, { useState, useEffect, useRef, useCallback } from 'react';
import { fsService } from '../../services/fsService.js';
import { notificationService } from '../../services/notificationService.js';
import { fileAssociationService } from '../../services/fileAssociationService.js';
import { recycleBinService } from '../../services/recycleBinService.js';
import { fileOperationManager } from '../../services/fileOperationManager.js';
import { useDesktop } from '../../desktop/desktopStore.jsx';
import {
  Folder,
  File,
  FileText,
  FileCode,
  Image,
  Music,
  Video,
  Archive,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  RotateCcw,
  Search,
  Grid,
  List,
  FolderPlus,
  FilePlus,
  Trash2,
  Edit2,
  Copy,
  Scissors,
  Clipboard,
  HardDrive,
  Home,
  Monitor,
  Download,
  Info,
  X,
  AlertTriangle,
  RotateCw,
  ExternalLink
} from 'lucide-react';

export const FileManagerApp = () => {
  const { openWindow } = useDesktop();
  const [currentPath, setCurrentPath] = useState('');
  const [entries, setEntries] = useState([]);
  const [drives, setDrives] = useState([]);
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [viewMode, setViewMode] = useState('grid');
  const [sortBy, setSortBy] = useState('name');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState(null);
  const [clipboard, setClipboard] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);

  // Dialog Modals State
  const [showConfirmDelete, setShowConfirmDelete] = useState(null);
  const [showRenameModal, setShowRenameModal] = useState(null);
  const [renameInput, setRenameInput] = useState('');
  const [showPropertiesModal, setShowPropertiesModal] = useState(null);

  // Context Menu State
  const [contextMenu, setContextMenu] = useState(null);

  // Quick Access Sidebar Items
  const [quickAccess, setQuickAccess] = useState([]);

  useEffect(() => {
    async function init() {
      const home = await fsService.getHomeDirectory();
      const detectedDrives = await fsService.getDrives();
      setDrives(detectedDrives);

      const sep = home.includes('\\') ? '\\' : '/';
      setQuickAccess([
        { name: 'Home', path: home, icon: Home },
        { name: 'Desktop', path: `${home}${sep}Desktop`, icon: Monitor },
        { name: 'Documents', path: `${home}${sep}Documents`, icon: FileText },
        { name: 'Downloads', path: `${home}${sep}Downloads`, icon: Download },
        { name: 'Music', path: `${home}${sep}Music`, icon: Music },
        { name: 'Pictures', path: `${home}${sep}Pictures`, icon: Image },
        { name: 'Videos', path: `${home}${sep}Videos`, icon: Video },
        { name: 'Recycle Bin', path: 'recycle://bin', icon: Trash2, isRecycleBin: true }
      ]);

      navigateTo(home, false);
    }
    init();
  }, []);

  const navigateTo = useCallback(async (targetPath, addToHistory = true) => {
    setIsLoading(true);
    setErrorMsg(null);
    setSelectedItem(null);
    setContextMenu(null);

    if (targetPath === 'recycle://bin') {
      setCurrentPath('recycle://bin');
      const binItems = recycleBinService.getItems().map(i => ({
        name: i.name,
        path: i.id, // Store id for recycle items
        originalPath: i.originalPath,
        isDirectory: i.isDirectory,
        size: i.size,
        mtime: i.deletedAt,
        isRecycleItem: true
      }));
      setEntries(binItems);
      if (addToHistory) {
        setHistory(prev => [...prev.slice(0, historyIndex + 1), 'recycle://bin']);
        setHistoryIndex(prev => prev + 1);
      }
      setIsLoading(false);
      return;
    }

    const res = await fsService.readDirectory(targetPath);
    if (res.success) {
      setCurrentPath(res.path);
      setEntries(res.entries || []);
      if (addToHistory) {
        setHistory(prev => [...prev.slice(0, historyIndex + 1), res.path]);
        setHistoryIndex(prev => prev + 1);
      }
    } else {
      setErrorMsg(res.error || 'Failed to load directory');
    }
    setIsLoading(false);
  }, [historyIndex]);

  const handleBack = () => {
    if (historyIndex > 0) {
      const target = history[historyIndex - 1];
      setHistoryIndex(prev => prev - 1);
      navigateTo(target, false);
    }
  };

  const handleForward = () => {
    if (historyIndex < history.length - 1) {
      const target = history[historyIndex + 1];
      setHistoryIndex(prev => prev + 1);
      navigateTo(target, false);
    }
  };

  const handleUp = () => {
    if (currentPath === 'recycle://bin') {
      navigateTo(quickAccess[0]?.path || '/');
      return;
    }
    const isWindows = currentPath.includes('\\');
    const sep = isWindows ? '\\' : '/';
    const parts = currentPath.split(sep).filter(Boolean);

    if (isWindows && parts.length <= 1) return;
    if (!isWindows && parts.length === 0) return;

    parts.pop();
    const upPath = isWindows ? (parts.length === 1 ? `${parts[0]}\\` : parts.join('\\')) : `/${parts.join('/')}`;
    navigateTo(upPath);
  };

  const handleRefresh = () => {
    navigateTo(currentPath, false);
  };

  const getFileIcon = (item) => {
    if (item.isDirectory) return <Folder size={viewMode === 'grid' ? 36 : 18} color="#3b82f6" />;
    const ext = item.name.split('.').pop().toLowerCase();
    switch (ext) {
      case 'txt':
      case 'md':
      case 'log':
        return <FileText size={viewMode === 'grid' ? 36 : 18} color="#f59e0b" />;
      case 'js':
      case 'jsx':
      case 'ts':
      case 'json':
      case 'html':
      case 'css':
      case 'py':
      case 'c':
      case 'asm':
        return <FileCode size={viewMode === 'grid' ? 36 : 18} color="#10b981" />;
      case 'png':
      case 'jpg':
      case 'jpeg':
      case 'svg':
        return <Image size={viewMode === 'grid' ? 36 : 18} color="#ec4899" />;
      case 'mp3':
      case 'wav':
        return <Music size={viewMode === 'grid' ? 36 : 18} color="#00f2fe" />;
      case 'mp4':
      case 'mkv':
        return <Video size={viewMode === 'grid' ? 36 : 18} color="#8b5cf6" />;
      case 'zip':
      case 'tar':
      case 'gz':
        return <Archive size={viewMode === 'grid' ? 36 : 18} color="#f97316" />;
      default:
        return <File size={viewMode === 'grid' ? 36 : 18} color="#94a3b8" />;
    }
  };

  const handleItemDoubleClick = (item) => {
    if (item.isRecycleItem) return;
    if (item.isDirectory) {
      navigateTo(item.path);
    } else {
      fileAssociationService.openFile(item.path, openWindow);
    }
  };

  const handleCreateFolder = async () => {
    if (currentPath === 'recycle://bin') return;
    const sep = currentPath.includes('\\') ? '\\' : '/';
    const folderName = `New Folder (${Date.now().toString().slice(-4)})`;
    const target = `${currentPath}${sep}${folderName}`;
    try {
      await fsService.createDirectory(target);
      notificationService.notify({ title: 'Folder Created', message: folderName, type: 'success' });
      handleRefresh();
    } catch (err) {
      notificationService.notify({ title: 'Create Folder Error', message: err.message, type: 'error' });
    }
  };

  const handleCreateFile = async () => {
    if (currentPath === 'recycle://bin') return;
    const sep = currentPath.includes('\\') ? '\\' : '/';
    const fileName = `New Document (${Date.now().toString().slice(-4)}).txt`;
    const target = `${currentPath}${sep}${fileName}`;
    try {
      await fsService.writeFile(target, '');
      notificationService.notify({ title: 'File Created', message: fileName, type: 'success' });
      handleRefresh();
    } catch (err) {
      notificationService.notify({ title: 'Create File Error', message: err.message, type: 'error' });
    }
  };

  const handleMoveToRecycleBin = async (item) => {
    try {
      await recycleBinService.moveToRecycleBin(item.path);
      notificationService.notify({
        title: 'Moved to Recycle Bin',
        message: `${item.name} moved to Recycle Bin`,
        type: 'info'
      });
      handleRefresh();
    } catch (err) {
      notificationService.notify({ title: 'Recycle Error', message: err.message, type: 'error' });
    }
  };

  const handleRestoreRecycleItem = async (recycleId) => {
    try {
      await recycleBinService.restoreItem(recycleId);
      notificationService.notify({ title: 'Restored', message: 'Item restored to original location', type: 'success' });
      handleRefresh();
    } catch (err) {
      notificationService.notify({ title: 'Restore Error', message: err.message, type: 'error' });
    }
  };

  const handleDeletePermanent = async (item) => {
    try {
      if (item.isRecycleItem) {
        await recycleBinService.deletePermanently(item.path);
      } else {
        await fsService.delete(item.path, item.isDirectory);
      }
      notificationService.notify({ title: 'Permanently Deleted', message: item.name, type: 'info' });
      setShowConfirmDelete(null);
      handleRefresh();
    } catch (err) {
      notificationService.notify({ title: 'Delete Error', message: err.message, type: 'error' });
    }
  };

  const handleEmptyRecycleBin = async () => {
    await recycleBinService.emptyRecycleBin();
    notificationService.notify({ title: 'Recycle Bin Emptied', type: 'info' });
    handleRefresh();
  };

  const handleConfirmRename = async () => {
    if (!showRenameModal || !renameInput.trim()) return;
    const sep = currentPath.includes('\\') ? '\\' : '/';
    const newPath = `${currentPath}${sep}${renameInput.trim()}`;
    try {
      await fsService.rename(showRenameModal.path, newPath);
      notificationService.notify({ title: 'Item Renamed', message: renameInput, type: 'success' });
      setShowRenameModal(null);
      handleRefresh();
    } catch (err) {
      notificationService.notify({ title: 'Rename Error', message: err.message, type: 'error' });
    }
  };

  const handleCopy = (item) => {
    setClipboard({ item, op: 'copy' });
    notificationService.notify({ title: 'Copied to Clipboard', message: item.name, type: 'info' });
  };

  const handleCut = (item) => {
    setClipboard({ item, op: 'cut' });
    notificationService.notify({ title: 'Cut to Clipboard', message: item.name, type: 'info' });
  };

  const handlePaste = async () => {
    if (!clipboard || currentPath === 'recycle://bin') return;
    const sep = currentPath.includes('\\') ? '\\' : '/';
    const destPath = `${currentPath}${sep}${clipboard.item.name}`;

    try {
      await fileOperationManager.queueOperation({
        type: clipboard.op === 'cut' ? 'move' : 'copy',
        source: clipboard.item.path,
        destination: destPath,
        conflictStrategy: 'keep-both'
      });
      if (clipboard.op === 'cut') setClipboard(null);
      notificationService.notify({ title: 'Item Pasted', message: destPath, type: 'success' });
      handleRefresh();
    } catch (err) {
      notificationService.notify({ title: 'Paste Error', message: err.message, type: 'error' });
    }
  };

  const formatSize = (bytes) => {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  // Context Menu Handler
  const handleItemContextMenu = (e, item) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedItem(item);

    const compatibleApps = !item.isDirectory
      ? fileAssociationService.getCompatibleApps(item.path)
      : [];

    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      item,
      compatibleApps
    });
  };

  const handleViewportContextMenu = (e) => {
    e.preventDefault();
    setSelectedItem(null);
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      item: null
    });
  };

  const filteredEntries = entries.filter(e => 
    !searchQuery || e.name.toLowerCase().includes(searchQuery.toLowerCase())
  ).sort((a, b) => {
    if (a.isDirectory && !b.isDirectory) return -1;
    if (!a.isDirectory && b.isDirectory) return 1;
    if (sortBy === 'size') return (b.size || 0) - (a.size || 0);
    if (sortBy === 'modified') return new Date(b.mtime) - new Date(a.mtime);
    return a.name.localeCompare(b.name);
  });

  const pathParts = currentPath === 'recycle://bin'
    ? ['Recycle Bin']
    : currentPath.split(/[/\\]/).filter(Boolean);

  const isRecycleBin = currentPath === 'recycle://bin';

  return (
    <div
      style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#070a12', color: 'var(--text-main)', userSelect: 'none' }}
      onClick={() => setContextMenu(null)}
    >
      {/* 1. Navigation Toolbar & Breadcrumbs */}
      <div
        style={{
          height: '46px',
          background: 'rgba(15, 23, 42, 0.8)',
          borderBottom: '1px solid var(--glass-border)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '0 12px'
        }}
      >
        <button
          onClick={handleBack}
          disabled={historyIndex <= 0}
          style={{ background: 'transparent', border: 'none', color: historyIndex > 0 ? 'var(--text-main)' : 'rgba(255,255,255,0.2)', cursor: historyIndex > 0 ? 'pointer' : 'default', padding: '4px' }}
          title="Back"
        >
          <ArrowLeft size={16} />
        </button>

        <button
          onClick={handleForward}
          disabled={historyIndex >= history.length - 1}
          style={{ background: 'transparent', border: 'none', color: historyIndex < history.length - 1 ? 'var(--text-main)' : 'rgba(255,255,255,0.2)', cursor: historyIndex < history.length - 1 ? 'pointer' : 'default', padding: '4px' }}
          title="Forward"
        >
          <ArrowRight size={16} />
        </button>

        <button
          onClick={handleUp}
          style={{ background: 'transparent', border: 'none', color: 'var(--text-main)', cursor: 'pointer', padding: '4px' }}
          title="Up to Parent Directory"
        >
          <ArrowUp size={16} />
        </button>

        <button
          onClick={handleRefresh}
          style={{ background: 'transparent', border: 'none', color: 'var(--text-main)', cursor: 'pointer', padding: '4px' }}
          title="Refresh"
        >
          <RotateCcw size={15} className={isLoading ? 'spin' : ''} />
        </button>

        {/* Breadcrumb Path Bar */}
        <div
          style={{
            flex: 1,
            height: '28px',
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid var(--glass-border)',
            borderRadius: 'var(--radius-sm)',
            display: 'flex',
            alignItems: 'center',
            padding: '0 8px',
            fontSize: '12px',
            gap: '4px',
            overflowX: 'auto',
            whiteSpace: 'nowrap'
          }}
        >
          {isRecycleBin ? (
            <span style={{ color: 'var(--accent-color)', fontWeight: 'bold' }}>Recycle Bin</span>
          ) : (
            pathParts.map((part, index) => (
              <React.Fragment key={index}>
                <span
                  style={{ cursor: 'pointer', color: index === pathParts.length - 1 ? 'var(--accent-color)' : 'var(--text-muted)' }}
                  onClick={() => {
                    const isWindows = currentPath.includes('\\');
                    const sep = isWindows ? '\\' : '/';
                    const target = isWindows
                      ? (index === 0 ? `${part}\\` : pathParts.slice(0, index + 1).join('\\'))
                      : `/${pathParts.slice(0, index + 1).join('/')}`;
                    navigateTo(target);
                  }}
                >
                  {part}
                </span>
                {index < pathParts.length - 1 && <span style={{ color: 'var(--text-muted)' }}>/</span>}
              </React.Fragment>
            ))
          )}
        </div>

        {/* Search Bar */}
        <div
          style={{
            width: '180px',
            height: '28px',
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid var(--glass-border)',
            borderRadius: 'var(--radius-sm)',
            display: 'flex',
            alignItems: 'center',
            padding: '0 8px',
            gap: '6px'
          }}
        >
          <Search size={13} color="var(--text-muted)" />
          <input
            type="text"
            placeholder="Search folder..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: 'var(--text-main)',
              fontSize: '11px',
              width: '100%'
            }}
          />
        </div>

        {/* View Toggle */}
        <div style={{ display: 'flex', gap: '2px', background: 'rgba(255, 255, 255, 0.05)', borderRadius: 'var(--radius-sm)', padding: '2px' }}>
          <button
            onClick={() => setViewMode('grid')}
            style={{ background: viewMode === 'grid' ? 'var(--accent-color)' : 'transparent', color: viewMode === 'grid' ? '#000' : 'var(--text-muted)', border: 'none', borderRadius: '4px', padding: '3px 6px', cursor: 'pointer' }}
            title="Grid View"
          >
            <Grid size={13} />
          </button>
          <button
            onClick={() => setViewMode('list')}
            style={{ background: viewMode === 'list' ? 'var(--accent-color)' : 'transparent', color: viewMode === 'list' ? '#000' : 'var(--text-muted)', border: 'none', borderRadius: '4px', padding: '3px 6px', cursor: 'pointer' }}
            title="List View"
          >
            <List size={13} />
          </button>
        </div>
      </div>

      {/* 2. Main Body: Sidebar & File Viewport */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Left Sidebar */}
        <div
          style={{
            width: '190px',
            background: 'rgba(15, 23, 42, 0.6)',
            borderRight: '1px solid var(--glass-border)',
            padding: '12px 8px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            overflowY: 'auto'
          }}
        >
          {/* Quick Access */}
          <div>
            <span style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-muted)', paddingLeft: '8px', textTransform: 'uppercase' }}>
              Quick Access
            </span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', marginTop: '6px' }}>
              {quickAccess.map(item => {
                const IconComponent = item.icon;
                const isActive = currentPath === item.path;
                return (
                  <button
                    key={item.name}
                    onClick={() => navigateTo(item.path)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '6px 8px',
                      borderRadius: 'var(--radius-sm)',
                      background: isActive ? 'rgba(0, 242, 254, 0.15)' : 'transparent',
                      color: isActive ? 'var(--accent-color)' : 'var(--text-main)',
                      border: 'none',
                      fontSize: '12px',
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    <IconComponent size={15} color={item.isRecycleBin ? '#ef4444' : (isActive ? 'var(--accent-color)' : '#94a3b8')} />
                    <span>{item.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Drives */}
          <div>
            <span style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-muted)', paddingLeft: '8px', textTransform: 'uppercase' }}>
              Drives & Volumes
            </span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', marginTop: '6px' }}>
              {drives.map(d => (
                <button
                  key={d.path}
                  onClick={() => navigateTo(d.path)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '6px 8px',
                    borderRadius: 'var(--radius-sm)',
                    background: currentPath.startsWith(d.path) ? 'rgba(0, 242, 254, 0.15)' : 'transparent',
                    color: currentPath.startsWith(d.path) ? 'var(--accent-color)' : 'var(--text-main)',
                    border: 'none',
                    fontSize: '12px',
                    cursor: 'pointer',
                    textAlign: 'left'
                  }}
                >
                  <HardDrive size={15} color="#ec4899" />
                  <span>{d.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Files Viewport */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {/* Action Ribbon */}
          <div
            style={{
              padding: '6px 12px',
              background: 'rgba(15, 23, 42, 0.5)',
              borderBottom: '1px solid var(--glass-border)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '12px'
            }}
          >
            {isRecycleBin ? (
              <>
                <button onClick={handleEmptyRecycleBin} className="fs-action-btn" style={{ color: '#ef4444' }}>
                  <Trash2 size={14} /> Empty Recycle Bin
                </button>
              </>
            ) : (
              <>
                <button onClick={handleCreateFolder} className="fs-action-btn">
                  <FolderPlus size={14} color="#3b82f6" /> New Folder
                </button>
                <button onClick={handleCreateFile} className="fs-action-btn">
                  <FilePlus size={14} color="#10b981" /> New Document
                </button>

                {clipboard && (
                  <button onClick={handlePaste} className="fs-action-btn" style={{ background: 'rgba(0,242,254,0.15)' }}>
                    <Clipboard size={14} color="var(--accent-color)" /> Paste ({clipboard.item.name})
                  </button>
                )}

                {selectedItem && (
                  <>
                    <div style={{ width: 1, height: 16, background: 'var(--glass-border)' }} />
                    <button onClick={() => handleCopy(selectedItem)} className="fs-action-btn">
                      <Copy size={13} /> Copy
                    </button>
                    <button onClick={() => handleCut(selectedItem)} className="fs-action-btn">
                      <Scissors size={13} /> Cut
                    </button>
                    <button onClick={() => { setShowRenameModal(selectedItem); setRenameInput(selectedItem.name); }} className="fs-action-btn">
                      <Edit2 size={13} /> Rename
                    </button>
                    <button onClick={() => handleMoveToRecycleBin(selectedItem)} className="fs-action-btn" style={{ color: '#ef4444' }}>
                      <Trash2 size={13} /> Recycle
                    </button>
                    <button onClick={() => setShowPropertiesModal(selectedItem)} className="fs-action-btn">
                      <Info size={13} /> Properties
                    </button>
                  </>
                )}
              </>
            )}
          </div>

          {/* Files Grid / List Container */}
          <div
            style={{
              flex: 1,
              padding: '16px',
              overflowY: 'auto',
              display: viewMode === 'grid' ? 'grid' : 'flex',
              gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))',
              flexDirection: 'column',
              gap: viewMode === 'grid' ? '12px' : '4px',
              alignContent: 'start'
            }}
            onClick={() => setSelectedItem(null)}
            onContextMenu={handleViewportContextMenu}
          >
            {isLoading && (
              <div style={{ color: 'var(--text-muted)', textAlign: 'center', width: '100%', padding: '40px' }}>
                Loading files...
              </div>
            )}

            {errorMsg && (
              <div style={{ color: '#ef4444', textAlign: 'center', width: '100%', padding: '40px' }}>
                {errorMsg}
              </div>
            )}

            {!isLoading && !errorMsg && filteredEntries.length === 0 && (
              <div style={{ color: 'var(--text-muted)', textAlign: 'center', width: '100%', padding: '40px' }}>
                {isRecycleBin ? 'Recycle Bin is empty' : 'This folder is empty'}
              </div>
            )}

            {!isLoading && filteredEntries.map((item) => {
              const isSelected = selectedItem?.path === item.path;

              if (viewMode === 'grid') {
                return (
                  <div
                    key={item.path}
                    draggable={!item.isRecycleItem}
                    onDragStart={(e) => {
                      e.dataTransfer.setData('text/plain', item.path);
                      e.dataTransfer.setData('application/json', JSON.stringify({ type: 'file', path: item.path, isDirectory: item.isDirectory }));
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedItem(item);
                    }}
                    onDoubleClick={() => handleItemDoubleClick(item)}
                    onContextMenu={(e) => handleItemContextMenu(e, item)}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '12px 6px',
                      borderRadius: 'var(--radius-md)',
                      background: isSelected ? 'rgba(0, 242, 254, 0.18)' : 'rgba(255, 255, 255, 0.02)',
                      border: isSelected ? '1px solid var(--accent-color)' : '1px solid transparent',
                      cursor: 'pointer',
                      gap: '8px',
                      transition: 'all 0.12s ease'
                    }}
                  >
                    {getFileIcon(item)}
                    <span
                      style={{
                        fontSize: '11px',
                        textAlign: 'center',
                        wordBreak: 'break-word',
                        maxWidth: '90px',
                        lineHeight: '1.2',
                        color: isSelected ? 'var(--accent-color)' : 'var(--text-main)'
                      }}
                    >
                      {item.name}
                    </span>
                  </div>
                );
              }

              return (
                <div
                  key={item.path}
                  draggable={!item.isRecycleItem}
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/plain', item.path);
                    e.dataTransfer.setData('application/json', JSON.stringify({ type: 'file', path: item.path, isDirectory: item.isDirectory }));
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedItem(item);
                  }}
                  onDoubleClick={() => handleItemDoubleClick(item)}
                  onContextMenu={(e) => handleItemContextMenu(e, item)}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '24px 1fr 100px 140px',
                    alignItems: 'center',
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-sm)',
                    background: isSelected ? 'rgba(0, 242, 254, 0.18)' : 'transparent',
                    border: isSelected ? '1px solid var(--accent-color)' : '1px solid transparent',
                    cursor: 'pointer',
                    fontSize: '12px',
                    gap: '8px'
                  }}
                >
                  {getFileIcon(item)}
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</span>
                  <span style={{ color: 'var(--text-muted)' }}>{item.isDirectory ? '--' : formatSize(item.size)}</span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>
                    {item.mtime ? new Date(item.mtime).toLocaleDateString() : ''}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Status Bar */}
          <div
            style={{
              height: '24px',
              background: 'rgba(15, 23, 42, 0.9)',
              borderTop: '1px solid var(--glass-border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0 12px',
              fontSize: '11px',
              color: 'var(--text-muted)'
            }}
          >
            <span>{filteredEntries.length} items</span>
            <span>{selectedItem ? `${selectedItem.name} (${selectedItem.isDirectory ? 'Folder' : formatSize(selectedItem.size)})` : currentPath}</span>
          </div>
        </div>
      </div>

      {/* Context Menu Popup */}
      {contextMenu && (
        <div
          style={{
            position: 'fixed',
            top: Math.min(contextMenu.y, window.innerHeight - 260),
            left: Math.min(contextMenu.x, window.innerWidth - 220),
            zIndex: 999999,
            width: '200px',
            background: 'var(--menu-bg)',
            backdropFilter: 'blur(20px)',
            border: '1px solid var(--glass-border)',
            borderRadius: 'var(--radius-md)',
            boxShadow: '0 15px 40px rgba(0,0,0,0.7)',
            padding: '6px',
            display: 'flex',
            flexDirection: 'column',
            gap: '2px',
            fontSize: '12px'
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {contextMenu.item ? (
            <>
              {contextMenu.item.isRecycleItem ? (
                <>
                  <button
                    onClick={() => {
                      handleRestoreRecycleItem(contextMenu.item.path);
                      setContextMenu(null);
                    }}
                    className="ctx-btn"
                  >
                    <RotateCw size={13} color="var(--accent-color)" /> Restore Item
                  </button>
                  <button
                    onClick={() => {
                      setShowConfirmDelete(contextMenu.item);
                      setContextMenu(null);
                    }}
                    className="ctx-btn"
                    style={{ color: '#ef4444' }}
                  >
                    <Trash2 size={13} /> Delete Permanently
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => {
                      handleItemDoubleClick(contextMenu.item);
                      setContextMenu(null);
                    }}
                    className="ctx-btn"
                  >
                    <ExternalLink size={13} color="var(--accent-color)" /> Open
                  </button>

                  {/* Open With Submenu */}
                  {contextMenu.compatibleApps && contextMenu.compatibleApps.length > 0 && (
                    <div style={{ borderTop: '1px solid var(--glass-border)', marginTop: '4px', paddingTop: '4px' }}>
                      <span style={{ fontSize: '10px', color: 'var(--text-muted)', paddingLeft: '8px' }}>Open With:</span>
                      {contextMenu.compatibleApps.map(app => (
                        <button
                          key={app.id}
                          onClick={() => {
                            openWindow(app.id, { filePath: contextMenu.item.path });
                            setContextMenu(null);
                          }}
                          className="ctx-btn"
                          style={{ paddingLeft: '16px' }}
                        >
                          <span>{app.name}</span>
                        </button>
                      ))}
                    </div>
                  )}

                  <div style={{ borderTop: '1px solid var(--glass-border)', margin: '4px 0' }} />

                  <button
                    onClick={() => {
                      handleCopy(contextMenu.item);
                      setContextMenu(null);
                    }}
                    className="ctx-btn"
                  >
                    <Copy size={13} /> Copy
                  </button>
                  <button
                    onClick={() => {
                      handleCut(contextMenu.item);
                      setContextMenu(null);
                    }}
                    className="ctx-btn"
                  >
                    <Scissors size={13} /> Cut
                  </button>
                  <button
                    onClick={() => {
                      setShowRenameModal(contextMenu.item);
                      setRenameInput(contextMenu.item.name);
                      setContextMenu(null);
                    }}
                    className="ctx-btn"
                  >
                    <Edit2 size={13} /> Rename
                  </button>
                  <button
                    onClick={() => {
                      handleMoveToRecycleBin(contextMenu.item);
                      setContextMenu(null);
                    }}
                    className="ctx-btn"
                    style={{ color: '#ef4444' }}
                  >
                    <Trash2 size={13} /> Move to Recycle Bin
                  </button>
                  <button
                    onClick={() => {
                      setShowConfirmDelete(contextMenu.item);
                      setContextMenu(null);
                    }}
                    className="ctx-btn"
                    style={{ color: '#f87171' }}
                  >
                    <Trash2 size={13} /> Delete Permanently
                  </button>
                  <button
                    onClick={() => {
                      setShowPropertiesModal(contextMenu.item);
                      setContextMenu(null);
                    }}
                    className="ctx-btn"
                  >
                    <Info size={13} /> Properties
                  </button>
                </>
              )}
            </>
          ) : (
            <>
              <button onClick={() => { handleCreateFolder(); setContextMenu(null); }} className="ctx-btn">
                <FolderPlus size={13} color="#3b82f6" /> New Folder
              </button>
              <button onClick={() => { handleCreateFile(); setContextMenu(null); }} className="ctx-btn">
                <FilePlus size={13} color="#10b981" /> New Document
              </button>
              {clipboard && (
                <button onClick={() => { handlePaste(); setContextMenu(null); }} className="ctx-btn">
                  <Clipboard size={13} color="var(--accent-color)" /> Paste
                </button>
              )}
              <div style={{ borderTop: '1px solid var(--glass-border)', margin: '4px 0' }} />
              <button onClick={() => { handleRefresh(); setContextMenu(null); }} className="ctx-btn">
                <RotateCcw size={13} /> Refresh
              </button>
            </>
          )}
        </div>
      )}

      {/* 3. Custom OS Delete Confirmation Modal */}
      {showConfirmDelete && (
        <div style={modalOverlayStyle}>
          <div style={modalBoxStyle}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#ef4444', marginBottom: '8px' }}>
              <AlertTriangle size={22} />
              <span style={{ fontSize: '16px', fontWeight: 'bold' }}>Delete Permanently?</span>
            </div>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>
              Are you sure you want to permanently delete <strong>{showConfirmDelete.name}</strong>? This action cannot be undone.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button onClick={() => setShowConfirmDelete(null)} style={cancelBtnStyle}>Cancel</button>
              <button onClick={() => handleDeletePermanent(showConfirmDelete)} style={dangerBtnStyle}>Delete Permanently</button>
            </div>
          </div>
        </div>
      )}

      {/* 4. Custom OS Rename Modal */}
      {showRenameModal && (
        <div style={modalOverlayStyle}>
          <div style={modalBoxStyle}>
            <h4 style={{ fontSize: '15px', fontWeight: 'bold', marginBottom: '12px' }}>Rename Item</h4>
            <input
              type="text"
              value={renameInput}
              onChange={(e) => setRenameInput(e.target.value)}
              style={inputStyle}
              autoFocus
              onKeyDown={(e) => { if (e.key === 'Enter') handleConfirmRename(); if (e.key === 'Escape') setShowRenameModal(null); }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '14px' }}>
              <button onClick={() => setShowRenameModal(null)} style={cancelBtnStyle}>Cancel</button>
              <button onClick={handleConfirmRename} style={primaryBtnStyle}>Rename</button>
            </div>
          </div>
        </div>
      )}

      {/* 5. Custom OS Properties Modal */}
      {showPropertiesModal && (
        <div style={modalOverlayStyle}>
          <div style={modalBoxStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h4 style={{ fontSize: '15px', fontWeight: 'bold' }}>Properties</h4>
              <button onClick={() => setShowPropertiesModal(null)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={15} />
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '12px' }}>
              <div><strong>Name:</strong> {showPropertiesModal.name}</div>
              <div><strong>Path:</strong> {showPropertiesModal.path}</div>
              <div><strong>Type:</strong> {showPropertiesModal.isDirectory ? 'Directory' : 'File'}</div>
              <div><strong>Size:</strong> {formatSize(showPropertiesModal.size)}</div>
              <div><strong>Modified:</strong> {showPropertiesModal.mtime}</div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .fs-action-btn {
          display: flex;
          align-items: center;
          gap: 4px;
          padding: 4px 8px;
          border-radius: var(--radius-sm);
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid var(--glass-border);
          color: var(--text-main);
          font-size: 11px;
          cursor: pointer;
          transition: background 0.15s ease;
        }
        .fs-action-btn:hover { background: rgba(255, 255, 255, 0.12); }
        .ctx-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 6px 10px;
          border-radius: var(--radius-sm);
          background: transparent;
          border: none;
          color: var(--text-main);
          font-size: 11px;
          cursor: pointer;
          width: 100%;
          text-align: left;
        }
        .ctx-btn:hover {
          background: rgba(0, 242, 254, 0.15);
          color: var(--accent-color);
        }
      `}</style>
    </div>
  );
};

const modalOverlayStyle = {
  position: 'fixed',
  inset: 0,
  zIndex: 999999,
  background: 'rgba(0,0,0,0.6)',
  backdropFilter: 'blur(8px)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center'
};

const modalBoxStyle = {
  width: '380px',
  background: 'var(--menu-bg)',
  border: '1px solid var(--glass-border)',
  borderRadius: 'var(--radius-md)',
  padding: '16px',
  boxShadow: '0 20px 50px rgba(0,0,0,0.7)'
};

const inputStyle = {
  width: '100%',
  padding: '8px 10px',
  background: 'rgba(255, 255, 255, 0.08)',
  border: '1px solid var(--glass-border)',
  borderRadius: 'var(--radius-sm)',
  color: 'var(--text-main)',
  fontSize: '13px',
  outline: 'none'
};

const cancelBtnStyle = {
  padding: '6px 12px',
  background: 'rgba(255, 255, 255, 0.1)',
  border: '1px solid var(--glass-border)',
  borderRadius: 'var(--radius-sm)',
  color: 'var(--text-main)',
  fontSize: '12px',
  cursor: 'pointer'
};

const primaryBtnStyle = {
  padding: '6px 14px',
  background: 'var(--accent-color)',
  border: 'none',
  borderRadius: 'var(--radius-sm)',
  color: '#000',
  fontWeight: 'bold',
  fontSize: '12px',
  cursor: 'pointer'
};

const dangerBtnStyle = {
  padding: '6px 14px',
  background: '#ef4444',
  border: 'none',
  borderRadius: 'var(--radius-sm)',
  color: '#fff',
  fontWeight: 'bold',
  fontSize: '12px',
  cursor: 'pointer'
};

export default FileManagerApp;
