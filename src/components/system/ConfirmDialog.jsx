import React from 'react';
import { Dialog } from './Dialog.jsx';
import { AlertTriangle, HelpCircle } from 'lucide-react';

export const ConfirmDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirmation',
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  danger = false
}) => {
  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      icon={danger ? AlertTriangle : HelpCircle}
      width="400px"
    >
      <div style={{ marginBottom: '20px' }}>
        <p style={{ color: 'var(--text-main)', fontSize: '13px' }}>{message}</p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
        <button
          onClick={onClose}
          style={{
            padding: '8px 16px',
            borderRadius: 'var(--radius-sm)',
            background: 'rgba(255, 255, 255, 0.08)',
            border: '1px solid var(--glass-border)',
            color: 'var(--text-main)',
            fontSize: '12px',
            cursor: 'pointer'
          }}
        >
          {cancelLabel}
        </button>
        <button
          onClick={() => {
            onConfirm();
            onClose();
          }}
          autoFocus
          style={{
            padding: '8px 18px',
            borderRadius: 'var(--radius-sm)',
            background: danger ? '#ef4444' : 'var(--accent-color)',
            border: 'none',
            color: danger ? '#ffffff' : '#070a12',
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

export default ConfirmDialog;
