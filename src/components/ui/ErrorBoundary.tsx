import React, { Component } from 'react';

interface Props { children: React.ReactNode; }

interface State { hasError: boolean; error: any; reset: boolean; }

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null, reset: false };
  }

  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(30,41,59,0.9)', color: '#fff',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: 'Noto Sans Devanagari, system-ui, sans-serif',
          zIndex: 9999
        }}>
          <div style={{ background: '#1E293B', padding: '32px 48px', borderRadius: '16px', textAlign: 'center', maxWidth: '90%' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>⚠️</div>
            <h2 style={{ fontSize: '18px', marginBottom: '8px' }}>कुछ समस्या हुई</h2>
            <p style={{ fontSize: '14px', opacity: 0.8, marginBottom: '24px' }}>कृपया फिर से प्रयास करें</p>
            <button onClick={() => this.setState({ hasError: false, error: null, reset: true })} style={{
              background: '#10B981', color: '#fff', border: 'none', padding: '10px 24px', borderRadius: '8px', fontSize: '14px', cursor: 'pointer', fontFamily: 'Noto Sans Devanagari, system-ui, sans-serif'
            }}>दोबारा करें</button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}