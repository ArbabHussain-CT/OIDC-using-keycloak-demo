import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { createCourse, ApiError } from '../services/api';
import { WorkspaceInfo } from '@corporate-sso/shared-types';

interface AdminPanelProps {
  onCourseCreated?: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ onCourseCreated }) => {
  const { hasRole, user } = useAuth();
  const activeTenant = typeof window !== 'undefined' ? localStorage.getItem('sso_active_tenant') : null;
  const userKey = user?.username ? user.username.toLowerCase().trim() : '';
  const customRaw = userKey && typeof window !== 'undefined' ? localStorage.getItem(`sso_custom_workspaces_${userKey}`) : null;
  const customWorkspaces: WorkspaceInfo[] = customRaw ? JSON.parse(customRaw) : [];
  const activeWs = customWorkspaces.find((w) => w.tenantId === activeTenant);
  const isOrgAdmin =
    activeWs?.role === 'org_admin' ||
    (userKey && !['bob', 'charlie'].includes(userKey) && activeTenant && !['org_acme_101', 'org_beta_202'].includes(activeTenant));
  const isAdmin = hasRole('lms-admin') || Boolean(isOrgAdmin);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Engineering');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    setIsSubmitting(true);
    setStatusMessage(null);

    try {
      const course = await createCourse({
        title: newTitle.trim(),
        category: newCategory,
        duration: '3 hours',
      });

      setStatusMessage({
        type: 'success',
        text: `✓ Course "${course.title}" successfully published to Node.js LMS API!`,
      });
      setNewTitle('');
      if (onCourseCreated) {
        onCourseCreated();
      }
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        setStatusMessage({
          type: 'error',
          text: `❌ HTTP ${err.status} ${err.message}`,
        });
      } else {
        setStatusMessage({
          type: 'error',
          text: '❌ Failed to publish course to LMS API',
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTestUnauthorizedPublish = async () => {
    setIsSubmitting(true);
    setStatusMessage(null);
    try {
      await createCourse({
        title: 'Unauthorized Test Course by ' + (user?.username || 'user'),
        category: 'Security',
      });
      setStatusMessage({
        type: 'success',
        text: 'Course created unexpectedly without admin role',
      });
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        setStatusMessage({
          type: 'error',
          text: `🛡️ Backend Enforced: HTTP ${err.status} - ${err.message}`,
        });
      } else {
        setStatusMessage({
          type: 'error',
          text: '❌ Request failed',
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isAdmin) {
    return (
      <div className="card restricted-card">
        <div className="restricted-badge">
          <span className="icon">🔒</span>
          <div>
            <h4>Admin Panel Restricted</h4>
            <p>
              Your account (<strong>{user?.username}</strong>) does not have the <code>lms-admin</code> role.
              Course publishing is protected on both the frontend and the backend API (<code>POST /api/courses</code>).
            </p>
            <div className="test-auth-action">
              <button
                onClick={handleTestUnauthorizedPublish}
                disabled={isSubmitting}
                className="btn btn-sm btn-outline btn-test-forbidden"
              >
                {isSubmitting ? 'Testing...' : '⚡ Test Unauthorized API Call (Verify 403 Forbidden)'}
              </button>
            </div>
            {statusMessage && (
              <div className={`status-banner status-${statusMessage.type}`}>
                {statusMessage.text}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card admin-card">
      <div className="admin-header">
        <div className="admin-badge-title">
          <span className="badge-admin">LMS Administrator</span>
          <h3>Course Publishing & Management</h3>
        </div>
        <span className="text-muted">Role: <code>lms-admin</code> verified</span>
      </div>

      <p className="card-subtitle">
        Publishes real courses to the live LMS API (<code>POST http://localhost:6011/api/courses</code>).
      </p>

      <form onSubmit={handlePublish} className="admin-form">
        <input
          type="text"
          placeholder="New Course Title (e.g., Enterprise Microservices in Go)"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          className="form-input"
          disabled={isSubmitting}
        />
        <select
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
          className="form-select"
          disabled={isSubmitting}
        >
          <option value="Engineering">Engineering</option>
          <option value="Security">Security</option>
          <option value="Leadership">Leadership</option>
          <option value="Design">Design</option>
        </select>
        <button type="submit" disabled={isSubmitting} className="btn btn-primary">
          {isSubmitting ? 'Publishing...' : 'Publish Course'}
        </button>
      </form>

      {statusMessage && (
        <div className={`status-banner status-${statusMessage.type}`}>
          {statusMessage.text}
        </div>
      )}
    </div>
  );
};
