import React from 'react';
import { useAuth } from '../context/AuthContext';
import { UserProfile } from './UserProfile';
import { ExecutivePitchModal } from './ExecutivePitchModal';
import { AppSwitcher, WorkspaceSelector } from '@corporate-sso/auth-client';

export const Navbar: React.FC = () => {
  const { isAuthenticated, isLoading, login, logout } = useAuth();

  return (
    <header className="corporate-navbar">
      <div className="navbar-container">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <AppSwitcher currentApp="erp" isAuthenticated={isAuthenticated} />
          <div className="navbar-brand">
            <div className="brand-icon">💼</div>
            <div className="brand-text">
              <span className="brand-title">Corporate ERP</span>
              <span className="brand-port">Port 6003</span>
            </div>
          </div>
        </div>

        <nav className="navbar-nav">
          <a href="#employees" className="nav-link active">
            Employees Directory
          </a>
          <a href="#departments" className="nav-link">
            Departments
          </a>
          <a href="#finance" className="nav-link">
            Finance & Reports
          </a>
        </nav>

        <div className="navbar-actions" style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <ExecutivePitchModal />
          {isLoading ? (
             <div className="auth-loading-pill">Connecting SSO...</div>
          ) : isAuthenticated ? (
            <div className="auth-user-bar" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <WorkspaceSelector />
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
