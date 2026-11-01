import React, { useState } from 'react';
import { Dialog } from './Dialog.jsx';
import { Edit3 } from 'lucide-react';

export const InputDialog = ({
  isOpen,
  onClose,
  onSubmit,
  title = 'Input Required',
  message,
  defaultValue = '',
  placeholder = '',
  confirmLabel = 'Submit',
  cancelLabel = 'Cancel'
}) => {
  const [val, setVal] = useState(defaultValue);

  // Sync default value when opening
  React.useEffect(() => {
    if (isOpen) setVal(defaultValue);
  }, [isOpen, defaultValue]);

  const handleSubmit = (e) => {
    e?.preventDefault();
    onSubmit(val);
    onClose();
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title={title} icon={Edit3} width="400px">
      <form onSubmit={handleSubmit}>
        {message && (
          <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '12px' }}>
            {message}
          </p>
        )}
        <input
          type="text"
          value={val}
          onChange={(e) => setVal(e.target.value)}
          placeholder={placeholder}
          autoFocus
          style={{
            width: '100%',
            padding: '10px 12px',
            borderRadius: 'var(--radius-sm)',
            background: 'rgba(255, 255, 255, 0.08)',
            border: '1px solid var(--glass-border)',
            color: 'var(--text-main)',
            fontSize: '13px',
            outline: 'none',
            marginBottom: '18px'
          }}
        />

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          <button
            type="button"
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
            type="submit"
            style={{
              padding: '8px 18px',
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
      </form>
    </Dialog>
  );
};

export default InputDialog;
