import { StrictMode, Component } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div
          style={{
            minHeight: '100vh',
            padding: '24px',
            background: '#FAF7F2',
            color: '#991b1b',
            fontFamily: 'monospace',
          }}
        >
          <h2 style={{ fontSize: '16px', marginBottom: '12px' }}>
            พบ Error ในหน้าเว็บ Hearth:
          </h2>
          <pre
            style={{
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              background: '#fef2f2',
              border: '1px solid #fecaca',
              borderRadius: '12px',
              padding: '16px',
              fontSize: '13px',
            }}
          >
            {String(this.state.error?.stack || this.state.error)}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}
window.addEventListener('error', (e) => {
  const el = document.getElementById('root');
  if (el) {
    el.innerHTML = `<pre style="padding:16px;white-space:pre-wrap;color:#991b1b;background:#fef2f2;">WINDOW ERROR: ${e.message}\n${e.filename}:${e.lineno}</pre>`;
  }
});
window.addEventListener('unhandledrejection', (e) => {
  const el = document.getElementById('root');
  if (el) {
    el.innerHTML = `<pre style="padding:16px;white-space:pre-wrap;color:#991b1b;background:#fef2f2;">PROMISE ERROR: ${e.reason?.message || e.reason}</pre>`;
  }
});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>
);
