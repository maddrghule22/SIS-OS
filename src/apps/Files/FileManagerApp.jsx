import React, { useState, useEffect, useCallback } from 'react';
import { useOS } from '../../context/OSContext';
import { fsService } from '../../services/fsService';
import { notificationService } from '../../services/notificationService';
import {
  Folder,
  FileText,
  FileCode,
  HardDrive,
  Home,
  Monitor,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  RotateCw,
  Plus,
  Trash2,
  Edit2,
  Copy,
  Scissors,
  Clipboard,
  Search,
  Grid,
  List,
  Info,
  ChevronRight
} from 'lucide-react';

export const FileManagerApp = ({ props = {} }) => {
  const { openWindow } = useOS();
  const [currentPath, setCurrentPath] = useState(props.path || '/home/user');
  const [history, setHistory] = useState([props.path || '/home/user']);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [entries, setEntries] = useState([]);
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [clipboard, setClipboard] = useState(null); // { action: 'copy'|'cut', path: string }
  const [drives, setDrives] = useState([]);
  const [searchFilter, setSearchFilter] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [sortBy, setSortBy] = useState('name'); // 'name' | 'size' | 'mtime'
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [filePropertiesModal, setFilePropertiesModal] = useState(null);

  // Initialize Home & Drives
  useEffect(() => {
    async function init() {
      const userHome = await fsService.getUserHome();
      const driveList = await fsService.getDrives();
      setDrives(driveList);
      if (!props.path) {
        setCurrentPath(userHome);
        setHistory([userHome]);
      }
    }
    init();
  }, [props.path]);

  // Load directory contents
  const loadDirectory = useCallback(async (targetPath) => {
    setIsLoading(true);
    setErrorMsg(null);
    setSelectedEntry(null);

    const res = await fsService.readDir(targetPath);
    if (res.success) {
      setEntries(res.entries);
    } else {
      setErrorMsg(res.error || 'Failed to read directory');
      notificationService.notify({
        title: 'File Manager Error',
        message: res.error || 'Could not access directory',
        type: 'error'
      });
      setEntries([]);
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    loadDirectory(currentPath);
  }, [currentPath, loadDirectory]);

  // Navigation handlers
  const navigateTo = (newPath) => {
    if (newPath === currentPath) return;
    const nextHistory = history.slice(0, historyIndex + 1);
    nextHistory.push(newPath);
    setHistory(nextHistory);
    setHistoryIndex(nextHistory.length - 1);
    setCurrentPath(newPath);
  };

  const handleBack = () => {
    if (historyIndex > 0) {
      const target = history[historyIndex - 1];
      setHistoryIndex(prev => prev - 1);
      setCurrentPath(target);
    }
  };

  const handleForward = () => {
    if (historyIndex < history.length - 1) {
      const target = history[historyIndex + 1];
      setHistoryIndex(prev => prev + 1);
      setCurrentPath(target);
    }
  };

  const handleUp = () => {
    const parts = currentPath.split(/[/\\]/).filter(Boolean);
    if (parts.length > 1) {
      parts.pop();
      const parent = currentPath.startsWith('/') ? '/' + parts.join('/') : parts.join('\\');
      navigateTo(parent || '/');
    }
  };

  // Actions
  const handleCreateFile = async () => {
    const name = prompt('Enter new file name:', 'NewFile.txt');
    if (!name) return;
    try {
      const sep = currentPath.includes('\\') ? '\\' : '/';
      const target = `${currentPath}${currentPath.endsWith(sep) ? '' : sep}${name}`;
      await fsService.writeFile(target, '');
      notificationService.notify({ title: 'File Created', message: name, type: 'success' });
      loadDirectory(currentPath);
    } catch (err) {
      alert(`Error creating file: ${err.message}`);
    }
  };

  const handleCreateFolder = async () => {
    const name = prompt('Enter new folder name:', 'NewFolder');
    if (!name) return;
    try {
      const sep = currentPath.includes('\\') ? '\\' : '/';
      const target = `${currentPath}${currentPath.endsWith(sep) ? '' : sep}${name}`;
      await fsService.mkdir(target);
      notificationService.notify({ title: 'Folder Created', message: name, type: 'success' });
      loadDirectory(currentPath);
    } catch (err) {
      alert(`Error creating folder: ${err.message}`);
    }
  };

  const handleDelete = async (entry) => {
    if (!confirm(`Are you sure you want to delete ${entry.name}?`)) return;
    try {
      await fsService.rm(entry.path, entry.isDirectory);
      notificationService.notify({ title: 'Item Deleted', message: entry.name, type: 'info' });
      loadDirectory(currentPath);
    } catch (err) {
      alert(`Error deleting item: ${err.message}`);
    }
  };

  const handleRename = async (entry) => {
    const newName = prompt('Enter new name:', entry.name);
    if (!newName || newName === entry.name) return;
    try {
      const sep = currentPath.includes('\\') ? '\\' : '/';
      const newPath = `${currentPath}${currentPath.endsWith(sep) ? '' : sep}${newName}`;
      await fsService.rename(entry.path, newPath);
      notificationService.notify({ title: 'Renamed', message: `${entry.name} -> ${newName}`, type: 'success' });
      loadDirectory(currentPath);
    } catch (err) {
      alert(`Error renaming item: ${err.message}`);
    }
  };

  const handleCopy = (entry) => {
    setClipboard({ action: 'copy', path: entry.path, name: entry.name });
    notificationService.notify({ title: 'Copied to Clipboard', message: entry.name, type: 'info' });
  };

  const handlePaste = async () => {
    if (!clipboard) return;
    try {
      const sep = currentPath.includes('\\') ? '\\' : '/';
      const dest = `${currentPath}${currentPath.endsWith(sep) ? '' : sep}${clipboard.name}`;
      if (clipboard.action === 'copy') {
        await fsService.copy(clipboard.path, dest);
      } else {
        await fsService.rename(clipboard.path, dest);
        setClipboard(null);
      }
      notificationService.notify({ title: 'Pasted Item', message: clipboard.name, type: 'success' });
      loadDirectory(currentPath);
    } catch (err) {
      alert(`Paste error: ${err.message}`);
    }
  };

  // Filter & Sort
  const filtered = entries.filter(e => e.name.toLowerCase().includes(searchFilter.toLowerCase()));
  const sorted = [...filtered].sort((a, b) => {
    if (a.isDirectory && !b.isDirectory) return -1;
    if (!a.isDirectory && b.isDirectory) return 1;
    if (sortBy === 'size') return (b.size || 0) - (a.size || 0);
    if (sortBy === 'mtime') return new Date(b.mtime) - new Date(a.mtime);
    return a.name.localeCompare(b.name);
  });

  return (
    <div style={{ display: 'flex', height: '100%', background: 'rgba(10, 15, 26, 0.7)', color: 'var(--text-main)' }}>
      {/* Sidebar Quick Access */}
      <div
        style={{
          width: '200px',
          borderRight: '1px solid var(--glass-border)',
          background: 'rgba(15, 23, 42, 0.5)',
          padding: '14px 10px',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px'
        }}
      >
        <div>
          <span style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-muted)', textTransform: 'uppercase', paddingLeft: '8px' }}>
            Locations
          </span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '6px' }}>
            <button
              onClick={async () => navigateTo(await fsService.getUserHome())}
              className="sidebar-link"
            >
              <Home size={15} color="#3b82f6" /> User Home
            </button>
            <button
              onClick={async () => {
                const home = await fsService.getUserHome();
                const sep = home.includes('\\') ? '\\' : '/';
                navigateTo(`${home}${sep}Desktop`);
              }}
              className="sidebar-link"
            >
              <Monitor size={15} color="#10b981" /> Desktop
            </button>
            <button
              onClick={async () => {
                const home = await fsService.getUserHome();
                const sep = home.includes('\\') ? '\\' : '/';
                navigateTo(`${home}${sep}Documents`);
              }}
              className="sidebar-link"
            >
              <FileText size={15} color="#f59e0b" /> Documents
            </button>
          </div>
        </div>

        <div>
          <span style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-muted)', textTransform: 'uppercase', paddingLeft: '8px' }}>
            Storage Drives
          </span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '6px' }}>
            {drives.map(d => (
              <button
                key={d.path}
                onClick={() => navigateTo(d.path)}
                className={`sidebar-link ${currentPath === d.path ? 'active' : ''}`}
              >
                <HardDrive size={15} color="#ec4899" /> {d.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main File Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Navigation & Toolbar Header */}
        <div
          style={{
            height: '46px',
            borderBottom: '1px solid var(--glass-border)',
            background: 'rgba(15, 23, 42, 0.8)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '0 12px'
          }}
        >
          <button
            onClick={handleBack}
            disabled={historyIndex === 0}
            className="nav-btn"
            title="Back"
          >
            <ArrowLeft size={15} />
          </button>
          <button
            onClick={handleForward}
            disabled={historyIndex >= history.length - 1}
            className="nav-btn"
            title="Forward"
          >
            <ArrowRight size={15} />
          </button>
          <button
            onClick={handleUp}
            className="nav-btn"
            title="Up"
          >
            <ArrowUp size={15} />
          </button>
          <button
            onClick={() => loadDirectory(currentPath)}
            className="nav-btn"
            title="Refresh"
          >
            <RotateCw size={14} />
          </button>

          {/* Breadcrumb Bar */}
          <div
            style={{
              flex: 1,
              background: 'rgba(0, 0, 0, 0.4)',
              border: '1px solid var(--glass-border)',
              borderRadius: 'var(--radius-sm)',
              padding: '6px 12px',
              fontSize: '12px',
              fontFamily: 'var(--font-mono)',
              overflowX: 'auto',
              whiteSpace: 'nowrap'
            }}
          >
            {currentPath}
          </div>

          {/* Search Filter */}
          <div style={{ position: 'relative', width: '160px' }}>
            <input
              type="text"
              placeholder="Search..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              style={{
                width: '100%',
                padding: '5px 8px 5px 28px',
                borderRadius: 'var(--radius-sm)',
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid var(--glass-border)',
                color: 'var(--text-main)',
                fontSize: '12px',
                outline: 'none'
              }}
            />
            <Search size={13} style={{ position: 'absolute', left: 8, top: 8, color: 'var(--text-muted)' }} />
          </div>

          {/* View Mode Toggle */}
          <button
            onClick={() => setViewMode(prev => prev === 'grid' ? 'list' : 'grid')}
            className="nav-btn"
            title="Toggle Grid / List View"
          >
            {viewMode === 'grid' ? <List size={15} /> : <Grid size={15} />}
          </button>
        </div>

        {/* Action Toolbar */}
        <div
          style={{
            height: '38px',
            borderBottom: '1px solid var(--glass-border)',
            background: 'rgba(15, 23, 42, 0.4)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '0 12px'
          }}
        >
          <button onClick={handleCreateFile} className="action-btn">
            <Plus size={13} color="var(--accent-color)" /> New File
          </button>
          <button onClick={handleCreateFolder} className="action-btn">
            <Folder size={13} color="#f59e0b" /> New Folder
          </button>
          {clipboard && (
            <button onClick={handlePaste} className="action-btn" style={{ background: 'rgba(0,242,254,0.15)' }}>
              <Clipboard size={13} /> Paste ({clipboard.name})
            </button>
          )}

          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', color: 'var(--text-muted)' }}>
            <span>Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid var(--glass-border)',
                color: 'var(--text-main)',
                borderRadius: 'var(--radius-sm)',
                padding: '2px 6px',
                fontSize: '11px'
              }}
            >
              <option value="name">Name</option>
              <option value="size">Size</option>
              <option value="mtime">Modified Date</option>
            </select>
          </div>
        </div>

        {/* File Content Area */}
        <div style={{ flex: 1, padding: '16px', overflowY: 'auto' }}>
          {errorMsg && (
            <div style={{ padding: '16px', borderRadius: 'var(--radius-md)', background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171', fontSize: '13px', marginBottom: '14px' }}>
              {errorMsg}
            </div>
          )}

          {viewMode === 'grid' ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: '14px' }}>
              {sorted.map(entry => {
                const isSelected = selectedEntry?.path === entry.path;
                return (
                  <div
                    key={entry.path}
                    onClick={() => setSelectedEntry(entry)}
                    onDoubleClick={() => {
                      if (entry.isDirectory) {
                        navigateTo(entry.path);
                      } else {
                        openWindow('textEditor', { filePath: entry.path });
                      }
                    }}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      padding: '12px 8px',
                      borderRadius: 'var(--radius-md)',
                      background: isSelected ? 'rgba(0, 242, 254, 0.18)' : 'transparent',
                      border: isSelected ? '1px solid var(--accent-color)' : '1px solid transparent',
                      cursor: 'pointer',
                      position: 'relative'
                    }}
                  >
                    {entry.isDirectory ? (
                      <Folder size={42} color="#3b82f6" />
                    ) : (
                      <FileCode size={42} color="#f59e0b" />
                    )}
                    <span
                      style={{
                        fontSize: '12px',
                        textAlign: 'center',
                        marginTop: '6px',
                        wordBreak: 'break-word',
                        lineHeight: '1.2',
                        maxWidth: '95px'
                      }}
                    >
                      {entry.name}
                    </span>

                    {/* Quick item hover actions */}
                    {isSelected && (
                      <div style={{ position: 'absolute', top: 4, right: 4, display: 'flex', gap: '2px' }}>
                        <button
                          onClick={(e) => { e.stopPropagation(); handleCopy(entry); }}
                          title="Copy"
                          className="item-btn"
                        >
                          <Copy size={11} />
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); handleRename(entry); }}
                          title="Rename"
                          className="item-btn"
                        >
                          <Edit2 size={11} />
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); handleDelete(entry); }}
                          title="Delete"
                          className="item-btn delete"
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            /* List View */
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 100px 160px 80px', padding: '8px 12px', fontSize: '11px', fontWeight: 'bold', color: 'var(--text-muted)', borderBottom: '1px solid var(--glass-border)' }}>
                <span>Name</span>
                <span>Size</span>
                <span>Modified</span>
                <span>Actions</span>
              </div>
              {sorted.map(entry => (
                <div
                  key={entry.path}
                  onDoubleClick={() => {
                    if (entry.isDirectory) navigateTo(entry.path);
                    else openWindow('textEditor', { filePath: entry.path });
                  }}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 100px 160px 80px',
                    padding: '8px 12px',
                    fontSize: '12px',
                    alignItems: 'center',
                    borderBottom: '1px solid rgba(255,255,255,0.04)',
                    cursor: 'pointer'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {entry.isDirectory ? <Folder size={16} color="#3b82f6" /> : <FileCode size={16} color="#f59e0b" />}
                    <span>{entry.name}</span>
                  </div>
                  <span style={{ color: 'var(--text-muted)' }}>{entry.isDirectory ? '-' : `${Math.round(entry.size / 1024)} KB`}</span>
                  <span style={{ color: 'var(--text-muted)' }}>{new Date(entry.mtime).toLocaleDateString()}</span>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    <button onClick={() => handleRename(entry)} className="item-btn"><Edit2 size={11} /></button>
                    <button onClick={() => handleDelete(entry)} className="item-btn delete"><Trash2 size={11} /></button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {sorted.length === 0 && !isLoading && (
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', paddingTop: '60px', fontSize: '13px' }}>
              This directory is empty
            </div>
          )}
        </div>

        {/* Footer Status Bar */}
        <div
          style={{
            height: '24px',
            borderTop: '1px solid var(--glass-border)',
            background: 'rgba(15, 23, 42, 0.8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 12px',
            fontSize: '11px',
            color: 'var(--text-muted)'
          }}
        >
          <span>{entries.length} items ({sorted.filter(e => e.isDirectory).length} folders, {sorted.filter(e => !e.isDirectory).length} files)</span>
          <span>{fsService.isNative ? 'Native Host Storage' : 'Virtual File System'}</span>
        </div>
      </div>

      <style>{`
        .sidebar-link {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 10px;
          border-radius: var(--radius-sm);
          border: none;
          background: transparent;
          color: var(--text-main);
          font-size: 13px;
          cursor: pointer;
          text-align: left;
          transition: background 0.15s ease;
        }
        .sidebar-link:hover { background: rgba(255, 255, 255, 0.08); }
        .sidebar-link.active { background: rgba(0, 242, 254, 0.2); color: var(--accent-color); font-weight: 600; }
        .nav-btn {
          padding: 6px;
          border-radius: var(--radius-sm);
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid var(--glass-border);
          color: var(--text-main);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .nav-btn:disabled { opacity: 0.3; cursor: not-allowed; }
        .action-btn {
          display: flex;
          align-items: center;
          gap: 4px;
          padding: 4px 10px;
          border-radius: var(--radius-sm);
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid var(--glass-border);
          color: var(--text-main);
          font-size: 12px;
          cursor: pointer;
        }
        .item-btn {
          width: 20px;
          height: 20px;
          border-radius: 4px;
          background: rgba(255, 255, 255, 0.1);
          border: none;
          color: #fff;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .item-btn.delete { background: rgba(239, 68, 68, 0.8); }
      `}</style>
    </div>
  );
};
