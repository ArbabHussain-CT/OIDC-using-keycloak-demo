import React from 'react';
import { useAuth } from '../context/AuthContext';
import { UserProfile } from './UserProfile';
import { ExecutivePitchModal } from './ExecutivePitchModal';
import { AppSwitcher } from '@corporate-sso/auth-client';

export const Navbar: React.FC = () => {
  const { isAuthenticated, isLoading, login, logout } = useAuth();

  return (
    <header className="corporate-navbar">
      <div className="navbar-container">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <AppSwitcher currentApp="tms" isAuthenticated={isAuthenticated} />
          <div className="navbar-brand">
            <div className="brand-icon">🎯</div>
            <div className="brand-text">
              <span className="brand-title">Corporate TMS</span>
              <span className="brand-port">Port 6002</span>
            </div>
          </div>
        </div>

        <nav className="navbar-nav">
          <a href="http://localhost:6001" className="nav-link" title="Open LMS with active Keycloak SSO session">
            LMS (:6001) {isAuthenticated && <span className="sso-badge-dot" title="SSO Active">●</span>}
          </a>
          <a href="http://localhost:6002" className="nav-link active">
            TMS
          </a>
          <a href="http://localhost:6003" className="nav-link" title="Open ERP with active Keycloak SSO session">
            ERP (:6003) {isAuthenticated && <span className="sso-badge-dot" title="SSO Active">●</span>}
          </a>
          <a href="http://localhost:6004" className="nav-link" title="Open Angular Portal with active Keycloak SSO session">
            Angular (:6004) {isAuthenticated && <span className="sso-badge-dot" title="SSO Active">●</span>}
          </a>
          <a href="http://localhost:6080" target="_blank" rel="noreferrer" className="nav-link nav-link-external">
            Keycloak IdP ↗
          </a>
        </nav>

        <div className="navbar-actions" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ExecutivePitchModal />
          {isLoading ? (
            <div className="auth-loading-pill">Connecting SSO...</div>
          ) : isAuthenticated ? (
            <div className="auth-user-bar">
              <UserProfile />
              <button onClick={() => logout()} className="btn btn-logout">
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
