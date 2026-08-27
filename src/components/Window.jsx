import React, { useState, useRef, useEffect } from 'react';
import { useOS } from '../context/OSContext';
import * as Icons from 'lucide-react';

export const Window = ({ window: win, children }) => {
  const { focusWindow, closeWindow, minimizeWindow, maximizeWindow, activeWindowId } = useOS();
  const [pos, setPos] = useState({ x: win.x, y: win.y });
  const [size, setSize] = useState({ width: win.width, height: win.height });
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  
  const dragRef = useRef({ startX: 0, startY: 0, initialX: 0, initialY: 0 });
  const resizeRef = useRef({ startX: 0, startY: 0, initialW: 0, initialH: 0 });

  const isActive = activeWindowId === win.id;

  // Icon component lookup
  const IconComponent = Icons[win.icon] || Icons.AppWindow;

  // Header drag handler
  const handleMouseDownHeader = (e) => {
    if (e.target.closest('.window-controls')) return;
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

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (isDragging) {
        const dx = e.clientX - dragRef.current.startX;
        const dy = e.clientY - dragRef.current.startY;
        setPos({
          x: Math.max(0, dragRef.current.initialX + dx),
          y: Math.max(0, dragRef.current.initialY + dy)
        });
      } else if (isResizing) {
        const dx = e.clientX - resizeRef.current.startX;
        const dy = e.clientY - resizeRef.current.startY;
        setSize({
          width: Math.max(320, resizeRef.current.initialW + dx),
          height: Math.max(240, resizeRef.current.initialH + dy)
        });
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setIsResizing(false);
    };

    if (isDragging || isResizing) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, isResizing]);

  const handleMouseDownResize = (e) => {
    e.stopPropagation();
    focusWindow(win.id);
    setIsResizing(true);
    resizeRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      initialW: size.width,
      initialH: size.height
    };
  };

  if (win.minimized) return null;

  return (
    <div
      className={`window-frame ${isActive ? 'active' : ''} ${win.maximized ? 'maximized' : ''}`}
      style={{
        left: win.maximized ? 0 : `${pos.x}px`,
        top: win.maximized ? 0 : `${pos.y}px`,
        width: win.maximized ? '100vw' : `${size.width}px`,
        height: win.maximized ? 'calc(100vh - 56px)' : `${size.height}px`,
        zIndex: win.zIndex
      }}
      onClick={() => focusWindow(win.id)}
    >
      {/* Window Header */}
      <div className="window-header" onMouseDown={handleMouseDownHeader}>
        <div className="window-title">
          <IconComponent size={16} style={{ color: 'var(--accent-color)' }} />
          <span>{win.title}</span>
        </div>
        <div className="window-controls">
          <button
            className="control-btn btn-minimize"
            title="Minimize"
            onClick={(e) => { e.stopPropagation(); minimizeWindow(win.id); }}
          />
          <button
            className="control-btn btn-maximize"
            title={win.maximized ? "Restore" : "Maximize"}
            onClick={(e) => { e.stopPropagation(); maximizeWindow(win.id); }}
          />
          <button
            className="control-btn btn-close"
            title="Close"
            onClick={(e) => { e.stopPropagation(); closeWindow(win.id); }}
          />
        </div>
      </div>

      {/* Window Body */}
      <div className="window-body">
        {children}
      </div>

      {/* Bottom Right Resize Handle */}
      {!win.maximized && (
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            right: 0,
            width: 14,
            height: 14,
            cursor: 'se-resize',
            zIndex: 10
          }}
          onMouseDown={handleMouseDownResize}
        />
      )}
    </div>
  );
};
