import React, { useState, useEffect } from 'react';
import { fsService } from '../../services/fsService.js';
import { notificationService } from '../../services/notificationService.js';
import { useSystemDialog } from '../../components/system/DialogContext.jsx';
import { Save, FolderOpen, Plus, FileCode, Check, X, AlertTriangle } from 'lucide-react';

export const TextEditorApp = ({ props = {} }) => {
  const dialog = useSystemDialog();
  const [tabs, setTabs] = useState([
    {
      id: 'tab_1',
      filePath: props.filePath || null,
      name: props.filePath ? props.filePath.split(/[/\\]/).pop() : 'Untitled-1.txt',
      content: '',
      isDirty: false
    }
  ]);
  const [activeTabId, setActiveTabId] = useState('tab_1');
  const [cursorPos, setCursorPos] = useState({ line: 1, col: 1 });
  const [isSaved, setIsSaved] = useState(false);
  const [tabClosingWithUnsaved, setTabClosingWithUnsaved] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const activeTab = tabs.find(t => t.id === activeTabId) || tabs[0];

  useEffect(() => {
    async function loadInitial() {
      if (props.filePath) {
        try {
          const data = await fsService.readFile(props.filePath);
          setTabs([
            {
              id: 'tab_1',
              filePath: props.filePath,
              name: props.filePath.split(/[/\\]/).pop(),
              content: data,
              isDirty: false
            }
          ]);
        } catch (_) {}
      }
    }
    loadInitial();
  }, [props.filePath]);

  const handleTextChange = (text) => {
    setTabs(prev => prev.map(t => t.id === activeTabId ? { ...t, content: text, isDirty: true } : t));
  };

  const handleSave = async () => {
    if (!activeTab) return;
    try {
      let targetPath = activeTab.filePath;
      if (!targetPath) {
        const home = await fsService.getHomeDirectory();
        const sep = home.includes('\\') ? '\\' : '/';
        targetPath = await dialog.prompt({
          title: 'Save File',
          message: 'Enter destination file path:',
          defaultValue: `${home}${sep}${activeTab.name}`
        });
        if (!targetPath) return;
      }

      await fsService.writeFile(targetPath, activeTab.content);
      setTabs(prev => prev.map(t => t.id === activeTabId ? {
        ...t,
        filePath: targetPath,
        name: targetPath.split(/[/\\]/).pop(),
        isDirty: false
      } : t));

      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2000);
      notificationService.notify({ title: 'File Saved', message: targetPath, type: 'success' });
    } catch (err) {
      notificationService.notify({ title: 'Save Error', message: err.message, type: 'error' });
    }
  };

  const handleOpenFile = async () => {
    const home = await fsService.getHomeDirectory();
    const filePath = await dialog.prompt({
      title: 'Open File',
      message: 'Enter path of file to open:',
      defaultValue: home
    });
    if (!filePath) return;

    try {
      const content = await fsService.readFile(filePath);
      const newTab = {
        id: `tab_${Date.now()}`,
        filePath,
        name: filePath.split(/[/\\]/).pop(),
        content,
        isDirty: false
      };
      setTabs(prev => [...prev, newTab]);
      setActiveTabId(newTab.id);
    } catch (err) {
      notificationService.notify({ title: 'Open File Error', message: err.message, type: 'error' });
    }
  };

  const handleNewTab = () => {
    const newTab = {
      id: `tab_${Date.now()}`,
      filePath: null,
      name: `Untitled-${tabs.length + 1}.txt`,
      content: '',
      isDirty: false
    };
    setTabs(prev => [...prev, newTab]);
    setActiveTabId(newTab.id);
  };

  const requestCloseTab = (tab, e) => {
    e?.stopPropagation();
    if (tab.isDirty) {
      setTabClosingWithUnsaved(tab);
    } else {
      performCloseTab(tab.id);
    }
  };

  const performCloseTab = (id) => {
    if (tabs.length === 1) {
      setTabs([{
        id: `tab_${Date.now()}`,
        filePath: null,
        name: 'Untitled-1.txt',
        content: '',
        isDirty: false
      }]);
      return;
    }
    const remaining = tabs.filter(t => t.id !== id);
    setTabs(remaining);
    if (activeTabId === id) {
      setActiveTabId(remaining[0].id);
    }
  };

  const handleSelection = (e) => {
    const text = e.target.value.substr(0, e.target.selectionStart);
    const lines = text.split('\n');
    setCursorPos({
      line: lines.length,
      col: lines[lines.length - 1].length + 1
    });
  };

  const lines = (activeTab?.content || '').split('\n');

  const handleDrop = async (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const filePath = e.dataTransfer.getData('text/plain');
    if (!filePath || filePath.includes('..')) return;

    try {
      const content = await fsService.readFile(filePath);
      const newTab = {
        id: `tab_${Date.now()}`,
        filePath,
        name: filePath.split(/[/\\]/).pop(),
        content,
        isDirty: false
      };
      setTabs(prev => [...prev, newTab]);
      setActiveTabId(newTab.id);
      notificationService.notify({ title: 'File Opened via Drop', message: filePath, type: 'info' });
    } catch (err) {
      notificationService.notify({ title: 'Drop Open Error', message: err.message, type: 'error' });
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        background: '#090d16',
        color: 'var(--text-main)',
        border: isDragOver ? '2px dashed var(--accent-color)' : 'none'
      }}
      onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={handleDrop}
      onKeyDown={(e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
          e.preventDefault();
          handleSave();
        } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'n') {
          e.preventDefault();
          handleNewTab();
        } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'o') {
          e.preventDefault();
          handleOpenFile();
        }
      }}
    >
      {/* File Tabs & Toolbar */}
      <div
        style={{
          height: '42px',
          background: 'rgba(15, 23, 42, 0.9)',
          borderBottom: '1px solid var(--glass-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 8px'
        }}
      >
        {/* Tabs */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', overflowX: 'auto' }}>
          {tabs.map(tab => {
            const isActive = tab.id === activeTabId;
            return (
              <div
                key={tab.id}
                onClick={() => setActiveTabId(tab.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '6px 12px',
                  borderRadius: 'var(--radius-sm) var(--radius-sm) 0 0',
                  background: isActive ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
                  borderBottom: isActive ? '2px solid var(--accent-color)' : '2px solid transparent',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontFamily: 'var(--font-mono)'
                }}
              >
                <FileCode size={13} color="var(--accent-color)" />
                <span>{tab.name}{tab.isDirty ? ' •' : ''}</span>
                <button
                  onClick={(e) => requestCloseTab(tab, e)}
                  style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 0 }}
                >
                  <X size={12} />
                </button>
              </div>
            );
          })}
          <button
            onClick={handleNewTab}
            style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '4px' }}
            title="New File (Ctrl+N)"
          >
            <Plus size={14} />
          </button>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: '6px' }}>
          <button
            onClick={handleOpenFile}
            style={{
              padding: '4px 10px',
              borderRadius: 'var(--radius-sm)',
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid var(--glass-border)',
              color: 'var(--text-main)',
              fontSize: '12px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
            title="Open Document (Ctrl+O)"
          >
            <FolderOpen size={13} /> Open
          </button>
          <button
            onClick={handleSave}
            style={{
              padding: '4px 12px',
              borderRadius: 'var(--radius-sm)',
              background: isSaved ? '#10b981' : 'var(--accent-color)',
              color: '#000',
              border: 'none',
              fontSize: '12px',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
            title="Save Document (Ctrl+S)"
          >
            {isSaved ? <Check size={13} /> : <Save size={13} />}
            {isSaved ? 'Saved!' : 'Save'}
          </button>
        </div>
      </div>

      {/* Editor Body */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Line Numbers */}
        <div
          style={{
            width: '45px',
            background: 'rgba(15, 23, 42, 0.4)',
            borderRight: '1px solid var(--glass-border)',
            padding: '12px 0',
            textAlign: 'right',
            userSelect: 'none',
            fontSize: '12px',
            fontFamily: 'var(--font-mono)',
            color: 'var(--text-muted)',
            lineHeight: '1.6'
          }}
        >
          {lines.map((_, i) => (
            <div key={i} style={{ paddingRight: '8px' }}>
              {i + 1}
            </div>
          ))}
        </div>

        {/* Text Area */}
        <textarea
          value={activeTab?.content || ''}
          onChange={(e) => handleTextChange(e.target.value)}
          onKeyUp={handleSelection}
          onClick={handleSelection}
          style={{
            flex: 1,
            background: 'transparent',
            border: 'none',
            outline: 'none',
            color: '#f8fafc',
            fontFamily: 'var(--font-mono)',
            fontSize: '13px',
            lineHeight: '1.6',
            padding: '12px',
            resize: 'none',
            whiteSpace: 'pre'
          }}
          placeholder="Start typing text or code..."
        />
      </div>

      {/* Footer Status Bar */}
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
        <span>Ln {cursorPos.line}, Col {cursorPos.col} | {activeTab?.content?.length || 0} characters</span>
        <span>{activeTab?.filePath || 'Unsaved Document'} (UTF-8)</span>
      </div>

      {/* Unsaved Changes Confirmation Modal */}
      {tabClosingWithUnsaved && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 999999,
            background: 'rgba(0,0,0,0.6)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <div
            style={{
              width: '380px',
              background: 'var(--menu-bg)',
              border: '1px solid var(--glass-border)',
              borderRadius: 'var(--radius-md)',
              padding: '16px',
              boxShadow: '0 20px 50px rgba(0,0,0,0.7)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#f59e0b', marginBottom: '8px' }}>
              <AlertTriangle size={22} />
              <span style={{ fontSize: '16px', fontWeight: 'bold' }}>Unsaved Changes</span>
            </div>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>
              Do you want to save the changes you made to <strong>{tabClosingWithUnsaved.name}</strong>?
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button
                onClick={() => setTabClosingWithUnsaved(null)}
                style={{ padding: '6px 12px', background: 'rgba(255,255,255,0.1)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-sm)', color: '#fff', fontSize: '12px', cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const id = tabClosingWithUnsaved.id;
                  setTabClosingWithUnsaved(null);
                  performCloseTab(id);
                }}
                style={{ padding: '6px 12px', background: 'rgba(239,68,68,0.2)', border: '1px solid #ef4444', borderRadius: 'var(--radius-sm)', color: '#f87171', fontSize: '12px', cursor: 'pointer' }}
              >
                Don't Save
              </button>
              <button
                onClick={async () => {
                  await handleSave();
                  const id = tabClosingWithUnsaved.id;
                  setTabClosingWithUnsaved(null);
                  performCloseTab(id);
                }}
                style={{ padding: '6px 14px', background: 'var(--accent-color)', border: 'none', borderRadius: 'var(--radius-sm)', color: '#000', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
