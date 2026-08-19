# Keycloak Multi-Product SSO Demo - Project Overview

> Corporate Multi-Product Single Sign-On (SSO) demonstration using Keycloak as a centralized Identity Provider across independent LMS, TMS, and ERP products.

## Problem

Enterprise organizations often operate multiple independent software products (such as LMS, TMS, and ERP), each requiring separate logins, disparate user credentials, and duplicate identity management. Merging these products into a single monolithic backend or database is costly and architecturally undesirable. This MVP demonstrates that independent products can retain decoupled frontends, backend APIs, and databases while seamlessly delegating identity, authentication, and single sign-on to a centralized Keycloak Identity Provider (IdP).

## Users

- **Corporate Employees (e.g. Alice)**: Log into any product (e.g. LMS) once and transition to TMS and ERP without re-entering credentials.
- **Managers / Administrators (e.g. Bob)**: Access product-specific administrative features governed by Keycloak role-based access control (RBAC).
- **Technical & Pitch Audience (Architects, Engineers, Decision-Makers)**: Evaluate the reference architecture, token flows, independent API validation, and brownfield migration blueprint.

## Features

The MVP feature set in build-plan order. Headline features are **16. Cross-application SSO** and **18. Centralized logout**.

1. **Monorepo foundation** - Create the Turborepo workspace containing three independent products with separate frontends and backends.
2. **Local infrastructure** - Configure Docker Compose for Keycloak and PostgreSQL using the 6000-series ports (Keycloak :6080, PostgreSQL :6043).
3. **Corporate Keycloak realm** - Create the `corporate` realm, test users (Alice, Bob), realm roles (`employee`, `manager`), and base identity setup.
4. **LMS Keycloak client** - Configure a dedicated OIDC public client (`corporate-lms`) for the LMS frontend with PKCE.
5. **TMS Keycloak client** - Configure a dedicated OIDC public client (`corporate-tms`) for the TMS frontend with PKCE.
6. **ERP Keycloak client** - Configure a dedicated OIDC public client (`corporate-erp`) for the ERP frontend with PKCE.
7. **LMS frontend authentication** - Integrate the LMS React frontend (:6001) with Keycloak login, callback, state, protected routes, and logout.
8. **LMS backend authentication** - Configure the LMS Node.js API (:6011) to validate Keycloak JWT access tokens via JWKS.
9. **LMS frontend-to-backend authorization** - Transmit Bearer access tokens from LMS frontend to LMS API and enforce role-based access.
10. **TMS frontend authentication** - Integrate the TMS React frontend (:6002) with Keycloak login, callback, state, and logout.
11. **TMS backend authentication** - Configure the TMS Node.js API (:6012) to validate Keycloak JWT access tokens.
12. **TMS frontend-to-backend authorization** - Transmit Bearer access tokens from TMS frontend to TMS API and enforce role-based access.
13. **ERP frontend authentication** - Integrate the ERP React frontend (:6003) with Keycloak login, callback, state, and logout.
14. **ERP backend authentication** - Configure the ERP Node.js API (:6013) to validate Keycloak JWT access tokens.
15. **ERP frontend-to-backend authorization** - Transmit Bearer access tokens from ERP frontend to ERP API and enforce role-based access.
16. **Cross-application SSO** - **[Headline]** Demonstrate logging into LMS once and seamlessly navigating to TMS and ERP without re-entering credentials.
17. **Independent application sessions** - Demonstrate that each product maintains independent frontend session tokens while sharing the Keycloak SSO session.
18. **Centralized logout** - **[Headline]** Implement Keycloak Single Logout (SLO) and demonstrate session revocation across LMS, TMS, and ERP.
19. **Corporate roles and permissions** - Demonstrate global corporate roles (`employee`, `manager`) vs product roles (`lms-admin`, `tms-admin`, `erp-admin`).
20. **User identity mapping** - Demonstrate mapping Keycloak `sub` / claims to local product user contexts without shared databases.
21. **Token and claims demonstration** - Provide an in-app developer inspection panel showing issuer, subject, client ID, audience, scopes, and roles.
22. **Error and expiry handling** - Demonstrate graceful handling of 401 Unauthorized, 403 Forbidden, expired access tokens, and login redirection.
23. **Shared integration package** - Provide lightweight shared helper libraries (`packages/auth-client`, `packages/auth-server`) without business coupling.
24. **Existing-application integration simulation** - Demonstrate the minimal diff required to add SSO to an existing legacy application.
25. **Integration documentation** - Document step-by-step guides for integrating Keycloak into standalone frontends and backends.
26. **Architecture documentation** - Document enterprise SSO sequence diagrams, token lifecycles, and security boundary guidelines.
27. **End-to-end SSO demonstration** - Full verification script of login, navigation, role enforcement, API calls, and single logout.
28. **Pitch-ready demonstration** - Polish the demo narrative and UX flow for technical and executive stakeholders.
40. **.NET API integration** - Demonstrate ASP.NET Core (.NET 8/9 C#) Web API validating Keycloak Bearer JWTs using native Microsoft.AspNetCore.Authentication.JwtBearer.
41. **Angular frontend integration** - Demonstrate Angular Single Page Application with Keycloak SSO using keycloak-angular / OIDC PKCE.
42. **9-Dot App Switcher (Waffle Menu)** - Create a unified top navigation app launcher (similar to Google / Zoho) across LMS, TMS, ERP, and Angular for 1-click seamless cross-product switching.
43. **B2B & B2C Workspace Context** - Implement dynamic Organization (B2B tenant) and Personal Workspace (B2C) context with tenant_id claims and multi-tenant row-level security.
44. **App Subscription Gate & Paywall** - Demonstrate commercial app licensing, subscription gating (Zoho One bundle vs per-app tiers), and simulated upgrade modals for unpurchased apps.
45. **B2B & B2C Self-Service Registration & Onboarding** - Implement automated registration flow, personal vs organization workspace provisioning wizard, and team member invitation simulation.

## Data model

### Keycloak Identity Model (PostgreSQL :6043 / Keycloak :6080)

- `Realm`: Name `corporate`
- `Client`: `corporate-lms`, `corporate-tms`, `corporate-erp` (Access Type: Public, Standard Flow + PKCE)
- `User`:
  - `id` / `sub` (UUID string) - Immutable subject identifier
  - `username` (string) - e.g. `alice`, `bob`
  - `email` (string) - e.g. `alice@company.com`
  - `firstName` / `lastName` (string)
  - `realmRoles` (string[]) - e.g. `employee`, `manager`
  - `clientRoles` (record<string, string[]>) - e.g. `corporate-lms: ["lms-user", "lms-admin"]`

### Access Token Claims (JWT)

- `iss` (string) - `http://localhost:6080/realms/corporate`
- `sub` (string) - Keycloak user UUID
- `aud` (string / string[]) - Target client ID or audience
- `exp` (number) - Expiration timestamp
- `iat` (number) - Issued-at timestamp
- `preferred_username` (string) - Username
- `email` (string) - User email address
- `realm_access.roles` (string[]) - Global realm roles
- `resource_access[client].roles` (string[]) - Client-specific roles

### Product Domain Models (Isolated per product API)

#### LMS Domain (:6011)
- `Course`: `id`, `title`, `description`, `category`
- `Enrollment`: `id`, `courseId`, `userId` (`sub`), `progress`, `completed`
- `Assessment`: `id`, `courseId`, `title`, `minScore`

#### TMS Domain (:6012)
- `TrainingPlan`: `id`, `title`, `department`, `status`
- `Trainer`: `id`, `name`, `specialty`, `email`
- `TrainingSession`: `id`, `planId`, `trainerId`, `scheduledAt`, `capacity`

#### ERP Domain (:6013)
- `EmployeeRecord`: `id`, `userId` (`sub`), `department`, `jobTitle`, `hireDate`
- `Department`: `id`, `name`, `costCenter`
- `FinanceReport`: `id`, `departmentId`, `quarter`, `amount`, `status` (Admin-only)

## Tech stack

- **Monorepo**: Turborepo, TypeScript, pnpm / npm
- **Frontends**: React, Angular, Vite, TypeScript, `oidc-client-ts` / `keycloak-angular` / `@corporate-sso/auth-client`
- **Backends**: Node.js (Express / Fastify), .NET 8 (ASP.NET Core C#), `jose` & `Microsoft.AspNetCore.Authentication.JwtBearer` for JWKS & JWT validation
- **Identity Provider**: Keycloak 24+ running on Docker (:6080)
- **Database**: PostgreSQL 16 for Keycloak (:6043); SQLite / in-memory fixtures for product APIs
- **Infrastructure**: Docker Compose (`docker-compose.yml`)

## Monetization

Not applicable. This is an enterprise proof of concept, reference architecture, and pitch demonstration.

## UI/UX

Distinct visual themes for each product so cross-product SSO transitions are immediately recognizable:

- **Corporate LMS** (`http://localhost:6001`): Blue theme. Welcome page with "Login with SSO", course catalog, training progress, and quick-launch links to TMS and ERP.
- **Corporate TMS** (`http://localhost:6002`): Emerald theme. Training management dashboard, session schedules, and instant SSO detection badge.
- **Corporate ERP** (`http://localhost:6003`): Slate/Indigo theme. Enterprise resource planning, department summaries, finance reports (admin-gated), and SSO badge.
- **Auth Debug Drawer / Screen** (Available on all frontends): Displays real-time authentication status, token claims (`sub`, `iss`, `aud`, `roles`, `exp`), and raw token inspector.

## Deployment

- **Local Development**: Runs via Docker Compose (Keycloak + Postgres) + Turborepo local dev servers on fixed ports:
  - Keycloak: `http://localhost:6080`
  - PostgreSQL: `localhost:6043`
  - LMS Web: `http://localhost:6001` | LMS API: `http://localhost:6011`
  - TMS Web: `http://localhost:6002` | TMS API: `http://localhost:6012`
  - ERP Web: `http://localhost:6003` | ERP API: `http://localhost:6013`
- **Production Roadmap**: Separate subdomains (`sso.company.com`, `lms.company.com`, `tms.company.com`, `erp.company.com`) behind reverse proxy / HTTPS with secure cookie and CORS policies.

## Open questions

*(None - plans are aligned and complete)*
