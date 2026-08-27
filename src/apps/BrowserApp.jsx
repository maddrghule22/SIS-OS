import React, { useState } from 'react';
import { Globe, ArrowLeft, ArrowRight, RotateCw, Search, Bookmark } from 'lucide-react';

export const BrowserApp = () => {
  const [url, setUrl] = useState('https://wikipedia.org');
  const [currentUrl, setCurrentUrl] = useState('https://wikipedia.org');

  const bookmarks = [
    { name: 'Wikipedia', url: 'https://wikipedia.org' },
    { name: 'DuckDuckGo', url: 'https://html.duckduckgo.com/html/' },
    { name: 'Hacker News', url: 'https://news.ycombinator.com' },
    { name: 'Bing', url: 'https://www.bing.com' }
  ];

  const handleNavigate = (e) => {
    if (e.key === 'Enter' || !e) {
      let target = url;
      if (!target.startsWith('http://') && !target.startsWith('https://')) {
        target = `https://duckduckgo.com/?q=${encodeURIComponent(target)}`;
      }
      setCurrentUrl(target);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#0b0f19' }}>
      {/* Navigation Header */}
      <div
        style={{
          height: '46px',
          background: 'rgba(15, 23, 42, 0.9)',
          borderBottom: '1px solid var(--glass-border)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '0 12px'
        }}
      >
        <button
          style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
        >
          <ArrowLeft size={16} />
        </button>
        <button
          style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
        >
          <ArrowRight size={16} />
        </button>
        <button
          onClick={() => setCurrentUrl(url)}
          style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
        >
          <RotateCw size={15} />
        </button>

        {/* Address Bar */}
        <div style={{ flex: 1, position: 'relative' }}>
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={handleNavigate}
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
      </div>

      {/* Bookmarks Bar */}
      <div
        style={{
          height: '30px',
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
        {bookmarks.map((bm, idx) => (
          <button
            key={idx}
            onClick={() => {
              setUrl(bm.url);
              setCurrentUrl(bm.url);
            }}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-main)',
              cursor: 'pointer',
              fontSize: '12px'
            }}
          >
            {bm.name}
          </button>
        ))}
      </div>

      {/* Frame / Browser Content */}
      <div style={{ flex: 1, position: 'relative', background: '#ffffff' }}>
        <iframe
          src={currentUrl}
          title="Web Browser View"
          style={{ width: '100%', height: '100%', border: 'none' }}
          sandbox="allow-scripts allow-same-origin allow-forms"
        />
      </div>
    </div>
  );
};
