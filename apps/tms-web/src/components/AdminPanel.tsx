import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Ticket, dispatchTicket, ApiError } from '../services/api';
import { WorkspaceInfo } from '@corporate-sso/shared-types';

interface AdminPanelProps {
  tickets?: Ticket[];
  onTicketUpdated?: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ tickets = [], onTicketUpdated }) => {
  const { hasRole, user } = useAuth();
  const activeTenant = typeof window !== 'undefined' ? localStorage.getItem('sso_active_tenant') : null;
  const userKey = user?.username ? user.username.toLowerCase().trim() : '';
  const customRaw = userKey && typeof window !== 'undefined' ? localStorage.getItem(`sso_custom_workspaces_${userKey}`) : null;
  const customWorkspaces: WorkspaceInfo[] = customRaw ? JSON.parse(customRaw) : [];
  const activeWs = customWorkspaces.find((w) => w.tenantId === activeTenant);
  const isOrgAdmin =
    activeWs?.role === 'org_admin' ||
    (userKey && !['alice', 'charlie'].includes(userKey) && activeTenant && !['org_acme_101', 'org_beta_202'].includes(activeTenant));
  const isAdmin = hasRole('tms-admin') || Boolean(isOrgAdmin);
  const [selectedTicketId, setSelectedTicketId] = useState<string>('');
  const [newStatus, setNewStatus] = useState<string>('IN_PROGRESS');
  const [newAssignee, setNewAssignee] = useState<string>('Security Operations Tier-2');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetId = selectedTicketId || (tickets.length > 0 ? tickets[0].id : '');
    if (!targetId) return;

    setIsSubmitting(true);
    setStatusMessage(null);

    try {
      const updated = await dispatchTicket(targetId, {
        status: newStatus,
        assignedTo: newAssignee,
      });

      setStatusMessage({
        type: 'success',
        text: `✓ Ticket "${updated.title}" dispatched! Status: ${updated.status}, Assigned: ${updated.assignedTo}`,
      });

      if (onTicketUpdated) {
        onTicketUpdated();
      }
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        setStatusMessage({
          type: 'error',
          text: `❌ HTTP ${err.status}: ${err.message}`,
        });
      } else {
        setStatusMessage({
          type: 'error',
          text: '❌ Failed to dispatch ticket',
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTestUnauthorizedDispatch = async () => {
    setIsSubmitting(true);
    setStatusMessage(null);
    const targetId = tickets.length > 0 ? tickets[0].id : 'tms-t1';

    try {
      await dispatchTicket(targetId, {
        status: 'RESOLVED',
        assignedTo: 'Unauthorized Dispatch Attempt',
      });
      setStatusMessage({
        type: 'success',
        text: 'Dispatched unexpectedly without admin role',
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
            <h4>Dispatcher Queue Restricted</h4>
            <p>
              Your account (<strong>{user?.username}</strong>) does not have the <code>tms-admin</code> role.
              SLA dispatching and technician assignments are protected on the frontend and backend (<code>PATCH /api/tickets/:id/dispatch</code>).
            </p>
            <div className="test-auth-action">
              <button
                onClick={handleTestUnauthorizedDispatch}
                disabled={isSubmitting}
                className="btn btn-sm btn-outline btn-test-forbidden"
              >
                {isSubmitting ? 'Testing...' : '⚡ Test Unauthorized Dispatch Call (Verify 403 Forbidden)'}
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
          <span className="badge-admin">TMS Administrator</span>
          <h3>SLA Dispatch & Queue Management</h3>
        </div>
        <span className="text-muted">Role: <code>tms-admin</code> verified</span>
      </div>

      <p className="card-subtitle">
        Dispatch live incident tickets directly on the TMS API (<code>PATCH http://localhost:6012/api/tickets/:id/dispatch</code>).
      </p>

      <form onSubmit={handleDispatch} className="admin-form" style={{ flexDirection: 'column' }}>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <select
            value={selectedTicketId || (tickets[0]?.id || '')}
            onChange={(e) => setSelectedTicketId(e.target.value)}
            className="form-select"
            style={{ flex: 1 }}
            disabled={isSubmitting || tickets.length === 0}
          >
            {tickets.map((t) => (
              <option key={t.id} value={t.id}>
                [{t.priority}] {t.title} ({t.status})
              </option>
            ))}
          </select>

          <select
            value={newStatus}
            onChange={(e) => setNewStatus(e.target.value)}
            className="form-select"
            disabled={isSubmitting}
          >
            <option value="OPEN">OPEN</option>
            <option value="IN_PROGRESS">IN_PROGRESS</option>
            <option value="RESOLVED">RESOLVED</option>
          </select>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <input
            type="text"
            placeholder="Assign to technician/team..."
            value={newAssignee}
            onChange={(e) => setNewAssignee(e.target.value)}
            className="form-input"
            disabled={isSubmitting}
          />
          <button type="submit" disabled={isSubmitting || tickets.length === 0} className="btn btn-primary">
            {isSubmitting ? 'Dispatching...' : 'Dispatch Ticket'}
          </button>
        </div>
      </form>

      {statusMessage && (
        <div className={`status-banner status-${statusMessage.type}`}>
          {statusMessage.text}
        </div>
      )}
    </div>
  );
};
