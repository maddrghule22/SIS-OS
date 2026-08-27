import React, { useState, useEffect } from 'react';
import { useOS } from '../context/OSContext';
import { Save, FolderOpen, FileText, Check } from 'lucide-react';

export const TextEditorApp = ({ props = {} }) => {
  const { vfs } = useOS();
  const [filePath, setFilePath] = useState(props.filePath || '/home/user/Desktop/Welcome.txt');
  const [content, setContent] = useState('');
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (filePath) {
      const fileData = vfs.readFile(filePath);
      if (fileData !== null) {
        setContent(fileData);
      }
    }
  }, [filePath]);

  const handleSave = () => {
    if (!filePath) return;
    vfs.writeFile(filePath, content);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  const handleOpenPath = () => {
    const input = prompt('Enter VFS path to open:', filePath);
    if (input) {
      const data = vfs.readFile(input);
      if (data !== null) {
        setFilePath(input);
        setContent(data);
      } else {
        alert('File does not exist!');
      }
    }
  };

  const lines = content.split('\n');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#0b0f19' }}>
      {/* Editor Toolbar */}
      <div
        style={{
          height: '42px',
          background: 'rgba(15, 23, 42, 0.9)',
          borderBottom: '1px solid var(--glass-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 12px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <FileText size={16} color="var(--accent-color)" />
          <span style={{ fontSize: '12px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
            {filePath}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={handleOpenPath}
            style={{
              padding: '5px 10px',
              borderRadius: 'var(--radius-sm)',
              background: 'rgba(255,255,255,0.08)',
              color: 'var(--text-main)',
              border: '1px solid var(--glass-border)',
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
              padding: '5px 12px',
              borderRadius: 'var(--radius-sm)',
              background: savedSuccess ? '#10b981' : 'var(--accent-color)',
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
            {savedSuccess ? <Check size={13} /> : <Save size={13} />}
            {savedSuccess ? 'Saved!' : 'Save'}
          </button>
        </div>
      </div>

      {/* Editor Workspace */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Line Numbers */}
        <div
          style={{
            width: '45px',
            background: 'rgba(15, 23, 42, 0.5)',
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
            <div key={i} style={{ paddingRight: '10px' }}>
              {i + 1}
            </div>
          ))}
        </div>

        {/* Textarea Code Body */}
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          style={{
            flex: 1,
            background: 'transparent',
            border: 'none',
            outline: 'none',
            color: '#f0f4f8',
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

      {/* Editor Footer Status Bar */}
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
        <span>Lines: {lines.length} | Characters: {content.length}</span>
        <span>UTF-8</span>
      </div>
    </div>
  );
};
