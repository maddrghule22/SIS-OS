import React, { useState, useEffect } from 'react';
import { fsService } from '../../services/fsService';
import { notificationService } from '../../services/notificationService';
import { Save, FolderOpen, Plus, FileCode, Check, X } from 'lucide-react';

export const TextEditorApp = ({ props = {} }) => {
  const [tabs, setTabs] = useState([
    {
      id: 'tab_1',
      filePath: props.filePath || '/home/user/Desktop/Welcome.txt',
      name: props.filePath ? props.filePath.split(/[/\\]/).pop() : 'Welcome.txt',
      content: '',
      isDirty: false
    }
  ]);
  const [activeTabId, setActiveTabId] = useState('tab_1');
  const [cursorPos, setCursorPos] = useState({ line: 1, col: 1 });
  const [isSaved, setIsSaved] = useState(false);

  const activeTab = tabs.find(t => t.id === activeTabId) || tabs[0];

  useEffect(() => {
    async function loadContent() {
      if (activeTab?.filePath) {
        try {
          const data = await fsService.readFile(activeTab.filePath);
          setTabs(prev => prev.map(t => t.id === activeTab.id ? { ...t, content: data, isDirty: false } : t));
        } catch (err) {
          console.warn('Could not read file:', err.message);
        }
      }
    }
    loadContent();
  }, [activeTab?.filePath]);

  const handleTextChange = (text) => {
    setTabs(prev => prev.map(t => t.id === activeTabId ? { ...t, content: text, isDirty: true } : t));
  };

  const handleSave = async () => {
    if (!activeTab) return;
    try {
      let targetPath = activeTab.filePath;
      if (!targetPath) {
        const home = await fsService.getUserHome();
        const sep = home.includes('\\') ? '\\' : '/';
        targetPath = prompt('Enter save file path:', `${home}${sep}${activeTab.name}`);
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
      alert(`Save error: ${err.message}`);
    }
  };

  const handleOpenFile = async () => {
    const home = await fsService.getUserHome();
    const filePath = prompt('Enter path of file to open:', home);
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
      alert(`Failed to open file: ${err.message}`);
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

  const handleCloseTab = (id, e) => {
    e.stopPropagation();
    if (tabs.length === 1) return;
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

  return (
    <div
      style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#090d16', color: 'var(--text-main)' }}
      onKeyDown={(e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 's') {
          e.preventDefault();
          handleSave();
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
                {tabs.length > 1 && (
                  <button
                    onClick={(e) => handleCloseTab(tab.id, e)}
                    style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 0 }}
                  >
                    <X size={12} />
                  </button>
                )}
              </div>
            );
          })}
          <button
            onClick={handleNewTab}
            style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '4px' }}
            title="New File"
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
    </div>
  );
};
