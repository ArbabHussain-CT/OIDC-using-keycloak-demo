import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export const TokenInspector: React.FC = () => {
  const { token, user, isAuthenticated, secondsRemaining, refreshToken } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshMessage, setRefreshMessage] = useState<string | null>(null);

  if (!isAuthenticated || !token) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(token);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    setRefreshMessage(null);
    try {
      const newToken = await refreshToken(-1);
      if (newToken) {
        setRefreshMessage(`✓ Token refreshed independently at ${new Date().toLocaleTimeString()}`);
      } else {
        setRefreshMessage('⚠️ Refresh failed (session may have expired)');
      }
    } catch (err) {
      setRefreshMessage('❌ Refresh error occurred');
    } finally {
      setIsRefreshing(false);
      setTimeout(() => setRefreshMessage(null), 4000);
    }
  };

  let decodedPayload: Record<string, unknown> = {};
  let issuedAt = 'N/A';
  let expiresAt = 'N/A';
  let sessionId = 'N/A';
  let jwtId = 'N/A';
  let clientId = 'corporate-lms';

  try {
    const parts = token.split('.');
    if (parts.length === 3) {
      decodedPayload = JSON.parse(atob(parts[1]));
      if (decodedPayload.iat && typeof decodedPayload.iat === 'number') {
        issuedAt = new Date(decodedPayload.iat * 1000).toLocaleTimeString();
      }
      if (decodedPayload.exp && typeof decodedPayload.exp === 'number') {
        expiresAt = new Date(decodedPayload.exp * 1000).toLocaleTimeString();
      }
      if (decodedPayload.sid) {
        sessionId = String(decodedPayload.sid);
      } else if (decodedPayload.session_state) {
        sessionId = String(decodedPayload.session_state);
      }
      if (decodedPayload.jti) {
        jwtId = String(decodedPayload.jti);
      }
      if (decodedPayload.azp) {
        clientId = String(decodedPayload.azp);
      }
    }
  } catch (e) {
    decodedPayload = { error: 'Failed to decode payload' };
  }

  const progressPercent = Math.min(100, Math.max(0, (secondsRemaining / 300) * 100));

  return (
    <div className="token-inspector-container">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="token-inspector-toggle"
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <span>🔍 Decoded JWT Token & Independent Session Monitor</span>
          <span className="category-tag" style={{ color: '#0369a1', borderColor: '#bae6fd' }}>Client: {clientId}</span>
          <span className="status-pill status-pill-200" style={{ fontSize: '0.75rem' }}>
            ⏱ {secondsRemaining}s valid
          </span>
        </div>
        <span className="toggle-icon">{isOpen ? '▲' : '▼'}</span>
      </button>

      {isOpen && (
        <div className="token-inspector-body">
          <div className="token-actions">
            <button onClick={handleCopy} className="btn btn-sm btn-outline">
              {copied ? '✓ Copied Token' : '📋 Copy Access Token'}
            </button>
            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="btn btn-sm btn-primary"
            >
              {isRefreshing ? '⏳ Refreshing...' : '🔄 Refresh LMS Client Token'}
            </button>
            {refreshMessage && (
              <span className="refresh-status-badge">{refreshMessage}</span>
            )}
          </div>

          {/* Token Lifespan Progress Bar */}
          <div className="session-progress-box">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem', fontSize: '0.75rem' }}>
              <span><strong>Isolated Client Token Lifespan</strong> ({secondsRemaining}s remaining)</span>
              <span className="text-muted">Max: 300s</span>
            </div>
            <div className="progress-bar-container" style={{ width: '100%', height: '8px' }}>
              <div
                className="progress-bar"
                style={{
                  width: `${progressPercent}%`,
                  backgroundColor: secondsRemaining < 60 ? '#ef4444' : secondsRemaining < 120 ? '#f59e0b' : 'var(--primary)',
                  transition: 'width 1s linear',
                }}
              />
            </div>
          </div>

          <div className="claims-grid">
            <div className="claim-box" style={{ borderLeft: '3px solid #3b82f6' }}>
              <span className="claim-label">Client Scope (azp)</span>
              <span className="claim-value" style={{ color: '#1d4ed8' }}>
                {clientId} (:6001)
              </span>
            </div>
            <div className="claim-box" style={{ borderLeft: '3px solid #8b5cf6' }}>
              <span className="claim-label">Unique JWT ID (jti)</span>
              <span className="claim-value" style={{ fontFamily: 'monospace', fontSize: '0.6875rem', color: '#6d28d9' }}>
                {jwtId}
              </span>
            </div>
            <div className="claim-box" style={{ borderLeft: '3px solid #10b981' }}>
              <span className="claim-label">Shared SSO Session ID (sid)</span>
              <span className="claim-value" style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: '#065f46' }}>
                {sessionId}
              </span>
            </div>
            <div className="claim-box">
              <span className="claim-label">User Subject UUID (sub)</span>
              <span className="claim-value" style={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>
                {user?.id}
              </span>
            </div>
            <div className="claim-box">
              <span className="claim-label">Token Issued At (iat)</span>
              <span className="claim-value">{issuedAt}</span>
            </div>
            <div className="claim-box">
              <span className="claim-label">Token Expires At (exp)</span>
              <span className="claim-value">{expiresAt}</span>
            </div>
            <div className="claim-box">
              <span className="claim-label">Username</span>
              <span className="claim-value">{user?.username}</span>
            </div>
            <div className="claim-box">
              <span className="claim-label">Realm Roles</span>
              <span className="claim-value">{user?.roles.join(', ') || 'employee'}</span>
            </div>
          </div>

          <div className="json-viewer">
            <h5>Decoded Token Payload (JSON)</h5>
            <pre>{JSON.stringify(decodedPayload, null, 2)}</pre>
          </div>
        </div>
      )}
    </div>
  );
};
