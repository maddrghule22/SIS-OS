import React, { useState } from 'react';
import { Globe, ArrowLeft, ArrowRight, RotateCw, Home, ExternalLink, Bookmark, Search } from 'lucide-react';

const BOOKMARKS = [
  { name: 'Home', url: 'sis://home' },
  { name: 'Example.com', url: 'https://example.com' },
  { name: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Main_Page' },
  { name: 'Hacker News', url: 'https://news.ycombinator.com' },
  { name: 'DuckDuckGo', url: 'https://html.duckduckgo.com/html/' }
];

export const BrowserApp = () => {
  const [history, setHistory] = useState(['https://example.com']);
  const [histIndex, setHistIndex] = useState(0);
  const [urlInput, setUrlInput] = useState('https://example.com');
  const [reloadKey, setReloadKey] = useState(0);
  const [useProxy, setUseProxy] = useState(true);

  const currentUrl = history[histIndex] || 'sis://home';

  const navigateTo = (rawTarget) => {
    let target = String(rawTarget || '').trim();
    if (!target) return;

    if (target !== 'sis://home' && !target.startsWith('http://') && !target.startsWith('https://')) {
      if (target.includes('.') && !target.includes(' ')) {
        target = `https://${target}`;
      } else {
        target = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(target)}`;
      }
    }

    const nextHistory = history.slice(0, histIndex + 1);
    nextHistory.push(target);
    setHistory(nextHistory);
    setHistIndex(nextHistory.length - 1);
    setUrlInput(target);
  };

  const handleBack = () => {
    if (histIndex > 0) {
      const nextIdx = histIndex - 1;
      setHistIndex(nextIdx);
      setUrlInput(history[nextIdx]);
    }
  };

  const handleForward = () => {
    if (histIndex < history.length - 1) {
      const nextIdx = histIndex + 1;
      setHistIndex(nextIdx);
      setUrlInput(history[nextIdx]);
    }
  };

  const getIframeSrc = () => {
    if (currentUrl === 'sis://home') return null;
    if (useProxy) {
      return `/__proxy?url=${encodeURIComponent(currentUrl)}`;
    }
    return currentUrl;
  };

  const iframeSrc = getIframeSrc();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#0b0f19' }}>
      {/* Navigation Header */}
      <div
        style={{
          height: '46px',
          background: 'rgba(15, 23, 42, 0.92)',
          borderBottom: '1px solid var(--glass-border)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '0 12px'
        }}
      >
        <button
          onClick={handleBack}
          disabled={histIndex <= 0}
          title="Back"
          style={{ background: 'transparent', border: 'none', color: histIndex > 0 ? '#fff' : '#475569', cursor: histIndex > 0 ? 'pointer' : 'default' }}
        >
          <ArrowLeft size={16} />
        </button>
        <button
          onClick={handleForward}
          disabled={histIndex >= history.length - 1}
          title="Forward"
          style={{ background: 'transparent', border: 'none', color: histIndex < history.length - 1 ? '#fff' : '#475569', cursor: histIndex < history.length - 1 ? 'pointer' : 'default' }}
        >
          <ArrowRight size={16} />
        </button>
        <button
          onClick={() => setReloadKey(k => k + 1)}
          title="Reload"
          style={{ background: 'transparent', border: 'none', color: 'var(--text-main)', cursor: 'pointer' }}
        >
          <RotateCw size={15} />
        </button>
        <button
          onClick={() => navigateTo('sis://home')}
          title="Home"
          style={{ background: 'transparent', border: 'none', color: 'var(--text-main)', cursor: 'pointer' }}
        >
          <Home size={15} />
        </button>

        {/* Address Bar */}
        <div style={{ flex: 1, position: 'relative' }}>
          <input
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') navigateTo(urlInput); }}
            placeholder="Enter URL or search DuckDuckGo..."
            style={{
              width: '100%',
              padding: '6px 12px 6px 32px',
              borderRadius: 'var(--radius-full)',
              background: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid var(--glass-border)',
              color: 'var(--text-main)',
              fontSize: '13px',
              outline: 'none',
              fontFamily: 'var(--font-sans)'
            }}
          />
          <Globe size={14} style={{ position: 'absolute', left: 10, top: 8, color: 'var(--accent-color)' }} />
        </div>

        <button
          onClick={() => setUseProxy(p => !p)}
          title="Toggle Proxy Mode (bypasses X-Frame-Options)"
          style={{
            background: useProxy ? 'rgba(16,185,129,0.2)' : 'rgba(255,255,255,0.08)',
            border: `1px solid ${useProxy ? '#10b981' : 'rgba(255,255,255,0.15)'}`,
            color: useProxy ? '#86efac' : '#cbd5e1',
            borderRadius: '6px',
            padding: '4px 8px',
            fontSize: '11px',
            cursor: 'pointer'
          }}
        >
          {useProxy ? 'Proxy ON' : 'Direct'}
        </button>

        {currentUrl !== 'sis://home' && (
          <a
            href={currentUrl}
            target="_blank"
            rel="noreferrer"
            title="Open in Host Tab"
            style={{ color: '#94a3b8', display: 'flex', alignItems: 'center' }}
          >
            <ExternalLink size={15} />
          </a>
        )}
      </div>

      {/* Bookmarks Bar */}
      <div
        style={{
          height: '32px',
          background: 'rgba(15, 23, 42, 0.6)',
          borderBottom: '1px solid var(--glass-border)',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '0 12px',
          fontSize: '12px'
        }}
      >
        <Bookmark size={13} color="var(--text-muted)" />
        {BOOKMARKS.map((bm) => (
          <button
            key={bm.url}
            onClick={() => navigateTo(bm.url)}
            style={{
              background: currentUrl === bm.url ? 'rgba(255,255,255,0.12)' : 'transparent',
              border: 'none',
              borderRadius: '4px',
              padding: '2px 8px',
              color: 'var(--text-main)',
              cursor: 'pointer',
              fontSize: '12px'
            }}
          >
            {bm.name}
          </button>
        ))}
      </div>

      {/* Frame / Start Page Content */}
      <div style={{ flex: 1, position: 'relative', background: currentUrl === 'sis://home' ? '#070b14' : '#ffffff', overflow: 'hidden' }}>
        {currentUrl === 'sis://home' ? (
          <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '20px', padding: '24px', color: '#f8fafc' }}>
            <Globe size={48} color="#38bdf8" />
            <h2 style={{ margin: 0, fontSize: '22px', fontWeight: 700 }}>SIS Safari Web Browser</h2>
            <div style={{ display: 'flex', gap: '8px', width: '100%', maxWidth: '460px' }}>
              <input
                type="text"
                placeholder="Search DuckDuckGo or enter URL (e.g. wikipedia.org)..."
                onKeyDown={(e) => { if (e.key === 'Enter') navigateTo(e.target.value); }}
                style={{ flex: 1, padding: '10px 14px', borderRadius: '10px', background: '#0f172a', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', fontSize: '13px', outline: 'none' }}
              />
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
              {BOOKMARKS.filter(b => b.url !== 'sis://home').map(bm => (
                <button
                  key={bm.url}
                  onClick={() => navigateTo(bm.url)}
                  style={{ padding: '8px 14px', borderRadius: '8px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', color: '#e2e8f0', cursor: 'pointer', fontSize: '12px' }}
                >
                  {bm.name}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <iframe
            key={`${iframeSrc}_${reloadKey}`}
            src={iframeSrc}
            title="Web Browser View"
            style={{ width: '100%', height: '100%', border: 'none' }}
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
          />
        )}
      </div>
    </div>
  );
};

export default BrowserApp;
