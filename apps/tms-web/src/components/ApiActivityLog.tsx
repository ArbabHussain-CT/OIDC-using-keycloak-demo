import React, { useState, useEffect } from 'react';
import { ApiActivityEntry, subscribeToApiActivity, clearApiActivityLog } from '../services/api';

export const ApiActivityLog: React.FC = () => {
  const [logs, setLogs] = useState<ApiActivityEntry[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<ApiActivityEntry | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeToApiActivity((updatedLogs) => {
      setLogs(updatedLogs);
      if (updatedLogs.length > 0 && !selectedEntry) {
        setSelectedEntry(updatedLogs[0]);
      }
    });
    return unsubscribe;
  }, [selectedEntry]);

  return (
    <div className="token-inspector-container api-activity-container">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="token-inspector-toggle"
      >
        <div className="activity-toggle-title">
          <span>📡 Live Frontend-to-Backend API Network Activity</span>
          <span className="activity-count-badge">{logs.length} requests logged</span>
        </div>
        <span className="toggle-icon">{isOpen ? '▲' : '▼'}</span>
      </button>

      {isOpen && (
        <div className="token-inspector-body">
          <div className="token-actions">
            <span className="text-muted" style={{ fontSize: '0.8125rem' }}>
              Tracks real HTTP requests sent from <code>tms-web (:6002)</code> to <code>tms-api (:6012)</code> with Keycloak Bearer tokens.
            </span>
            <button onClick={clearApiActivityLog} className="btn btn-sm btn-outline">
              🗑 Clear Log
            </button>
          </div>

          {logs.length === 0 ? (
            <div className="loading-placeholder">No API requests recorded yet.</div>
          ) : (
            <div className="activity-layout">
              <div className="activity-list">
                {logs.map((entry) => (
                  <div
                    key={entry.id}
                    onClick={() => setSelectedEntry(entry)}
                    className={`activity-item ${selectedEntry?.id === entry.id ? 'active' : ''} status-${entry.status}`}
                  >
                    <div className="activity-item-main">
                      <span className={`method-tag method-${entry.method.toLowerCase()}`}>
                        {entry.method}
                      </span>
                      <span className="activity-path">{entry.url.replace('http://localhost:6012', '')}</span>
                    </div>
                    <div className="activity-item-meta">
                      <span className={`status-pill status-pill-${entry.status >= 200 && entry.status < 300 ? '200' : entry.status === 403 ? '403' : 'err'}`}>
                        {entry.status === 0 ? 'OFFLINE' : entry.status}
                      </span>
                      <span className="activity-time">{entry.timestamp}</span>
                    </div>
                  </div>
                ))}
              </div>

              {selectedEntry && (
                <div className="activity-detail-view">
                  <h4>Request & Response Details</h4>
                  <div className="detail-grid">
                    <div className="claim-box">
                      <span className="claim-label">URL</span>
                      <span className="claim-value">{selectedEntry.url}</span>
                    </div>
                    <div className="claim-box">
                      <span className="claim-label">HTTP Status</span>
                      <span className="claim-value">
                        {selectedEntry.status} ({selectedEntry.durationMs}ms)
                      </span>
                    </div>
                    <div className="claim-box">
                      <span className="claim-label">Authorization Header</span>
                      <span className="claim-value">
                        {selectedEntry.hasAuthHeader ? (
                          <span className="badge-auth-present">✓ {selectedEntry.tokenExcerpt}</span>
                        ) : (
                          <span className="badge-auth-missing">✗ None (Unauthenticated)</span>
                        )}
                      </span>
                    </div>
                  </div>

                  {Boolean(selectedEntry.requestBody) && (
                    <div className="json-viewer" style={{ marginTop: '0.75rem' }}>
                      <h5>Request Body</h5>
                      <pre>{JSON.stringify(selectedEntry.requestBody, null, 2)}</pre>
                    </div>
                  )}

                  <div className="json-viewer" style={{ marginTop: '0.75rem' }}>
                    <h5>Response Payload</h5>
                    <pre>{JSON.stringify(selectedEntry.responseBody, null, 2)}</pre>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
