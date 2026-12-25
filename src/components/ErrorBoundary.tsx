import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-buttercream text-berry flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white rounded-[2rem] p-10 shadow-xl shadow-berry/10 border border-berry/10 text-center">
            <h1 className="font-display text-3xl mb-4">Something went wrong</h1>
            <p className="font-body text-sm opacity-80 mb-6 leading-relaxed">
              We ran into an unexpected issue loading this view. Please refresh the page to try again.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-berry text-buttercream rounded-full font-display text-sm tracking-widest uppercase hover:bg-berry/90 transition-colors"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
