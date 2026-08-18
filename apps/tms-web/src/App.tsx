import React, { useState, useEffect } from 'react';
import { PRODUCT_PORTS, ApiHealthResponse } from '@corporate-sso/shared-types';

export default function App() {
  const [apiHealth, setApiHealth] = useState<ApiHealthResponse | null>(null);

  useEffect(() => {
    fetch(`http://localhost:${PRODUCT_PORTS.TMS_API}/health`)
      .then((res) => res.json())
      .then((data) => setApiHealth(data))
      .catch(() => setApiHealth(null));
  }, []);

  return (
    <div>
      <nav className="navbar">
        <div className="brand">
          <span>🎯 Corporate TMS</span>
          <span className="badge">Port {PRODUCT_PORTS.TMS_WEB}</span>
        </div>
        <div>
          <button className="btn btn-outline" style={{ marginRight: '0.5rem' }}>Login with SSO</button>
        </div>
      </nav>

      <div className="container">
        <div className="card">
          <h2>Training Management System</h2>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>
            Plan, coordinate, and execute corporate training sessions, trainer assignments, and scheduling operations.
          </p>
          <div style={{ marginTop: '1.5rem', display: 'flex', gap: '0.75rem' }}>
            <button className="btn btn-primary">Launch TMS SSO</button>
          </div>
        </div>

        <div className="grid">
          <div className="card">
            <h3>Backend API Status</h3>
            <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>
              Target API: <code>http://localhost:{PRODUCT_PORTS.TMS_API}</code>
            </p>
            <div style={{ marginTop: '0.75rem' }}>
              {apiHealth ? (
                <span className="badge" style={{ background: '#dcfce7', color: '#15803d' }}>
                  ✓ {apiHealth.app} (Online)
                </span>
              ) : (
                <span className="badge" style={{ background: '#fee2e2', color: '#b91c1c' }}>
                  Backend Offline / Connecting...
                </span>
              )}
            </div>
          </div>

          <div className="card">
            <h3>Cross-Product SSO Navigation</h3>
            <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>
              Navigate to sibling corporate applications:
            </p>
            <div className="cross-nav">
              <a href={`http://localhost:${PRODUCT_PORTS.LMS_WEB}`} className="btn btn-outline">
                Open LMS (:6001)
              </a>
              <a href={`http://localhost:${PRODUCT_PORTS.ERP_WEB}`} className="btn btn-outline">
                Open ERP (:6003)
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
