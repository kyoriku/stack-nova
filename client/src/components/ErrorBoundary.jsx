import { Component } from 'react';

export class ErrorBoundary extends Component {
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('Error caught by boundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex items-center justify-center min-h-[calc(100vh-16rem)] p-4">
          <div className="card max-w-md w-full p-6 text-center">
            <h2 className="section-title mb-2">Something went wrong</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Try refreshing the page.
            </p>
            <button onClick={() => window.location.reload()} className="btn btn-primary">
              Refresh page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}