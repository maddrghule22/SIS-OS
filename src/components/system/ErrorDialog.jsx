import React from 'react';
import { Dialog } from './Dialog.jsx';
import { AlertCircle } from 'lucide-react';

export const ErrorDialog = ({
  isOpen,
  onClose,
  title = 'System Error',
  message,
  details
}) => {
  return (
    <Dialog isOpen={isOpen} onClose={onClose} title={title} icon={AlertCircle} width="420px">
      <div style={{ marginBottom: '16px' }}>
        <p style={{ color: '#ef4444', fontSize: '13px', fontWeight: '500', marginBottom: '8px' }}>
          {message}
        </p>
        {details && (
          <pre
            style={{
              padding: '10px',
              borderRadius: 'var(--radius-sm)',
              background: 'rgba(0, 0, 0, 0.4)',
              border: '1px solid var(--glass-border)',
              color: 'var(--text-muted)',
              fontSize: '11px',
              maxHeight: '120px',
              overflowY: 'auto',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-all'
            }}
          >
            {details}
          </pre>
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button
          onClick={onClose}
          autoFocus
          style={{
            padding: '8px 20px',
            borderRadius: 'var(--radius-sm)',
            background: 'rgba(255, 255, 255, 0.1)',
            border: '1px solid var(--glass-border)',
            color: 'var(--text-main)',
            fontSize: '12px',
            cursor: 'pointer'
          }}
        >
          Dismiss
        </button>
      </div>
    </Dialog>
  );
};

export default ErrorDialog;
