import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error?.message || 'Error desconocido de la aplicación.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
            background: '#f5f6f8',
            color: '#181b20',
            fontFamily: 'system-ui, -apple-system, sans-serif',
          }}
        >
          <div
            style={{
              maxWidth: 460,
              width: '100%',
              background: '#ffffff',
              border: '1px solid #dde1e7',
              borderRadius: 16,
              padding: 24,
            }}
          >
            <h1 style={{ fontSize: 18, fontWeight: 700, margin: '0 0 8px' }}>
              No se ha podido iniciar la aplicación
            </h1>
            <p style={{ fontSize: 14, color: '#5b6270', margin: '0 0 16px' }}>
              {this.state.message}
            </p>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                onClick={() => window.location.reload()}
                style={{
                  padding: '8px 14px',
                  borderRadius: 8,
                  border: 'none',
                  background: '#0f6f7a',
                  color: '#fff',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Recargar página
              </button>
              <button
                onClick={() => {
                  try {
                    localStorage.removeItem('navidad-madrid-browser-v3');
                  } catch {
                    // ignore
                  }
                  window.location.reload();
                }}
                style={{
                  padding: '8px 14px',
                  borderRadius: 8,
                  border: '1px solid #dde1e7',
                  background: '#fff',
                  color: '#181b20',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Borrar datos y reiniciar
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  );
}
