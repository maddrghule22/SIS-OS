import React from 'react';
import { Dialog } from './Dialog.jsx';
import { Info } from 'lucide-react';

export const AlertDialog = ({
  isOpen,
  onClose,
  title = 'Information',
  message,
  confirmLabel = 'OK'
}) => {
  return (
    <Dialog isOpen={isOpen} onClose={onClose} title={title} icon={Info} width="380px">
      <div style={{ marginBottom: '20px' }}>
        <p style={{ color: 'var(--text-main)', fontSize: '13px', lineHeight: '1.5' }}>{message}</p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button
          onClick={onClose}
          autoFocus
          style={{
            padding: '8px 20px',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--accent-color)',
            border: 'none',
            color: '#070a12',
            fontWeight: '600',
            fontSize: '12px',
            cursor: 'pointer'
          }}
        >
          {confirmLabel}
        </button>
      </div>
    </Dialog>
  );
};

export default AlertDialog;
