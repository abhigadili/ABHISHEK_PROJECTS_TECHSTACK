import { Component, type ReactNode } from 'react';

/** Last-resort boundary: a render error anywhere shows a recoverable screen instead of a blank page. */
export class AppBoundary extends Component<{ children: ReactNode }, { err: Error | null }> {
  state = { err: null as Error | null };
  static getDerivedStateFromError(err: Error) {
    return { err };
  }
  componentDidCatch(err: Error) {
    console.error('shell error', err);
  }
  render() {
    if (!this.state.err) return this.props.children;
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          fontFamily: 'var(--hrp-font, system-ui)',
          background: 'var(--hrp-bg, #f4f6fb)',
          color: 'var(--hrp-text, #0f172a)',
          padding: 24,
        }}
      >
        <div style={{ textAlign: 'center', maxWidth: 440 }}>
          <h2 style={{ margin: '0 0 8px' }}>Something went wrong</h2>
          <p style={{ opacity: 0.7 }}>The page hit an unexpected error. Your data is safe — reload to continue.</p>
          <button
            onClick={() => {
              window.location.href = '/';
            }}
            style={{
              padding: '10px 20px',
              borderRadius: 10,
              border: 0,
              background: '#4f46e5',
              color: '#fff',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Reload portal
          </button>
        </div>
      </div>
    );
  }
}
