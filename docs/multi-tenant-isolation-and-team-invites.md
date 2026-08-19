# 🛡️ Multi-Tenant Isolation, Team Invitations & Self-Service Administration

> **Comprehensive Technical Guide: User-Scoped Workspaces, Local MailHog SMTP Service, Email Team Invitations, and Dynamic Organization Administration.**

---

## 📑 Table of Contents

1. [Overview & Architecture](#1-overview--architecture)
2. [Multi-Tenant User Isolation & Data Segregation](#2-multi-tenant-user-isolation--data-segregation)
3. [Local SMTP Service with MailHog (6000-Series Ports)](#3-local-smtp-service-with-mailhog-6000-series-ports)
4. [Team Invitation Lifecycle & Acceptance Flow](#4-team-invitation-lifecycle--acceptance-flow)
5. [Self-Service B2B Organization Administration](#5-self-service-b2b-organization-administration)
6. [API Security Guards & Header Contracts](#6-api-security-guards--header-contracts)
7. [Comprehensive Port Mapping & Verification Commands](#7-comprehensive-port-mapping--verification-commands)

---

## 1. Overview & Architecture

Corporate SSO provides enterprise multi-tenancy and workspace segregation modeled after modern platforms like Slack, AWS Organizations, and Zoho One. 

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                 Corporate SSO Ecosystem                                │
├─────────────────────────┬─────────────────────────────┬────────────────────────────────┤
│ 🏢 Pre-Seeded B2B Orgs   │ 👤 B2C Solo Accounts        │ 🚀 Self-Service B2B Orgs       │
│ • Acme Corporation      │ • Alice Solo Personal       │ • Awesome Org                  │
│ • Beta Dynamics LLC     │ • Bob Solo Personal         │ • Dynamic provisioned orgs     │
└─────────────────────────┴─────────────────────────────┴────────────────────────────────┘
                                      │
                   ┌──────────────────┴──────────────────┐
                   ▼                                     ▼
        ┌─────────────────────┐               ┌─────────────────────┐
        │  Keycloak IdP :6080 │               │  MailHog SMTP :6025 │
        │  OIDC PKCE & Auth   │               │  Web Inbox UI :6085 │
        └─────────────────────┘               └─────────────────────┘
```

---

## 2. Multi-Tenant User Isolation & Data Segregation

In Corporate SSO, **users only see and access organizations they explicitly belong to**. 

### 2.1 Persona Membership Matrix

| User Persona | Keycloak Username | Authorized B2B Organizations | Personal Workspace | Blocked Workspaces |
| :--- | :--- | :--- | :--- | :--- |
| **Alice (Executive)** | `alice` | `🏢 Acme Corporation` (`org_acme_101`) | `👤 Alice's Workspace` | `Beta Dynamics LLC`, Uninvited Orgs |
| **Bob (Engineer)** | `bob` | `🏭 Beta Dynamics LLC` (`org_beta_202`) | `👤 Bob's Workspace` | `Acme Corporation`, Uninvited Orgs |
| **Charlie (Auditor)** | `charlie` | `🏢 Acme Corporation` (`org_acme_101`) | `👤 Charlie's Workspace` | `Beta Dynamics LLC`, Uninvited Orgs |
| **New B2B Admin** | `awesome` | `🏢 Awesome Org` (Custom Org) | `👤 awesome's Workspace` | `Acme Corp`, `Beta Dynamics` (unless invited) |

### 2.2 Client & Server Enforcement

1. **Frontend Workspace Filtering**:
   - `WorkspaceSelector.tsx` passes `currentUser` to `getUserWorkspaces(currentUser)`.
   - The workspace dropdown renders **only** the organizations where the user is an active member or administrator.

2. **Backend Middleware Enforcement (`requireTenantAccess`)**:
   - Every API request sends `X-Tenant-ID: <tenantId>`.
   - The backend validates `isUserAuthorizedForTenant(req.user.username, tenantId, customTenantIds)`.
   - If an unauthorized user attempts to query or mutate an unowned tenant, the API responds with **`HTTP 403 Forbidden`**.

```typescript
// Backend requireTenantAccess middleware check
if (!isUserAuthorizedForTenant(req.user.username, tenantId, customTenantIds)) {
  res.status(403).json({
    error: 'Forbidden',
    message: `Tenant access denied. User '${req.user.username}' is not an authorized member of organization '${tenantId}'.`,
    tenantId,
    user: req.user.username,
  });
  return;
}
```

---

## 3. Local SMTP Service with MailHog (6000-Series Ports)

To enable 100% offline, reproducible testing of the team invitation email flow without requiring third-party credentials (like SendGrid or AWS SES), the stack includes **MailHog**.

### 3.1 Port Standard Compliance

Strictly following the project's **6000-series port convention**:
- **MailHog SMTP Service**: `6025` (mapped from container `1025`)
- **MailHog Web Inbox UI**: `6085` (mapped from container `8025`)

```yaml
# docker-compose.yml
mailhog:
  image: mailhog/mailhog:latest
  container_name: corporate-sso-mailhog
  ports:
    - "6025:1025"  # Local SMTP server
    - "6085:8025"  # Web Inbox UI
  networks:
    - sso-network
```

### 3.2 Accessing the Mailbox
Open your browser to: **[http://localhost:6085](http://localhost:6085)** to view all outgoing invitation emails in real-time.

---

## 4. Team Invitation Lifecycle & Acceptance Flow

The platform supports inviting colleagues to an organization via rich HTML emails.

### 4.1 Step-by-Step Flow

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Organization Admin (e.g. Bob)
    participant UI as Workspace Selector / Modal
    participant API as LMS / TMS / ERP API (:6011-:6013)
    participant Mail as MailHog SMTP (:6025)
    actor Invitee as Invitee (e.g. awesome@demo.com)

    Admin->>UI: Clicks "Invite Team Members" & enters email
    UI->>API: POST /api/invite { email, tenantId, orgName, inviter }
    API->>API: Calls recordUserTenantMembership(email, tenantId)
    API->>Mail: Dispatches SMTP HTML message to port 6025
    Mail-->>API: 250 Message accepted
    API-->>UI: 200 { success: true, inboxUrl: "http://localhost:6085" }

    Invitee->>Mail: Opens http://localhost:6085 & views invitation
    Invitee->>UI: Clicks "Accept Invitation & Launch SSO" (/?invited_org=org_beta_202)
    UI->>UI: Detects ?invited_org, adds org to sso_custom_workspaces, switches active tenant
    UI->>API: GET /api/courses (with X-Tenant-ID: org_beta_202, X-User-Workspaces: org_beta_202)
    API-->>UI: 200 OK (Returns organization courses & resources)
```

### 4.2 Acceptance Link Format
Invitation emails contain direct one-click acceptance links:
```
http://localhost:6001/?invited_org=org_beta_202&invitee=awesome%40demo.com
```
When clicked:
1. `WorkspaceSelector` extracts `invited_org`.
2. Adds the organization to the user's authorized custom storage (`sso_custom_workspaces_<username>`).
3. Switches `sso_active_tenant` to the invited organization.
4. Broadcasts `sso:workspace-change` so all microservices and dashboards reload data for the new organization immediately.

---

## 5. Self-Service B2B Organization Administration

When a new user registers a B2B company (or creates a new organization via the **Create New Workspace** modal):

1. **Organization Admin Role (`org_admin`)**:
   - The user is provisioned as `org_admin` for their tenant.
   - The workspace metadata records `role: 'org_admin'`.

2. **Frontend Admin Panel Activation**:
   - `AdminPanel.tsx` checks both static realm roles and active workspace role:
   ```typescript
   const isOrgAdmin = activeWs?.role === 'org_admin' || isCustomTenantOwner;
   const isAdmin = hasRole('lms-admin') || Boolean(isOrgAdmin);
   ```
   - Organization Admins have full access to publish courses, dispatch tickets, and post financial ledger entries for their organization.

3. **Backend Route Authorization (`requireRole`)**:
   - Backend `requireRole` middleware checks whether the user has the explicit Keycloak role **OR** is an authorized `org_admin` for that custom tenant.
   - Prevents unauthorized cross-tenant operations while allowing organization creators full autonomy.

---

## 6. API Security Guards & Header Contracts

Every API request dispatched by the frontend API clients includes standard multi-tenant headers:

| Header | Description | Example Value |
| :--- | :--- | :--- |
| `Authorization` | Keycloak Bearer JWT Access Token | `Bearer eyJhbGciOiJSUzI1NiIs...` |
| `X-Tenant-ID` | Active Workspace / Organization ID | `org_beta_202` |
| `X-User-Role` | Active User Role in Current Workspace | `org_admin` or `member` |
| `X-User-Workspaces` | Comma-separated authorized workspace IDs | `org_beta_202,personal_awesome` |

---

## 7. Comprehensive Port Mapping & Verification Commands

### 7.1 Port Directory (Strictly 6000-Series)

| Service | Host Port | Protocol / Purpose |
| :--- | :--- | :--- |
| **LMS Web Portal** | `6001` | React Frontend (Port 1 of 3) |
| **TMS Web Portal** | `6002` | React Frontend (Port 2 of 3) |
| **ERP Web Portal** | `6003` | React Frontend (Port 3 of 3) |
| **Angular Showcase** | `6004` | Standalone Angular 17 SPA |
| **LMS API** | `6011` | Express Node.js Courses API |
| **TMS API** | `6012` | Express Node.js Tickets API |
| **ERP API** | `6013` | Express Node.js Finance API |
| **.NET 8 API** | `6014` | ASP.NET Core Minimal API |
| **MailHog SMTP** | `6025` | Raw Socket SMTP Server |
| **PostgreSQL** | `6043` | Keycloak Relational Database |
| **Keycloak IdP** | `6080` | Central OIDC Identity Provider |
| **MailHog Web UI** | `6085` | Browser Email Inbox |

### 7.2 Automated Test Verification

Run all test suites locally:

```bash
# Verify Tenant Isolation and User Scoping
npm run test:tenant-isolation

# Verify MailHog Integration & 6000-Series Port Allocation
npm run test:mailhog

# Verify Self-Service Registration & Theme Customization
npm run test:registration

# Full Monorepo Build
npm run build
```
