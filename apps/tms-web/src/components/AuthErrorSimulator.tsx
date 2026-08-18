import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

interface SimResult {
  title: string;
  endpoint: string;
  expectedStatus: number;
  actualStatus: number;
  response: any;
  timestamp: string;
}

export const AuthErrorSimulator: React.FC = () => {
  const { token, isAuthenticated } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [latestResult, setLatestResult] = useState<SimResult | null>(null);

  if (!isAuthenticated) return null;

  const runSimulation = async (
    scenario: 'MISSING' | 'TAMPERED' | 'EXPIRED' | 'FORBIDDEN'
  ) => {
    setLoading(true);
    setLatestResult(null);

    let url = 'http://localhost:6012/api/tickets';
    let method = 'GET';
    let headers: Record<string, string> = {};
    let body: string | undefined = undefined;
    let expectedStatus = 401;
    let title = '';

    if (scenario === 'MISSING') {
      title = 'Missing Authorization Header';
      expectedStatus = 401;
    } else if (scenario === 'TAMPERED') {
      title = 'Tampered / Corrupted Signature';
      expectedStatus = 401;
      const tampered = token ? token.slice(0, -12) + 'corrupted999' : 'invalid.bearer.token';
      headers['Authorization'] = `Bearer ${tampered}`;
    } else if (scenario === 'EXPIRED') {
      title = 'Expired Token Claim Check';
      expectedStatus = 401;
      const expiredMock =
        'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Im1vY2sifQ.eyJleHAiOjE1MTQ3NjQ4MDAsImlhdCI6MTUxNDc2MTIwMCwiaXNzIjoiaHR0cDovL2xvY2FsaG9zdDo2MDgwL3JlYWxtcy9jb3Jwb3JhdGUiLCJzdWIiOiJmYWtlIn0.invalid';
      headers['Authorization'] = `Bearer ${expiredMock}`;
    } else if (scenario === 'FORBIDDEN') {
      title = 'Insufficient Role Access (Ticket SLA Dispatch)';
      expectedStatus = 403;
      url = 'http://localhost:6012/api/tickets/tms-t1/dispatch';
      method = 'PATCH';
      headers['Authorization'] = `Bearer ${token}`;
      headers['Content-Type'] = 'application/json';
      body = JSON.stringify({
        status: 'RESOLVED',
        priority: 'LOW',
        assignedTo: 'Unauthorized Dispatch',
      });
    }

    try {
      const res = await fetch(url, {
        method,
        headers,
        body,
      });

      let jsonResponse: any;
      try {
        jsonResponse = await res.json();
      } catch {
        jsonResponse = { statusText: res.statusText };
      }

      setLatestResult({
        title,
        endpoint: `${method} ${url}`,
        expectedStatus,
        actualStatus: res.status,
        response: jsonResponse,
        timestamp: new Date().toLocaleTimeString(),
      });
    } catch (err: any) {
      setLatestResult({
        title,
        endpoint: `${method} ${url}`,
        expectedStatus,
        actualStatus: 0,
        response: { error: err.message },
        timestamp: new Date().toLocaleTimeString(),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="token-inspector-container auth-error-simulator-container">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="token-inspector-toggle"
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <span>🧪 Authentication Error & Expiry Simulator</span>
          <span className="category-tag">401 / 403 Scenarios</span>
        </div>
        <span className="toggle-icon">{isOpen ? '▲' : '▼'}</span>
      </button>

      {isOpen && (
        <div className="token-inspector-body">
          <p className="card-subtitle">
            Simulate and observe real-time cryptographic signature rejections, missing headers, expired token denials, and role authorization barriers across backend API endpoints.
          </p>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
            <button
              onClick={() => runSimulation('MISSING')}
              disabled={loading}
              className="btn btn-sm btn-outline"
            >
              🚫 1. Missing Token (401)
            </button>
            <button
              onClick={() => runSimulation('TAMPERED')}
              disabled={loading}
              className="btn btn-sm btn-outline"
            >
              ⚠️ 2. Tampered Signature (401)
            </button>
            <button
              onClick={() => runSimulation('EXPIRED')}
              disabled={loading}
              className="btn btn-sm btn-outline"
            >
              ⏱️ 3. Expired Claim (401)
            </button>
            <button
              onClick={() => runSimulation('FORBIDDEN')}
              disabled={loading}
              className="btn btn-sm btn-outline btn-test-forbidden"
            >
              🛡️ 4. Forbidden Role (403)
            </button>
          </div>

          {latestResult && (
            <div style={{ marginTop: '1rem', borderTop: '1px solid var(--border)', paddingTop: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <div>
                  <strong>{latestResult.title}</strong>{' '}
                  <span className="text-muted" style={{ fontSize: '0.75rem' }}>({latestResult.endpoint})</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span
                    className={`status-pill ${
                      latestResult.actualStatus === latestResult.expectedStatus
                        ? latestResult.actualStatus === 403
                          ? 'status-pill-403'
                          : 'status-pill-err'
                        : 'status-pill-200'
                    }`}
                  >
                    HTTP {latestResult.actualStatus}
                  </span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {latestResult.actualStatus === latestResult.expectedStatus ? '✓ Expected Rejection' : '⚠️ Unexpected Status'}
                  </span>
                </div>
              </div>

              <div className="json-viewer">
                <h5>Backend Middleware Response ({latestResult.timestamp})</h5>
                <pre>{JSON.stringify(latestResult.response, null, 2)}</pre>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
