import React from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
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
    return { hasError: true, message: error?.message || 'Error inesperado' };
  }

  componentDidCatch(error: Error) {
    console.error('Error en Súper Borrego:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100dvh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#2A1F16',
            padding: '24px',
            fontFamily: 'system-ui, sans-serif',
          }}
        >
          <div
            style={{
              maxWidth: '400px',
              width: '100%',
              backgroundColor: '#FFF8E7',
              border: '4px solid #3B2414',
              borderRadius: '24px',
              padding: '24px',
              textAlign: 'center',
              color: '#3B2414',
            }}
          >
            <h1 style={{ fontSize: '24px', fontWeight: 800, margin: 0 }}>
              ¡Ups! Ocurrió un problema
            </h1>
            <p style={{ fontSize: '14px', margin: '10px 0 18px', color: '#6B4423' }}>
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{
                background: 'linear-gradient(to bottom, #a3e635, #16a34a)',
                color: '#fff',
                fontWeight: 800,
                fontSize: '16px',
                border: '3px solid #3B2414',
                borderRadius: '14px',
                padding: '10px 24px',
                cursor: 'pointer',
              }}
            >
              Recargar juego
            </button>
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

// Register Service Worker only in production builds so dev previews never get stuck on cached assets
if (import.meta.env.PROD) {
  try {
    const updateSW = registerSW({
      immediate: true,
      onNeedRefresh() {
        try {
          void updateSW(true);
        } catch {
          // Ignore update errors
        }
      },
      onRegisteredSW(_swUrl, registration) {
        if (!registration) return;
        window.setInterval(() => {
          void registration.update().catch(() => {});
        }, 30 * 60 * 1000);
      },
    });
  } catch (err) {
    console.warn('No se pudo registrar el service worker:', err);
  }
} else if ('serviceWorker' in navigator) {
  // Clean up any stale dev service worker from earlier preview sessions
  navigator.serviceWorker
    .getRegistrations()
    .then((regs) => {
      for (const reg of regs) {
        void reg.unregister();
      }
    })
    .catch(() => {});
}
