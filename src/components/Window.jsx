import React, { useState, useRef, useEffect } from 'react';
import { useOS } from '../context/OSContext';
import * as Icons from 'lucide-react';

export const Window = ({ window: win, children }) => {
  const {
    focusWindow,
    closeWindow,
    minimizeWindow,
    maximizeWindow,
    snapWindow,
    activeWindowId
  } = useOS();

  const [pos, setPos] = useState({ x: win.x, y: win.y });
  const [size, setSize] = useState({ width: win.width, height: win.height });
  const [isDragging, setIsDragging] = useState(false);
  const [resizeDir, setResizeDir] = useState(null); // 'se', 'e', 's', 'w', 'n', 'sw', 'ne', 'nw'

  const dragRef = useRef({ startX: 0, startY: 0, initialX: 0, initialY: 0 });
  const resizeRef = useRef({ startX: 0, startY: 0, initialW: 0, initialH: 0, initialX: 0, initialY: 0 });

  const isActive = activeWindowId === win.id;
  const IconComponent = Icons[win.icon] || Icons.AppWindow;

  // Header Dragging
  const handleMouseDownHeader = (e) => {
    if (e.target.closest('.window-controls') || e.target.closest('.window-header-actions')) return;
    focusWindow(win.id);
    if (win.maximized) return;

    setIsDragging(true);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      initialX: pos.x,
      initialY: pos.y
    };
  };

  // Header Double Click Maximize/Restore
  const handleHeaderDoubleClick = () => {
    maximizeWindow(win.id);
  };

  // Drag & Resize Mouse Move Listeners
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (isDragging) {
        const dx = e.clientX - dragRef.current.startX;
        const dy = e.clientY - dragRef.current.startY;
        
        const newX = Math.max(-win.width + 100, Math.min(window.innerWidth - 100, dragRef.current.initialX + dx));
        const newY = Math.max(0, Math.min(window.innerHeight - 80, dragRef.current.initialY + dy));
        
        setPos({ x: newX, y: newY });
      } else if (resizeDir) {
        const dx = e.clientX - resizeRef.current.startX;
        const dy = e.clientY - resizeRef.current.startY;
        const minW = win.minWidth || 340;
        const minH = win.minHeight || 240;

        if (resizeDir.includes('e')) {
          setSize(prev => ({ ...prev, width: Math.max(minW, resizeRef.current.initialW + dx) }));
        }
        if (resizeDir.includes('s')) {
          setSize(prev => ({ ...prev, height: Math.max(minH, resizeRef.current.initialH + dy) }));
        }
        if (resizeDir.includes('w')) {
          const newW = Math.max(minW, resizeRef.current.initialW - dx);
          if (newW !== minW) {
            setSize(prev => ({ ...prev, width: newW }));
            setPos(prev => ({ ...prev, x: resizeRef.current.initialX + dx }));
          }
        }
        if (resizeDir.includes('n')) {
          const newH = Math.max(minH, resizeRef.current.initialH - dy);
          if (newH !== minH) {
            setSize(prev => ({ ...prev, height: newH }));
            setPos(prev => ({ ...prev, y: resizeRef.current.initialY + dy }));
          }
        }
      }
    };

    const handleMouseUp = (e) => {
      if (isDragging) {
        setIsDragging(false);
        // Window Edge Snapping Check on release
        if (e.clientX <= 10) snapWindow(win.id, 'left');
        else if (e.clientX >= window.innerWidth - 10) snapWindow(win.id, 'right');
        else if (e.clientY <= 10) snapWindow(win.id, 'top');
      }
      if (resizeDir) {
        setResizeDir(null);
      }
    };

    if (isDragging || resizeDir) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, resizeDir, win.id, win.width, win.minWidth, win.minHeight, snapWindow]);

  const startResize = (e, dir) => {
    e.stopPropagation();
    focusWindow(win.id);
    if (win.maximized) return;

    setResizeDir(dir);
    resizeRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      initialW: size.width,
      initialH: size.height,
      initialX: pos.x,
      initialY: pos.y
    };
  };

  if (win.minimized) return null;

  // Calculate snap bounds if snapped
  const getWindowStyle = () => {
    if (win.maximized) {
      return {
        top: 0,
        left: 0,
        width: '100vw',
        height: 'calc(100vh - 54px)',
        borderRadius: 0,
        zIndex: win.zIndex
      };
    }

    if (win.snapState === 'left') {
      return {
        top: 0,
        left: 0,
        width: '50vw',
        height: 'calc(100vh - 54px)',
        borderRadius: 0,
        zIndex: win.zIndex
      };
    }

    if (win.snapState === 'right') {
      return {
        top: 0,
        left: '50vw',
        width: '50vw',
        height: 'calc(100vh - 54px)',
        borderRadius: 0,
        zIndex: win.zIndex
      };
    }

    return {
      left: `${pos.x}px`,
      top: `${pos.y}px`,
      width: `${size.width}px`,
      height: `${size.height}px`,
      zIndex: win.zIndex
    };
  };

  return (
    <div
      className={`window-frame ${isActive ? 'active' : ''} ${win.maximized || win.snapState !== 'none' ? 'maximized' : ''}`}
      style={getWindowStyle()}
      onClick={() => focusWindow(win.id)}
    >
      {/* Window Header */}
      <div
        className="window-header"
        onMouseDown={handleMouseDownHeader}
        onDoubleClick={handleHeaderDoubleClick}
      >
        <div className="window-title">
          <IconComponent size={16} style={{ color: 'var(--accent-color)' }} />
          <span>{win.title}</span>
        </div>

        <div className="window-controls">
          <button
            className="control-btn btn-minimize"
            title="Minimize"
            aria-label="Minimize Window"
            onClick={(e) => { e.stopPropagation(); minimizeWindow(win.id); }}
          />
          <button
            className="control-btn btn-maximize"
            title={win.maximized ? 'Restore' : 'Maximize'}
            aria-label="Maximize Window"
            onClick={(e) => { e.stopPropagation(); maximizeWindow(win.id); }}
          />
          <button
            className="control-btn btn-close"
            title="Close"
            aria-label="Close Window"
            onClick={(e) => { e.stopPropagation(); closeWindow(win.id); }}
          />
        </div>
      </div>

      {/* Window Body */}
      <div className="window-body">
        {children}
      </div>

      {/* 8-Directional Resize Handles */}
      {!win.maximized && win.snapState === 'none' && (
        <>
          <div className="resize-handle handle-e" onMouseDown={(e) => startResize(e, 'e')} />
          <div className="resize-handle handle-s" onMouseDown={(e) => startResize(e, 's')} />
          <div className="resize-handle handle-w" onMouseDown={(e) => startResize(e, 'w')} />
          <div className="resize-handle handle-n" onMouseDown={(e) => startResize(e, 'n')} />
          <div className="resize-handle handle-se" onMouseDown={(e) => startResize(e, 'se')} />
          <div className="resize-handle handle-sw" onMouseDown={(e) => startResize(e, 'sw')} />
          <div className="resize-handle handle-ne" onMouseDown={(e) => startResize(e, 'ne')} />
          <div className="resize-handle handle-nw" onMouseDown={(e) => startResize(e, 'nw')} />
        </>
      )}
    </div>
  );
};
