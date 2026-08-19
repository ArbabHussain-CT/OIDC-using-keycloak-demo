# Corporate Multi-Product Single Sign-On (SSO) Suite

Enterprise Multi-Product Single Sign-On (SSO) and Multi-Tenant SaaS demonstration using Keycloak as a centralized Identity Provider across independent LMS, TMS, ERP, and Angular applications.

---

## 🚀 Quick Start

### 1. Start Infrastructure (Keycloak, PostgreSQL, MailHog)
```bash
docker compose up -d
```

### 2. Start Development Servers
```bash
npm run dev
```

### 3. Build Monorepo
```bash
npm run build
```

---

## 🏢 Reference Products & Services (6000-Series Ports)

| Service | Port | Description | Stack |
| :--- | :--- | :--- | :--- |
| **LMS Web Portal** | `http://localhost:6001` | Corporate Learning Management System | React + TypeScript + Vite |
| **TMS Web Portal** | `http://localhost:6002` | Corporate Ticket Management System | React + TypeScript + Vite |
| **ERP Web Portal** | `http://localhost:6003` | Corporate Enterprise Resource Planning | React + TypeScript + Vite |
| **Angular Web Portal** | `http://localhost:6004` | Corporate Angular Enterprise Showcase | Angular 17 + Standalone |
| **LMS Backend API** | `http://localhost:6011` | Node.js Express Courses API | Express + JWKS JWT |
| **TMS Backend API** | `http://localhost:6012` | Node.js Express Tickets API | Express + JWKS JWT |
| **ERP Backend API** | `http://localhost:6013` | Node.js Express Ledger & Finance API | Express + JWKS JWT |
| **.NET 8 Backend API** | `http://localhost:6014` | ASP.NET Core Minimal API | .NET 8 + JwtBearer |
| **MailHog SMTP** | `localhost:6025` | Local SMTP Server for Team Invites | MailHog Container |
| **MailHog Web Inbox** | `http://localhost:6085` | Browser Email Inbox UI | MailHog Web |
| **PostgreSQL DB** | `localhost:6043` | Keycloak Relational Storage | PostgreSQL 16 |
| **Keycloak IdP** | `http://localhost:6080` | Central Identity Provider (OIDC / PKCE) | Keycloak 24 (`corporate` realm) |

---

## 👥 Demo User Personas & Credentials

| Username | Password | Email | Organizations | Roles |
| :--- | :--- | :--- | :--- | :--- |
| **`alice`** | `password123` | `alice@company.com` | `🏢 Acme Corporation` (`org_acme_101`) | `employee`, `manager`, `lms-user`, `lms-admin`, `tms-user`, `erp-user` |
| **`bob`** | `password123` | `bob@company.com` | `🏭 Beta Dynamics LLC` (`org_beta_202`) | `employee`, `lms-user`, `tms-user`, `tms-admin`, `erp-auditor` |
| **`charlie`** | `password123` | `charlie@company.com` | `🏢 Acme Corporation` (`org_acme_101`) | `employee`, `erp-admin`, `erp-user` |

---

## 🧪 Verification & Test Suites

```bash
# Verify Multi-Tenant Isolation & User-Scoped Workspaces
npm run test:tenant-isolation

# Verify MailHog Local SMTP & 6000-Series Port Allocation
npm run test:mailhog

# Verify Self-Service Registration & FreeMarker Corporate Theme
npm run test:registration
```

---

## 📚 Technical Documentation

Detailed guides are located in the [`docs/`](docs/README.md) directory:
- [Multi-Tenant Isolation & Team Invitations Guide](docs/multi-tenant-isolation-and-team-invites.md)
- [Frontend Integration Guide](docs/frontend-integration-guide.md)
- [Backend Integration Guide](docs/backend-integration-guide.md)
- [Keycloak Administration & Multi-Tenancy Guide](docs/keycloak-admin-and-multi-tenancy-guide.md)
- [Enterprise Architecture & Security Specifications](docs/architecture/enterprise-sso-architecture.md)