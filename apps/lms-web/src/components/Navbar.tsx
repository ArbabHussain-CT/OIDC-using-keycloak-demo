import React from 'react';
import { useAuth } from '../context/AuthContext';
import { UserProfile } from './UserProfile';

export const Navbar: React.FC = () => {
  const { isAuthenticated, isLoading, login, logout } = useAuth();

  return (
    <header className="corporate-navbar">
      <div className="navbar-container">
        <div className="navbar-brand">
          <div className="brand-icon">📚</div>
          <div className="brand-text">
            <span className="brand-title">Corporate LMS</span>
            <span className="brand-port">Port 6001</span>
          </div>
        </div>

        <nav className="navbar-nav">
          <a href="http://localhost:6001" className="nav-link active">LMS</a>
          <a href="http://localhost:6002" className="nav-link">TMS (:6002)</a>
          <a href="http://localhost:6003" className="nav-link">ERP (:6003)</a>
          <a href="http://localhost:6080" target="_blank" rel="noreferrer" className="nav-link nav-link-external">
            Keycloak IdP ↗
          </a>
        </nav>

        <div className="navbar-actions">
          {isLoading ? (
            <div className="auth-loading-pill">Connecting SSO...</div>
          ) : isAuthenticated ? (
            <div className="auth-user-bar">
              <UserProfile />
              <button onClick={() => logout()} className="btn btn-outline">
                Sign Out
              </button>
            </div>
          ) : (
            <button onClick={() => login()} className="btn btn-primary">
              Sign In with Corporate SSO
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
