import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { UserProfile } from './UserProfile';
import { ExecutivePitchModal } from './ExecutivePitchModal';
import { AppSwitcher, WorkspaceSelector, RegistrationModal } from '@corporate-sso/auth-client';

export const Navbar: React.FC = () => {
  const { isAuthenticated, isLoading, login, logout } = useAuth();
  const [isRegModalOpen, setIsRegModalOpen] = useState(false);

  return (
    <header className="corporate-navbar">
      <div className="navbar-container">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <AppSwitcher currentApp="lms" isAuthenticated={isAuthenticated} />
          <div className="navbar-brand">
            <div className="brand-icon">📚</div>
            <div className="brand-text">
              <span className="brand-title">Corporate LMS</span>
              <span className="brand-port">Port 6001</span>
            </div>
          </div>
        </div>

        <nav className="navbar-nav">
          <a href="#courses" className="nav-link active">
            Courses & Catalog
          </a>
          <a href="#enrollments" className="nav-link">
            My Enrollments
          </a>
          <a href="#assessments" className="nav-link">
            Assessments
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <button
                type="button"
                onClick={() => setIsRegModalOpen(true)}
                className="btn btn-outline"
                style={{ fontSize: '0.85rem', fontWeight: 600, padding: '0.45rem 0.85rem' }}
              >
                ✨ Register / Free Trial
              </button>
              <button onClick={() => login()} className="btn btn-primary">
                Sign In with Corporate SSO
              </button>
            </div>
          )}
        </div>
      </div>

      <RegistrationModal
        isOpen={isRegModalOpen}
        onClose={() => setIsRegModalOpen(false)}
      />
    </header>
  );
};
