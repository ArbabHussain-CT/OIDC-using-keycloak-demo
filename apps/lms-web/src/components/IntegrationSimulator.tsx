import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

interface DiffItem {
  id: string;
  category: string;
  title: string;
  linesChanged: number;
  explanation: string;
  legacyCode: string;
  ssoCode: string;
}

const INTEGRATION_DIFFS: DiffItem[] = [
  {
    id: 'frontend-provider',
    category: '1. Frontend App Entry',
    title: 'Replace Custom Session / Cookie Provider with KeycloakAuthProvider',
    linesChanged: 8,
    explanation: 'Legacy apps replace custom session context, login modals, and state stores with the lightweight shared <KeycloakAuthProvider>.',
    legacyCode: `// ❌ BEFORE: Legacy Custom Session & Login Form
import { SessionProvider } from './legacy/SessionContext';
import { CustomLoginForm } from './legacy/LoginForm';

export function App() {
  return (
    <SessionProvider checkInterval={5000}>
      <CustomLoginForm onSubmit={handleLocalLogin} />
      <Dashboard />
    </SessionProvider>
  );
}`,
    ssoCode: `// ✅ AFTER: Centralized Keycloak SSO (packages/auth-client)
import { KeycloakAuthProvider } from '@corporate-sso/auth-client';

export function App() {
  return (
    <KeycloakAuthProvider config={{ clientId: 'corporate-lms' }}>
      <Dashboard />
    </KeycloakAuthProvider>
  );
}`,
  },
  {
    id: 'frontend-api',
    category: '2. Frontend API Client',
    title: 'Inject Standard Authorization Bearer Token into API Requests',
    linesChanged: 5,
    explanation: 'Instead of managing session cookies and CSRF tokens, the frontend simply passes the Keycloak Bearer token in the standard Authorization header.',
    legacyCode: `// ❌ BEFORE: Cookie-based legacy session with CSRF header
export async function fetchCourses() {
  return fetch('/api/courses', {
    credentials: 'include',
    headers: { 'X-CSRF-Token': getCookie('csrf_token') }
  });
}`,
    ssoCode: `// ✅ AFTER: Standard OIDC Bearer Token
export async function fetchCourses(token: string) {
  return fetch('http://localhost:6011/api/courses', {
    headers: { Authorization: \`Bearer \${token}\` }
  });
}`,
  },
  {
    id: 'backend-middleware',
    category: '3. Backend Express API',
    title: 'Validate JWT via JWKS instead of Local Session Database Queries',
    linesChanged: 6,
    explanation: 'APIs replace local session lookups with stateless JWKS signature verification using createAuthMiddleware() from @corporate-sso/auth-server.',
    legacyCode: `// ❌ BEFORE: Local session database verification
app.use(async (req, res, next) => {
  const sessionId = req.cookies.sid;
  const session = await db.sessions.findByPk(sessionId);
  if (!session) return res.status(401).send('Unauthorized');
  req.user = await db.users.findByPk(session.userId);
  next();
});`,
    ssoCode: `// ✅ AFTER: Stateless Keycloak JWT Verification
import { createAuthMiddleware, requireRole } from '@corporate-sso/auth-server';

app.use(createAuthMiddleware({ realm: 'corporate' }));
app.get('/api/courses', requireRole('lms-user'), coursesHandler);`,
  },
  {
    id: 'database-schema',
    category: '4. Database & User Schema',
    title: 'Zero DB Mergers: Reference Local Data via Immutable Keycloak sub',
    linesChanged: 0,
    explanation: 'Legacy databases keep their isolated tables (SQLite, Postgres, etc.). Passwords and login tables are retired. Local tables simply reference user records by sub.',
    legacyCode: `// ❌ BEFORE: Sensitive credentials in local database
CREATE TABLE users (
  id INT PRIMARY KEY,
  username VARCHAR(255),
  password_hash VARCHAR(255),  -- Vulnerable to breach
  salt VARCHAR(64),
  failed_login_count INT,
  reset_token VARCHAR(128)
);`,
    ssoCode: `// ✅ AFTER: Zero Passwords Stored, Pure Domain Data
CREATE TABLE course_enrollments (
  id INT PRIMARY KEY,
  user_id VARCHAR(64),  -- Keycloak 'sub' UUID (e.g. 5fa8...)
  course_id INT,
  progress_percent INT
);
-- No passwords, reset tokens, or auth tables required!`,
  },
];

export const IntegrationSimulator: React.FC = () => {
  const { token, isAuthenticated } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [activeDiffId, setActiveDiffId] = useState<string>('frontend-provider');
  const [simMode, setSimMode] = useState<'LEGACY' | 'SSO'>('SSO');

  if (!isAuthenticated) return null;

  const activeDiff = INTEGRATION_DIFFS.find((d) => d.id === activeDiffId) || INTEGRATION_DIFFS[0];

  return (
    <div className="token-inspector-container identity-mapping-container" style={{ marginTop: '1.5rem' }}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="token-inspector-toggle"
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <span>🔄 Existing-Application SSO Integration Simulation</span>
          <span className="badge badge-sub" style={{ backgroundColor: '#2563eb', color: '#fff', fontSize: '0.75rem' }}>
            &lt; 20 Lines Code Diff
          </span>
          <span className="badge badge-sub" style={{ backgroundColor: '#059669', color: '#fff', fontSize: '0.75rem' }}>
            0 Database Schema Mergers
          </span>
        </div>
        <span className="toggle-icon">{isOpen ? '▲ Hide Simulation' : '▼ View Architecture Simulation'}</span>
      </button>

      {isOpen && (
        <div className="token-inspector-content" style={{ padding: '1.25rem' }}>
          {/* Executive Overview Banner */}
          <div style={{
            backgroundColor: '#eff6ff',
            border: '1px solid #bfdbfe',
            borderRadius: '8px',
            padding: '1rem',
            marginBottom: '1.25rem',
            color: '#1e3a8a',
            fontSize: '0.9rem',
            lineHeight: 1.5
          }}>
            <h4 style={{ margin: '0 0 0.5rem 0', color: '#1e40af', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              💡 Brownfield Integration Blueprint: How Existing Apps Adopt SSO
            </h4>
            <p style={{ margin: 0 }}>
              This simulation proves that independent enterprise products (LMS, TMS, ERP) do not require full rewrites or database consolidation.
              By adopting <code>@corporate-sso/auth-client</code> and <code>@corporate-sso/auth-server</code>, each application connects to Keycloak with fewer than <strong>20 lines of code changes</strong>.
            </p>
          </div>

          {/* Tab Navigation */}
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
            {INTEGRATION_DIFFS.map((diff) => (
              <button
                key={diff.id}
                onClick={() => setActiveDiffId(diff.id)}
                style={{
                  padding: '0.5rem 0.85rem',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  borderRadius: '6px',
                  border: '1px solid',
                  borderColor: activeDiffId === diff.id ? '#2563eb' : '#e2e8f0',
                  backgroundColor: activeDiffId === diff.id ? '#2563eb' : '#f8fafc',
                  color: activeDiffId === diff.id ? '#ffffff' : '#475569',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                {diff.category}
              </button>
            ))}
          </div>

          {/* Diff Box */}
          <div style={{
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            overflow: 'hidden',
            backgroundColor: '#ffffff',
            marginBottom: '1.5rem'
          }}>
            <div style={{
              padding: '0.75rem 1rem',
              backgroundColor: '#f1f5f9',
              borderBottom: '1px solid #e2e8f0',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.5rem'
            }}>
              <div>
                <strong style={{ color: '#0f172a' }}>{activeDiff.title}</strong>
                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{activeDiff.explanation}</div>
              </div>
              <span style={{
                fontSize: '0.75rem',
                fontWeight: 700,
                backgroundColor: '#dbeafe',
                color: '#1e40af',
                padding: '0.2rem 0.6rem',
                borderRadius: '999px'
              }}>
                Lines modified: ~{activeDiff.linesChanged}
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '0' }}>
              {/* Legacy Code */}
              <div style={{ padding: '1rem', borderRight: '1px solid #e2e8f0', backgroundColor: '#fff5f5' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#991b1b', marginBottom: '0.5rem' }}>
                  BEFORE: Legacy Application Pattern
                </div>
                <pre style={{
                  margin: 0,
                  fontSize: '0.8rem',
                  fontFamily: 'monospace',
                  whiteSpace: 'pre-wrap',
                  backgroundColor: '#ffffff',
                  padding: '0.75rem',
                  borderRadius: '6px',
                  border: '1px solid #fecaca',
                  color: '#7f1d1d',
                  lineHeight: 1.4
                }}>
                  {activeDiff.legacyCode}
                </pre>
              </div>

              {/* SSO Code */}
              <div style={{ padding: '1rem', backgroundColor: '#f0fdf4' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#166534', marginBottom: '0.5rem' }}>
                  AFTER: Centralized Keycloak SSO Pattern
                </div>
                <pre style={{
                  margin: 0,
                  fontSize: '0.8rem',
                  fontFamily: 'monospace',
                  whiteSpace: 'pre-wrap',
                  backgroundColor: '#ffffff',
                  padding: '0.75rem',
                  borderRadius: '6px',
                  border: '1px solid #bbf7d0',
                  color: '#14532d',
                  lineHeight: 1.4
                }}>
                  {activeDiff.ssoCode}
                </pre>
              </div>
            </div>
          </div>

          {/* Interactive Request Comparison Simulator */}
          <div style={{
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            padding: '1rem',
            backgroundColor: '#faf5ff'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
              <div>
                <h4 style={{ margin: 0, color: '#6b21a8' }}>
                  ⚡ Live Request Flow Simulator
                </h4>
                <div style={{ fontSize: '0.8rem', color: '#7e22ce' }}>
                  Toggle between legacy session-based request and modern Keycloak OIDC request.
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.25rem', marginTop: '0.25rem' }}>
                <button
                  onClick={() => setSimMode('LEGACY')}
                  style={{
                    padding: '0.35rem 0.75rem',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    borderRadius: '4px',
                    border: '1px solid #cbd5e1',
                    backgroundColor: simMode === 'LEGACY' ? '#dc2626' : '#ffffff',
                    color: simMode === 'LEGACY' ? '#ffffff' : '#64748b',
                    cursor: 'pointer'
                  }}
                >
                  Legacy Mode
                </button>
                <button
                  onClick={() => setSimMode('SSO')}
                  style={{
                    padding: '0.35rem 0.75rem',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    borderRadius: '4px',
                    border: '1px solid #cbd5e1',
                    backgroundColor: simMode === 'SSO' ? '#16a34a' : '#ffffff',
                    color: simMode === 'SSO' ? '#ffffff' : '#64748b',
                    cursor: 'pointer'
                  }}
                >
                  Keycloak SSO Mode
                </button>
              </div>
            </div>

            <div style={{
              backgroundColor: '#ffffff',
              borderRadius: '6px',
              border: '1px solid #e9d5ff',
              padding: '0.75rem',
              fontSize: '0.8rem',
              fontFamily: 'monospace'
            }}>
              {simMode === 'LEGACY' ? (
                <div>
                  <div style={{ color: '#dc2626', fontWeight: 'bold', marginBottom: '0.25rem' }}>
                    [Legacy Request]: Cookie-Bound / Server-Stored Session
                  </div>
                  <div><strong>Request Header:</strong> <code>Cookie: sid=sess_9831fa82b99; X-CSRF-Token=c9a01f</code></div>
                  <div><strong>API Verification:</strong> SQL Query (<code>SELECT * FROM sessions WHERE id = ?</code>) - Adds database latency</div>
                  <div><strong>User Context:</strong> Local DB User record (<code>id: 402, username: 'alice'</code>)</div>
                  <div><strong>Cross-App SSO:</strong> ❌ None (TMS & ERP cannot read this cookie)</div>
                </div>
              ) : (
                <div>
                  <div style={{ color: '#16a34a', fontWeight: 'bold', marginBottom: '0.25rem' }}>
                    [Keycloak SSO Request]: Stateless Cryptographic JWT
                  </div>
                  <div><strong>Request Header:</strong> <code>Authorization: Bearer {token ? token.slice(0, 36) + '...' : 'eyJhbGciOiJSUzI1Ni...'}</code></div>
                  <div><strong>API Verification:</strong> Stateless JWKS signature validation (Zero database queries)</div>
                  <div><strong>User Context:</strong> Keycloak Identity (<code>sub: '5fa8...', preferred_username: 'alice', roles: ['employee', 'manager']</code>)</div>
                  <div><strong>Cross-App SSO:</strong> ✅ Instant (Valid across LMS :6001, TMS :6002, and ERP :6003)</div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
