import React, { useEffect, useRef, useState } from 'react';
import { Crosshair, Cpu, Monitor, Activity, RefreshCw } from 'lucide-react';

function probeGraphicsDriver() {
  if (typeof document === 'undefined') {
    return { api: 'Headless', vendor: 'N/A', renderer: 'N/A', maxTex: 0 };
  }
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) {
      return { api: '2D Fallback', vendor: 'Software', renderer: 'HTML5 Canvas 2D', maxTex: 0 };
    }
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    return {
      api: typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext ? 'WebGL 2.0' : 'WebGL 1.0',
      vendor: dbg ? gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL) : gl.getParameter(gl.VENDOR),
      renderer: dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER),
      maxTex: gl.getParameter(gl.MAX_TEXTURE_SIZE)
    };
  } catch (_) {
    return { api: 'Error', vendor: 'N/A', renderer: 'Probe failed', maxTex: 0 };
  }
}

function loadJsDosAssets() {
  return new Promise((resolve, reject) => {
    if (window.Dos) {
      resolve(window.Dos);
      return;
    }

    if (!document.getElementById('sis-jsdos-css')) {
      const link = document.createElement('link');
      link.id = 'sis-jsdos-css';
      link.rel = 'stylesheet';
      link.href = '/js-dos/js-dos.css';
      document.head.appendChild(link);
    }

    const existingScript = document.getElementById('sis-jsdos-js');
    if (existingScript) {
      existingScript.addEventListener('load', () => resolve(window.Dos));
      existingScript.addEventListener('error', reject);
      return;
    }

    const script = document.createElement('script');
    script.id = 'sis-jsdos-js';
    script.src = '/js-dos/js-dos.js';
    script.async = true;
    script.onload = () => {
      if (window.Dos) resolve(window.Dos);
      else reject(new Error('window.Dos not initialized'));
    };
    script.onerror = () => reject(new Error('Failed to load /js-dos/js-dos.js'));
    document.body.appendChild(script);
  });
}

export const DoomApp = () => {
  const containerRef = useRef(null);
  const dosInstanceRef = useRef(null);
  const [gpuInfo] = useState(() => probeGraphicsDriver());
  const [fps, setFps] = useState(60);
  const [status, setStatus] = useState('Initializing WebAssembly x86 DOSBox & loading DOOM1.WAD...');
  const [error, setError] = useState(null);
  const [bootKey, setBootKey] = useState(0);

  // Real-time FPS / Frame-Time Monitor for Graphics Driver Testing
  useEffect(() => {
    let frames = 0;
    let lastTime = performance.now();
    let rafId = null;

    const tick = (now) => {
      frames++;
      if (now - lastTime >= 1000) {
        setFps(Math.round((frames * 1000) / (now - lastTime)));
        frames = 0;
        lastTime = now;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Boot Real 1993 DOOM Shareware (DOOM.EXE + DOOM1.WAD) via js-dos WASM
  useEffect(() => {
    let cancelled = false;

    async function startRealDoom() {
      setError(null);
      setStatus('Loading WebAssembly DOSBox & DOOM1.WAD (5.5 MB)...');

      try {
        const Dos = await loadJsDosAssets();
        if (cancelled || !containerRef.current) return;

        containerRef.current.innerHTML = '';
        setStatus('Running DOOM.EXE (id Software 1993 Shareware)');

        const instance = Dos(containerRef.current, {
          url: '/doom.jsdos',
          pathPrefix: '/js-dos/emulators/',
          autoStart: true,
          theme: 'dark',
          noCloud: true,
          noNetworking: true,
          kiosk: false
        });

        dosInstanceRef.current = instance;
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Failed to start DOSBox DOOM');
          setStatus('Boot failed');
        }
      }
    }

    startRealDoom();

    return () => {
      cancelled = true;
      if (dosInstanceRef.current && typeof dosInstanceRef.current.stop === 'function') {
        try {
          dosInstanceRef.current.stop();
        } catch (_) {}
      }
      dosInstanceRef.current = null;
    };
  }, [bootKey]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#05070d', color: '#f3f4f6', fontFamily: 'var(--font-sans, sans-serif)' }}>
      {/* Top Graphics Driver & Emulator Telemetry Header */}
      <div style={{ padding: '8px 14px', background: '#0f172a', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Crosshair size={16} color="#ef4444" />
          <span style={{ fontWeight: 700, fontSize: '13px', color: '#f87171' }}>DOOM (1993) — Real x86 DOSBox WASM</span>
          <span style={{ fontSize: '11px', color: '#94a3b8' }}>| {status}</span>
        </div>

        <button
          onClick={() => setBootKey(k => k + 1)}
          style={{ background: '#dc2626', border: 'none', color: '#fff', padding: '4px 10px', borderRadius: '4px', fontSize: '11px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
        >
          <RefreshCw size={12} /> Reboot DOSBox
        </button>
      </div>

      {/* Host GPU / Graphics Driver Diagnostics Strip */}
      <div style={{ padding: '6px 14px', background: '#020617', borderBottom: '1px solid rgba(0, 242, 254, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11px', fontFamily: 'monospace', gap: '12px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#38bdf8' }}>
          <Monitor size={13} />
          <span>API: <strong>{gpuInfo.api}</strong></span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', maxWidth: '420px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={gpuInfo.renderer}>
          <Cpu size={13} color="#a855f7" />
          <span>GPU Driver: <strong>{gpuInfo.renderer}</strong></span>
        </div>
        <div style={{ color: '#94a3b8' }}>
          MaxTex: <strong>{gpuInfo.maxTex}px</strong>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: fps >= 45 ? '#10b981' : '#f59e0b' }}>
          <Activity size={13} />
          <span>Render: <strong>{fps} FPS</strong></span>
        </div>
      </div>

      {/* Real js-dos Container */}
      <div style={{ flex: 1, position: 'relative', background: '#000', overflow: 'hidden' }}>
        {error ? (
          <div style={{ padding: '32px', textAlign: 'center', color: '#fca5a5' }}>
            <div style={{ fontSize: '15px', fontWeight: 600, marginBottom: '8px' }}>DOSBox Boot Error</div>
            <div style={{ fontSize: '12px', fontFamily: 'monospace' }}>{error}</div>
          </div>
        ) : (
          <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
        )}
      </div>
    </div>
  );
};

export default DoomApp;
