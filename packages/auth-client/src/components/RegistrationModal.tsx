import React, { useState, useEffect } from 'react';
import { WorkspaceInfo } from '@corporate-sso/shared-types';

export interface RegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser?: string;
  onWorkspaceCreated?: (workspace: WorkspaceInfo) => void;
}

export const RegistrationModal: React.FC<RegistrationModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onWorkspaceCreated,
}) => {
  const [accountType, setAccountType] = useState<'b2b' | 'b2c'>('b2b');

  // Form Fields
  const [companyName, setCompanyName] = useState('');
  const [adminName, setAdminName] = useState(currentUser || '');
  const [email, setEmail] = useState('');
  const [industry, setIndustry] = useState('Technology & Software');
  const [seatCount, setSeatCount] = useState(25);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const effectiveAdmin = adminName.trim() || currentUser || 'User';
    if (!effectiveAdmin || !email.trim()) return;
    if (accountType === 'b2b' && !companyName.trim()) return;

    setIsSubmitting(true);
    setSuccessMsg(null);

    const userKey = (currentUser || effectiveAdmin).toLowerCase().replace(/[^a-z0-9]/g, '_');
    const slug = accountType === 'b2b'
      ? companyName.toLowerCase().replace(/[^a-z0-9]/g, '_')
      : userKey;

    const newWorkspace: WorkspaceInfo = {
      id: `${accountType === 'b2b' ? 'org' : 'personal'}_${slug}_${Math.floor(100 + Math.random() * 900)}`,
      tenantId: `${accountType === 'b2b' ? 'org' : 'personal'}_${slug}_${Math.floor(100 + Math.random() * 900)}`,
      name: accountType === 'b2b' ? companyName.trim() : `${effectiveAdmin}'s Workspace`,
      type: accountType,
      role: accountType === 'b2b' ? 'org_admin' : 'personal',
      description: accountType === 'b2b' ? `${industry} • ${seatCount} Seats` : 'Personal Solo Prosumer Account',
      icon: accountType === 'b2b' ? '🏢' : '👤',
      activeApps: ['lms', 'tms', 'erp', 'angular'],
    };

    setTimeout(() => {
      // Persist to user-scoped custom workspaces in localStorage
      if (typeof window !== 'undefined') {
        const storageKey = currentUser ? `sso_custom_workspaces_${currentUser.toLowerCase()}` : 'sso_custom_workspaces';
        const existingRaw = localStorage.getItem(storageKey);
        const customWorkspaces: WorkspaceInfo[] = existingRaw ? JSON.parse(existingRaw) : [];
        customWorkspaces.push(newWorkspace);
        localStorage.setItem(storageKey, JSON.stringify(customWorkspaces));
        localStorage.setItem('sso_active_tenant', newWorkspace.tenantId);
        window.dispatchEvent(new CustomEvent('sso:workspace-change', { detail: newWorkspace }));
      }

      setIsSubmitting(false);
      setSuccessMsg(`✓ Workspace "${newWorkspace.name}" successfully provisioned!`);

      if (onWorkspaceCreated) {
        onWorkspaceCreated(newWorkspace);
      }

      setTimeout(() => {
        onClose();
      }, 1200);
    }, 600);
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.7)',
        backdropFilter: 'blur(6px)',
        zIndex: 10000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.25rem',
        boxSizing: 'border-box',
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          width: '100%',
          maxWidth: '480px',
          padding: '2rem',
          boxSizing: 'border-box',
          position: 'relative',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '1.25rem',
            right: '1.25rem',
            background: 'none',
            border: 'none',
            fontSize: '1.25rem',
            cursor: 'pointer',
            color: '#64748b',
          }}
        >
          ✕
        </button>

        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{ fontSize: '2rem', marginBottom: '0.35rem' }}>🚀</div>
          <h2 style={{ margin: 0, fontSize: '1.4rem', color: '#0f172a', fontWeight: 800 }}>
            Create Platform Workspace
          </h2>
          <p style={{ margin: '0.35rem 0 0', fontSize: '0.85rem', color: '#64748b' }}>
            Instant setup for LMS, TMS, ERP & Cloud Portals
          </p>
        </div>

        {/* Account Type Toggle */}
        <div
          style={{
            display: 'flex',
            background: '#f1f5f9',
            padding: '0.25rem',
            borderRadius: '8px',
            marginBottom: '1.5rem',
          }}
        >
          <button
            type="button"
            onClick={() => setAccountType('b2b')}
            style={{
              flex: 1,
              padding: '0.5rem',
              border: 'none',
              borderRadius: '6px',
              fontSize: '0.85rem',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.15s ease',
              backgroundColor: accountType === 'b2b' ? '#ffffff' : 'transparent',
              color: accountType === 'b2b' ? '#2563eb' : '#64748b',
              boxShadow: accountType === 'b2b' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
            }}
          >
            🏢 B2B Company
          </button>
          <button
            type="button"
            onClick={() => setAccountType('b2c')}
            style={{
              flex: 1,
              padding: '0.5rem',
              border: 'none',
              borderRadius: '6px',
              fontSize: '0.85rem',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.15s ease',
              backgroundColor: accountType === 'b2c' ? '#ffffff' : 'transparent',
              color: accountType === 'b2c' ? '#16a34a' : '#64748b',
              boxShadow: accountType === 'b2c' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
            }}
          >
            👤 B2C Personal
          </button>
        </div>

        {successMsg && (
          <div
            style={{
              background: '#f0fdf4',
              border: '1px solid #bbf7d0',
              color: '#15803d',
              padding: '0.75rem',
              borderRadius: '8px',
              fontSize: '0.85rem',
              marginBottom: '1rem',
              textAlign: 'center',
              fontWeight: 600,
            }}
          >
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {accountType === 'b2b' && (
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.825rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>
                Company / Organization Name *
              </label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g. Stark Industries LLC"
                required
                style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.9rem', boxSizing: 'border-box' }}
              />
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem', marginBottom: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.825rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>
                {accountType === 'b2b' ? 'Admin Name *' : 'Your Name *'}
              </label>
              <input
                type="text"
                value={adminName}
                onChange={(e) => setAdminName(e.target.value)}
                placeholder="e.g. Tony Stark"
                required
                style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.9rem', boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.825rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>
                Email Address *
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tony@stark.com"
                required
                style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.9rem', boxSizing: 'border-box' }}
              />
            </div>
          </div>

          {accountType === 'b2b' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem', marginBottom: '1.25rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.825rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>
                  Industry
                </label>
                <select
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem', boxSizing: 'border-box' }}
                >
                  <option value="Technology & Software">Technology & Software</option>
                  <option value="Finance & Banking">Finance & Banking</option>
                  <option value="Healthcare">Healthcare</option>
                  <option value="Manufacturing">Manufacturing</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.825rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>
                  Team Seats
                </label>
                <input
                  type="number"
                  min="1"
                  max="1000"
                  value={seatCount}
                  onChange={(e) => setSeatCount(parseInt(e.target.value) || 1)}
                  style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.9rem', boxSizing: 'border-box' }}
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            style={{
              width: '100%',
              padding: '0.75rem',
              backgroundColor: accountType === 'b2b' ? '#2563eb' : '#16a34a',
              color: '#ffffff',
              border: 'none',
              borderRadius: '8px',
              fontSize: '0.95rem',
              fontWeight: 700,
              cursor: isSubmitting ? 'not-allowed' : 'pointer',
              transition: 'background 0.15s ease',
            }}
          >
            {isSubmitting ? 'Provisioning Workspace...' : `Create ${accountType === 'b2b' ? 'Company Tenant' : 'Personal Account'}`}
          </button>
        </form>
      </div>
    </div>
  );
};
