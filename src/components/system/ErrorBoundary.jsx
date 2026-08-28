import React from 'react';
import { AlertTriangle, RotateCcw, X, ChevronDown, ChevronUp } from 'lucide-react';
import { logger } from '../../services/logger.js';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      showDetails: false
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ errorInfo });
    logger.fatal('Application encountered an unexpected error', {
      error: error.message,
      stack: error.stack,
      componentStack: errorInfo?.componentStack
    });
  }

  handleRestart = () => {
    this.setState({ hasError: false, error: null, errorInfo: null, showDetails: false });
    if (this.props.onRestart) {
      this.props.onRestart();
    } else {
      window.location.reload();
    }
  };

  handleClose = () => {
    this.setState({ hasError: false, error: null, errorInfo: null, showDetails: false });
    if (this.props.onClose) {
      this.props.onClose();
    }
  };

  toggleDetails = () => {
    this.setState(prev => ({ showDetails: !prev.showDetails }));
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            padding: '24px',
            background: 'rgba(15, 23, 42, 0.95)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: '12px',
            color: '#f8fafc',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            height: '100%',
            minHeight: '280px',
            fontFamily: 'var(--font-sans, system-ui, sans-serif)',
            gap: '12px'
          }}
        >
          <div
            style={{
              width: 50,
              height: 50,
              borderRadius: '50%',
              background: 'rgba(239, 68, 68, 0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <AlertTriangle size={26} color="#ef4444" />
          </div>

          <h3 style={{ fontSize: '18px', fontWeight: 'bold' }}>Application Error</h3>
          <p style={{ fontSize: '13px', color: '#94a3b8', maxWidth: '420px', lineHeight: 1.4 }}>
            The application encountered an unexpected error. The desktop shell remains operational.
          </p>

          {/* Action Buttons: [Restart] [Close] [Details] */}
          <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
            <button
              onClick={this.handleRestart}
              style={{
                padding: '6px 14px',
                borderRadius: '6px',
                background: '#00f2fe',
                color: '#000',
                fontWeight: '600',
                border: 'none',
                cursor: 'pointer',
                fontSize: '12px',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <RotateCcw size={13} /> Restart
            </button>

            {this.props.onClose && (
              <button
                onClick={this.handleClose}
                style={{
                  padding: '6px 14px',
                  borderRadius: '6px',
                  background: 'rgba(255, 255, 255, 0.1)',
                  color: '#f8fafc',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  cursor: 'pointer',
                  fontSize: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                <X size={13} /> Close
              </button>
            )}

            <button
              onClick={this.toggleDetails}
              style={{
                padding: '6px 14px',
                borderRadius: '6px',
                background: 'transparent',
                color: '#94a3b8',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                cursor: 'pointer',
                fontSize: '12px',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              {this.state.showDetails ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
              {this.state.showDetails ? 'Hide Details' : 'Details'}
            </button>
          </div>

          {/* Collapsible Error Details */}
          {this.state.showDetails && (
            <div
              style={{
                marginTop: '12px',
                background: 'rgba(0, 0, 0, 0.6)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '6px',
                padding: '10px',
                maxWidth: '520px',
                width: '100%',
                maxHeight: '140px',
                overflowY: 'auto',
                fontSize: '11px',
                fontFamily: 'monospace',
                color: '#f87171',
                textAlign: 'left',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-all'
              }}
            >
              {this.state.error?.toString()}
              {this.state.errorInfo?.componentStack}
            </div>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
