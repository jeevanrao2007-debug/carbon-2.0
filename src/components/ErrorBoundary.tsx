import React, { ReactNode } from "react";

/**
 * Error Boundary Component
 * Catches JavaScript errors anywhere in the child component tree and displays a fallback UI.
 * Helps prevent the entire app from crashing due to an error in a child component.
 *
 * @example
 * ```tsx
 * <ErrorBoundary fallback={<ErrorPage />}>
 *   <YourComponent />
 * </ErrorBoundary>
 * ```
 */

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export default class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Log error details for debugging
    console.error("ErrorBoundary caught an error:", error, errorInfo);

    // Call optional onError callback for external logging/reporting
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
    });
  };

  render() {
    if (this.state.hasError) {
      // Use custom fallback if provided
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default error UI
      return (
        <div
          role="alert"
          aria-live="assertive"
          className="min-h-screen bg-brand-bg flex items-center justify-center p-4"
        >
          <div className="max-w-md w-full glass-premium p-8 rounded-2xl border border-white/10">
            <h1 className="text-2xl font-heading font-bold text-red-400 mb-4">
              🛑 Something went wrong
            </h1>

            <p className="text-gray-300 text-sm mb-6 leading-relaxed">
              An unexpected error occurred while rendering this section. The error has been logged,
              and our team has been notified. Please try refreshing the page or going back to the
              home page.
            </p>

            <details className="mb-6 text-xs text-gray-400">
              <summary className="cursor-pointer font-mono hover:text-gray-300 mb-2">
                Error Details (Click to expand)
              </summary>
              <div className="bg-black/30 p-3 rounded border border-white/5 overflow-auto max-h-40 font-mono text-red-300 break-words">
                <p className="whitespace-pre-wrap">{this.state.error?.toString()}</p>
              </div>
            </details>

            <div className="flex gap-3">
              <button
                onClick={this.handleReset}
                className="flex-1 px-4 py-2 bg-brand-green hover:bg-brand-green/80 text-brand-bg font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Try Again
              </button>
              <button
                onClick={() => window.location.href = "/"}
                className="flex-1 px-4 py-2 bg-white/10 hover:bg-white/20 text-white border border-white/10 font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Go Home
              </button>
            </div>

            <p className="text-[10px] text-gray-500 mt-6 text-center">
              Error ID: {new Date().getTime()}
            </p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
