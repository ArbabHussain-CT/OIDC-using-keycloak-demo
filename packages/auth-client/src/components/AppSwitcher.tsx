import React, { useState, useEffect, useRef } from 'react';

export interface AppSwitcherProps {
  currentApp?: 'lms' | 'tms' | 'erp' | 'angular' | 'keycloak';
  isAuthenticated?: boolean;
}

export interface SuiteProduct {
  id: 'lms' | 'tms' | 'erp' | 'angular' | 'keycloak';
  name: string;
  shortName: string;
  tagline: string;
  port: number;
  url: string;
  icon: string;
  accentColor: string;
  isExternal?: boolean;
}

export const SUITE_PRODUCTS: SuiteProduct[] = [
  {
    id: 'lms',
    name: 'Corporate LMS',
    shortName: 'LMS',
    tagline: 'Courses & Learning',
    port: 6001,
    url: 'http://localhost:6001',
    icon: '📚',
    accentColor: '#2563eb',
  },
  {
    id: 'tms',
    name: 'Corporate TMS',
    shortName: 'TMS',
    tagline: 'Training & Sessions',
    port: 6002,
    url: 'http://localhost:6002',
    icon: '🎯',
    accentColor: '#059669',
  },
  {
    id: 'erp',
    name: 'Corporate ERP',
    shortName: 'ERP',
    tagline: 'Planning & Finance',
    port: 6003,
    url: 'http://localhost:6003',
    icon: '💼',
    accentColor: '#4f46e5',
  },
  {
    id: 'angular',
    name: 'Angular Portal',
    shortName: 'Angular',
    tagline: 'Standalone SPA',
    port: 6004,
    url: 'http://localhost:6004',
    icon: '🅰️',
    accentColor: '#ea580c',
  },
  {
    id: 'keycloak',
    name: 'Keycloak IdP',
    shortName: 'Keycloak',
    tagline: 'Identity & Console',
    port: 6080,
    url: 'http://localhost:6080',
    icon: '🏰',
    accentColor: '#0891b2',
    isExternal: true,
  },
];

export const AppSwitcher: React.FC<AppSwitcherProps> = ({ currentApp, isAuthenticated = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close on Escape or click outside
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

  return (
    <div ref={containerRef} style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', boxSizing: 'border-box' }}>
      {/* 9-Dot Waffle Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="App Switcher"
        title="Switch Corporate Suite Apps (Waffle Menu)"
        style={{
          background: isOpen ? '#e2e8f0' : 'transparent',
          border: '1px solid',
          borderColor: isOpen ? '#cbd5e1' : 'transparent',
          borderRadius: '8px',
          padding: '0.45rem 0.55rem',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          transition: 'all 0.15s ease',
          boxSizing: 'border-box',
        }}
        onMouseEnter={(e) => {
          if (!isOpen) e.currentTarget.style.backgroundColor = '#f1f5f9';
        }}
        onMouseLeave={(e) => {
          if (!isOpen) e.currentTarget.style.backgroundColor = 'transparent';
        }}
      >
        {/* 3x3 Grid SVG Icon */}
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#334155" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="5" cy="5" r="1.75" fill="#334155" />
          <circle cx="12" cy="5" r="1.75" fill="#334155" />
          <circle cx="19" cy="5" r="1.75" fill="#334155" />
          <circle cx="5" cy="12" r="1.75" fill="#334155" />
          <circle cx="12" cy="12" r="1.75" fill="#334155" />
          <circle cx="19" cy="12" r="1.75" fill="#334155" />
          <circle cx="5" cy="19" r="1.75" fill="#334155" />
          <circle cx="12" cy="19" r="1.75" fill="#334155" />
          <circle cx="19" cy="19" r="1.75" fill="#334155" />
        </svg>
      </button>

      {/* Dropdown Popover */}
      {isOpen && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 10px)',
            left: 0,
            zIndex: 9999,
            backgroundColor: '#ffffff',
            borderRadius: '14px',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.12), 0 10px 10px -5px rgba(0, 0, 0, 0.04), 0 0 0 1px rgba(226, 232, 240, 1)',
            width: '360px',
            maxWidth: '90vw',
            padding: '1rem',
            boxSizing: 'border-box',
          }}
        >
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem', paddingBottom: '0.65rem', borderBottom: '1px solid #f1f5f9' }}>
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.925rem', color: '#0f172a' }}>Corporate Suite Apps</div>
              <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Switch products with 1-click SSO</div>
            </div>
            {isAuthenticated ? (
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#15803d', background: '#f0fdf4', border: '1px solid #bbf7d0', padding: '0.2rem 0.55rem', borderRadius: '12px' }}>
                ● Active SSO
              </span>
            ) : (
              <span style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', background: '#f8fafc', border: '1px solid #e2e8f0', padding: '0.2rem 0.55rem', borderRadius: '12px' }}>
                ○ Not Signed In
              </span>
            )}
          </div>

          {/* Product Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '0.65rem' }}>
            {SUITE_PRODUCTS.map((prod) => {
              const isCurrent = prod.id === currentApp;
              return (
                <a
                  key={prod.id}
                  href={prod.url}
                  target={prod.isExternal ? '_blank' : '_self'}
                  rel={prod.isExternal ? 'noopener noreferrer' : undefined}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    padding: '0.7rem 0.75rem',
                    borderRadius: '10px',
                    textDecoration: 'none',
                    backgroundColor: isCurrent ? '#f8fafc' : '#ffffff',
                    border: isCurrent ? `2px solid ${prod.accentColor}` : '1px solid #e2e8f0',
                    transition: 'all 0.15s ease',
                    boxSizing: 'border-box',
                    minWidth: 0,
                    position: 'relative',
                  }}
                  onMouseEnter={(e) => {
                    if (!isCurrent) {
                      e.currentTarget.style.backgroundColor = '#f8fafc';
                      e.currentTarget.style.borderColor = '#cbd5e1';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isCurrent) {
                      e.currentTarget.style.backgroundColor = '#ffffff';
                      e.currentTarget.style.borderColor = '#e2e8f0';
                    }
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                    <span style={{ fontSize: '1.35rem', lineHeight: 1 }}>{prod.icon}</span>
                    {isCurrent ? (
                      <span style={{ fontSize: '0.65rem', fontWeight: 800, color: prod.accentColor, background: '#f1f5f9', padding: '0.15rem 0.4rem', borderRadius: '4px', letterSpacing: '0.02em' }}>
                        CURRENT
                      </span>
                    ) : (
                      <span style={{ fontSize: '0.65rem', fontFamily: 'monospace', color: '#94a3b8' }}>
                        :{prod.port}
                      </span>
                    )}
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#0f172a', lineHeight: 1.2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {prod.name}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '0.2rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {prod.tagline}
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
