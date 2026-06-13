'use client';

import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from './icons';

export interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorState({ title = 'A fracture in the stone', message, onRetry }: ErrorStateProps) {
  return (
    <div
      className="stone"
      role="alert"
      style={{
        padding: '2rem 1.5rem',
        textAlign: 'center',
        display: 'grid',
        justifyItems: 'center',
        gap: '0.75rem',
        borderColor: 'rgba(217, 107, 107, 0.35)',
      }}
    >
      <span style={{ color: 'var(--danger)' }}>
        <AlertTriangle size={32} aria-hidden="true" />
      </span>
      <h3 className="display" style={{ fontSize: '1.2rem', letterSpacing: '0.04em' }}>
        {title}
      </h3>
      <p style={{ color: 'var(--muted)', maxWidth: 440, fontSize: '0.92rem' }}>{message}</p>
      {onRetry ? (
        <button className="btn btn-ghost" onClick={onRetry} style={{ marginTop: '0.4rem' }}>
          <RefreshCw size={15} aria-hidden="true" />
          Retry
        </button>
      ) : null}
    </div>
  );
}

interface BoundaryProps {
  children: ReactNode;
  onRetry?: () => void;
}

interface BoundaryState {
  hasError: boolean;
  message: string;
}

export class DataErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  constructor(props: BoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: unknown): BoundaryState {
    return {
      hasError: true,
      message:
        error instanceof Error ? error.message : 'Something failed while rendering this section.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Keep the rest of the page alive; log for diagnostics only.
    console.error('Data section error:', error, info);
  }

  handleRetry = () => {
    this.setState({ hasError: false, message: '' });
    this.props.onRetry?.();
  };

  render() {
    if (this.state.hasError) {
      return (
        <ErrorState
          title="This section could not be rendered"
          message={this.state.message}
          onRetry={this.handleRetry}
        />
      );
    }
    return this.props.children;
  }
}
