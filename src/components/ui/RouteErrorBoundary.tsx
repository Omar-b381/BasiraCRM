import React from 'react';
import ErrorState from './ErrorState';

interface Props {
  children: React.ReactNode;
  resetKey?: string;
}

interface State {
  error: Error | null;
}

// Catches a render error inside one route so the shell, the sidebar and the
// navigation stay usable; the rest of the app does not go blank with it.
export default class RouteErrorBoundary extends React.Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidUpdate(prev: Props) {
    if (prev.resetKey !== this.props.resetKey && this.state.error) {
      this.setState({ error: null });
    }
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[route]', error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="p-6">
          <ErrorState
            title="هذه الشاشة تعذّرت"
            description={this.state.error.message || 'حدث خطأ أثناء العرض. بقية التطبيق تعمل.'}
            onRetry={() => this.setState({ error: null })}
            retryLabel="أعد المحاولة"
          />
        </div>
      );
    }
    return this.props.children;
  }
}
