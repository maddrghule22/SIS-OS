import React from 'react';
import { useDesktop } from './desktopStore.jsx';

export const SnapPreview = () => {
  const { snapPreview } = useDesktop();

  if (!snapPreview || snapPreview === 'none') return null;

  let style = {
    position: 'fixed',
    zIndex: 99998,
    pointerEvents: 'none',
    background: 'rgba(0, 242, 254, 0.15)',
    border: '2px solid var(--accent-color)',
    borderRadius: '12px',
    boxShadow: '0 0 30px var(--accent-glow)',
    backdropFilter: 'blur(10px)',
    transition: 'all 0.18s cubic-bezier(0.4, 0, 0.2, 1)'
  };

  switch (snapPreview) {
    case 'left':
    case 'left-half':
      style = { ...style, top: 0, left: 0, width: '50vw', height: 'calc(100vh - 54px)' };
      break;
    case 'right':
    case 'right-half':
      style = { ...style, top: 0, left: '50vw', width: '50vw', height: 'calc(100vh - 54px)' };
      break;
    case 'top':
    case 'top-half':
      style = { ...style, top: 0, left: 0, width: '100vw', height: 'calc(50vh - 27px)' };
      break;
    case 'bottom':
    case 'bottom-half':
      style = { ...style, top: 'calc(50vh - 27px)', left: 0, width: '100vw', height: 'calc(50vh - 27px)' };
      break;
    case 'top-left':
      style = { ...style, top: 0, left: 0, width: '50vw', height: 'calc(50vh - 27px)' };
      break;
    case 'top-right':
      style = { ...style, top: 0, left: '50vw', width: '50vw', height: 'calc(50vh - 27px)' };
      break;
    case 'bottom-left':
      style = { ...style, top: 'calc(50vh - 27px)', left: 0, width: '50vw', height: 'calc(50vh - 27px)' };
      break;
    case 'bottom-right':
      style = { ...style, top: 'calc(50vh - 27px)', left: '50vw', width: '50vw', height: 'calc(50vh - 27px)' };
      break;
    default:
      return null;
  }

  return <div style={style} />;
};
