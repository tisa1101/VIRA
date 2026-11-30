import React from 'react'
import { AlertTriangle, RefreshCw, Home } from 'lucide-react'

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error('DRGLANCE ErrorBoundary caught an unhandled exception:', error, errorInfo)
  }

  handleReload = () => {
    window.location.reload()
  }

  handleReset = () => {
    try {
      localStorage.removeItem('drglance_user')
    } catch (e) {}
    this.setState({ hasError: false, error: null })
    window.location.href = '/'
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '100vh',
          width: '100vw',
          background: '#090a0f',
          color: '#ffffff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '2rem',
          fontFamily: "var(--font-body, 'Plus Jakarta Sans', sans-serif)",
        }}>
          <div style={{
            maxWidth: '520px',
            width: '100%',
            background: 'rgba(18, 20, 28, 0.95)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '24px',
            padding: '2.5rem',
            textAlign: 'center',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.8)',
          }}>
            <div style={{
              width: 56,
              height: 56,
              borderRadius: '50%',
              background: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '1.25rem',
            }}>
              <AlertTriangle size={28} color="#ef4444" />
            </div>

            <h2 style={{
              fontFamily: "var(--font-serif, 'Newsreader', serif)",
              fontSize: '1.85rem',
              fontWeight: 400,
              color: '#ffffff',
              marginBottom: '0.75rem',
            }}>
              Telemetry Interruption
            </h2>

            <p style={{
              fontSize: '0.9rem',
              color: 'var(--text-2, #9ca3af)',
              lineHeight: 1.6,
              marginBottom: '2rem',
            }}>
              A diagnostic rendering process encountered a temporary exception. Your biometric profile and data remain completely secure.
            </p>

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={this.handleReload}
                className="oura-btn"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.75rem 1.4rem',
                  background: 'var(--oura-cyan, #38bdf8)',
                  color: '#090a0f',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                }}
              >
                <RefreshCw size={15} /> Reload Application
              </button>
              <button
                type="button"
                onClick={this.handleReset}
                className="oura-btn-secondary"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.75rem 1.4rem',
                  fontSize: '0.85rem',
                }}
              >
                <Home size={15} /> Back to Dashboard
              </button>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
