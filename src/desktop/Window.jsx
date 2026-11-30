import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useDesktop } from './desktopStore.jsx';
import { Minus, Square, Copy, X, Move, Maximize2 } from 'lucide-react';

export const Window = ({ window: win, children }) => {
  const {
    focusWindow,
    closeWindow,
    minimizeWindow,
    maximizeWindow,
    moveWindow,
    resizeWindow,
    snapWindow,
    setSnapPreview,
    handleContextMenu
  } = useDesktop();

  const [isDragging, setIsDragging] = useState(false);
  const [resizeDir, setResizeDir] = useState(null);
  const [titleMenu, setTitleMenu] = useState(null);

  const dragStartRef = useRef({ mouseX: 0, mouseY: 0, winX: 0, winY: 0 });
  const resizeStartRef = useRef({ mouseX: 0, mouseY: 0, winX: 0, winY: 0, width: 0, height: 0 });
  const rafRef = useRef(null);

  // ----------------------------------------------------
  // DRAG LOGIC
  // ----------------------------------------------------
  const handleTitlePointerDown = (e) => {
    if (e.button !== 0 || win.maximized || win.snapState !== 'none') return;
    focusWindow(win.id);
    setIsDragging(true);
    dragStartRef.current = {
      mouseX: e.clientX,
      mouseY: e.clientY,
      winX: win.x,
      winY: win.y
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleTitlePointerMove = (e) => {
    if (!isDragging) return;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    rafRef.current = requestAnimationFrame(() => {
      const deltaX = e.clientX - dragStartRef.current.mouseX;
      const deltaY = e.clientY - dragStartRef.current.mouseY;
      const newX = dragStartRef.current.winX + deltaX;
      const newY = dragStartRef.current.winY + deltaY;
      moveWindow(win.id, newX, newY);

      // Edge Snapping Preview Check
      const edgeThreshold = 25;
      const cornerThreshold = 45;
      const screenW = window.innerWidth;
      const screenH = window.innerHeight;

      if (e.clientX < cornerThreshold && e.clientY < cornerThreshold) {
        setSnapPreview('top-left');
      } else if (e.clientX > screenW - cornerThreshold && e.clientY < cornerThreshold) {
        setSnapPreview('top-right');
      } else if (e.clientX < cornerThreshold && e.clientY > screenH - cornerThreshold - 54) {
        setSnapPreview('bottom-left');
      } else if (e.clientX > screenW - cornerThreshold && e.clientY > screenH - cornerThreshold - 54) {
        setSnapPreview('bottom-right');
      } else if (e.clientX < edgeThreshold) {
        setSnapPreview('left-half');
      } else if (e.clientX > screenW - edgeThreshold) {
        setSnapPreview('right-half');
      } else if (e.clientY < edgeThreshold) {
        setSnapPreview('top-half');
      } else {
        setSnapPreview(null);
      }
    });
  };

  const handleTitlePointerUp = (e) => {
    if (!isDragging) return;
    setIsDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch (_) {}

    // Apply snap if pointer released in edge zone
    const edgeThreshold = 25;
    const cornerThreshold = 45;
    const screenW = window.innerWidth;
    const screenH = window.innerHeight;

    if (e.clientX < cornerThreshold && e.clientY < cornerThreshold) {
      snapWindow(win.id, 'top-left');
    } else if (e.clientX > screenW - cornerThreshold && e.clientY < cornerThreshold) {
      snapWindow(win.id, 'top-right');
    } else if (e.clientX < cornerThreshold && e.clientY > screenH - cornerThreshold - 54) {
      snapWindow(win.id, 'bottom-left');
    } else if (e.clientX > screenW - cornerThreshold && e.clientY > screenH - cornerThreshold - 54) {
      snapWindow(win.id, 'bottom-right');
    } else if (e.clientX < edgeThreshold) {
      snapWindow(win.id, 'left-half');
    } else if (e.clientX > screenW - edgeThreshold) {
      snapWindow(win.id, 'right-half');
    } else if (e.clientY < edgeThreshold) {
      snapWindow(win.id, 'top-half');
    }
    setSnapPreview(null);
  };

  // ----------------------------------------------------
  // RESIZE LOGIC
  // ----------------------------------------------------
  const handleResizePointerDown = (e, dir) => {
    if (e.button !== 0 || win.maximized || win.snapState !== 'none') return;
    e.stopPropagation();
    focusWindow(win.id);
    setResizeDir(dir);
    resizeStartRef.current = {
      mouseX: e.clientX,
      mouseY: e.clientY,
      winX: win.x,
      winY: win.y,
      width: win.width,
      height: win.height
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleResizePointerMove = (e) => {
    if (!resizeDir) return;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    rafRef.current = requestAnimationFrame(() => {
      const deltaX = e.clientX - resizeStartRef.current.mouseX;
      const deltaY = e.clientY - resizeStartRef.current.mouseY;
      const { winX, winY, width, height } = resizeStartRef.current;

      let newW = width;
      let newH = height;
      let newX = winX;
      let newY = winY;

      if (resizeDir.includes('e')) newW = width + deltaX;
      if (resizeDir.includes('s')) newH = height + deltaY;
      if (resizeDir.includes('w')) {
        newW = width - deltaX;
        newX = winX + deltaX;
      }
      if (resizeDir.includes('n')) {
        newH = height - deltaY;
        newY = winY + deltaY;
      }

      resizeWindow(win.id, newW, newH, newX, newY);
    });
  };

  const handleResizePointerUp = (e) => {
    if (!resizeDir) return;
    setResizeDir(null);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch (_) {}
  };

  // Titlebar Right-Click Context Menu
  const handleTitleContextMenu = (e) => {
    e.preventDefault();
    e.stopPropagation();
    handleContextMenu(e, [
      { label: win.maximized ? 'Restore' : 'Maximize', icon: 'Maximize2', action: () => maximizeWindow(win.id) },
      { label: 'Minimize', icon: 'Minus', action: () => minimizeWindow(win.id) },
      { label: 'Snap Left', icon: 'Square', action: () => snapWindow(win.id, 'left-half') },
      { label: 'Snap Right', icon: 'Square', action: () => snapWindow(win.id, 'right-half') },
      { divider: true },
      { label: 'Close', icon: 'X', action: () => closeWindow(win.id), danger: true }
    ]);
  };

  // ----------------------------------------------------
  // GEOMETRY CALCULATION
  // ----------------------------------------------------
  let style = {
    position: 'absolute',
    zIndex: win.zIndex,
    display: win.minimized ? 'none' : 'flex',
    flexDirection: 'column',
    transition: isDragging || resizeDir ? 'none' : 'all 0.18s cubic-bezier(0.4, 0, 0.2, 1)'
  };

  if (win.maximized) {
    style = {
      ...style,
      top: 28,
      left: 0,
      width: '100vw',
      height: 'calc(100vh - 28px - 74px)',
      borderRadius: 10
    };
  } else if (win.snapState !== 'none') {
    switch (win.snapState) {
      case 'left-half':
        style = { ...style, top: 28, left: 0, width: '50vw', height: 'calc(100vh - 28px - 74px)', borderRadius: 10 };
        break;
      case 'right-half':
        style = { ...style, top: 28, left: '50vw', width: '50vw', height: 'calc(100vh - 28px - 74px)', borderRadius: 10 };
        break;
      case 'top-half':
        style = { ...style, top: 28, left: 0, width: '100vw', height: 'calc(50vh - 14px - 37px)', borderRadius: 10 };
        break;
      case 'bottom-half':
        style = { ...style, top: 'calc(50vh + 14px - 37px)', left: 0, width: '100vw', height: 'calc(50vh - 14px - 37px)', borderRadius: 10 };
        break;
      case 'top-left':
        style = { ...style, top: 28, left: 0, width: '50vw', height: 'calc(50vh - 14px - 37px)', borderRadius: 10 };
        break;
      case 'top-right':
        style = { ...style, top: 28, left: '50vw', width: '50vw', height: 'calc(50vh - 14px - 37px)', borderRadius: 10 };
        break;
      case 'bottom-left':
        style = { ...style, top: 'calc(50vh + 14px - 37px)', left: 0, width: '50vw', height: 'calc(50vh - 14px - 37px)', borderRadius: 10 };
        break;
      case 'bottom-right':
        style = { ...style, top: 'calc(50vh + 14px - 37px)', left: '50vw', width: '50vw', height: 'calc(50vh - 14px - 37px)', borderRadius: 10 };
        break;
      default:
        style = { ...style, top: win.y, left: win.x, width: win.width, height: win.height };
    }
  } else {
    style = { ...style, top: Math.max(28, win.y), left: win.x, width: win.width, height: win.height };
  }

  return (
    <div
      className={`window-frame ${win.focused ? 'active' : ''}`}
      style={style}
      onMouseDown={() => focusWindow(win.id)}
      role="region"
      aria-label={`${win.title} Window`}
    >
      {/* macOS Window Header Bar (Traffic Lights Left + Centered Title) */}
      <div
        className="window-header"
        onPointerDown={handleTitlePointerDown}
        onPointerMove={handleTitlePointerMove}
        onPointerUp={handleTitlePointerUp}
        onDoubleClick={() => maximizeWindow(win.id)}
        onContextMenu={handleTitleContextMenu}
      >
        {/* macOS Traffic Lights */}
        <div className="window-controls" onPointerDown={(e) => e.stopPropagation()}>
          <button
            className="control-btn btn-close"
            onClick={() => closeWindow(win.id)}
            aria-label="Close Window"
            title="Close"
          >
            <X size={8} color="rgba(0,0,0,0.75)" strokeWidth={3} />
          </button>
          <button
            className="control-btn btn-minimize"
            onClick={() => minimizeWindow(win.id)}
            aria-label="Minimize Window"
            title="Minimize"
          >
            <Minus size={8} color="rgba(0,0,0,0.75)" strokeWidth={3} />
          </button>
          <button
            className="control-btn btn-maximize"
            onClick={() => maximizeWindow(win.id)}
            aria-label={win.maximized ? 'Restore Window' : 'Maximize Window'}
            title={win.maximized ? 'Restore' : 'Zoom'}
          >
            {win.maximized ? <Copy size={7} color="rgba(0,0,0,0.75)" strokeWidth={3} /> : <Maximize2 size={7} color="rgba(0,0,0,0.75)" strokeWidth={3} />}
          </button>
        </div>

        <div className="window-title" style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', pointerEvents: 'none' }}>
          <span>{win.title}</span>
        </div>

        <div style={{ width: '54px' }} />
      </div>

      {/* Window Body Container */}
      <div className="window-body">
        {children}
      </div>

      {/* 8-Directional Resize Handles */}
      {!win.maximized && win.snapState === 'none' && (
        <>
          <div className="resize-handle handle-n" onPointerDown={(e) => handleResizePointerDown(e, 'n')} onPointerMove={handleResizePointerMove} onPointerUp={handleResizePointerUp} />
          <div className="resize-handle handle-s" onPointerDown={(e) => handleResizePointerDown(e, 's')} onPointerMove={handleResizePointerMove} onPointerUp={handleResizePointerUp} />
          <div className="resize-handle handle-e" onPointerDown={(e) => handleResizePointerDown(e, 'e')} onPointerMove={handleResizePointerMove} onPointerUp={handleResizePointerUp} />
          <div className="resize-handle handle-w" onPointerDown={(e) => handleResizePointerDown(e, 'w')} onPointerMove={handleResizePointerMove} onPointerUp={handleResizePointerUp} />
          <div className="resize-handle handle-ne" onPointerDown={(e) => handleResizePointerDown(e, 'ne')} onPointerMove={handleResizePointerMove} onPointerUp={handleResizePointerUp} />
          <div className="resize-handle handle-nw" onPointerDown={(e) => handleResizePointerDown(e, 'nw')} onPointerMove={handleResizePointerMove} onPointerUp={handleResizePointerUp} />
          <div className="resize-handle handle-se" onPointerDown={(e) => handleResizePointerDown(e, 'se')} onPointerMove={handleResizePointerMove} onPointerUp={handleResizePointerUp} />
          <div className="resize-handle handle-sw" onPointerDown={(e) => handleResizePointerDown(e, 'sw')} onPointerMove={handleResizePointerMove} onPointerUp={handleResizePointerUp} />
        </>
      )}
    </div>
  );
};
