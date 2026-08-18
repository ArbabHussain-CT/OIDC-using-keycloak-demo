import React from 'react';
import { useAuth } from '../context/AuthContext';

export const UserProfile: React.FC = () => {
  const { user } = useAuth();

  if (!user) return null;

  const displayName = user.firstName && user.lastName 
    ? `${user.firstName} ${user.lastName}` 
    : user.username;
  const initial = (user.firstName?.[0] || user.username[0] || 'U').toUpperCase();

  return (
    <div className="user-profile-badge">
      <div className="user-avatar">{initial}</div>
      <div className="user-details">
        <span className="user-name">{displayName}</span>
        {user.email && <span className="user-email">{user.email}</span>}
      </div>
      <div className="user-roles">
        {user.roles
          .filter((r) => !r.startsWith('default-roles') && r !== 'offline_access' && r !== 'uma_authorization')
          .map((role) => (
            <span
              key={role}
              className={`role-pill ${
                role === 'manager'
                  ? 'role-manager'
                  : role.includes('admin')
                  ? 'role-admin'
                  : 'role-standard'
              }`}
            >
              {role}
            </span>
          ))}
      </div>

    </div>
  );
};
