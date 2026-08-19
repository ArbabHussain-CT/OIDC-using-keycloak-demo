import React, { useState, useEffect, useRef } from 'react';

export interface AppSwitcherProps {
  currentApp?: 'lms' | 'tms' | 'erp' | 'angular' | 'dotnet' | 'keycloak';
  isAuthenticated?: boolean;
}

export interface SuiteProduct {
  id: 'lms' | 'tms' | 'erp' | 'angular' | 'dotnet' | 'keycloak';
  name: string;
  shortName: string;
  tagline: string;
  port: number;
  url: string;
  icon: string;
  accentColor: string;
  badge?: string;
  isExternal?: boolean;
}

export const SUITE_PRODUCTS: SuiteProduct[] = [
  {
    id: 'lms',
    name: 'Corporate LMS',
    shortName: 'LMS',
    tagline: 'Learning Management & Courses',
    port: 6001,
    url: 'http://localhost:6001',
    icon: '📚',
    accentColor: '#2563eb',
  },
  {
    id: 'tms',
    name: 'Corporate TMS',
    shortName: 'TMS',
    tagline: 'Training & Session Scheduling',
    port: 6002,
    url: 'http://localhost:6002',
    icon: '🎯',
    accentColor: '#059669',
  },
  {
    id: 'erp',
    name: 'Corporate ERP',
    shortName: 'ERP',
    tagline: 'Resource Planning & Finance',
    port: 6003,
    url: 'http://localhost:6003',
    icon: '💼',
    accentColor: '#4f46e5',
  },
  {
    id: 'angular',
    name: 'Angular Portal',
    shortName: 'Angular',
    tagline: 'Standalone Enterprise SPA',
    port: 6004,
    url: 'http://localhost:6004',
    icon: '🅰️',
    accentColor: '#ea580c',
  },
  {
    id: 'dotnet',
    name: '.NET Reports API',
    shortName: '.NET 8',
    tagline: 'C# ASP.NET Core Web API',
    port: 6014,
    url: 'http://localhost:6014/api/reports/public-summary',
    icon: '⚡',
    accentColor: '#7c3aed',
    isExternal: true,
  },
  {
    id: 'keycloak',
    name: 'Keycloak IdP',
    shortName: 'Keycloak',
    tagline: 'Central Identity & Admin Console',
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
    <div ref={containerRef} style={{ position: 'relative', display: 'inline-block' }}>
      {/* 9-Dot Waffle Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="App Switcher"
        title="Switch Corporate Suite Apps"
        style={{
          background: isOpen ? '#f1f5f9' : 'transparent',
          border: '1px solid',
          borderColor: isOpen ? '#cbd5e1' : 'transparent',
          borderRadius: '8px',
          padding: '0.45rem 0.55rem',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          transition: 'all 0.15s ease',
          gap: '0.35rem',
        }}
        onMouseEnter={(e) => {
          if (!isOpen) e.currentTarget.style.backgroundColor = '#f8fafc';
        }}
        onMouseLeave={(e) => {
          if (!isOpen) e.currentTarget.style.backgroundColor = 'transparent';
        }}
      >
        {/* 3x3 Grid SVG Icon */}
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="5" cy="5" r="1.5" fill="#475569" />
          <circle cx="12" cy="5" r="1.5" fill="#475569" />
          <circle cx="19" cy="5" r="1.5" fill="#475569" />
          <circle cx="5" cy="12" r="1.5" fill="#475569" />
          <circle cx="12" cy="12" r="1.5" fill="#475569" />
          <circle cx="19" cy="12" r="1.5" fill="#475569" />
          <circle cx="5" cy="19" r="1.5" fill="#475569" />
          <circle cx="12" cy="19" r="1.5" fill="#475569" />
          <circle cx="19" cy="19" r="1.5" fill="#475569" />
        </svg>
      </button>

      {/* Dropdown Popover */}
      {isOpen && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 8px)',
            left: 0,
            zIndex: 9999,
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1), 0 0 0 1px rgba(226, 232, 240, 0.9)',
            width: '340px',
            padding: '1rem',
            animation: 'fadeIn 0.15s ease-out',
          }}
        >
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem', paddingBottom: '0.5rem', borderBottom: '1px solid #f1f5f9' }}>
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.9rem', color: '#0f172a' }}>Corporate Suite</div>
              <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Cross-App Seamless SSO</div>
            </div>
            {isAuthenticated ? (
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#16a34a', background: '#f0fdf4', border: '1px solid #bbf7d0', padding: '0.15rem 0.5rem', borderRadius: '12px' }}>
                ● SSO Active
              </span>
            ) : (
              <span style={{ fontSize: '0.72rem', fontWeight: 600, color: '#94a3b8', background: '#f8fafc', padding: '0.15rem 0.5rem', borderRadius: '12px' }}>
                ○ Not Signed In
              </span>
            )}
          </div>

          {/* Product Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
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
                    padding: '0.65rem 0.75rem',
                    borderRadius: '8px',
                    textDecoration: 'none',
                    backgroundColor: isCurrent ? '#f8fafc' : '#ffffff',
                    border: isCurrent ? `1.5px solid ${prod.accentColor}` : '1px solid #e2e8f0',
                    transition: 'all 0.15s ease',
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
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                    <span style={{ fontSize: '1.25rem' }}>{prod.icon}</span>
                    {isCurrent ? (
                      <span style={{ fontSize: '0.65rem', fontWeight: 800, color: prod.accentColor, background: '#f1f5f9', padding: '0.1rem 0.35rem', borderRadius: '4px' }}>
                        ACTIVE
                      </span>
                    ) : (
                      <span style={{ fontSize: '0.65rem', fontFamily: 'monospace', color: '#94a3b8' }}>
                        :{prod.port}
                      </span>
                    )}
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '0.825rem', color: '#0f172a', lineHeight: 1.2 }}>
                    {prod.name}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: '#64748b', marginTop: '0.2rem', lineHeight: 1.3, textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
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
