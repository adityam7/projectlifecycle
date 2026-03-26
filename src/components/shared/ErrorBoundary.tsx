

import React from 'react';

interface Props {
  children: React.ReactNode;
  fallbackMessage?: string;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-surface flex flex-col items-center justify-center p-6 text-center">
          <div className="bg-error-container p-8 rounded-lg max-w-lg mb-4">
            <h2 className="text-on-error-container font-display text-2xl mb-2">System Error</h2>
            <p className="text-on-error-container opacity-80 mb-4 font-body">
              {this.props.fallbackMessage || "An unexpected error occurred during execution."}
            </p>
            <div className="bg-surface-container-high text-primary-fixed p-4 rounded text-left text-sm font-mono overflow-auto">
              {this.state.error?.message}
            </div>
          </div>
          <button 
            onClick={() => window.location.reload()} 
            className="btn-primary mt-4"
          >
            Reboot System
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
