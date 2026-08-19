import React, { useState, useEffect } from 'react';

export const ExecutivePitchModal: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'eli5' | 'onboarding' | 'admin' | 'roi' | 'tech' | 'security' | 'demo'>('eli5');

  // Close modal on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="btn"
        style={{
          background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
          color: '#f8fafc',
          border: '1px solid #334155',
          borderRadius: '8px',
          padding: '0.45rem 0.9rem',
          fontSize: '0.85rem',
          fontWeight: 600,
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.5rem',
          cursor: 'pointer',
          boxShadow: '0 2px 6px rgba(15, 23, 42, 0.12)',
          transition: 'all 0.2s ease',
        }}
        title="View Strategic Business ROI & Keycloak Architecture"
      >
        <span style={{ fontSize: '1rem' }}>📊</span>
        <span>Executive Pitch & Keycloak</span>
      </button>

      {isOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            backgroundColor: 'rgba(15, 23, 42, 0.7)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.25rem',
            animation: 'fadeIn 0.2s ease-out',
          }}
          onClick={() => setIsOpen(false)}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              maxWidth: '900px',
              width: '100%',
              maxHeight: '90vh',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.35), 0 0 0 1px rgba(226, 232, 240, 0.8)',
              overflow: 'hidden',
              animation: 'slideUp 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div
              style={{
                padding: '1.5rem 1.75rem 1.25rem',
                borderBottom: '1px solid #e2e8f0',
                background: 'linear-gradient(180deg, #f8fafc 0%, #ffffff 100%)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
              }}
            >
              <div>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    padding: '0.2rem 0.6rem',
                    borderRadius: '20px',
                    backgroundColor: '#eff6ff',
                    color: '#2563eb',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    marginBottom: '0.4rem',
                  }}
                >
                  <span>🏛️</span>
                  <span>Enterprise Keycloak SSO Architecture</span>
                </div>
                <h2 style={{ margin: 0, fontSize: '1.45rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>
                  Strategic Value, Setup & Commercial Overview
                </h2>
                <p style={{ margin: '0.35rem 0 0', fontSize: '0.9rem', color: '#64748b' }}>
                  Customer deployment playbook, 5-day setup lifecycle, multi-tenancy, and high-impact ROI.
                </p>
              </div>

              <button
                onClick={() => setIsOpen(false)}
                style={{
                  background: '#f1f5f9',
                  border: 'none',
                  borderRadius: '50%',
                  width: '34px',
                  height: '34px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.1rem',
                  cursor: 'pointer',
                  color: '#64748b',
                  transition: 'all 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#e2e8f0';
                  e.currentTarget.style.color = '#0f172a';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#f1f5f9';
                  e.currentTarget.style.color = '#64748b';
                }}
                title="Close (Esc)"
              >
                ✕
              </button>
            </div>

            {/* Tab Navigation */}
            <div
              style={{
                display: 'flex',
                gap: '0.5rem',
                padding: '0.75rem 1.75rem',
                backgroundColor: '#f8fafc',
                borderBottom: '1px solid #e2e8f0',
                overflowX: 'auto',
              }}
            >
              {[
                { id: 'eli5', label: "🧸 Explain Like I'm 5", icon: '🎠' },
                { id: 'onboarding', label: '🚀 Customer Setup (5 Days)', icon: '📦' },
                { id: 'admin', label: '🏢 Admin & Multi-Tenancy', icon: '⚙️' },
                { id: 'roi', label: '💰 Business ROI', icon: '📈' },
                { id: 'tech', label: '⚡ Architecture & Scale', icon: '🚀' },
                { id: 'security', label: '🛡️ Security & Compliance', icon: '🔒' },
                { id: 'demo', label: '⏱️ 5-Min Demo Script', icon: '🎬' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  style={{
                    padding: '0.5rem 0.9rem',
                    borderRadius: '8px',
                    border: '1px solid',
                    borderColor: activeTab === tab.id ? '#cbd5e1' : 'transparent',
                    backgroundColor: activeTab === tab.id ? '#ffffff' : 'transparent',
                    color: activeTab === tab.id ? '#0f172a' : '#64748b',
                    fontWeight: activeTab === tab.id ? 700 : 500,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    boxShadow: activeTab === tab.id ? '0 2px 4px rgba(0,0,0,0.05)' : 'none',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Modal Body / Tab Contents */}
            <div
              style={{
                padding: '1.5rem 1.75rem',
                overflowY: 'auto',
                flex: 1,
              }}
            >
              {/* ELI5 TAB */}
              {activeTab === 'eli5' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <div
                    style={{
                      background: 'linear-gradient(135deg, #fef3c7 0%, #fffbeb 100%)',
                      padding: '1.25rem',
                      borderRadius: '12px',
                      border: '1px solid #fde68a',
                    }}
                  >
                    <h3 style={{ margin: '0 0 0.5rem', color: '#92400e', fontSize: '1.15rem' }}>
                      🎡 The Theme Park Magic Wristband Analogy
                    </h3>
                    <p style={{ margin: 0, fontSize: '0.9rem', color: '#78350f', lineHeight: 1.55 }}>
                      Imagine an amusement park with 4 giant rides: <strong>Rollercoaster (LMS)</strong>, <strong>Ferris Wheel (TMS)</strong>, <strong>Bumper Cars (ERP)</strong>, and <strong>Water Slide (Angular)</strong>.
                    </p>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '10px', padding: '1rem' }}>
                      <div style={{ fontWeight: 700, color: '#991b1b', marginBottom: '0.4rem', fontSize: '0.95rem' }}>
                        😫 The Old Painful Way (Siloed)
                      </div>
                      <p style={{ margin: 0, fontSize: '0.85rem', color: '#7f1d1d', lineHeight: 1.45 }}>
                        Every ride has a guard with a locked book. At <strong>every single ride</strong>, you must fill out paperwork and remember a different secret password. You spend the whole day forgetting passwords!
                      </p>
                    </div>

                    <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '10px', padding: '1rem' }}>
                      <div style={{ fontWeight: 700, color: '#166534', marginBottom: '0.4rem', fontSize: '0.95rem' }}>
                        ✨ The Keycloak Way (SSO)
                      </div>
                      <p style={{ margin: 0, fontSize: '0.85rem', color: '#14532d', lineHeight: 1.45 }}>
                        You show your ID <strong>once</strong> at the Main Front Gate (Keycloak). You get a <strong>Glowing Magic Wristband (JWT Access Token)</strong>. Walk up to any ride, they check the glowing stamp, and wave you right in!
                      </p>
                    </div>
                  </div>

                  <div style={{ border: '1px solid #e2e8f0', borderRadius: '10px', overflow: 'hidden' }}>
                    <div style={{ background: '#f8fafc', padding: '0.75rem 1rem', fontWeight: 700, fontSize: '0.85rem', color: '#334155' }}>
                      🧸 Keycloak Terms in Plain English
                    </div>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                      <tbody>
                        <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '0.6rem 1rem', fontWeight: 700, color: '#0f172a', width: '30%' }}>🏰 Realm</td>
                          <td style={{ padding: '0.6rem 1rem', color: '#475569' }}>The whole theme park (e.g. <code>corporate</code> boundary for all your apps).</td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '0.6rem 1rem', fontWeight: 700, color: '#0f172a' }}>🎟️ Access Token (JWT)</td>
                          <td style={{ padding: '0.6rem 1rem', color: '#475569' }}>The glowing wristband holding your name and allowed rides in computer memory.</td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '0.6rem 1rem', fontWeight: 700, color: '#0f172a' }}>🔏 Digital Signature (RS256)</td>
                          <td style={{ padding: '0.6rem 1rem', color: '#475569' }}>Special wax seal stamped by Keycloak so ride operators know it's authentic in 0.001s.</td>
                        </tr>
                        <tr>
                          <td style={{ padding: '0.6rem 1rem', fontWeight: 700, color: '#0f172a' }}>🚪 Single Logout (SLO)</td>
                          <td style={{ padding: '0.6rem 1rem', color: '#475569' }}>Cutting the wristband at the exit gate so you leave all rides at the same time.</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* ONBOARDING TAB */}
              {activeTab === 'onboarding' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', padding: '1rem 1.25rem', borderRadius: '10px' }}>
                    <div style={{ fontWeight: 800, color: '#1e40af', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span>🚀</span> How We Set Up a New Enterprise Customer in 5 Days
                    </div>
                    <p style={{ margin: '0.35rem 0 0', fontSize: '0.875rem', color: '#1e3a8a', lineHeight: 1.45 }}>
                      When a company buys this software, we connect their existing <strong>Microsoft 365, Google, or Okta</strong> logins with zero password migrations or database rewrites.
                    </p>
                  </div>

                  {/* 5-Day Roadmap */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {[
                      { day: 'Day 1', title: 'Identity Federation', desc: 'Connect customer Microsoft Entra ID / Google Workspace so users log in with their existing work credentials.' },
                      { day: 'Day 2', title: 'Realm & Brand Customization', desc: 'Provision dedicated Realm (e.g. acme-corp), upload client logos, and brand the login portal.' },
                      { day: 'Day 3', title: 'Subdomains & SSL Setup', desc: 'Set up customer CNAMEs (sso.acme.com, lms.acme.com, erp.acme.com) with automated TLS certificates.' },
                      { day: 'Day 4', title: 'Group & Role Synchronization', desc: 'Map Azure AD Security Groups directly to app roles (Finance Team → erp-admin) for automatic onboarding.' },
                      { day: 'Day 5', title: 'UAT, Audit & Production Go-Live', desc: 'Run automated E2E test suites, enable SOC 2 audit logs, and hand over delegated admin keys.' },
                    ].map((step, idx) => (
                      <div key={idx} style={{ display: 'flex', gap: '1rem', padding: '0.75rem 1rem', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', alignItems: 'center' }}>
                        <div style={{ minWidth: '65px', fontWeight: 800, fontSize: '0.85rem', color: '#2563eb', background: '#eff6ff', padding: '0.25rem 0.5rem', borderRadius: '6px', textAlign: 'center' }}>
                          {step.day}
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0f172a' }}>{step.title}</div>
                          <div style={{ fontSize: '0.825rem', color: '#64748b', marginTop: '0.15rem' }}>{step.desc}</div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Hosting Models Comparison */}
                  <div style={{ border: '1px solid #e2e8f0', borderRadius: '10px', overflow: 'hidden' }}>
                    <div style={{ background: '#f8fafc', padding: '0.65rem 1rem', fontWeight: 700, fontSize: '0.85rem', color: '#334155' }}>
                      📦 Commercial Hosting Options
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1px', background: '#e2e8f0' }}>
                      <div style={{ background: 'white', padding: '0.85rem' }}>
                        <div style={{ fontWeight: 700, color: '#16a34a', fontSize: '0.85rem' }}>Cloud SaaS</div>
                        <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.2rem' }}>Shared cloud with dedicated customer realm. Ready in 2 hours.</div>
                      </div>
                      <div style={{ background: 'white', padding: '0.85rem' }}>
                        <div style={{ fontWeight: 700, color: '#2563eb', fontSize: '0.85rem' }}>Dedicated Cloud VPC</div>
                        <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.2rem' }}>Isolated AWS/Azure cluster. 100% data sovereignty. Ready in 2 days.</div>
                      </div>
                      <div style={{ background: 'white', padding: '0.85rem' }}>
                        <div style={{ fontWeight: 700, color: '#9333ea', fontSize: '0.85rem' }}>Self-Hosted / On-Prem</div>
                        <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.2rem' }}>Deploy into customer Kubernetes / VPC via Helm. Ready in 5 days.</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ADMIN & MULTI-TENANCY TAB */}
              {activeTab === 'admin' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', padding: '1rem 1.25rem', borderRadius: '10px' }}>
                    <div style={{ fontWeight: 800, color: '#15803d', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span>🏰</span> Keycloak Admin Console Access
                    </div>
                    <p style={{ margin: '0.35rem 0 0', fontSize: '0.875rem', color: '#166534', lineHeight: 1.45 }}>
                      Hosted on <strong>Port 6080</strong>: <a href="http://localhost:6080/admin" target="_blank" rel="noreferrer" style={{ color: '#15803d', fontWeight: 700 }}>http://localhost:6080/admin ↗</a> (Credentials: <code>admin</code> / <code>admin_password</code>).
                    </p>
                  </div>

                  {/* Multi-Tenancy Architecture Card */}
                  <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden' }}>
                    <div style={{ background: '#f8fafc', padding: '0.75rem 1rem', fontWeight: 700, fontSize: '0.9rem', color: '#0f172a' }}>
                      🏢 Multi-Tenancy Strategies in Keycloak
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1px', background: '#e2e8f0' }}>
                      <div style={{ background: 'white', padding: '1rem' }}>
                        <div style={{ fontWeight: 700, color: '#2563eb', fontSize: '0.9rem', marginBottom: '0.35rem' }}>
                          Strategy 1: Realm-per-Tenant (Hard Isolation)
                        </div>
                        <p style={{ fontSize: '0.825rem', color: '#475569', margin: 0, lineHeight: 1.45 }}>
                          • Each customer (e.g. <code>acme-corp</code>) gets a dedicated Realm.<br />
                          • 100% separate user databases, custom branding, and custom Entra ID / SAML connectors.<br />
                          • Perfect for B2B Enterprise SaaS.
                        </p>
                      </div>
                      <div style={{ background: 'white', padding: '1rem' }}>
                        <div style={{ fontWeight: 700, color: '#9333ea', fontSize: '0.9rem', marginBottom: '0.35rem' }}>
                          Strategy 2: Group / Org Claims (Soft Isolation)
                        </div>
                        <p style={{ fontSize: '0.825rem', color: '#475569', margin: 0, lineHeight: 1.45 }}>
                          • All tenants share one <code>corporate</code> realm.<br />
                          • User tokens carry custom claim <code>tenant_id: "acme_001"</code>.<br />
                          • APIs enforce row-level security based on JWT tenant claims.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Step-by-Step UI Actions */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.75rem' }}>
                    <div style={{ background: '#f8fafc', padding: '0.85rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                      <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#0f172a' }}>➕ How to Add a New Tenant</div>
                      <p style={{ fontSize: '0.8rem', color: '#64748b', margin: '0.3rem 0 0', lineHeight: 1.4 }}>
                        Click top-left dropdown → <strong>Create Realm</strong> → Enter name (<code>tenant-beta</code>) → Create clients & users.
                      </p>
                    </div>
                    <div style={{ background: '#f8fafc', padding: '0.85rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                      <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#0f172a' }}>📱 How to Add a New App</div>
                      <p style={{ fontSize: '0.8rem', color: '#64748b', margin: '0.3rem 0 0', lineHeight: 1.4 }}>
                        Go to <strong>Clients → Create client</strong> → Set Client ID (<code>corporate-mobile</code>) → Add redirect URIs → Enable PKCE.
                      </p>
                    </div>
                    <div style={{ background: '#f8fafc', padding: '0.85rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                      <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#0f172a' }}>👥 How to Provision Users</div>
                      <p style={{ fontSize: '0.8rem', color: '#64748b', margin: '0.3rem 0 0', lineHeight: 1.4 }}>
                        Go to <strong>Users → Add user</strong> → Set Credentials → Assign realm roles (<code>employee</code>, <code>manager</code>).
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* ROI TAB */}
              {activeTab === 'roi' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '1rem' }}>
                    <div style={{ background: 'linear-gradient(180deg, #f0fdf4 0%, #ffffff 100%)', padding: '1.25rem', borderRadius: '12px', border: '1px solid #bbf7d0' }}>
                      <div style={{ fontSize: '2rem', fontWeight: 800, color: '#16a34a', lineHeight: 1 }}>85%+</div>
                      <div style={{ fontWeight: 700, color: '#0f172a', marginTop: '0.5rem', fontSize: '1rem' }}>Password Ticket Reduction</div>
                      <p style={{ fontSize: '0.85rem', color: '#475569', margin: '0.35rem 0 0', lineHeight: 1.45 }}>
                        Eliminates fragmented password reset support requests across disconnected LMS, TMS, ERP, and Angular portals.
                      </p>
                    </div>

                    <div style={{ background: 'linear-gradient(180deg, #eff6ff 0%, #ffffff 100%)', padding: '1.25rem', borderRadius: '12px', border: '1px solid #bfdbfe' }}>
                      <div style={{ fontSize: '2rem', fontWeight: 800, color: '#2563eb', lineHeight: 1 }}>1-Click</div>
                      <div style={{ fontWeight: 700, color: '#0f172a', marginTop: '0.5rem', fontSize: '1rem' }}>Instant Offboarding</div>
                      <p style={{ fontSize: '0.85rem', color: '#475569', margin: '0.35rem 0 0', lineHeight: 1.45 }}>
                        Revoking a departing employee in Keycloak revokes access across LMS, TMS, ERP, and Angular simultaneously in real-time.
                      </p>
                    </div>

                    <div style={{ background: 'linear-gradient(180deg, #faf5ff 0%, #ffffff 100%)', padding: '1.25rem', borderRadius: '12px', border: '1px solid #e9d5ff' }}>
                      <div style={{ fontSize: '2rem', fontWeight: 800, color: '#9333ea', lineHeight: 1 }}>&lt; 1 Day</div>
                      <div style={{ fontWeight: 700, color: '#0f172a', marginTop: '0.5rem', fontSize: '1rem' }}>New Product Integration</div>
                      <p style={{ fontSize: '0.85rem', color: '#475569', margin: '0.35rem 0 0', lineHeight: 1.45 }}>
                        M&A acquisitions or new internal micro-apps connect via standard OIDC/PKCE with zero custom auth code.
                      </p>
                    </div>
                  </div>

                  <div style={{ backgroundColor: '#f8fafc', padding: '1rem 1.25rem', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                    <h4 style={{ margin: '0 0 0.5rem', fontSize: '0.95rem', color: '#1e293b' }}>💼 Annual Productivity & Cost Impact</h4>
                    <p style={{ margin: 0, fontSize: '0.875rem', color: '#475569', lineHeight: 1.5 }}>
                      For an enterprise with 1,000 employees, eliminating daily cross-app authentication friction saves ~15,000 productive hours annually while drastically cutting IT helpdesk spend.
                    </p>
                  </div>
                </div>
              )}

              {/* TECH TAB */}
              {activeTab === 'tech' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '1rem' }}>
                    <div style={{ backgroundColor: '#f0fdf4', padding: '1.25rem', borderRadius: '12px', border: '1px solid #bbf7d0' }}>
                      <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#15803d' }}>0 DB Queries</div>
                      <div style={{ fontWeight: 700, color: '#14532d', marginTop: '0.25rem', fontSize: '0.95rem' }}>Stateless API Authentication</div>
                      <p style={{ fontSize: '0.85rem', color: '#166534', margin: '0.4rem 0 0', lineHeight: 1.45 }}>
                        Backend APIs verify asymmetric RS256 token signatures in memory via JWKS public keys without database load.
                      </p>
                    </div>

                    <div style={{ backgroundColor: '#eff6ff', padding: '1.25rem', borderRadius: '12px', border: '1px solid #bfdbfe' }}>
                      <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#1d4ed8' }}>Multi-Stack</div>
                      <div style={{ fontWeight: 700, color: '#1e3a8a', marginTop: '0.25rem', fontSize: '0.95rem' }}>Polyglot Framework Support</div>
                      <p style={{ fontSize: '0.85rem', color: '#1e40af', margin: '0.4rem 0 0', lineHeight: 1.45 }}>
                        First-class developer guides for React, Angular, Node.js (Express), and .NET 8 (ASP.NET Core C#).
                      </p>
                    </div>
                  </div>

                  <div style={{ border: '1px solid #e2e8f0', borderRadius: '10px', overflow: 'hidden' }}>
                    <div style={{ backgroundColor: '#f1f5f9', padding: '0.75rem 1rem', fontWeight: 700, fontSize: '0.85rem', color: '#334155' }}>
                      🏗️ Architectural Comparison Matrix
                    </div>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                      <tbody>
                        <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '0.6rem 1rem', fontWeight: 600, color: '#475569', width: '35%' }}>API DB Load</td>
                          <td style={{ padding: '0.6rem 1rem', color: '#dc2626' }}>Legacy: 1 query / HTTP hit</td>
                          <td style={{ padding: '0.6rem 1rem', color: '#16a34a', fontWeight: 600 }}>Keycloak: 0 queries (In-Memory)</td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '0.6rem 1rem', fontWeight: 600, color: '#475569' }}>User Password Tables</td>
                          <td style={{ padding: '0.6rem 1rem', color: '#dc2626' }}>Stored across 3+ product DBs</td>
                          <td style={{ padding: '0.6rem 1rem', color: '#16a34a', fontWeight: 600 }}>0 passwords in product DBs</td>
                        </tr>
                        <tr>
                          <td style={{ padding: '0.6rem 1rem', fontWeight: 600, color: '#475569' }}>Brownfield Migration</td>
                          <td style={{ padding: '0.6rem 1rem', color: '#dc2626' }}>Risky database cutover</td>
                          <td style={{ padding: '0.6rem 1rem', color: '#16a34a', fontWeight: 600 }}>Zero-downtime dual-auth adapter</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* SECURITY TAB */}
              {activeTab === 'security' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.75rem' }}>
                    {[
                      { title: '🔒 Zero Password Sprawl', desc: 'Product databases store zero password hashes, eliminating corporate credential leak liability.' },
                      { title: '🛡️ PKCE (S256) Protection', desc: 'Protects single-page applications against authorization code interception attacks.' },
                      { title: '🔑 Asymmetric RS256 Trust', desc: 'Cryptographic public-key verification eliminates shared API secrets across backend services.' },
                      { title: '🚪 Centralized Single Logout (SLO)', desc: 'Single-click logout in any product invalidates the corporate session across all connected applications.' },
                      { title: '📋 SOC 2 & ISO 27001 Ready', desc: 'Centralized immutable audit trail of all logins, failed attempts, and role elevations.' },
                      { title: '🌍 GDPR / Privacy By Design', desc: 'Product databases reference non-sensitive Keycloak sub UUIDs without storing PII credentials.' },
                    ].map((item, idx) => (
                      <div key={idx} style={{ backgroundColor: '#f8fafc', padding: '1rem', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                        <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0f172a', marginBottom: '0.3rem' }}>{item.title}</div>
                        <p style={{ margin: 0, fontSize: '0.825rem', color: '#64748b', lineHeight: 1.45 }}>{item.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* DEMO TAB */}
              {activeTab === 'demo' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ backgroundColor: '#f0fdf4', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid #bbf7d0', fontSize: '0.85rem', color: '#166534' }}>
                    💡 <strong>Live Presenter Guide:</strong> Follow this 5-minute timed script during live stakeholder demonstrations.
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {[
                      { time: '0:00 - 1:00', stage: 'The Problem Statement', action: 'Open LMS (:6001). Explain the pain of siloed auth, password fatigue, and offboarding overhead.' },
                      { time: '1:00 - 2:00', stage: 'Initial Login & Seamless SSO', action: 'Log in as Alice on LMS. Open TMS (:6002) in a new tab -> point out zero login prompts via silent check-sso.' },
                      { time: '2:00 - 3:00', stage: 'Stateless API Verification', action: 'Open ERP (:6003). Open Token Inspector to show RS256 claims & explain 0 DB hits on backend APIs.' },
                      { time: '3:00 - 4:00', stage: 'Role-Based Access Control', action: 'Log in as Bob (LMS Admin) in incognito. Demonstrate LMS admin access while ERP reports block him with 403 Forbidden.' },
                      { time: '4:00 - 5:00', stage: 'Single Logout & ROI Summary', action: 'Click "Sign Out" in ERP. Refresh LMS and TMS tabs to prove instant ecosystem-wide revocation.' },
                    ].map((step, idx) => (
                      <div key={idx} style={{ display: 'flex', gap: '1rem', padding: '0.75rem 1rem', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                        <div style={{ minWidth: '90px', fontWeight: 700, fontSize: '0.85rem', color: '#2563eb' }}>{step.time}</div>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0f172a' }}>{step.stage}</div>
                          <div style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '0.2rem' }}>{step.action}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div
              style={{
                padding: '1rem 1.75rem',
                borderTop: '1px solid #e2e8f0',
                backgroundColor: '#f8fafc',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                📖 Guides: <code style={{ color: '#0f172a' }}>docs/enterprise-customer-setup-and-onboarding.md</code>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="btn btn-primary"
                style={{
                  padding: '0.5rem 1.25rem',
                  borderRadius: '8px',
                  fontWeight: 600,
                  fontSize: '0.875rem',
                }}
              >
                Close Briefing
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
