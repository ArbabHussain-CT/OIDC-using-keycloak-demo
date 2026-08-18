import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export const TokenInspector: React.FC = () => {
  const { token, user, isAuthenticated, secondsRemaining, refreshToken } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'claims' | 'dictionary' | 'header' | 'raw'>('claims');
  const [copiedToken, setCopiedToken] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshMessage, setRefreshMessage] = useState<string | null>(null);

  if (!isAuthenticated || !token) return null;

  const handleCopyToken = () => {
    navigator.clipboard.writeText(token);
    setCopiedToken(true);
    setTimeout(() => setCopiedToken(false), 2000);
  };

  const handleCopyJson = () => {
    navigator.clipboard.writeText(JSON.stringify(decodedPayload, null, 2));
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 2000);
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

  let decodedHeader: Record<string, unknown> = {};
  let decodedPayload: Record<string, unknown> = {};
  let issuedAt = 'N/A';
  let expiresAt = 'N/A';
  let sessionId = 'N/A';
  let jwtId = 'N/A';
  let clientId = 'corporate-erp';
  let issuer = 'http://localhost:6080/realms/corporate';
  let audience = 'N/A';
  let scope = 'openid profile email';

  try {
    const parts = token.split('.');
    if (parts.length >= 2) {
      decodedHeader = JSON.parse(atob(parts[0]));
      decodedPayload = JSON.parse(atob(parts[1]));

      if (decodedPayload.iat && typeof decodedPayload.iat === 'number') {
        issuedAt = new Date(decodedPayload.iat * 1000).toISOString();
      }
      if (decodedPayload.exp && typeof decodedPayload.exp === 'number') {
        expiresAt = new Date(decodedPayload.exp * 1000).toISOString();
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
      if (decodedPayload.iss) {
        issuer = String(decodedPayload.iss);
      }
      if (decodedPayload.aud) {
        audience = Array.isArray(decodedPayload.aud) ? decodedPayload.aud.join(', ') : String(decodedPayload.aud);
      }
      if (decodedPayload.scope) {
        scope = String(decodedPayload.scope);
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
          <span>🔍 Token & Claims Diagnostic Suite</span>
          <span className="category-tag" style={{ color: '#0369a1', borderColor: '#bae6fd' }}>Client: {clientId}</span>
          <span className="status-pill status-pill-200" style={{ fontSize: '0.75rem' }}>
            ⏱ {secondsRemaining}s valid
          </span>
        </div>
        <span className="toggle-icon">{isOpen ? '▲' : '▼'}</span>
      </button>

      {isOpen && (
        <div className="token-inspector-body">
          {/* Action Toolbar */}
          <div className="token-actions">
            <button onClick={handleCopyToken} className="btn btn-sm btn-outline">
              {copiedToken ? '✓ Copied Token' : '📋 Copy Raw JWT'}
            </button>
            <button onClick={handleCopyJson} className="btn btn-sm btn-outline">
              {copiedJson ? '✓ Copied Payload JSON' : '📋 Copy Claims JSON'}
            </button>
            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="btn btn-sm btn-primary"
            >
              {isRefreshing ? '⏳ Refreshing...' : '🔄 Refresh ERP Client Token'}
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

          {/* Tab Navigation */}
          <div className="tab-nav-container" style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
            <button
              className={`btn btn-sm ${activeTab === 'claims' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setActiveTab('claims')}
            >
              📊 Core Claims View
            </button>
            <button
              className={`btn btn-sm ${activeTab === 'dictionary' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setActiveTab('dictionary')}
            >
              📖 Claims Dictionary & Roles
            </button>
            <button
              className={`btn btn-sm ${activeTab === 'header' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setActiveTab('header')}
            >
              🔑 JOSE Header (alg/kid)
            </button>
            <button
              className={`btn btn-sm ${activeTab === 'raw' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setActiveTab('raw')}
            >
              📜 Raw JSON & String
            </button>
          </div>

          {/* Tab 1: Core Claims */}
          {activeTab === 'claims' && (
            <div className="claims-grid">
              <div className="claim-box" style={{ borderLeft: '3px solid #3b82f6' }}>
                <span className="claim-label">Issuer (iss)</span>
                <span className="claim-value" style={{ fontSize: '0.75rem', fontFamily: 'monospace', color: '#1d4ed8' }}>
                  {issuer}
                </span>
              </div>
              <div className="claim-box" style={{ borderLeft: '3px solid #3b82f6' }}>
                <span className="claim-label">Authorized Party (azp)</span>
                <span className="claim-value" style={{ color: '#1d4ed8' }}>
                  {clientId} (:6003)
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
              <div className="claim-box" style={{ borderLeft: '3px solid #10b981' }}>
                <span className="claim-label">User Subject UUID (sub)</span>
                <span className="claim-value" style={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>
                  {user?.id}
                </span>
              </div>
              <div className="claim-box" style={{ borderLeft: '3px solid #10b981' }}>
                <span className="claim-label">Audience (aud)</span>
                <span className="claim-value" style={{ fontSize: '0.75rem', fontFamily: 'monospace' }}>
                  {audience}
                </span>
              </div>
              <div className="claim-box">
                <span className="claim-label">Scopes (scope)</span>
                <span className="claim-value" style={{ fontSize: '0.75rem' }}>
                  {scope}
                </span>
              </div>
              <div className="claim-box">
                <span className="claim-label">Token Expiry (exp)</span>
                <span className="claim-value" style={{ fontSize: '0.75rem' }}>{expiresAt}</span>
              </div>
            </div>
          )}

          {/* Tab 2: Claims Dictionary */}
          {activeTab === 'dictionary' && (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Claim</th>
                    <th>Standard / Spec</th>
                    <th>Role in Corporate SSO Architecture</th>
                    <th>Active Value</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><code>iss</code></td>
                    <td>RFC 7519 / OIDC</td>
                    <td>Identity Provider authority URL. Backends fetch OIDC JWKS from this issuer to verify signatures.</td>
                    <td><code>{issuer}</code></td>
                  </tr>
                  <tr>
                    <td><code>sub</code></td>
                    <td>RFC 7519 / OIDC</td>
                    <td>Persistent unique UUID of the corporate user. Product backends correlate domain records to this key.</td>
                    <td><code>{user?.id}</code></td>
                  </tr>
                  <tr>
                    <td><code>azp</code></td>
                    <td>OIDC Core</td>
                    <td>Authorized Party client ID (<code>corporate-erp</code>) indicating which frontend requested the token.</td>
                    <td><code>{clientId}</code></td>
                  </tr>
                  <tr>
                    <td><code>aud</code></td>
                    <td>RFC 7519</td>
                    <td>Audience intended for this token. Ensures token is only accepted by designated resource servers.</td>
                    <td><code>{audience}</code></td>
                  </tr>
                  <tr>
                    <td><code>jti</code></td>
                    <td>RFC 7519</td>
                    <td>Unique Token Identifier used to prevent replay attacks and track isolated client session tokens.</td>
                    <td><code>{jwtId}</code></td>
                  </tr>
                  <tr>
                    <td><code>sid</code></td>
                    <td>OIDC Frontchannel SLO</td>
                    <td>Keycloak Single Sign-On session UUID linking all product tokens to one centralized user login.</td>
                    <td><code>{sessionId}</code></td>
                  </tr>
                  <tr>
                    <td><code>realm_access</code></td>
                    <td>Keycloak Proprietary</td>
                    <td>Global realm roles (<code>employee</code>, <code>manager</code>) shared across all three corporate apps.</td>
                    <td><code>{user?.roles.join(', ')}</code></td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {/* Tab 3: JOSE Header */}
          {activeTab === 'header' && (
            <div className="json-viewer">
              <h5>Decoded JOSE Header (Algorithm & Key ID)</h5>
              <pre>{JSON.stringify(decodedHeader, null, 2)}</pre>
            </div>
          )}

          {/* Tab 4: Raw Token Payload */}
          {activeTab === 'raw' && (
            <div className="json-viewer">
              <h5>Decoded Token Payload (JSON)</h5>
              <pre>{JSON.stringify(decodedPayload, null, 2)}</pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
