import { Component, ErrorInfo, ReactNode } from 'react';

    interface Props {
      children?: ReactNode;
    }

    interface State {
      hasError: boolean;
    }

    export default class ErrorBoundary extends Component<Props, State> {
      constructor(props: Props) {
        super(props)
        this.state = { hasError: false }
      }

      static getDerivedStateFromError(_: Error): State {
        return { hasError: true }
      }

      componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error('Error caught by ErrorBoundary:', error, errorInfo)
      }

      render() {
        if (this.state.hasError) {
          return (
            <div className="min-h-screen flex items-center justify-center">
              <div className="text-center">
                <h1 className="text-4xl font-bold text-red-600 mb-4">
                  Something went wrong
                </h1>
                <p className="text-gray-700 mb-6">
                  We're sorry, but an unexpected error occurred.
                </p>
                <button
                  className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
                  onClick={() => window.location.reload()}
                >
                  Try Again
                </button>
              </div>
            </div>
          )
        }

        return this.props.children
      }
    }
