import { Component } from 'react';
import { ErrorState } from './EmptyState';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="gov-container py-16">
          <ErrorState
            title="Application Error"
            description={this.state.error?.message || 'An unexpected error occurred while rendering this page.'}
            retryLabel="Reload Page"
            onRetry={() => window.location.reload()}
          />
        </div>
      );
    }
    return this.props.children;
  }
}
