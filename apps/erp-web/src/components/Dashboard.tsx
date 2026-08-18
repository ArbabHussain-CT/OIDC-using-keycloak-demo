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
          <button onClick={() => logout()} className="btn btn-logout-banner">
            🚪 Sign Out of Corporate SSO
          </button>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="card learner-card">
          <h3>📦 Department Expense & Purchase Requisitions</h3>
          <div className="course-cards-list">
            <div className="course-item">
              <div className="course-info">
                <h4>Q3 Engineering Workstation Upgrades</h4>
                <p>Purchase Order #PO-8942 • Amount: $18,400.00</p>
                <div className="ticket-meta-row">
                  <span className="priority-tag priority-medium">APPROVED</span>
                  <span className="text-muted">Vendor: Dell Technologies</span>
                </div>
              </div>
              <button className="btn btn-outline btn-sm">View PO</button>
            </div>

            <div className="course-item">
              <div className="course-info">
                <h4>Annual Cybersecurity Compliance Audit</h4>
                <p>Expense Requisition #ER-1092 • Amount: $6,500.00</p>
                <div className="ticket-meta-row">
                  <span className="priority-tag priority-low">PROCESSING</span>
                  <span className="text-muted">Vendor: InfoSec Auditors Ltd</span>
                </div>
              </div>
              <button className="btn btn-outline btn-sm">View PO</button>
            </div>
          </div>
        </div>

        <AdminPanel />
      </div>

      <TokenInspector />
    </div>
  );
};
