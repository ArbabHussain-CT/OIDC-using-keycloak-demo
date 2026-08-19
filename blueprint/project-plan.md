# Project Plan

## 1. Problem - What problem are we solving?

The organization has multiple independent enterprise applications such as:

* Corporate LMS
* Corporate TMS
* Corporate ERP

Each product may currently have its own frontend, backend, authentication mechanism, users, sessions, and authorization logic.

This creates a fragmented user experience.

A user may need to:

```text
LMS
    Login
       ↓
TMS
    Login again
       ↓
ERP
    Login again
```

The goal of this MVP is to demonstrate that these applications can continue to operate as **independent products** while using a centralized Identity Provider for authentication.

The target experience is:

```text
                    ┌──────────────────────┐
                    │       Keycloak       │
                    │                      │
                    │ Corporate Identity   │
                    │ Users                │
                    │ Roles                │
                    │ Sessions             │
                    └──────────┬───────────┘
                               │
                         Single Login
                               │
          ┌────────────────────┼────────────────────┐
          │                    │                    │
          ▼                    ▼                    ▼
   Corporate LMS        Corporate TMS        Corporate ERP
          │                    │                    │
          ▼                    ▼                    ▼
      LMS API              TMS API              ERP API
```

Each product remains independent.

There will be **no central application backend**.

There will be:

```text
LMS Frontend → LMS API
TMS Frontend → TMS API
ERP Frontend → ERP API
```

Keycloak sits outside these products and provides centralized identity.

### Core architectural principle

The MVP must prove:

> Existing applications do not need to be merged to achieve SSO.

An existing LMS can integrate with Keycloak without becoming part of the TMS or ERP.

The TMS can integrate independently.

The ERP can integrate independently.

Each product controls its own business logic and data.

Keycloak controls identity.

---

## 2. Users - Who is this for?

The primary audience is enterprise stakeholders, technical architects, development teams, and product owners evaluating a centralized SSO architecture.

### Business users

The demonstration should represent typical corporate users such as:

* Employee
* Manager
* LMS administrator
* TMS administrator
* ERP administrator

### Technical audience

The architecture should be understandable to:

* Frontend developers
* Backend developers
* Solution architects
* DevOps engineers
* Security teams
* Technical project managers

### Pitch audience

The demo should be particularly useful for explaining the architecture to decision-makers.

The core message should be:

> "We can introduce centralized SSO without merging our existing products."

---

## 3. Features - What does the MVP need?

### Product applications

The MVP will contain three independent products.

```text
Corporate LMS
├── Frontend
└── Backend API

Corporate TMS
├── Frontend
└── Backend API

Corporate ERP
├── Frontend
└── Backend API
```

There is intentionally **no shared business backend**.

### Port allocation

Use the 6000-series to avoid existing development environments.

```text
LMS Frontend    → 6001
LMS API         → 6011

TMS Frontend    → 6002
TMS API         → 6012

ERP Frontend    → 6003
ERP API         → 6013

Keycloak        → 6080
PostgreSQL      → 6043
```

This makes the independence of each product visually obvious.

```text
LMS
6001 → 6011

TMS
6002 → 6012

ERP
6003 → 6013
```

### Keycloak clients

Each frontend gets its own OIDC client.

```text
Keycloak
└── corporate realm
    │
    ├── corporate-lms
    ├── corporate-tms
    └── corporate-erp
```

The backend APIs do not become a single shared API.

Each backend independently validates Keycloak-issued access tokens.

### Authentication

Users authenticate against Keycloak.

Applications do not implement their own password authentication in the MVP.

The basic flow is:

```text
Browser
   |
   v
LMS Frontend
   |
   | Redirect
   v
Keycloak
   |
   | Login
   v
Keycloak Session
   |
   | Authorization Code
   v
LMS Frontend
   |
   | Access Token
   v
LMS API
```

The same user can then access TMS and ERP.

### Cross-application SSO

The main demonstration scenario:

```text
1. Open LMS
2. Login with Keycloak
3. LMS is authenticated
4. Open TMS
5. TMS redirects to Keycloak
6. Keycloak already knows the user
7. TMS becomes authenticated without another login
8. Open ERP
9. ERP becomes authenticated without another login
```

The user enters credentials only once.

### Separate application tokens

Each application should be treated as an independent OIDC client.

For example:

```text
LMS
    Keycloak
       ↓
    LMS access token

TMS
    Keycloak
       ↓
    TMS access token

ERP
    Keycloak
       ↓
    ERP access token
```

The applications should not simply copy an LMS token into TMS or ERP.

They trust the same Identity Provider and establish their own application authentication context.

### Independent backend APIs

Each backend validates tokens independently.

```text
LMS Frontend
     |
     | Bearer token
     v
LMS API
     |
     | Validate issuer/signature/audience/claims
     v
Keycloak


TMS Frontend
     |
     | Bearer token
     v
TMS API
     |
     v
Keycloak


ERP Frontend
     |
     | Bearer token
     v
ERP API
     |
     v
Keycloak
```

There is no:

```text
LMS API → TMS API → ERP API
```

dependency required for authentication.

### User identity

Keycloak provides a stable user identity.

The backend should be able to identify a user using claims such as:

```text
sub
preferred_username
email
name
roles
```

The MVP should demonstrate how an existing application can map:

```text
Keycloak user
       ↓
Existing application user
```

without requiring the application's business database to be replaced.

### Roles

The MVP should demonstrate both common corporate roles and product-specific roles.

Example:

```text
Common:
    employee
    manager

LMS:
    lms-user
    lms-admin

TMS:
    tms-user
    tms-admin

ERP:
    erp-user
    erp-admin
```

Example user:

```text
Alice

employee
manager
lms-user
tms-user
erp-user
```

Another user:

```text
Bob

employee
lms-user
lms-admin
tms-user
```

Bob could access LMS administration but not ERP administration.

### Authorization

Authentication:

```text
"Is this Alice?"
```

Authorization:

```text
"Is Alice allowed to perform this action?"
```

The backend APIs must enforce authorization.

The frontend may hide UI elements, but the backend remains the final authorization boundary.

---

## 4. Data - What are we storing?

### Keycloak database

PostgreSQL will store Keycloak-managed identity information.

This includes:

* Users
* Credentials
* Realm configuration
* Clients
* Roles
* Groups
* Sessions
* Client scopes
* Protocol mappings

### LMS database

The LMS remains responsible for its own data.

Example:

```text
LMS Database
├── users
├── courses
├── enrollments
├── training
└── assessments
```

The exact business schema is outside this MVP.

### TMS database

The TMS remains responsible for its own data.

Example:

```text
TMS Database
├── users
├── training-plans
├── trainers
├── sessions
└── schedules
```

### ERP database

The ERP remains responsible for its own data.

Example:

```text
ERP Database
├── users
├── employees
├── departments
├── finance
└── business-data
```

The important point is:

**There is no shared application database.**

Keycloak is not replacing the product databases.

It is providing centralized identity.

---

## 5. Tech - What stack are we using?

### Monorepo

```text
Turborepo
pnpm
TypeScript
```

The monorepo is being used for the **MVP demonstration and reference architecture**.

It does not mean the production LMS, TMS, and ERP must be converted into a monorepo.

### Repository structure

```text
corporate-sso-mvp/
│
├── apps/
│   │
│   ├── lms-web/
│   │   ├── React
│   │   └── TypeScript
│   │
│   ├── lms-api/
│   │   ├── Node.js
│   │   └── TypeScript
│   │
│   ├── tms-web/
│   │   ├── React
│   │   └── TypeScript
│   │
│   ├── tms-api/
│   │   ├── Node.js
│   │   └── TypeScript
│   │
│   ├── erp-web/
│   │   ├── React
│   │   └── TypeScript
│   │
│   └── erp-api/
│       ├── Node.js
│       └── TypeScript
│
├── packages/
│   │
│   ├── auth-client/
│   ├── auth-server/
│   ├── shared-types/
│   ├── eslint-config/
│   └── tsconfig/
│
├── infrastructure/
│   │
│   └── keycloak/
│       ├── docker-compose.yml
│       └── realm/
│
├── turbo.json
├── pnpm-workspace.yaml
├── package.json
└── README.md
```

### Important architectural rule

The following six applications are independent:

```text
lms-web
lms-api

tms-web
tms-api

erp-web
erp-api
```

The shared packages must only reduce repetitive integration code.

They must not introduce business coupling.

For example:

```text
lms-api
   X
   ├── does not depend on tms-api
   └── does not depend on erp-api
```

Similarly:

```text
tms-api
   X
   ├── does not depend on lms-api
   └── does not depend on erp-api
```

### Frontend

```text
React / Angular
TypeScript
Vite / Angular CLI
```

Each frontend is independently buildable and runnable.

### Backend

```text
Node.js (Express/Fastify) / .NET 8 (ASP.NET Core C#)
TypeScript / C#
```

Each product has its own API.

Recommended MVP:

```text
LMS API → Fastify + TypeScript
TMS API → Fastify + TypeScript
ERP API → Fastify + TypeScript
```

The APIs should implement:

```text
GET /health
GET /me
GET /protected
GET /admin
```

with appropriate authentication and authorization.

### Identity

```text
Keycloak
OpenID Connect
OAuth 2.0
Authorization Code Flow
PKCE
```

The frontend should use a maintained OIDC client rather than implementing the protocol manually.

The backend should validate JWT access tokens using Keycloak's issuer/JWKS configuration.

### Keycloak realm

Example:

```text
corporate
```

Clients:

```text
corporate-lms
corporate-tms
corporate-erp
```

### Port configuration

```text
┌─────────────────────┬───────┐
│ Service             │ Port  │
├─────────────────────┼───────┤
│ LMS Frontend        │ 6001  │
│ TMS Frontend        │ 6002  │
│ ERP Frontend        │ 6003  │
│ LMS API             │ 6011  │
│ TMS API             │ 6012  │
│ ERP API             │ 6013  │
│ PostgreSQL          │ 6043  │
│ Keycloak            │ 6080  │
└─────────────────────┴───────┘
```

## 6. Monetize - How will this make money?

This MVP is not intended to generate revenue.

It is a technical proof of concept and enterprise architecture demonstration.

Its business value is demonstrating:

* Reduced login friction.
* Centralized identity management.
* Reduced duplicate authentication implementations.
* Independent product ownership.
* Easier onboarding of additional applications.
* Centralized security policies.
* A migration path for existing applications.

The longer-term business proposition is:

> Existing corporate applications can adopt centralized SSO independently without being rewritten or merged.

---

## 7. UI/UX - How should this look and feel?

The UI should look like three legitimate but simplified corporate products.

The purpose is to make the SSO experience believable during a technical or client presentation.

### Corporate LMS

```text
┌────────────────────────────────────────────┐
│ Corporate LMS                              │
├────────────────────────────────────────────┤
│                                            │
│ Welcome to Corporate Learning              │
│                                            │
│ Training • Courses • Assessments           │
│                                            │
│              [ Login with SSO ]            │
│                                            │
└────────────────────────────────────────────┘
```

After authentication:

```text
┌────────────────────────────────────────────┐
│ Corporate LMS                 Alice ▼      │
├────────────────────────────────────────────┤
│                                            │
│ Welcome Alice                              │
│                                            │
│ My Courses                                 │
│ Training Progress                           │
│ Assessments                                │
│                                            │
│ [ Open TMS ] [ Open ERP ] [ Logout ]       │
└────────────────────────────────────────────┘
```

### Corporate TMS

```text
┌────────────────────────────────────────────┐
│ Corporate TMS                 Alice ▼      │
├────────────────────────────────────────────┤
│                                            │
│ Training Management                        │
│                                            │
│ Training Plans                             │
│ Trainers                                   │
│ Sessions                                   │
│                                            │
│ ✓ Logged in through Corporate SSO          │
│                                            │
│ [ Open LMS ] [ Open ERP ] [ Logout ]       │
└────────────────────────────────────────────┘
```

### Corporate ERP

```text
┌────────────────────────────────────────────┐
│ Corporate ERP                 Alice ▼      │
├────────────────────────────────────────────┤
│                                            │
│ Enterprise Resource Planning               │
│                                            │
│ Employees                                  │
│ Departments                                │
│ Finance                                    │
│ Reports                                    │
│                                            │
│ ✓ Logged in through Corporate SSO          │
│                                            │
│ [ Open LMS ] [ Open TMS ] [ Logout ]       │
└────────────────────────────────────────────┘
```

### SSO demonstration

The UI should make the important flow visible.

Example:

```text
LMS

Login with SSO
      ↓
Keycloak Login
      ↓
LMS Dashboard
      ↓
Click "Open TMS"
      ↓
TMS opens
      ↓
No login screen
      ↓
TMS Dashboard
      ↓
Click "Open ERP"
      ↓
ERP opens
      ↓
No login screen
      ↓
ERP Dashboard
```

### Authentication debug screen

A development-only screen should expose:

```text
Authentication
────────────────────────

Authenticated: YES

User
    Name: Alice
    Username: alice
    Email: alice@company.com

Identity
    Subject: <sub>
    Issuer: <issuer>

Application
    Client ID: corporate-lms

Authorization
    Roles:
        employee
        manager
        lms-user
        tms-user
        erp-user

Token
    Issued At: <timestamp>
    Expires At: <timestamp>
```

This is particularly valuable during the pitch because you can show that the three applications are receiving identity information from the same Keycloak instance.

---

## 8. Deployment - Where and how will this ship?

The MVP will initially run locally.

### Development architecture

```text
                           Browser
                              │
             ┌────────────────┼────────────────┐
             │                │                │
             ▼                ▼                ▼
       LMS Web :6001    TMS Web :6002    ERP Web :6003
             │                │                │
             ▼                ▼                ▼
       LMS API :6011    TMS API :6012    ERP API :6013
             │                │                │
             │                │                │
             └────────────────┼────────────────┘
                              │
                              ▼
                       Keycloak :6080
                              │
                              ▼
                       PostgreSQL :6043
```

### Critical architecture point

There is **no shared API**:

```text
❌ Browser
      ↓
  Common API
      ↓
 LMS/TMS/ERP
```

Instead:

```text
✓ LMS Web → LMS API

✓ TMS Web → TMS API

✓ ERP Web → ERP API
```

All three APIs independently trust Keycloak.

### Docker

Docker Compose will initially run:

```text
keycloak
postgres
```

The product applications may run directly through Turborepo during development.

Later, each product frontend/backend can also be containerized independently.

### Keycloak

Development URL:

```text
http://localhost:6080
```

Realm:

```text
corporate
```

Example issuer:

```text
http://localhost:6080/realms/corporate
```

### Client configuration

LMS:

```text
Client ID:
corporate-lms

Redirect URI:
http://localhost:6001/*
```

TMS:

```text
Client ID:
corporate-tms

Redirect URI:
http://localhost:6002/*
```

ERP:

```text
Client ID:
corporate-erp

Redirect URI:
http://localhost:6003/*
```

### Frontend environment variables

LMS:

```env
VITE_KEYCLOAK_URL=http://localhost:6080
VITE_KEYCLOAK_REALM=corporate
VITE_KEYCLOAK_CLIENT_ID=corporate-lms
VITE_API_URL=http://localhost:6011
```

TMS:

```env
VITE_KEYCLOAK_URL=http://localhost:6080
VITE_KEYCLOAK_REALM=corporate
VITE_KEYCLOAK_CLIENT_ID=corporate-tms
VITE_API_URL=http://localhost:6012
```

ERP:

```env
VITE_KEYCLOAK_URL=http://localhost:6080
VITE_KEYCLOAK_REALM=corporate
VITE_KEYCLOAK_CLIENT_ID=corporate-erp
VITE_API_URL=http://localhost:6013
```

### Backend environment variables

LMS:

```env
KEYCLOAK_ISSUER=http://localhost:6080/realms/corporate
KEYCLOAK_AUDIENCE=corporate-lms
PORT=6011
```

TMS:

```env
KEYCLOAK_ISSUER=http://localhost:6080/realms/corporate
KEYCLOAK_AUDIENCE=corporate-tms
PORT=6012
```

ERP:

```env
KEYCLOAK_ISSUER=http://localhost:6080/realms/corporate
KEYCLOAK_AUDIENCE=corporate-erp
PORT=6013
```

The exact audience configuration may be adjusted depending on the final Keycloak client/token configuration.

### Integration with existing products

The most important part of this MVP is demonstrating that an existing application does not need to be rewritten.

For an existing LMS:

```text
Existing LMS Frontend
        │
        │ Add OIDC client
        ▼
    Keycloak
        │
        │ Access Token
        ▼
Existing LMS API
        │
        │ Add JWT validation middleware
        ▼
Existing LMS Business Logic
```

The same pattern applies independently to TMS and ERP.

Therefore the migration strategy is:

```text
Existing LMS
    +
Keycloak integration
    =
SSO-enabled LMS


Existing TMS
    +
Keycloak integration
    =
SSO-enabled TMS


Existing ERP
    +
Keycloak integration
    =
SSO-enabled ERP
```

No product needs to be merged with another product.

No common backend needs to be introduced.

No common database needs to be introduced.

### Production direction

The MVP will use localhost ports.

A production implementation would use separate domains, for example:

```text
https://lms.company.com
https://tms.company.com
https://erp.company.com
https://sso.company.com
```

The architecture remains:

```text
                     sso.company.com
                           │
                       Keycloak
                           │
           ┌───────────────┼───────────────┐
           │               │               │
           ▼               ▼               ▼
    lms.company.com  tms.company.com  erp.company.com
           │               │               │
           ▼               ▼               ▼
        LMS API          TMS API          ERP API
```

This demonstrates the core pitch:

> **Centralized identity does not require centralized applications.**

## 9. MVP Acceptance Criteria

The MVP is considered successful when the following demonstration works end-to-end.

### Scenario 1 - First login

```text
1. Open LMS
2. User is unauthenticated
3. LMS redirects to Keycloak
4. User enters credentials
5. Keycloak authenticates the user
6. User returns to LMS
7. LMS dashboard is displayed
```

### Scenario 2 - SSO into TMS

```text
1. User is already logged into LMS
2. User opens TMS
3. TMS redirects to Keycloak
4. Keycloak detects existing SSO session
5. No credentials are requested
6. User returns to TMS
7. TMS dashboard is displayed
```

### Scenario 3 - SSO into ERP

```text
1. User is already authenticated
2. User opens ERP
3. ERP redirects to Keycloak
4. Keycloak detects existing SSO session
5. No credentials are requested
6. ERP dashboard is displayed
```

### Scenario 4 - Independent APIs

The following must all work independently:

```text
LMS Web → LMS API
TMS Web → TMS API
ERP Web → ERP API
```

Each API validates the Keycloak access token itself.

### Scenario 5 - Authorization

A user without an appropriate role must not be allowed to access protected backend functionality even if the frontend is modified to expose the UI.

### Scenario 6 - Logout

User logs out through Keycloak.

After logout, accessing a protected application must require authentication again.

### Scenario 7 - Existing application story

The team must be able to explain and demonstrate:

```text
Existing LMS
    ↓
Add Keycloak frontend integration
    +
Add JWT validation middleware to LMS API
    ↓
LMS supports corporate SSO
```

without introducing:

```text
❌ Shared backend
❌ Shared database
❌ LMS → TMS dependency
❌ TMS → ERP dependency
❌ Application rewrite
```

## 10. Final Architecture Principle

The MVP should prove this architecture:

```text
                         ┌───────────────────────┐
                         │       KEYCLOAK        │
                         │                       │
                         │ Corporate Identity    │
                         │ SSO Session           │
                         │ Users                 │
                         │ Roles                 │
                         │ Groups                │
                         └───────────┬───────────┘
                                     │
                    ┌────────────────┼────────────────┐
                    │                │                │
                    │                │                │
                    ▼                ▼                ▼
             ┌────────────┐   ┌────────────┐   ┌────────────┐
             │     LMS    │   │    TMS     │   │    ERP     │
             │            │   │            │   │            │
             │ Web :6001  │   │ Web :6002  │   │ Web :6003  │
             │ API :6011  │   │ API :6012  │   │ API :6013  │
             └─────┬──────┘   └─────┬──────┘   └─────┬──────┘
                   │                │                │
                   ▼                ▼                ▼
              LMS DB           TMS DB           ERP DB
```

**One identity provider. Three independent products. Three independent frontends. Three independent backends. Three independent databases. One SSO experience.**

That is the architecture this MVP should be built to demonstrate.

---

## 11. Commercial B2B & B2C Multi-Product Platform Architecture (Zoho / Odoo Model)

To transition from an internal corporate SSO proof-of-concept into a commercial multi-tenant software platform (like **Zoho One** or **Odoo SaaS**), the architecture supports both Business-to-Business (B2B) enterprise tenants and Business-to-Consumer (B2C) self-service users.

```text
┌──────────────────────────────────────────────────────────────────────────────────┐
│                           COMMERCIAL PLATFORM ECOSYSTEM                          │
├──────────────────────────────────────────────────────────────────────────────────┤
│ Central Identity Hub (Keycloak)                                                  │
│   • B2B Enterprise SSO (Microsoft Entra ID, Okta, SAML)                          │
│   • B2C Social Authentication (Google, Apple, GitHub)                            │
│   • Self-Service Registration, Password Recovery, MFA & User Directory           │
├──────────────────────────────────────────────────────────────────────────────────┤
│ Unified Web Shell & 9-Dot App Switcher ("Waffle Menu")                           │
│   • Shared suite navigation across LMS, TMS, ERP, CRM, Invoicing, and Portal     │
│   • Silent Single Sign-On (zero extra login prompts between products)             │
├──────────────────────────────────────────────────────────────────────────────────┤
│ Multi-Tenancy & Workspace Scoping                                                │
│   • B2B: Organization Workspaces (e.g. acme.platform.com with tenant_id claims)   │
│   • B2C: Personal Workspaces (individual subscriber accounts)                    │
│   • Row-Level Security (RLS) database isolation via tenant_id indexing           │
├──────────────────────────────────────────────────────────────────────────────────┤
│ App Subscription Licensing & Paywall Gates                                       │
│   • Per-product subscriptions ($10/user LMS, $15/user ERP)                       │
│   • All-in-One Suite Bundles ("Zoho One" style full access)                      │
│   • Frontend upgrade prompts & backend API 403 Subscription Gating               │
└──────────────────────────────────────────────────────────────────────────────────┘
```

### Key Components:
1. **9-Dot App Switcher (Waffle Menu)**: A consistent app-launcher dropdown across all portals allowing instant, seamless switching between corporate micro-apps.
2. **Organization / Personal Workspace Context**: Top-level tenant context that tags all authenticated API actions with `tenant_id` for multi-tenant database separation.
3. **App Subscription Gates**: Visual locks and API paywall middleware that enforce licensing boundaries based on tenant subscription status.


### 4. B2B & B2C Self-Service Registration & Automated Provisioning

To enable frictionless customer acquisition without manual IT intervention, the platform implements an automated onboarding engine:

```text
┌──────────────────────────────────────────────────────────────────────────────────┐
│                     SELF-SERVICE REGISTRATION & ONBOARDING                       │
├──────────────────────────────────────────────────────────────────────────────────┤
│ 👤 B2C Self-Service (Individual / Freelancer):                                   │
│   1. User visits /register or signs in via Google Social Login                   │
│   2. Keycloak creates user account & issues standard JWT                         │
│   3. Provisioning engine initializes Personal Workspace (personal_<user_id>)     │
│   4. User lands in Personal Dashboard with Starter / Free-Tier App Access        │
│                                                                                  │
│ 🏢 B2B Self-Service (SMB / Corporate Organization):                             │
│   1. Admin visits "Start Company Free Trial" setup wizard                        │
│   2. Enters Company Name (e.g. "Stark Industries"), Slug, and Work Email         │
│   3. Keycloak creates Admin user + provisions Organization Group (org_stark_101) │
│   4. Admin assigns subscription tier and invites colleagues via email invites    │
│   5. Invited members authenticate via SSO and join the company workspace         │
│                                                                                  │
│ 🏛️ B2B Enterprise (Custom IdP Federation):                                       │
│   1. Enterprise client configures Azure AD / Okta / SAML with sales              │
│   2. Keycloak Identity Brokering routes domain (@stark.com) to corporate IdP     │
│   3. JIT (Just-In-Time) provisioning maps corporate AD groups to platform roles  │
└──────────────────────────────────────────────────────────────────────────────────┘
```
