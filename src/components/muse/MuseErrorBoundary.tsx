import React from 'react';
import { MuseStateNotice } from './MuseStateNotice';

interface MuseErrorBoundaryProps {
  children: React.ReactNode;
  scopeLabel?: string;
  onReset?: () => void;
}

interface MuseErrorBoundaryState {
  hasError: boolean;
  errorMessage: string | null;
}

export class MuseErrorBoundary extends React.Component<
  MuseErrorBoundaryProps,
  MuseErrorBoundaryState
> {
  constructor(props: MuseErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: null };
  }

  static getDerivedStateFromError(error: Error): MuseErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error('[MuseErrorBoundary]', error, info.componentStack);
    }
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: null });
    this.props.onReset?.();
  };

  render() {
    if (this.state.hasError) {
      const label = this.props.scopeLabel ? ` in ${this.props.scopeLabel}` : '';
      return (
        <div className="p-4 sm:p-6 max-w-[760px] mx-auto w-full">
          <MuseStateNotice
            kind="error"
            title={`Something went wrong${label}`}
            description="This view encountered an unexpected error. Your session state in other workspaces has been preserved."
            actionLabel="Try again"
            onAction={this.handleReset}
          />
        </div>
      );
    }
    return this.props.children;
  }
}
