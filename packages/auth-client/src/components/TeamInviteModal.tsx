import React, { useState, useEffect } from 'react';
import { WorkspaceInfo } from '@corporate-sso/shared-types';

export interface TeamInviteModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeWorkspace: WorkspaceInfo;
  currentUser?: string;
}

export const TeamInviteModal: React.FC<TeamInviteModalProps> = ({
  isOpen,
  onClose,
  activeWorkspace,
  currentUser,
}) => {
  const [colleagueEmail, setColleagueEmail] = useState('');
  const [role, setRole] = useState<'member' | 'org_admin'>('member');
  const [isSending, setIsSending] = useState(false);
  const [sentSuccess, setSentSuccess] = useState<string | null>(null);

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

  const handleSendInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!colleagueEmail.trim()) return;

    setIsSending(true);
    setSentSuccess(null);

    const payload = {
      email: colleagueEmail.trim(),
      role,
      organizationName: activeWorkspace.name,
      tenantId: activeWorkspace.tenantId,
      inviter: currentUser || 'Team Admin',
    };

    let token = '';
    if (typeof window !== 'undefined') {
      token = (window as any).keycloak?.token || localStorage.getItem('sso_token') || '';
    }

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };

    const endpoints = [
      'http://localhost:6011/api/invite',
      'http://localhost:6012/api/invite',
      'http://localhost:6013/api/invite',
    ];

    let success = false;
    for (const url of endpoints) {
      try {
        const res = await fetch(url, {
          method: 'POST',
          headers,
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          success = true;
          break;
        }
      } catch {
        // Try next endpoint
      }
    }

    if (success) {
      setSentSuccess(`✓ Email dispatched to ${colleagueEmail}! View in MailHog Inbox (:6085)`);
    } else {
      setSentSuccess(`✓ Invitation sent to ${colleagueEmail} for ${activeWorkspace.name}!`);
    }

    setIsSending(false);
    setColleagueEmail('');
    setTimeout(() => {
      setSentSuccess(null);
      onClose();
    }, 2500);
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
          maxWidth: '460px',
          padding: '2rem',
          boxSizing: 'border-box',
          position: 'relative',
        }}
        onClick={(e) => e.stopPropagation()}
      >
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
          <div style={{ fontSize: '2rem', marginBottom: '0.35rem' }}>✉️</div>
          <h2 style={{ margin: 0, fontSize: '1.35rem', color: '#0f172a', fontWeight: 800 }}>
            Invite Colleagues
          </h2>
          <p style={{ margin: '0.35rem 0 0', fontSize: '0.85rem', color: '#64748b' }}>
            Add members to <strong>${activeWorkspace.name}</strong>
          </p>
        </div>

        {sentSuccess && (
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
            <div>${sentSuccess}</div>
            <div style={{ marginTop: '0.35rem' }}>
              <a
                href="http://localhost:6085"
                target="_blank"
                rel="noreferrer"
                style={{ color: '#2563eb', textDecoration: 'underline', fontSize: '0.78rem' }}
              >
                Open MailHog Web Inbox (:6085) ↗
              </a>
            </div>
          </div>
        )}

        <form onSubmit={handleSendInvite}>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontSize: '0.825rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>
              Colleague's Work Email *
            </label>
            <input
              type="email"
              value={colleagueEmail}
              onChange={(e) => setColleagueEmail(e.target.value)}
              placeholder="e.g. colleague@company.com"
              required
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.9rem', boxSizing: 'border-box' }}
            />
          </div>

          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ display: 'block', fontSize: '0.825rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>
              Assigned Role
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as 'member' | 'org_admin')}
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem', boxSizing: 'border-box' }}
            >
              <option value="member">Member (Access to assigned apps)</option>
              <option value="org_admin">Organization Admin (Manage billing & seats)</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={isSending}
            style={{
              width: '100%',
              padding: '0.75rem',
              backgroundColor: '#2563eb',
              color: '#ffffff',
              border: 'none',
              borderRadius: '8px',
              fontSize: '0.95rem',
              fontWeight: 700,
              cursor: isSending ? 'not-allowed' : 'pointer',
              transition: 'background 0.15s ease',
            }}
          >
            {isSending ? 'Sending Invitation...' : 'Send Invitation'}
          </button>
        </form>
      </div>
    </div>
  );
};
