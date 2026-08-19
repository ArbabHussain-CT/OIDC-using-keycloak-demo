import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { AdminPanel } from './AdminPanel';
import { TokenInspector } from './TokenInspector';
import { RoleMatrix } from './RoleMatrix';
import { IdentityMappingView } from './IdentityMappingView';
import { AuthErrorSimulator } from './AuthErrorSimulator';
import { IntegrationSimulator } from './IntegrationSimulator';
import { ApiActivityLog } from './ApiActivityLog';



import { Ticket, fetchTickets, createTicket, fetchHealth } from '../services/api';

export const Dashboard: React.FC = () => {
  const { isAuthenticated, user, login, logout } = useAuth();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loadingTickets, setLoadingTickets] = useState<boolean>(false);
  const [ticketsError, setTicketsError] = useState<string | null>(null);
  const [apiHealth, setApiHealth] = useState<{ status: string; port: number } | null>(null);

  // New ticket modal/form state
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Network');
  const [newPriority, setNewPriority] = useState('MEDIUM');
  const [submittingTicket, setSubmittingTicket] = useState(false);
  const [ticketSubmitSuccess, setTicketSubmitSuccess] = useState<string | null>(null);
  const isFetchingRef = React.useRef(false);

  const loadTickets = useCallback(async () => {
    if (!isAuthenticated || isFetchingRef.current) return;
    isFetchingRef.current = true;
    setLoadingTickets(true);
    setTicketsError(null);
    try {
      const data = await fetchTickets();
      setTickets(data);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to fetch tickets from TMS API';
      setTicketsError(msg);
    } finally {
      setLoadingTickets(false);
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
      loadTickets();
    }

    const handleWorkspaceChange = () => {
      loadTickets();
    };

    window.addEventListener('sso:workspace-change', handleWorkspaceChange);
    return () => {
      window.removeEventListener('sso:workspace-change', handleWorkspaceChange);
    };
  }, [isAuthenticated, loadTickets]);

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    setSubmittingTicket(true);
    setTicketSubmitSuccess(null);
    try {
      const ticket = await createTicket({
        title: newTitle.trim(),
        category: newCategory,
        priority: newPriority,
      });
      setTicketSubmitSuccess(`✓ Ticket "${ticket.title}" submitted successfully to TMS API!`);
      setNewTitle('');
      loadTickets();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to submit ticket';
      setTicketsError(msg);
    } finally {
      setSubmittingTicket(false);
      setTimeout(() => setTicketSubmitSuccess(null), 4000);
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
          <div className="hero-badge">Corporate SSO Product 2 of 3</div>

          <h1 className="hero-title">Corporate Ticket Management System</h1>
          <p className="hero-subtitle">
            Submit IT service requests, track infrastructure incidents, and coordinate SLA resolutions
            across corporate departments using centralized Keycloak Single Sign-On.
          </p>
          <div className="hero-actions">
            <button onClick={() => login()} className="btn btn-primary btn-lg">
              Sign In with Corporate SSO
            </button>
          </div>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">🎫</div>
            <h3>IT Service Requests</h3>
            <p>Report hardware, network, and access issues with real-time status tracking.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">⚡</div>
            <h3>Centralized SSO Session</h3>
            <p>Seamless authentication sharing with LMS (:6001) and ERP (:6003) via Keycloak realm.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🛡️</div>
            <h3>SLA Queue Access Control</h3>
            <p>Role-restricted ticket dispatching and technician assignments for <code>tms-admin</code>.</p>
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
              You are authenticated via Keycloak client <code>corporate-tms</code> on port 6002.
            </p>
          </div>
          <div className="banner-actions">
            {apiHealth ? (
              <span className="api-status-badge api-status-online">
                ● TMS API Online (:6012)
              </span>
            ) : (
              <span className="api-status-badge api-status-offline">
                ○ TMS API Disconnected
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
              <h3>📋 Active Incident & Service Tickets</h3>
              <p className="card-subtitle">Live data fetched from Node.js API (<code>GET http://localhost:6012/api/tickets</code>)</p>
            </div>
            <button
              onClick={() => loadTickets()}
              disabled={loadingTickets}
              className="btn btn-sm btn-outline"
            >
              {loadingTickets ? '⏳ Refreshing...' : '🔄 Refresh API Data'}
            </button>
          </div>

          {ticketsError && (
            <div className="error-alert">
              ⚠️ <strong>API Error:</strong> {ticketsError}
            </div>
          )}

          {ticketSubmitSuccess && (
            <div className="status-banner status-success">
              {ticketSubmitSuccess}
            </div>
          )}

          {/* Quick Submit Form */}
          <form onSubmit={handleCreateTicket} className="admin-form" style={{ marginTop: '0.25rem' }}>
            <input
              type="text"
              placeholder="Submit new IT service request..."
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="form-input"
              disabled={submittingTicket}
            />
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="form-select"
              disabled={submittingTicket}
            >
              <option value="Network">Network</option>
              <option value="Security">Security</option>
              <option value="Hardware">Hardware</option>
              <option value="Access">Access</option>
            </select>
            <button type="submit" disabled={submittingTicket} className="btn btn-primary btn-sm">
              {submittingTicket ? 'Submitting...' : '+ Submit Ticket'}
            </button>
          </form>

          {loadingTickets && tickets.length === 0 ? (
            <div className="loading-placeholder">Loading tickets from TMS API...</div>
          ) : (
            <div className="course-cards-list">
              {tickets.map((t) => (
                <div key={t.id} className="course-item">
                  <div className="course-info">
                    <div className="course-title-row">
                      <h4>{t.title}</h4>
                      <span className="category-tag">{t.category}</span>
                    </div>
                    <p className="course-meta">
                      Requester: <code>{t.requester}</code> • Assigned: <strong>{t.assignedTo}</strong>
                    </p>
                    <div className="ticket-meta-row">
                      <span className={`priority-tag priority-${t.priority.toLowerCase()}`}>{t.priority}</span>
                      <span className={`status-tag status-${t.status.toLowerCase()}`}>{t.status}</span>
                      <span className="text-muted" style={{ fontSize: '0.6875rem' }}>
                        {new Date(t.createdAt).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <AdminPanel tickets={tickets} onTicketUpdated={loadTickets} />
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

