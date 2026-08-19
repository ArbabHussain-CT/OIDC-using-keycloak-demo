# Corporate Multi-Product SSO Documentation

Welcome to the technical integration documentation for the Keycloak Corporate Multi-Product Single Sign-On (SSO) reference architecture.

---

## 📚 Integration Guides

- **[Frontend Integration Guide](frontend-integration-guide.md)**
  Step-by-step instructions for integrating React and Angular Single Page Applications with Keycloak via `@corporate-sso/auth-client`, `keycloak-angular`, OIDC PKCE flows, protected routes, and centralized Single Logout (SLO).

- **[Backend Integration Guide](backend-integration-guide.md)**
  Step-by-step instructions for securing Node.js (Express) and .NET 8 (ASP.NET Core `Microsoft.AspNetCore.Authentication.JwtBearer`) APIs with stateless JWKS signature verification, role-based route guards (`requireRole` / `[Authorize]`), and zero-DB user mapping.

- **[Brownfield Migration Playbook](migration-playbook.md)**
  Comprehensive 4-phase rollout strategy for migrating legacy applications with local session cookies and password tables to centralized SSO without downtime or schema disruptions.

---

## 🏛️ Enterprise Architecture & Security Specifications

- **[Enterprise SSO Architecture & Sequence Flows](architecture/enterprise-sso-architecture.md)**
  Complete system topology and 5 end-to-end Mermaid sequence diagrams covering PKCE Login, Cross-Product Silent SSO, Stateless JWKS API Validation, Single Logout (SLO), and Token Lifecycle Renewal.

- **[Security, Claims & Trust Model Guide](architecture/security-and-trust-model.md)**
  Asymmetric RS256 cryptographic trust model, Token Claims Dictionary, session boundary isolation, and enterprise threat modeling matrix.

- **[Multi-Tenant Isolation & Team Invitations Guide](multi-tenant-isolation-and-team-invites.md)**
  Technical guide on user-scoped workspace filtering, MailHog local SMTP email integration (port `:6025`/`:6085`), dynamic organization invitations, and self-service B2B organization admin authorization.

---

## 🎬 Demonstration & Verification

- **[End-to-End SSO Interactive Demonstration Guide](e2e-demo-guide.md)**
  Step-by-step walkthrough for running the complete multi-product SSO lifecycle (login, silent cross-app SSO, API calls, RBAC, error simulation, and centralized Single Logout) in the browser or via `npm run test:e2e`.

---

## 💼 Executive Pitch & Stakeholder Collateral

- **[Building a B2B & B2C SaaS Platform (Zoho / Odoo Architecture)](b2b-b2c-zoho-odoo-platform-architecture.md)**
  Complete architecture blueprint for launching a commercial multi-product SaaS platform — B2B organization provisioning, B2C self-service workspaces, Stripe app subscription licensing, and row-level multi-tenancy.

- **[Building a "Zoho / Odoo" Multi-Product Suite with Keycloak](zoho-odoo-multi-product-ecosystem-guide.md)**
  How Keycloak powers a unified multi-app ecosystem like Zoho One or Odoo — architecture for custom multi-product suites and connecting real third-party Odoo / Zoho / Nextcloud instances via OIDC / SAML.

- **[Enterprise Customer Setup & Onboarding Playbook](enterprise-customer-setup-and-onboarding.md)**
  How to sell, configure, and deploy this Corporate SSO & Multi-Product suite for a new enterprise client in under 5 days (IdP federation, subdomain routing, group mapping, and cutover).

- **[Keycloak Administration & Multi-Tenancy Guide](keycloak-admin-and-multi-tenancy-guide.md)**
  Complete Keycloak Admin Console UI walkthrough, client and role provisioning, user management, and step-by-step multi-tenancy implementation (Realm-per-Tenant vs. Organizations).

- **[Keycloak Explained Like I'm 5 Years Old (ELI5)](keycloak-explained-like-im-5.md)**
  The ultimate non-technical guide explaining Single Sign-On (SSO), JWT tokens, and Keycloak architecture using the Theme Park Wristband analogy.

- **[Executive Pitch & ROI Whitepaper](pitch/executive-pitch-deck.md)**
  Strategic business value propositions, quantified ROI metrics (85%+ ticket reduction, 1-click offboarding), architectural throughput advantages, and SOC 2/ISO compliance benefits.

- **[5-Minute Live Demo Presentation Script](pitch/live-demo-script.md)**
  Timed presenter narration script, click-by-click cues, and stage directions for pitching centralized SSO to engineering leaders and executives.

---

## 🏢 Reference Products & Ports

| Product | Frontend URL / Stack | Backend API URL / Stack | Keycloak Client ID | Default Role |
| :--- | :--- | :--- | :--- | :--- |
| **Learning Management (LMS)** | `http://localhost:6001` (React) | `http://localhost:6011` (Node.js) | `corporate-lms` | `lms-user` / `lms-admin` |
| **Ticket Management (TMS)** | `http://localhost:6002` (React) | `http://localhost:6012` (Node.js) | `corporate-tms` | `tms-user` / `tms-admin` |
| **Enterprise Resource (ERP)** | `http://localhost:6003` (React) | `http://localhost:6013` (Node.js) | `corporate-erp` | `erp-user` / `erp-admin` |
| **Keycloak IdP** | `http://localhost:6080` (Console) | `http://localhost:6080` (OIDC) | `corporate` realm | `employee` / `manager` |

---

## 📦 Shared Monorepo Packages & Framework Support

- **`packages/auth-client`**: Lightweight React OIDC authentication provider and `useAuth` hook.
- **`packages/auth-server`**: Express middleware for stateless JWT / JWKS token validation and role guards.
- **`packages/shared-types`**: TypeScript interfaces and token payload definitions.
- **.NET 8+**: Native `Microsoft.AspNetCore.Authentication.JwtBearer` integration.
- **Angular 17+**: `keycloak-angular` + `keycloak-js` with HTTP interceptor and route guards.
