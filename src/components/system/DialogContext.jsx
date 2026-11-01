import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { ConfirmDialog } from './ConfirmDialog.jsx';
import { AlertDialog } from './AlertDialog.jsx';
import { InputDialog } from './InputDialog.jsx';
import { ErrorDialog } from './ErrorDialog.jsx';
import { ProgressDialog } from './ProgressDialog.jsx';

const DialogContext = createContext(null);

let globalDialogHandler = null;

export const systemDialog = {
  confirm: (options) => globalDialogHandler ? globalDialogHandler.confirm(options) : Promise.resolve(window.confirm(options?.message || '')),
  alert: (options) => globalDialogHandler ? globalDialogHandler.alert(options) : Promise.resolve(window.alert(options?.message || '')),
  prompt: (options) => globalDialogHandler ? globalDialogHandler.prompt(options) : Promise.resolve(window.prompt(options?.message || '', options?.defaultValue || '')),
  error: (options) => globalDialogHandler ? globalDialogHandler.error(options) : Promise.resolve(window.alert(options?.message || 'Error'))
};

export const DialogProvider = ({ children }) => {
  const [confirmState, setConfirmState] = useState({ isOpen: false });
  const [alertState, setAlertState] = useState({ isOpen: false });
  const [promptState, setPromptState] = useState({ isOpen: false });
  const [errorState, setErrorState] = useState({ isOpen: false });
  const [progressState, setProgressState] = useState({ isOpen: false });

  const confirmResolver = useRef(null);
  const alertResolver = useRef(null);
  const promptResolver = useRef(null);
  const errorResolver = useRef(null);

  const confirm = useCallback((options) => {
    return new Promise((resolve) => {
      confirmResolver.current = resolve;
      setConfirmState({
        isOpen: true,
        title: options.title || 'Confirm Action',
        message: options.message || 'Are you sure you want to proceed?',
        confirmLabel: options.confirmLabel || 'Confirm',
        cancelLabel: options.cancelLabel || 'Cancel',
        danger: !!options.danger
      });
    });
  }, []);

  const handleConfirmClose = (result = false) => {
    setConfirmState(prev => ({ ...prev, isOpen: false }));
    if (confirmResolver.current) {
      confirmResolver.current(result);
      confirmResolver.current = null;
    }
  };

  const alert = useCallback((options) => {
    return new Promise((resolve) => {
      alertResolver.current = resolve;
      const opts = typeof options === 'string' ? { message: options } : options;
      setAlertState({
        isOpen: true,
        title: opts.title || 'Information',
        message: opts.message || '',
        confirmLabel: opts.confirmLabel || 'OK'
      });
    });
  }, []);

  const handleAlertClose = () => {
    setAlertState(prev => ({ ...prev, isOpen: false }));
    if (alertResolver.current) {
      alertResolver.current();
      alertResolver.current = null;
    }
  };

  const prompt = useCallback((options) => {
    return new Promise((resolve) => {
      promptResolver.current = resolve;
      const opts = typeof options === 'string' ? { message: options } : options;
      setPromptState({
        isOpen: true,
        title: opts.title || 'Input Required',
        message: opts.message || '',
        defaultValue: opts.defaultValue || '',
        placeholder: opts.placeholder || '',
        confirmLabel: opts.confirmLabel || 'Submit',
        cancelLabel: opts.cancelLabel || 'Cancel'
      });
    });
  }, []);

  const handlePromptSubmit = (val) => {
    setPromptState(prev => ({ ...prev, isOpen: false }));
    if (promptResolver.current) {
      promptResolver.current(val);
      promptResolver.current = null;
    }
  };

  const handlePromptClose = () => {
    setPromptState(prev => ({ ...prev, isOpen: false }));
    if (promptResolver.current) {
      promptResolver.current(null);
      promptResolver.current = null;
    }
  };

  const error = useCallback((options) => {
    return new Promise((resolve) => {
      errorResolver.current = resolve;
      const opts = typeof options === 'string' ? { message: options } : options;
      setErrorState({
        isOpen: true,
        title: opts.title || 'System Error',
        message: opts.message || 'An unexpected error occurred.',
        details: opts.details || null
      });
    });
  }, []);

  const handleErrorClose = () => {
    setErrorState(prev => ({ ...prev, isOpen: false }));
    if (errorResolver.current) {
      errorResolver.current();
      errorResolver.current = null;
    }
  };

  const showProgress = useCallback((options) => {
    setProgressState({
      isOpen: true,
      title: options.title || 'Processing...',
      operation: options.operation || 'Working...',
      currentItem: options.currentItem || null,
      progress: options.progress !== undefined ? options.progress : null,
      onCancel: options.onCancel || null
    });

    return {
      update: (newOpts) => setProgressState(prev => ({ ...prev, ...newOpts })),
      close: () => setProgressState(prev => ({ ...prev, isOpen: false }))
    };
  }, []);

  const handler = {
    confirm,
    alert,
    prompt,
    error,
    showProgress
  };

  globalDialogHandler = handler;

  return (
    <DialogContext.Provider value={handler}>
      {children}

      <ConfirmDialog
        isOpen={confirmState.isOpen}
        title={confirmState.title}
        message={confirmState.message}
        confirmLabel={confirmState.confirmLabel}
        cancelLabel={confirmState.cancelLabel}
        danger={confirmState.danger}
        onConfirm={() => handleConfirmClose(true)}
        onClose={() => handleConfirmClose(false)}
      />

      <AlertDialog
        isOpen={alertState.isOpen}
        title={alertState.title}
        message={alertState.message}
        confirmLabel={alertState.confirmLabel}
        onClose={handleAlertClose}
      />

      <InputDialog
        isOpen={promptState.isOpen}
        title={promptState.title}
        message={promptState.message}
        defaultValue={promptState.defaultValue}
        placeholder={promptState.placeholder}
        confirmLabel={promptState.confirmLabel}
        cancelLabel={promptState.cancelLabel}
        onSubmit={handlePromptSubmit}
        onClose={handlePromptClose}
      />

      <ErrorDialog
        isOpen={errorState.isOpen}
        title={errorState.title}
        message={errorState.message}
        details={errorState.details}
        onClose={handleErrorClose}
      />

      <ProgressDialog
        isOpen={progressState.isOpen}
        title={progressState.title}
        operation={progressState.operation}
        currentItem={progressState.currentItem}
        progress={progressState.progress}
        onCancel={progressState.onCancel}
      />
    </DialogContext.Provider>
  );
};

export const useSystemDialog = () => {
  const ctx = useContext(DialogContext);
  if (!ctx) {
    return systemDialog;
  }
  return ctx;
};

export default DialogProvider;
