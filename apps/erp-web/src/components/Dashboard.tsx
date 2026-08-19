import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { AdminPanel } from './AdminPanel';
import { TokenInspector } from './TokenInspector';
import { RoleMatrix } from './RoleMatrix';
import { IdentityMappingView } from './IdentityMappingView';
import { AuthErrorSimulator } from './AuthErrorSimulator';
import { IntegrationSimulator } from './IntegrationSimulator';
import { ApiActivityLog } from './ApiActivityLog';



import { Requisition, fetchRequisitions, createRequisition, fetchHealth } from '../services/api';

export const Dashboard: React.FC = () => {
  const { isAuthenticated, user, login, logout } = useAuth();
  const [requisitions, setRequisitions] = useState<Requisition[]>([]);
  const [loadingRequisitions, setLoadingRequisitions] = useState<boolean>(false);
  const [requisitionsError, setRequisitionsError] = useState<string | null>(null);
  const [apiHealth, setApiHealth] = useState<{ status: string; port: number } | null>(null);

  // New requisition form state
  const [newTitle, setNewTitle] = useState('');
  const [newDept, setNewDept] = useState('Engineering');
  const [newAmount, setNewAmount] = useState('');
  const [newVendor, setNewVendor] = useState('Corporate Procurement');
  const [submittingReq, setSubmittingReq] = useState(false);
  const [reqSuccess, setReqSuccess] = useState<string | null>(null);
  const isFetchingRef = React.useRef(false);

  const loadRequisitions = useCallback(async () => {
    if (!isAuthenticated || isFetchingRef.current) return;
    isFetchingRef.current = true;
    setLoadingRequisitions(true);
    setRequisitionsError(null);
    try {
      const data = await fetchRequisitions();
      setRequisitions(data);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to fetch requisitions from ERP API';
      setRequisitionsError(msg);
    } finally {
      setLoadingRequisitions(false);
      isFetchingRef.current = false;
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchHealth()
      .then((health) => setApiHealth({ status: health.status, port: health.port }))
      .catch(() => setApiHealth(null));
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      loadRequisitions();
    }

    const handleWorkspaceChange = () => {
      loadRequisitions();
    };

    window.addEventListener('sso:workspace-change', handleWorkspaceChange);
    return () => {
      window.removeEventListener('sso:workspace-change', handleWorkspaceChange);
    };
  }, [isAuthenticated, loadRequisitions]);

  const handleCreateRequisition = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newAmount) return;

    setSubmittingReq(true);
    setReqSuccess(null);
    try {
      const req = await createRequisition({
        title: newTitle.trim(),
        department: newDept,
        amount: parseFloat(newAmount) || 0,
        vendor: newVendor,
      });
      setReqSuccess(`✓ Purchase requisition "${req.title}" submitted successfully (${req.poNumber})!`);
      setNewTitle('');
      setNewAmount('');
      loadRequisitions();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to submit purchase requisition';
      setRequisitionsError(msg);
    } finally {
      setSubmittingReq(false);
      setTimeout(() => setReqSuccess(null), 4000);
    }
  };

  const [loggedOutBanner, setLoggedOutBanner] = useState<boolean>(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('logged_out') === 'true') {
      setLoggedOutBanner(true);
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  if (!isAuthenticated) {
    return (
      <div className="landing-container">
        {loggedOutBanner && (
          <div className="status-banner status-success" style={{ textAlign: 'center', padding: '0.85rem' }}>
            🚪 <strong>Signed Out:</strong> You have successfully logged out of Corporate SSO. Your session has been revoked across all corporate applications.
          </div>
        )}
        <div className="hero-section">
          <div className="hero-badge">Corporate SSO Product 3 of 3</div>

          <h1 className="hero-title">Corporate Enterprise Resource Planning</h1>
          <p className="hero-subtitle">
            Manage corporate financial assets, procurement requisitions, inventory allocations, and fiscal reporting
            seamlessly using centralized Keycloak Single Sign-On.
          </p>
          <div className="hero-actions">
            <button onClick={() => login()} className="btn btn-primary btn-lg">
              Sign In with Corporate SSO
            </button>
          </div>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">💼</div>
            <h3>Procurement & Expenses</h3>
            <p>Submit department purchase orders, monitor requisitions, and audit departmental budgets.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🌐</div>
            <h3>Unified Corporate Identity</h3>
            <p>Single Keycloak credential works across LMS (:6001), TMS (:6002), and ERP (:6003).</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📊</div>
            <h3>Financial Governance (RBAC)</h3>
            <p>Restricted general ledger access and fiscal auditing controls for <code>erp-admin</code>.</p>
          </div>
        </div>

        <ApiActivityLog />
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="welcome-banner">
        <div className="welcome-banner-content">
          <div>
            <h2>Welcome, {user?.firstName || user?.username}! 👋</h2>
            <p>
              You are authenticated via Keycloak client <code>corporate-erp</code> on port 6003.
            </p>
          </div>
          <div className="banner-actions">
            {apiHealth ? (
              <span className="api-status-badge api-status-online">
                ● ERP API Online (:6013)
              </span>
            ) : (
              <span className="api-status-badge api-status-offline">
                ○ ERP API Disconnected
              </span>
            )}
            <button onClick={() => logout()} className="btn btn-logout-banner">
              🚪 Sign Out of Corporate SSO
            </button>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="card learner-card">
          <div className="card-header-actions">
            <div>
              <h3>📦 Department Expense & Purchase Requisitions</h3>
              <p className="card-subtitle">Live data fetched from Node.js API (<code>GET http://localhost:6013/api/requisitions</code>)</p>
            </div>
            <button
              onClick={() => loadRequisitions()}
              disabled={loadingRequisitions}
              className="btn btn-sm btn-outline"
            >
              {loadingRequisitions ? '⏳ Refreshing...' : '🔄 Refresh API Data'}
            </button>
          </div>

          {requisitionsError && (
            <div className="error-alert">
              ⚠️ <strong>API Error:</strong> {requisitionsError}
            </div>
          )}

          {reqSuccess && (
            <div className="status-banner status-success">
              {reqSuccess}
            </div>
          )}

          {/* Quick Submit Form */}
          <form onSubmit={handleCreateRequisition} className="admin-form" style={{ marginTop: '0.25rem' }}>
            <input
              type="text"
              placeholder="Requisition item description..."
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="form-input"
              disabled={submittingReq}
            />
            <input
              type="number"
              placeholder="Amount ($)"
              value={newAmount}
              onChange={(e) => setNewAmount(e.target.value)}
              className="form-input"
              style={{ maxWidth: '110px' }}
              disabled={submittingReq}
            />
            <select
              value={newDept}
              onChange={(e) => setNewDept(e.target.value)}
              className="form-select"
              disabled={submittingReq}
            >
              <option value="Engineering">Engineering</option>
              <option value="Security">Security</option>
              <option value="Operations">Operations</option>
              <option value="Finance">Finance</option>
            </select>
            <button type="submit" disabled={submittingReq} className="btn btn-primary btn-sm">
              {submittingReq ? 'Submitting...' : '+ Submit PO'}
            </button>
          </form>

          {loadingRequisitions && requisitions.length === 0 ? (
            <div className="loading-placeholder">Loading requisitions from ERP API...</div>
          ) : (
            <div className="course-cards-list">
              {requisitions.map((req) => (
                <div key={req.id} className="course-item">
                  <div className="course-info">
                    <div className="course-title-row">
                      <h4>{req.title}</h4>
                      <span className="category-tag">{req.poNumber}</span>
                    </div>
                    <p className="course-meta">
                      Dept: <strong>{req.department}</strong> • Requester: <code>{req.requester}</code> • Vendor: <em>{req.vendor}</em>
                    </p>
                    <div className="ticket-meta-row">
                      <span className="priority-tag priority-medium">${req.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                      <span className={`status-tag status-${req.status.toLowerCase()}`}>{req.status}</span>
                      <span className="text-muted" style={{ fontSize: '0.6875rem' }}>
                        {new Date(req.createdAt).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <AdminPanel />
      </div>

      <TokenInspector />

      <RoleMatrix />

      <IdentityMappingView />

      <AuthErrorSimulator />

      <IntegrationSimulator />

      <ApiActivityLog />


    </div>
  );
};

