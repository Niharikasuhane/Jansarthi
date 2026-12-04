import { Component } from 'react';
import { Link } from 'react-router-dom';

/**
 * Global React Error Boundary ensuring runtime rendering errors show a recoverable
 * fallback with Retry and Home navigation instead of a blank white page.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error, info) {
    console.error('JanSarthi UI ErrorBoundary caught:', error, info);
  }

  handleRetry = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="max-w-xl mx-auto my-16 px-4">
          <div className="bg-white border border-red-200 rounded-2xl p-8 text-center shadow-card space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto">
              <span className="material-symbols-outlined text-[26px]" aria-hidden="true">
                error_outline
              </span>
            </div>
            <h1 className="font-headline text-headline-md text-slate-900">
              Something went wrong displaying this view
            </h1>
            <p className="font-body text-body-sm text-slate-600">
              {this.state.errorMessage}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={this.handleRetry}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-light-primary text-white font-body text-label-lg hover:bg-royal-blue transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  refresh
                </span>
                <span>Retry</span>
              </button>
              <Link
                to="/"
                onClick={this.handleRetry}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 font-body text-label-lg transition-colors"
              >
                <span>Go to Home</span>
              </Link>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
