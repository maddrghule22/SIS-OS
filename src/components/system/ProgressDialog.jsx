import React from 'react';
import { Dialog } from './Dialog.jsx';
import { Loader2 } from 'lucide-react';

export const ProgressDialog = ({
  isOpen,
  title = 'Processing...',
  operation = 'Working...',
  currentItem,
  progress = null, // null for indeterminate, or number 0-100
  onCancel = null
}) => {
  return (
    <Dialog isOpen={isOpen} onClose={() => {}} title={title} icon={Loader2} width="400px">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Loader2 size={18} color="var(--accent-color)" className="spin" />
          <span style={{ fontSize: '13px', fontWeight: '500' }}>{operation}</span>
        </div>

        {currentItem && (
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {currentItem}
          </div>
        )}

        {/* Progress Bar */}
        <div
          style={{
            width: '100%',
            height: '6px',
            background: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '3px',
            overflow: 'hidden',
            position: 'relative'
          }}
        >
          {progress !== null ? (
            <div
              style={{
                width: `${Math.min(100, Math.max(0, progress))}%`,
                height: '100%',
                background: 'var(--accent-color)',
                transition: 'width 0.2s ease'
              }}
            />
          ) : (
            <div
              style={{
                width: '40%',
                height: '100%',
                background: 'var(--accent-color)',
                position: 'absolute',
                animation: 'slideInRight 1.2s infinite ease-in-out'
              }}
            />
          )}
        </div>

        {onCancel && (
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
            <button
              onClick={onCancel}
              style={{
                padding: '6px 14px',
                borderRadius: 'var(--radius-sm)',
                background: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid var(--glass-border)',
                color: 'var(--text-main)',
                fontSize: '12px',
                cursor: 'pointer'
              }}
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </Dialog>
  );
};

export default ProgressDialog;
