import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export const TokenInspector: React.FC = () => {
  const { token, user, isAuthenticated, refreshToken } = useAuth();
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
        setRefreshMessage(`✓ Token refreshed at ${new Date().toLocaleTimeString()}`);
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
  let clientId = 'corporate-erp';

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
      if (decodedPayload.azp) {
        clientId = String(decodedPayload.azp);
      }
    }
  } catch (e) {
    decodedPayload = { error: 'Failed to decode payload' };
  }

  return (
    <div className="token-inspector-container">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="token-inspector-toggle"
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span>🔍 Decoded JWT Token & SSO Session Claims</span>
          <span className="category-tag" style={{ color: '#4338ca', borderColor: '#c7d2fe' }}>Client: {clientId}</span>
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
              {isRefreshing ? '⏳ Refreshing...' : '🔄 Force Refresh Token'}
            </button>
            {refreshMessage && (
              <span className="refresh-status-badge">{refreshMessage}</span>
            )}
          </div>

          <div className="claims-grid">
            <div className="claim-box" style={{ borderLeft: '3px solid #10b981' }}>
              <span className="claim-label">SSO Session ID (Shared sid)</span>
              <span className="claim-value" style={{ fontFamily: 'monospace', fontSize: '0.8125rem', color: '#065f46' }}>
                {sessionId}
              </span>
            </div>
            <div className="claim-box" style={{ borderLeft: '3px solid #4f46e5' }}>
              <span className="claim-label">Client Audience (azp)</span>
              <span className="claim-value" style={{ color: '#4338ca' }}>
                {clientId} (:6003)
              </span>
            </div>
            <div className="claim-box">
              <span className="claim-label">Subject (User UUID sub)</span>
              <span className="claim-value" style={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>
                {user?.id}
              </span>
            </div>
            <div className="claim-box">
              <span className="claim-label">Username</span>
              <span className="claim-value">{user?.username}</span>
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
              <span className="claim-label">Issuer (Keycloak Realm)</span>
              <span className="claim-value">
                {(decodedPayload.iss as string) || 'http://localhost:6080/realms/corporate'}
              </span>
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
