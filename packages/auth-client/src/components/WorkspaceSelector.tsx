import React, { useState, useEffect, useRef } from 'react';
import { WorkspaceInfo, DEFAULT_WORKSPACES, DEFAULT_USER_WORKSPACES } from '@corporate-sso/shared-types';
import { RegistrationModal } from './RegistrationModal.js';
import { TeamInviteModal } from './TeamInviteModal.js';

export interface WorkspaceSelectorProps {
  currentWorkspaceId?: string;
  currentUser?: string;
  onWorkspaceChange?: (workspace: WorkspaceInfo) => void;
}

export function getUserWorkspaces(username?: string): WorkspaceInfo[] {
  if (typeof window === 'undefined') return DEFAULT_WORKSPACES;
  const userKey = (username || '').toLowerCase().trim();

  // 1. Base authorized workspaces for this user
  let baseWorkspaces: WorkspaceInfo[] = [];
  if (userKey && DEFAULT_USER_WORKSPACES[userKey]) {
    baseWorkspaces = [...DEFAULT_USER_WORKSPACES[userKey]];
  } else if (userKey) {
    // New / Self-registered user (e.g. "tony", "awesome_corp")
    const registeredCompany = localStorage.getItem(`sso_registered_company_${userKey}`);
    if (registeredCompany) {
      baseWorkspaces.push({
        id: `org_${userKey}_company`,
        tenantId: `org_${userKey}_company`,
        name: registeredCompany,
        type: 'b2b',
        role: 'org_admin',
        description: 'New B2B Organization Workspace',
        icon: '🏢',
        activeApps: ['lms', 'tms', 'erp', 'angular'],
      });
    }
    baseWorkspaces.push({
      id: `personal_${userKey}`,
      tenantId: `personal_${userKey}`,
      name: `${username}'s Workspace`,
      type: 'b2c',
      role: 'personal',
      description: 'Personal Solo Account',
      icon: '👤',
      activeApps: ['lms', 'tms', 'erp', 'angular'],
    });
  } else {
    baseWorkspaces = [...DEFAULT_WORKSPACES];
  }

  // 2. Add user-scoped custom workspaces created by this user
  try {
    const storageKey = userKey ? `sso_custom_workspaces_${userKey}` : 'sso_custom_workspaces';
    const raw = localStorage.getItem(storageKey);
    const custom: WorkspaceInfo[] = raw ? JSON.parse(raw) : [];
    const combined = [...baseWorkspaces];
    custom.forEach((cw) => {
      if (!combined.some((w) => w.tenantId === cw.tenantId)) {
        combined.push(cw);
      }
    });
    return combined;
  } catch {
    return baseWorkspaces;
  }
}

export function getAllWorkspaces(username?: string): WorkspaceInfo[] {
  return getUserWorkspaces(username);
}

export const WorkspaceSelector: React.FC<WorkspaceSelectorProps> = ({
  currentWorkspaceId,
  currentUser,
  onWorkspaceChange,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [workspaces, setWorkspaces] = useState<WorkspaceInfo[]>(() => getUserWorkspaces(currentUser));

  const [activeWorkspace, setActiveWorkspace] = useState<WorkspaceInfo>(() => {
    const savedTenant = typeof window !== 'undefined' ? localStorage.getItem('sso_active_tenant') : null;
    const all = getUserWorkspaces(currentUser);
    const initial = all.find((w) => w.tenantId === (currentWorkspaceId || savedTenant));
    if (initial) return initial;
    if (all.length > 0) {
      if (typeof window !== 'undefined') {
        localStorage.setItem('sso_active_tenant', all[0].tenantId);
      }
      return all[0];
    }
    return DEFAULT_WORKSPACES[0];
  });

  const containerRef = useRef<HTMLDivElement>(null);

  const syncWorkspaces = (shouldBroadcast = false) => {
    const all = getUserWorkspaces(currentUser);
    setWorkspaces(all);
    const savedTenant = typeof window !== 'undefined' ? localStorage.getItem('sso_active_tenant') : null;
    const match = all.find((w) => w.tenantId === savedTenant);
    if (match) {
      setActiveWorkspace(match);
    } else if (all.length > 0) {
      setActiveWorkspace(all[0]);
      if (savedTenant !== all[0].tenantId) {
        localStorage.setItem('sso_active_tenant', all[0].tenantId);
        if (shouldBroadcast) {
          window.dispatchEvent(new CustomEvent('sso:workspace-change', { detail: all[0] }));
        }
      }
    }
  };

  useEffect(() => {
    // Process invitation link if landed via ?invited_org=...
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const invitedOrg = params.get('invited_org');
      if (invitedOrg) {
        const userKey = (currentUser || '').toLowerCase().trim();
        const storageKey = userKey ? `sso_custom_workspaces_${userKey}` : 'sso_custom_workspaces';

        const targetWs = DEFAULT_WORKSPACES.find((w) => w.tenantId === invitedOrg) || {
          id: invitedOrg,
          tenantId: invitedOrg,
          name: invitedOrg === 'org_beta_202' ? 'Beta Dynamics LLC' : invitedOrg === 'org_acme_101' ? 'Acme Corporation' : 'Invited Organization',
          type: 'b2b',
          role: 'member',
          description: 'Accepted Team Invitation Workspace',
          icon: invitedOrg === 'org_beta_202' ? '🏭' : '🏢',
          activeApps: ['lms', 'tms', 'erp', 'angular'],
        };

        try {
          const raw = localStorage.getItem(storageKey);
          const custom: WorkspaceInfo[] = raw ? JSON.parse(raw) : [];
          if (!custom.some((w) => w.tenantId === invitedOrg)) {
            custom.push(targetWs);
            localStorage.setItem(storageKey, JSON.stringify(custom));
          }
        } catch {
          // ignore
        }

        // Auto-switch to invited tenant
        localStorage.setItem('sso_active_tenant', invitedOrg);
        window.dispatchEvent(new CustomEvent('sso:workspace-change', { detail: targetWs }));

        // Clean query param
        const cleanUrl = window.location.pathname;
        window.history.replaceState({}, document.title, cleanUrl);
      }
    }
    syncWorkspaces(false);
  }, [currentUser]);

  useEffect(() => {
    if (currentWorkspaceId) {
      const all = getUserWorkspaces(currentUser);
      const match = all.find((w) => w.tenantId === currentWorkspaceId);
      if (match) setActiveWorkspace(match);
    }
  }, [currentWorkspaceId, currentUser]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const selectWorkspace = (ws: WorkspaceInfo) => {
    setActiveWorkspace(ws);
    setIsOpen(false);
    if (typeof window !== 'undefined') {
      localStorage.setItem('sso_active_tenant', ws.tenantId);
      window.dispatchEvent(new CustomEvent('sso:workspace-change', { detail: ws }));
    }
    if (onWorkspaceChange) {
      onWorkspaceChange(ws);
    }
  };

  const b2bWorkspaces = workspaces.filter((w) => w.type === 'b2b');
  const b2cWorkspaces = workspaces.filter((w) => w.type === 'b2c');

  return (
    <div ref={containerRef} style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', boxSizing: 'border-box' }}>
      {/* Workspace Pill Trigger */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Select Active Workspace"
        title={`Active Workspace: ${activeWorkspace.name} (${activeWorkspace.type.toUpperCase()})`}
        style={{
          background: isOpen ? '#f1f5f9' : '#f8fafc',
          border: '1px solid #cbd5e1',
          borderRadius: '20px',
          padding: '0.35rem 0.75rem',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.45rem',
          cursor: 'pointer',
          transition: 'all 0.15s ease',
          fontSize: '0.825rem',
          fontWeight: 600,
          color: '#0f172a',
          boxSizing: 'border-box',
        }}
      >
        <span style={{ fontSize: '1rem', lineHeight: 1 }}>{activeWorkspace.icon}</span>
        <span style={{ maxWidth: '130px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {activeWorkspace.name}
        </span>
        <span
          style={{
            fontSize: '0.65rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            background: activeWorkspace.type === 'b2b' ? '#eff6ff' : '#f0fdf4',
            color: activeWorkspace.type === 'b2b' ? '#1d4ed8' : '#15803d',
            border: `1px solid ${activeWorkspace.type === 'b2b' ? '#bfdbfe' : '#bbf7d0'}`,
            padding: '0.1rem 0.35rem',
            borderRadius: '4px',
          }}
        >
          {activeWorkspace.role === 'org_admin' ? 'Admin' : activeWorkspace.type === 'b2b' ? 'B2B' : 'B2C'}
        </span>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="6 9 12 15 18 9"></polyline>
        </svg>
      </button>

      {/* Popover Menu */}
      {isOpen && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 8px)',
            right: 0,
            zIndex: 9999,
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.12), 0 10px 10px -5px rgba(0, 0, 0, 0.04), 0 0 0 1px rgba(226, 232, 240, 1)',
            width: '320px',
            padding: '0.85rem',
            boxSizing: 'border-box',
          }}
        >
          {/* Header */}
          <div style={{ marginBottom: '0.75rem', paddingBottom: '0.5rem', borderBottom: '1px solid #f1f5f9' }}>
            <div style={{ fontWeight: 800, fontSize: '0.875rem', color: '#0f172a' }}>Switch Workspace</div>
            <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Select B2B Organization or Personal B2C</div>
          </div>

          {/* B2B Organizations */}
          <div style={{ marginBottom: '0.65rem' }}>
            <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.35rem' }}>
              🏢 B2B Organizations
            </div>
            {b2bWorkspaces.map((ws) => {
              const isSelected = ws.tenantId === activeWorkspace.tenantId;
              return (
                <button
                  key={ws.id}
                  type="button"
                  onClick={() => selectWorkspace(ws)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.5rem 0.65rem',
                    borderRadius: '8px',
                    border: isSelected ? '1.5px solid #2563eb' : '1px solid #f1f5f9',
                    backgroundColor: isSelected ? '#eff6ff' : '#ffffff',
                    cursor: 'pointer',
                    marginBottom: '0.35rem',
                    textAlign: 'left',
                    boxSizing: 'border-box',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ fontSize: '1.1rem' }}>{ws.icon}</span>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.82rem', color: '#0f172a' }}>{ws.name}</div>
                      <div style={{ fontSize: '0.68rem', color: '#64748b' }}>{ws.description}</div>
                    </div>
                  </div>
                  {isSelected && <span style={{ color: '#2563eb', fontWeight: 800, fontSize: '0.9rem' }}>✓</span>}
                </button>
              );
            })}
          </div>

          {/* B2C Personal Accounts */}
          <div style={{ marginBottom: '0.75rem' }}>
            <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.35rem' }}>
              👤 B2C Personal Accounts
            </div>
            {b2cWorkspaces.map((ws) => {
              const isSelected = ws.tenantId === activeWorkspace.tenantId;
              return (
                <button
                  key={ws.id}
                  type="button"
                  onClick={() => selectWorkspace(ws)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.5rem 0.65rem',
                    borderRadius: '8px',
                    border: isSelected ? '1.5px solid #16a34a' : '1px solid #f1f5f9',
                    backgroundColor: isSelected ? '#f0fdf4' : '#ffffff',
                    cursor: 'pointer',
                    textAlign: 'left',
                    boxSizing: 'border-box',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ fontSize: '1.1rem' }}>{ws.icon}</span>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.82rem', color: '#0f172a' }}>{ws.name}</div>
                      <div style={{ fontSize: '0.68rem', color: '#64748b' }}>{ws.description}</div>
                    </div>
                  </div>
                  {isSelected && <span style={{ color: '#16a34a', fontWeight: 800, fontSize: '0.9rem' }}>✓</span>}
                </button>
              );
            })}
          </div>

          {/* Actions: Invite & Create */}
          <div style={{ paddingTop: '0.5rem', borderTop: '1px solid #f1f5f9', display: 'flex', gap: '0.4rem', flexDirection: 'column' }}>
            {activeWorkspace.role === 'org_admin' && (
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  setIsInviteOpen(true);
                }}
                style={{
                  width: '100%',
                  padding: '0.45rem',
                  borderRadius: '6px',
                  border: '1px solid #bfdbfe',
                  background: '#eff6ff',
                  color: '#1d4ed8',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                ✉️ + Invite Team Members
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                setIsRegisterOpen(true);
              }}
              style={{
                width: '100%',
                padding: '0.45rem',
                borderRadius: '6px',
                border: '1px dashed #cbd5e1',
                background: '#f8fafc',
                color: '#334155',
                fontSize: '0.78rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              🚀 + Create New Workspace
            </button>
          </div>
        </div>
      )}

      {/* Modals */}
      <RegistrationModal
        isOpen={isRegisterOpen}
        currentUser={currentUser}
        onClose={() => {
          setIsRegisterOpen(false);
          syncWorkspaces();
        }}
      />

      <TeamInviteModal
        isOpen={isInviteOpen}
        currentUser={currentUser}
        onClose={() => setIsInviteOpen(false)}
        activeWorkspace={activeWorkspace}
      />
    </div>
  );
};
