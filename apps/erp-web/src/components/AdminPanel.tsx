import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

interface LedgerEntry {
  id: string;
  account: string;
  description: string;
  amount: number;
  type: 'CREDIT' | 'DEBIT';
  department: string;
  approvedBy: string;
}

const INITIAL_LEDGER: LedgerEntry[] = [
  { id: 'erp-l1', account: 'GL-1040 (IT Infra)', description: 'AWS Production Cloud Compute & DB Cluster', amount: 14250.00, type: 'DEBIT', department: 'Engineering', approvedBy: 'charlie' },
  { id: 'erp-l2', account: 'GL-2100 (Licensing)', description: 'Keycloak SSO Enterprise Support & SLAs', amount: 8500.00, type: 'DEBIT', department: 'Security', approvedBy: 'charlie' },
  { id: 'erp-l3', account: 'GL-4000 (Revenue)', description: 'Q3 Enterprise LMS Platform Licensing', amount: 95000.00, type: 'CREDIT', department: 'Operations', approvedBy: 'Executive Team' },
];

export const AdminPanel: React.FC = () => {
  const { hasRole, user } = useAuth();
  const isAdmin = hasRole('erp-admin');
  const [ledger, setLedger] = useState<LedgerEntry[]>(INITIAL_LEDGER);
  const [newDesc, setNewDesc] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [newType, setNewType] = useState<'DEBIT' | 'CREDIT'>('DEBIT');
  const [newDept, setNewDept] = useState('Engineering');

  if (!isAdmin) {
    return (
      <div className="card restricted-card">
        <div className="restricted-badge">
          <span className="icon">🔒</span>
          <div>
            <h4>Financial Controller Restricted</h4>
            <p>
              Your account (<strong>{user?.username}</strong>) does not have the <code>erp-admin</code> role.
              To audit general ledgers and approve fiscal transactions, sign in as <strong>Charlie</strong> (<code>charlie / password123</code>).
            </p>
          </div>
        </div>
      </div>
    );
  }

  const handleAddLedger = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDesc.trim() || !newAmount) return;
    const entry: LedgerEntry = {
      id: `erp-l-${Date.now()}`,
      account: 'GL-5200 (Operations)',
      description: newDesc.trim(),
      amount: parseFloat(newAmount) || 0,
      type: newType,
      department: newDept,
      approvedBy: user?.username || 'controller',
    };
    setLedger([entry, ...ledger]);
    setNewDesc('');
    setNewAmount('');
  };

  return (
    <div className="card admin-card">
      <div className="admin-header">
        <div className="admin-badge-title">
          <span className="badge-admin">ERP Administrator</span>
          <h3>General Ledger & Fiscal Approvals</h3>
        </div>
        <span className="text-muted">Role: <code>erp-admin</code> verified</span>
      </div>

      <form onSubmit={handleAddLedger} className="admin-form">
        <input
          type="text"
          placeholder="Fiscal line item (e.g., Datacenter Cooling Service)"
          value={newDesc}
          onChange={(e) => setNewDesc(e.target.value)}
          className="form-input"
        />
        <input
          type="number"
          placeholder="Amount ($)"
          value={newAmount}
          onChange={(e) => setNewAmount(e.target.value)}
          className="form-input"
          style={{ maxWidth: '130px' }}
        />
        <select
          value={newType}
          onChange={(e) => setNewType(e.target.value as 'DEBIT' | 'CREDIT')}
          className="form-select"
        >
          <option value="DEBIT">DEBIT</option>
          <option value="CREDIT">CREDIT</option>
        </select>
        <button type="submit" className="btn btn-primary">
          Post Entry
        </button>
      </form>

      <div className="admin-course-list">
        <h4>Audited General Ledger Lines ({ledger.length})</h4>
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
