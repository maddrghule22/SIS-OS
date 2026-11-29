import React, { useState, useEffect } from 'react';
import { clipboardService } from '../../services/clipboardService.js';
import { notificationService } from '../../services/notificationService.js';
import {
  Clipboard,
  Copy,
  Pin,
  Trash2,
  Search,
  Plus,
  Check,
  Code,
  Link,
  FileText,
  Folder
} from 'lucide-react';

export const ClipboardManagerApp = () => {
  const [history, setHistory] = useState([]);
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [scratchInput, setScratchInput] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  const loadHistory = async () => {
    const items = await clipboardService.searchHistory({ filter, query: searchQuery });
    setHistory(items);
  };

  useEffect(() => {
    loadHistory();
    const unsub = clipboardService.subscribe(() => {
      loadHistory();
    });
    return unsub;
  }, [filter, searchQuery]);

  const handleCopyItem = async (item) => {
    await clipboardService.writeText(item.text, { sourceApp: 'Clipboard Manager' });
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 1500);
    notificationService.notify({
      title: 'Copied to Clipboard',
      message: `${item.text.slice(0, 40)}${item.text.length > 40 ? '...' : ''}`,
      type: 'info'
    });
  };

  const handleAddSnippet = async () => {
    if (!scratchInput.trim()) return;
    await clipboardService.writeText(scratchInput.trim(), { sourceApp: 'Scratchpad' });
    setScratchInput('');
  };

  const handleTogglePin = async (id) => {
    await clipboardService.togglePin(id);
    loadHistory();
  };

  const handleDelete = async (id) => {
    await clipboardService.deleteHistoryItem(id);
  };

  const handleClearAll = async () => {
    await clipboardService.clearHistory(true);
    notificationService.notify({
      title: 'Clipboard Cleared',
      message: 'Unpinned clipboard entries cleared.',
      type: 'info'
    });
  };

  const renderTypeIcon = (type) => {
    if (type === 'code' || type === 'json') return <Code size={14} color="#38bdf8" />;
    if (type === 'url') return <Link size={14} color="#10b981" />;
    if (type === 'path') return <Folder size={14} color="#f59e0b" />;
    return <FileText size={14} color="#94a3b8" />;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#0a0d14', color: '#f3f4f6', fontFamily: 'var(--font-sans, sans-serif)' }}>
      {/* Header */}
      <div style={{ padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)', background: 'rgba(15, 23, 42, 0.6)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Clipboard size={20} color="#a855f7" />
          <span style={{ fontWeight: 600, fontSize: '15px' }}>Clipboard & IPC Data Hub</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, maxWidth: '360px' }}>
          <div style={{ position: 'relative', width: '100%' }}>
            <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
            <input
              type="text"
              placeholder="Search clipboard history..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ width: '100%', padding: '6px 10px 6px 32px', background: '#05070d', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '6px', color: '#fff', fontSize: '12px', outline: 'none' }}
            />
          </div>
          <button
            onClick={handleClearAll}
            style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '6px', color: '#fca5a5', padding: '6px 10px', fontSize: '11px', cursor: 'pointer', whiteSpace: 'nowrap' }}
          >
            Clear Unpinned
          </button>
        </div>
      </div>

      {/* Filter Bar & Scratchpad Input */}
      <div style={{ padding: '10px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: '6px' }}>
          {['all', 'pinned', 'text', 'code', 'url', 'path'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                padding: '4px 10px',
                borderRadius: '4px',
                border: 'none',
                background: filter === f ? 'var(--accent-color, #00f2fe)' : 'rgba(255,255,255,0.05)',
                color: filter === f ? '#000' : '#94a3b8',
                fontWeight: filter === f ? 600 : 400,
                fontSize: '11px',
                textTransform: 'capitalize',
                cursor: 'pointer'
              }}
            >
              {f}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '6px', flex: 1, maxWidth: '340px' }}>
          <input
            type="text"
            placeholder="Quick save snippet to clipboard..."
            value={scratchInput}
            onChange={(e) => setScratchInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleAddSnippet(); }}
            style={{ flex: 1, padding: '5px 10px', background: '#05070d', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '6px', color: '#fff', fontSize: '12px' }}
          />
          <button
            onClick={handleAddSnippet}
            style={{ background: '#a855f7', border: 'none', borderRadius: '6px', color: '#fff', padding: '5px 10px', fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
          >
            <Plus size={14} /> Save
          </button>
        </div>
      </div>

      {/* Entries List */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '14px 20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {history.length === 0 ? (
          <div style={{ textAlign: 'center', color: '#64748b', marginTop: '48px', fontSize: '13px' }}>
            Clipboard history is empty. Copy text or add a snippet above.
          </div>
        ) : (
          history.map(item => (
            <div
              key={item.id}
              style={{
                padding: '12px 14px',
                borderRadius: '8px',
                background: item.pinned ? 'rgba(168, 85, 247, 0.08)' : 'rgba(255,255,255,0.02)',
                border: item.pinned ? '1px solid rgba(168, 85, 247, 0.35)' : '1px solid rgba(255,255,255,0.06)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: '12px'
              }}
            >
              <div style={{ flex: 1, overflow: 'hidden' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                  {renderTypeIcon(item.type)}
                  <span style={{ fontSize: '10px', textTransform: 'uppercase', color: '#94a3b8', fontWeight: 700 }}>{item.type || 'text'}</span>
                  <span style={{ fontSize: '10px', color: '#64748b' }}>• {item.sourceApp || 'System'} • {new Date(item.timestamp).toLocaleTimeString()}</span>
                  {item.pinned && (
                    <span style={{ fontSize: '9px', background: 'rgba(168, 85, 247, 0.2)', color: '#d8b4fe', padding: '1px 6px', borderRadius: '4px', fontWeight: 700 }}>
                      PINNED
                    </span>
                  )}
                </div>
                <pre style={{ margin: 0, fontFamily: item.type === 'code' || item.type === 'json' ? 'monospace' : 'inherit', fontSize: '12px', color: '#e2e8f0', whiteSpace: 'pre-wrap', wordBreak: 'break-word', maxHeight: '110px', overflowY: 'auto' }}>
                  {item.text}
                </pre>
              </div>

              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  onClick={() => handleCopyItem(item)}
                  title="Copy to top"
                  style={{ background: 'rgba(255,255,255,0.06)', border: 'none', borderRadius: '4px', color: copiedId === item.id ? '#10b981' : '#cbd5e1', padding: '6px', cursor: 'pointer' }}
                >
                  {copiedId === item.id ? <Check size={14} /> : <Copy size={14} />}
                </button>
                <button
                  onClick={() => handleTogglePin(item.id)}
                  title={item.pinned ? 'Unpin' : 'Pin'}
                  style={{ background: 'rgba(255,255,255,0.06)', border: 'none', borderRadius: '4px', color: item.pinned ? '#a855f7' : '#94a3b8', padding: '6px', cursor: 'pointer' }}
                >
                  <Pin size={14} />
                </button>
                <button
                  onClick={() => handleDelete(item.id)}
                  title="Delete"
                  style={{ background: 'rgba(255,255,255,0.06)', border: 'none', borderRadius: '4px', color: '#ef4444', padding: '6px', cursor: 'pointer' }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ClipboardManagerApp;
