import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

interface Ticket {
  id: string;
  title: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  requester: string;
  assignedTo: string;
}

const INITIAL_QUEUE: Ticket[] = [
  { id: 'tms-t1', title: 'VPN Gateway Latency & DNS Resolution', priority: 'HIGH', status: 'IN_PROGRESS', requester: 'alice', assignedTo: 'NetOps Team' },
  { id: 'tms-t2', title: 'Keycloak SSO Token Expiration Sync', priority: 'URGENT', status: 'OPEN', requester: 'bob', assignedTo: 'Security Team' },
  { id: 'tms-t3', title: 'Developer Workstation Linux Provisioning', priority: 'MEDIUM', status: 'RESOLVED', requester: 'charlie', assignedTo: 'IT Helpdesk' },
];

export const AdminPanel: React.FC = () => {
  const { hasRole, user } = useAuth();
  const isAdmin = hasRole('tms-admin');
  const [queue, setQueue] = useState<Ticket[]>(INITIAL_QUEUE);
  const [newTitle, setNewTitle] = useState('');
  const [newPriority, setNewPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'>('HIGH');

  if (!isAdmin) {
    return (
      <div className="card restricted-card">
        <div className="restricted-badge">
          <span className="icon">🔒</span>
          <div>
            <h4>Dispatcher Queue Restricted</h4>
            <p>
              Your account (<strong>{user?.username}</strong>) does not have the <code>tms-admin</code> role.
              To triage enterprise queues and dispatch SLA tickets, sign in as a user with <code>tms-admin</code> role.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const handleAddTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const newTicket: Ticket = {
      id: `tms-t-${Date.now()}`,
      title: newTitle.trim(),
      priority: newPriority,
      status: 'OPEN',
      requester: user?.username || 'admin',
      assignedTo: 'Tier-2 Support',
    };
    setQueue([newTicket, ...queue]);
    setNewTitle('');
  };

  return (
    <div className="card admin-card">
      <div className="admin-header">
        <div className="admin-badge-title">
          <span className="badge-admin">TMS Administrator</span>
          <h3>SLA Dispatch & Queue Management</h3>
        </div>
        <span className="text-muted">Role: <code>tms-admin</code> verified</span>
      </div>

      <form onSubmit={handleAddTicket} className="admin-form">
        <input
          type="text"
          placeholder="New SLA Incident (e.g., Enterprise Database Failover Test)"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          className="form-input"
        />
        <select
          value={newPriority}
          onChange={(e) => setNewPriority(e.target.value as 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT')}
          className="form-select"
        >
          <option value="URGENT">URGENT</option>
          <option value="HIGH">HIGH</option>
          <option value="MEDIUM">MEDIUM</option>
          <option value="LOW">LOW</option>
        </select>
        <button type="submit" className="btn btn-primary">
          Dispatch Incident
        </button>
      </form>

      <div className="admin-course-list">
        <h4>Active SLA Incident Queue ({queue.length})</h4>
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Ticket</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Requester</th>
                <th>Assigned</th>
              </tr>
            </thead>
            <tbody>
              {queue.map((t) => (
                <tr key={t.id}>
                  <td><strong>{t.title}</strong></td>
                  <td><span className={`priority-tag priority-${t.priority.toLowerCase()}`}>{t.priority}</span></td>
                  <td><span className={`status-tag status-${t.status.toLowerCase()}`}>{t.status}</span></td>
                  <td><code>{t.requester}</code></td>
                  <td>{t.assignedTo}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
