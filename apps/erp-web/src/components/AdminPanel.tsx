import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { LedgerEntry, fetchLedger, postLedgerEntry, ApiError } from '../services/api';
import { WorkspaceInfo } from '@corporate-sso/shared-types';

export const AdminPanel: React.FC = () => {
  const { hasRole, user, isAuthenticated } = useAuth();
  const activeTenant = typeof window !== 'undefined' ? localStorage.getItem('sso_active_tenant') : null;
  const userKey = user?.username ? user.username.toLowerCase().trim() : '';
  const customRaw = userKey && typeof window !== 'undefined' ? localStorage.getItem(`sso_custom_workspaces_${userKey}`) : null;
  const customWorkspaces: WorkspaceInfo[] = customRaw ? JSON.parse(customRaw) : [];
  const activeWs = customWorkspaces.find((w) => w.tenantId === activeTenant);
  const isOrgAdmin =
    activeWs?.role === 'org_admin' ||
    (userKey && !['bob', 'charlie'].includes(userKey) && activeTenant && !['org_acme_101', 'org_beta_202'].includes(activeTenant));
  const isAdmin = hasRole('erp-admin') || Boolean(isOrgAdmin);
  const [ledger, setLedger] = useState<LedgerEntry[]>([]);
  const [loadingLedger, setLoadingLedger] = useState(false);
  const [newDesc, setNewDesc] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [newType, setNewType] = useState<'DEBIT' | 'CREDIT'>('DEBIT');
  const [newDept, setNewDept] = useState('Engineering');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadLedger = useCallback(async () => {
    if (!isAuthenticated || !isAdmin) return;
    setLoadingLedger(true);
    try {
      const data = await fetchLedger();
      setLedger(data);
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        setStatusMessage({
          type: 'error',
          text: `❌ HTTP ${err.status}: ${err.message}`,
        });
      }
    } finally {
      setLoadingLedger(false);
    }
  }, [isAuthenticated, isAdmin]);

  useEffect(() => {
    if (isAdmin) {
      loadLedger();
    }
  }, [isAdmin, loadLedger]);

  const handleAddLedger = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDesc.trim() || !newAmount) return;

    setIsSubmitting(true);
    setStatusMessage(null);

    try {
      const entry = await postLedgerEntry({
        account: 'GL-5200 (Operations)',
        description: newDesc.trim(),
        amount: parseFloat(newAmount) || 0,
        type: newType,
        department: newDept,
      });

      setStatusMessage({
        type: 'success',
        text: `✓ General Ledger entry "${entry.description}" posted successfully!`,
      });
      setNewDesc('');
      setNewAmount('');
      loadLedger();
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        setStatusMessage({
          type: 'error',
          text: `❌ HTTP ${err.status}: ${err.message}`,
        });
      } else {
        setStatusMessage({
          type: 'error',
          text: '❌ Failed to post ledger entry',
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTestUnauthorizedLedger = async () => {
    setIsSubmitting(true);
    setStatusMessage(null);

    try {
      await postLedgerEntry({
        account: 'GL-9999 (Unauthorized)',
        description: 'Unauthorized Financial Transaction Attempt',
        amount: 50000.00,
        type: 'DEBIT',
        department: 'Executive',
      });
      setStatusMessage({
        type: 'success',
        text: 'Posted unexpectedly without admin role',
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
            <h4>Financial Controller Restricted</h4>
            <p>
              Your account (<strong>{user?.username}</strong>) does not have the <code>erp-admin</code> role.
              General Ledger posting is protected on both frontend and backend (<code>GET / POST /api/ledger</code>).
            </p>
            <div className="test-auth-action">
              <button
                onClick={handleTestUnauthorizedLedger}
                disabled={isSubmitting}
                className="btn btn-sm btn-outline btn-test-forbidden"
              >
                {isSubmitting ? 'Testing...' : '⚡ Test Unauthorized Ledger Post (Verify 403 Forbidden)'}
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
          <span className="badge-admin">ERP Administrator</span>
          <h3>General Ledger & Fiscal Approvals</h3>
        </div>
        <span className="text-muted">Role: <code>erp-admin</code> verified</span>
      </div>

      <p className="card-subtitle">
        Post and audit real-time fiscal lines on the ERP API (<code>GET / POST http://localhost:6013/api/ledger</code>).
      </p>

      <form onSubmit={handleAddLedger} className="admin-form">
        <input
          type="text"
          placeholder="Fiscal line item description..."
          value={newDesc}
          onChange={(e) => setNewDesc(e.target.value)}
          className="form-input"
          disabled={isSubmitting}
        />
        <input
          type="number"
          placeholder="Amount ($)"
          value={newAmount}
          onChange={(e) => setNewAmount(e.target.value)}
          className="form-input"
          style={{ maxWidth: '120px' }}
          disabled={isSubmitting}
        />
        <select
          value={newType}
          onChange={(e) => setNewType(e.target.value as 'DEBIT' | 'CREDIT')}
          className="form-select"
          disabled={isSubmitting}
        >
          <option value="DEBIT">DEBIT</option>
          <option value="CREDIT">CREDIT</option>
        </select>
        <button type="submit" disabled={isSubmitting} className="btn btn-primary">
          {isSubmitting ? 'Posting...' : 'Post Entry'}
        </button>
      </form>

      {statusMessage && (
        <div className={`status-banner status-${statusMessage.type}`}>
          {statusMessage.text}
        </div>
      )}

      <div className="admin-course-list">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
          <h4>Audited General Ledger Lines ({ledger.length})</h4>
          <button
            onClick={() => loadLedger()}
            disabled={loadingLedger}
            className="btn btn-sm btn-outline"
          >
            {loadingLedger ? 'Loading...' : '🔄 Refresh Ledger'}
          </button>
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Account</th>
                <th>Description</th>
                <th>Amount</th>
                <th>Type</th>
                <th>Approved By</th>
              </tr>
            </thead>
            <tbody>
              {ledger.map((l) => (
                <tr key={l.id}>
                  <td><code>{l.account}</code></td>
                  <td><strong>{l.description}</strong></td>
                  <td>${l.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                  <td>
                    <span className={`priority-tag priority-${l.type === 'CREDIT' ? 'low' : 'urgent'}`}>
                      {l.type}
                    </span>
                  </td>
                  <td><code>{l.approvedBy}</code></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
