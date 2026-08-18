import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export const RoleMatrix: React.FC = () => {
  const { user, isAuthenticated, hasRole } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  if (!isAuthenticated || !user) return null;

  const isManager = hasRole('manager');
  const isEmployee = hasRole('employee');

  const lmsRoles = {
    user: hasRole('lms-user') || isEmployee,
    admin: hasRole('lms-admin'),
  };

  const tmsRoles = {
    user: hasRole('tms-user') || isEmployee,
    admin: hasRole('tms-admin'),
  };

  const erpRoles = {
    user: hasRole('erp-user') || isEmployee,
    admin: hasRole('erp-admin'),
  };

  return (
    <div className="token-inspector-container role-matrix-container">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="token-inspector-toggle"
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <span>🛡️ Corporate Roles & Multi-Product Permission Matrix</span>
          {isManager && <span className="role-pill role-manager">Manager Tier</span>}
          {tmsRoles.admin && <span className="role-pill role-admin">TMS Admin</span>}
        </div>
        <span className="toggle-icon">{isOpen ? '▲' : '▼'}</span>
      </button>

      {isOpen && (
        <div className="token-inspector-body">
          <div className="role-matrix-header">
            <p className="card-subtitle">
              Demonstrating the difference between <strong>Global Corporate Realm Roles</strong> (inherited across all apps) and <strong>Product-Specific Admin Roles</strong> (scoped per product).
            </p>
          </div>

          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product Client</th>
                  <th>Standard Access</th>
                  <th>Admin Permissions</th>
                  <th>Current User Authorization</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <strong>📚 Corporate LMS (:6001)</strong>
                  </td>
                  <td>
                    <span className="category-tag">lms-user</span> Course Enrollment & Progress
                  </td>
                  <td>
                    <span className="category-tag">lms-admin</span> Publish Courses & Curricula
                  </td>
                  <td>
                    {lmsRoles.admin ? (
                      <span className="status-pill status-pill-200">✓ Full Admin Access</span>
                    ) : lmsRoles.user ? (
                      <span className="status-pill status-pill-200">✓ Learner Access</span>
                    ) : (
                      <span className="status-pill status-pill-err">✗ Unauthorized</span>
                    )}
                  </td>
                </tr>
                <tr>
                  <td>
                    <strong>🎫 Corporate TMS (:6002)</strong>
                  </td>
                  <td>
                    <span className="category-tag">tms-user</span> Service Ticket Submission
                  </td>
                  <td>
                    <span className="category-tag">tms-admin</span> SLA Dispatch & Assignment
                  </td>
                  <td>
                    {tmsRoles.admin ? (
                      <span className="status-pill status-pill-200">✓ Full Admin Access</span>
                    ) : tmsRoles.user ? (
                      <span className="status-pill status-pill-200">✓ Ticket Submitter</span>
                    ) : (
                      <span className="status-pill status-pill-err">✗ Unauthorized</span>
                    )}
                  </td>
                </tr>
                <tr>
                  <td>
                    <strong>💼 Corporate ERP (:6003)</strong>
                  </td>
                  <td>
                    <span className="category-tag">erp-user</span> Department Requisitions
                  </td>
                  <td>
                    <span className="category-tag">erp-admin</span> General Ledger & Financials
                  </td>
                  <td>
                    {erpRoles.admin ? (
                      <span className="status-pill status-pill-200">✓ Full Admin Access</span>
                    ) : erpRoles.user ? (
                      <span className="status-pill status-pill-200">✓ Requisitions Only</span>
                    ) : (
                      <span className="status-pill status-pill-err">✗ Unauthorized</span>
                    )}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="persona-switch-hint">
            <strong>👥 Test Persona Breakdown:</strong>
            <ul style={{ margin: '0.4rem 0 0 1.2rem', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
              <li><code>alice</code>: Corporate Manager + Standard access to LMS, TMS, ERP (General Ledger forbidden).</li>
              <li><code>bob</code>: Corporate Employee + LMS Admin (Can publish courses; ERP General Ledger forbidden).</li>
              <li><code>charlie</code>: Corporate Employee + ERP Admin (Can post to General Ledger; LMS course publishing forbidden).</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
