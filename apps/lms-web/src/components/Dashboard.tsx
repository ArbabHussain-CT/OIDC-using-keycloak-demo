import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { AdminPanel } from './AdminPanel';
import { TokenInspector } from './TokenInspector';
import { RoleMatrix } from './RoleMatrix';
import { IdentityMappingView } from './IdentityMappingView';
import { AuthErrorSimulator } from './AuthErrorSimulator';
import { IntegrationSimulator } from './IntegrationSimulator';
import { ApiActivityLog } from './ApiActivityLog';



import { Course, fetchCourses, fetchHealth } from '../services/api';

export const Dashboard: React.FC = () => {
  const { isAuthenticated, user, login, logout } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loadingCourses, setLoadingCourses] = useState<boolean>(false);
  const [coursesError, setCoursesError] = useState<string | null>(null);
  const [apiHealth, setApiHealth] = useState<{ status: string; port: number } | null>(null);
  const isFetchingRef = React.useRef(false);

  const loadCourses = useCallback(async () => {
    if (!isAuthenticated || isFetchingRef.current) return;
    isFetchingRef.current = true;
    setLoadingCourses(true);
    setCoursesError(null);
    try {
      const data = await fetchCourses();
      setCourses(data);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to fetch courses from LMS API';
      setCoursesError(msg);
    } finally {
      setLoadingCourses(false);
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
      loadCourses();
    }

    const handleWorkspaceChange = () => {
      loadCourses();
    };

    window.addEventListener('sso:workspace-change', handleWorkspaceChange);
    return () => {
      window.removeEventListener('sso:workspace-change', handleWorkspaceChange);
    };
  }, [isAuthenticated, loadCourses]);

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
              You are authenticated via Keycloak client <code>corporate-lms</code>. Explore your assigned training or view admin controls.
            </p>
          </div>
          <div className="banner-actions">
            {apiHealth ? (
              <span className="api-status-badge api-status-online">
                ● LMS API Online (:6011)
              </span>
            ) : (
              <span className="api-status-badge api-status-offline">
                ○ LMS API Disconnected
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
              <h3>📖 Available & Enrolled Courses</h3>
              <p className="card-subtitle">Live data fetched from Node.js API (<code>GET http://localhost:6011/api/courses</code>)</p>
            </div>
            <button
              onClick={() => loadCourses()}
              disabled={loadingCourses}
              className="btn btn-sm btn-outline"
            >
              {loadingCourses ? '⏳ Refreshing...' : '🔄 Refresh API Data'}
            </button>
          </div>

          {coursesError && (
            <div className="error-alert">
              ⚠️ <strong>API Error:</strong> {coursesError}
            </div>
          )}

          {loadingCourses && courses.length === 0 ? (
            <div className="loading-placeholder">Loading course catalog from LMS API...</div>
          ) : (
            <div className="course-cards-list">
              {courses.map((course, idx) => (
                <div key={course.id} className="course-item">
                  <div className="course-info">
                    <div className="course-title-row">
                      <h4>{course.title}</h4>
                      <span className="category-tag">{course.category}</span>
                    </div>
                    <p className="course-meta">
                      ⏱ Duration: <strong>{course.duration}</strong> • 👥 {course.studentsCount} enrolled
                      {course.createdBy && (
                        <span> • Published by: <code>{course.createdBy}</code></span>
                      )}
                    </p>
                    <div className="progress-bar-container">
                      <div
                        className="progress-bar"
                        style={{ width: idx === 0 ? '75%' : idx === 1 ? '30%' : '0%' }}
                      ></div>
                    </div>
                    <span className="progress-text">
                      {idx === 0 ? '75% completed (3 of 4 modules)' : idx === 1 ? '30% completed' : 'Ready to start'}
                    </span>
                  </div>
                  <button className="btn btn-outline btn-sm">
                    {idx === 0 ? 'Resume' : idx === 1 ? 'Continue' : 'Start Course'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <AdminPanel onCourseCreated={loadCourses} />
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

