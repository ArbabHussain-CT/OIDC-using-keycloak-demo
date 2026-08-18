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
          <div className="hero-badge">Corporate SSO Product 1 of 3</div>
          <h1 className="hero-title">Corporate Learning Management System</h1>
          <p className="hero-subtitle">
            Access enterprise training modules, track skill certifications, and complete compliance courses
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
            <div className="feature-icon">🔐</div>
            <h3>OIDC + PKCE Authentication</h3>
            <p>Protected by Keycloak Authorization Code Flow with Proof Key for Code Exchange (PKCE S256).</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🌐</div>
            <h3>Single Sign-On (SSO)</h3>
            <p>Log in once and transition effortlessly across LMS (:6001), TMS (:6002), and ERP (:6003).</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">👥</div>
            <h3>Role-Based Access Control</h3>
            <p>Dynamic permissions for standard learners (<code>lms-user</code>) and course managers (<code>lms-admin</code>).</p>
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
              You are authenticated via Keycloak client <code>corporate-lms</code>. Explore your assigned training or view admin controls.
            </p>
          </div>
          <button onClick={() => logout()} className="btn btn-logout-banner">
            🚪 Sign Out of Corporate SSO
          </button>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="card learner-card">
          <h3>📖 My Active Courses</h3>
          <div className="course-cards-list">
            <div className="course-item">
              <div className="course-info">
                <h4>Information Security & Data Protection</h4>
                <p>Mandatory annual employee security certification.</p>
                <div className="progress-bar-container">
                  <div className="progress-bar" style={{ width: '75%' }}></div>
                </div>
                <span className="progress-text">75% completed (3 of 4 modules)</span>
              </div>
              <button className="btn btn-outline btn-sm">Resume</button>
            </div>

            <div className="course-item">
              <div className="course-info">
                <h4>Microservices & Distributed Systems</h4>
                <p>Enterprise backend architecture patterns.</p>
                <div className="progress-bar-container">
                  <div className="progress-bar" style={{ width: '30%' }}></div>
                </div>
                <span className="progress-text">30% completed (1 of 3 modules)</span>
              </div>
              <button className="btn btn-outline btn-sm">Resume</button>
            </div>
          </div>
        </div>

        <AdminPanel />
      </div>

      <TokenInspector />
    </div>
  );
};
