import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

interface UserProfileData {
  keycloakIdentity: {
    sub: string;
    username: string;
    email?: string;
    roles: string[];
  };
  productDomain: {
    serviceName: string;
    localDatabaseStrategy: string;
    mappedRecordsCount: number;
    userRecords: any[];
    summary: string;
  };
}

export const IdentityMappingView: React.FC = () => {
  const { token, isAuthenticated } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [profileData, setProfileData] = useState<UserProfileData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('http://localhost:6011/api/user/profile', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}: Failed to fetch user identity profile`);
      const data = await res.json();
      setProfileData(data);
    } catch (err: any) {
      setError(err.message || 'Error fetching identity profile');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && !profileData && isAuthenticated) {
      fetchProfile();
    }
  }, [isOpen, isAuthenticated, token]);

  if (!isAuthenticated) return null;

  return (
    <div className="token-inspector-container identity-mapping-container">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="token-inspector-toggle"
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <span>🔗 Centralized Identity & Product User Mapping</span>
          <span className="category-tag">Zero Password Storage</span>
        </div>
        <span className="toggle-icon">{isOpen ? '▲' : '▼'}</span>
      </button>

      {isOpen && (
        <div className="token-inspector-body">
          <div className="identity-mapping-header">
            <p className="card-subtitle">
              Demonstrating how independent backend microservices correlate the centralized Keycloak identity (<code>sub</code> UUID) into local database records without creating or storing duplicate credentials.
            </p>
            <div style={{ marginTop: '0.5rem' }}>
              <button onClick={fetchProfile} disabled={loading} className="btn btn-outline btn-sm">
                {loading ? 'Querying Backend...' : '🔄 Re-query Backend Profile'}
              </button>
            </div>
          </div>

          {error && <div className="error-alert">{error}</div>}

          {profileData && (
            <div className="claims-grid" style={{ marginTop: '0.75rem' }}>
              <div className="claim-box">
                <span className="claim-label">Keycloak Subject UUID (sub)</span>
                <span className="claim-value" style={{ color: 'var(--primary)', fontFamily: 'monospace' }}>
                  {profileData.keycloakIdentity.sub}
                </span>
              </div>
              <div className="claim-box">
                <span className="claim-label">Mapped Username</span>
                <span className="claim-value">{profileData.keycloakIdentity.username}</span>
              </div>
              <div className="claim-box">
                <span className="claim-label">Product Domain Service</span>
                <span className="claim-value">{profileData.productDomain.serviceName}</span>
              </div>
              <div className="claim-box">
                <span className="claim-label">Correlated Local Records</span>
                <span className="claim-value">{profileData.productDomain.mappedRecordsCount} records found</span>
              </div>
            </div>
          )}

          {profileData && (
            <div className="json-viewer" style={{ marginTop: '1rem' }}>
              <h5>Backend Domain Resolution Response</h5>
              <pre>{JSON.stringify(profileData, null, 2)}</pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
