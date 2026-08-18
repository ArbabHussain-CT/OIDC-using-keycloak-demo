import React from 'react';
import { useAuth } from '../context/AuthContext';
import { AdminPanel } from './AdminPanel';
import { TokenInspector } from './TokenInspector';

export const Dashboard: React.FC = () => {
  const { isAuthenticated, user, login, logout } = useAuth();

  if (!isAuthenticated) {
    return (
      <div className="landing-container">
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
          <button onClick={() => logout()} className="btn btn-logout-banner">
            🚪 Sign Out of Corporate SSO
          </button>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="card learner-card">
          <h3>📋 My Active Service Requests</h3>
          <div className="course-cards-list">
            <div className="course-item">
              <div className="course-info">
                <h4>GitHub Enterprise Organization Access</h4>
                <p>Requesting developer seat in repository team.</p>
                <div className="ticket-meta-row">
                  <span className="priority-tag priority-medium">MEDIUM</span>
                  <span className="status-tag status-in_progress">IN PROGRESS</span>
                  <span className="text-muted">Assigned: DevSecOps</span>
                </div>
              </div>
              <button className="btn btn-outline btn-sm">View Details</button>
            </div>

            <div className="course-item">
              <div className="course-info">
                <h4>Production Monitoring Dashboard Access</h4>
                <p>Grafana viewer credentials request.</p>
                <div className="ticket-meta-row">
                  <span className="priority-tag priority-low">LOW</span>
                  <span className="status-tag status-open">OPEN</span>
                  <span className="text-muted">Assigned: IT Support</span>
                </div>
              </div>
              <button className="btn btn-outline btn-sm">View Details</button>
            </div>
          </div>
        </div>

        <AdminPanel />
      </div>

      <TokenInspector />
    </div>
  );
};
