import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught application error:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      let friendlyMessage = this.state.errorMessage;
      try {
        const parsed = JSON.parse(this.state.errorMessage);
        if (parsed && parsed.error) {
          friendlyMessage = `Database access notice (${parsed.operationType || 'operation'} on ${parsed.path || 'record'}): ${parsed.error}`;
        }
      } catch {
        // Use raw message
      }

      return (
        <div className="min-h-screen bg-[#F7FAFC] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#E2ECF3] rounded-xl p-8 text-center shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-[#EEF6FB] text-[#0B74C4] flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h2 className="font-display text-xl font-semibold text-[#0F2942] mb-2">
              Something interrupted your session
            </h2>
            <p className="text-sm text-[#3E566E] mb-6 leading-relaxed break-words">
              {friendlyMessage}
            </p>
            <button
              onClick={this.handleReset}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0B74C4] text-white text-sm font-medium rounded-lg hover:bg-[#095FA3] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reload MediCare Plus
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
