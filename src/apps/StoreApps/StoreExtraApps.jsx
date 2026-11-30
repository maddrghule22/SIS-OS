import React, { useState } from 'react';
import { FileText, Binary, Code2, Play, Save } from 'lucide-react';
import { fsService } from '../../services/fsService.js';
import { notificationService } from '../../services/notificationService.js';

export const MarkdownNotesApp = () => {
  const [content, setContent] = useState(
    '# SIS OS Markdown Notes\n\nWrite markdown on the left and preview live on the right.\n\n- Supports headings, **bold**, *italic*, `code`, and lists\n- Save directly to `/home/user/notes.md`'
  );

  const handleSave = async () => {
    const home = await fsService.getHomeDirectory();
    const path = `${home}/notes.md`;
    await fsService.writeFile(path, content);
    notificationService.notify({ title: 'Notes Saved', message: `Saved to ${path}`, type: 'success' });
  };

  const renderMarkdownHtml = (md) => {
    return md
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/^### (.*$)/gim, '<h3>$1</h3>')
      .replace(/^## (.*$)/gim, '<h2>$1</h2>')
      .replace(/^# (.*$)/gim, '<h1>$1</h1>')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`([^`]+)`/g, '<code style="background:rgba(255,255,255,0.1);padding:2px 5px;border-radius:4px;">$1</code>')
      .replace(/^- (.*$)/gim, '<li>$1</li>')
      .replace(/\n/g, '<br/>');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#0b101b', color: '#f1f5f9' }}>
      <div style={{ padding: '10px 16px', borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600, fontSize: '13px' }}>
          <FileText size={16} color="#8b5cf6" /> Markdown Notes
        </div>
        <button onClick={handleSave} style={{ padding: '5px 12px', background: '#8b5cf6', border: 'none', borderRadius: '6px', color: '#fff', fontSize: '12px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}>
          <Save size={13} /> Save
        </button>
      </div>
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', overflow: 'hidden' }}>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          style={{ width: '100%', height: '100%', padding: '14px', background: '#05070d', border: 'none', borderRight: '1px solid rgba(255,255,255,0.08)', color: '#e2e8f0', fontFamily: 'monospace', fontSize: '13px', resize: 'none', outline: 'none' }}
        />
        <div
          style={{ padding: '14px', overflowY: 'auto', fontSize: '14px', lineHeight: '1.6' }}
          dangerouslySetInnerHTML={{ __html: renderMarkdownHtml(content) }}
        />
      </div>
    </div>
  );
};

export const HexViewerApp = () => {
  const [input, setInput] = useState('SIS OS Pro Binary Header v2.0\x00\x01\x02ELF');
  const bytes = Array.from(new TextEncoder().encode(input));
  const rows = [];
  for (let i = 0; i < bytes.length; i += 16) {
    const slice = bytes.slice(i, i + 16);
    const hex = slice.map(b => b.toString(16).padStart(2, '0').toUpperCase()).join(' ');
    const ascii = slice.map(b => (b >= 32 && b <= 126 ? String.fromCharCode(b) : '.')).join('');
    rows.push({ offset: i.toString(16).padStart(8, '0').toUpperCase(), hex, ascii });
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#0b101b', color: '#f1f5f9', fontFamily: 'monospace' }}>
      <div style={{ padding: '10px 16px', borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600, fontSize: '13px', fontFamily: 'sans-serif' }}>
        <Binary size={16} color="#06b6d4" /> Hex Inspector ({bytes.length} bytes)
      </div>
      <div style={{ padding: '10px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Type text or payload to inspect hex bytes..."
          style={{ width: '100%', padding: '7px 10px', background: '#05070d', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '6px', color: '#fff', fontSize: '12px' }}
        />
      </div>
      <div style={{ flex: 1, padding: '14px 16px', overflowY: 'auto', fontSize: '12px', lineHeight: '1.7' }}>
        {rows.map(r => (
          <div key={r.offset} style={{ display: 'grid', gridTemplateColumns: '90px 1fr 180px', gap: '12px' }}>
            <span style={{ color: '#06b6d4' }}>{r.offset}</span>
            <span style={{ color: '#e2e8f0' }}>{r.hex}</span>
            <span style={{ color: '#10b981' }}>{r.ascii}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const CodePlaygroundApp = () => {
  const [code, setCode] = useState("const nums = [1, 2, 3, 4, 5];\nconsole.log('Sum:', nums.reduce((a, b) => a + b, 0));\nconsole.log('SIS OS Sandbox Ready!');");
  const [logs, setLogs] = useState([]);

  const runCode = () => {
    const captured = [];
    const customConsole = {
      log: (...args) => captured.push(args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ')),
      error: (...args) => captured.push('ERROR: ' + args.join(' '))
    };
    try {
      // eslint-disable-next-line no-new-func
      const fn = new Function('console', code);
      fn(customConsole);
    } catch (err) {
      captured.push(`Runtime Error: ${err.message}`);
    }
    setLogs(captured);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#0b101b', color: '#f1f5f9' }}>
      <div style={{ padding: '10px 16px', borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600, fontSize: '13px' }}>
          <Code2 size={16} color="#10b981" /> JavaScript Code Sandbox
        </div>
        <button onClick={runCode} style={{ padding: '5px 14px', background: '#10b981', border: 'none', borderRadius: '6px', color: '#000', fontWeight: 700, fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
          <Play size={13} /> Run
        </button>
      </div>
      <textarea
        value={code}
        onChange={e => setCode(e.target.value)}
        style={{ flex: 1, padding: '14px', background: '#05070d', border: 'none', color: '#e2e8f0', fontFamily: 'monospace', fontSize: '13px', resize: 'none', outline: 'none' }}
      />
      <div style={{ height: '140px', borderTop: '1px solid rgba(255,255,255,0.1)', background: '#020617', padding: '10px 14px', overflowY: 'auto', fontFamily: 'monospace', fontSize: '12px', color: '#86efac' }}>
        <div style={{ color: '#64748b', fontSize: '10px', marginBottom: '4px' }}>CONSOLE OUTPUT</div>
        {logs.length === 0 ? <span style={{ color: '#475569' }}>Click Run to execute snippet...</span> : logs.map((l, i) => <div key={i}>{l}</div>)}
      </div>
    </div>
  );
};
