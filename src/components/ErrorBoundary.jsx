import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { logger } from '../services/logger';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ errorInfo });
    logger.fatal('ErrorBoundary caught unhandled application error', {
      error: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack
    });
  }

  handleReload = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999999,
            background: '#070a12',
            color: '#f8fafc',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            fontFamily: 'var(--font-sans)',
            textAlign: 'center'
          }}
        >
          <div
            style={{
              width: 60,
              height: 60,
              borderRadius: '50%',
              background: 'rgba(239, 68, 68, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '16px'
            }}
          >
            <AlertTriangle size={32} color="#ef4444" />
          </div>

          <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '8px' }}>
            System Subsystem Error Recovered
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '13px', maxWidth: '480px', marginBottom: '20px' }}>
            An unexpected error occurred in the current component. SIS OS diagnostic logger has captured this event.
          </p>

          <div
            style={{
              background: 'rgba(0, 0, 0, 0.5)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: 'var(--radius-sm)',
              padding: '12px',
              maxWidth: '560px',
              width: '100%',
              fontSize: '12px',
              fontFamily: 'var(--font-mono)',
              color: '#f87171',
              textAlign: 'left',
              marginBottom: '20px',
              overflowX: 'auto'
            }}
          >
            {this.state.error?.toString()}
          </div>

          <button
            onClick={this.handleReload}
            style={{
              padding: '8px 20px',
              borderRadius: 'var(--radius-full)',
              background: 'var(--accent-color)',
              color: '#000',
              fontWeight: 'bold',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <RotateCcw size={15} /> Restart Desktop Session
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
