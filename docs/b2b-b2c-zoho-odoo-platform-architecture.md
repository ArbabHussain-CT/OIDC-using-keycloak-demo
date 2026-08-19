# 🚀 Building a B2B & B2C Multi-Product SaaS Platform (Zoho / Odoo Architecture)

> **Complete Architecture & Implementation Blueprint for Launching a Commercial Multi-App Ecosystem Powered by Keycloak.**

---

## 🏗️ 1. The High-Level Platform Architecture

To build a platform like **Zoho One** or **Odoo SaaS**, your platform consists of 5 modular layers:

```
┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│                                  👑 YOUR PLATFORM SUITE                                     │
├─────────────────────────────────────────────────────────────────────────────────────────────┤
│ 1. Central Auth & Accounts Hub: Keycloak (accounts.yourplatform.com)                        │
│    • B2C Social Logins (Google, Apple, GitHub)                                              │
│    • B2B Enterprise SSO (Microsoft Entra ID, Okta, SAML)                                   │
│    • Self-service Registration, Password Resets, MFA & User Profile                         │
├─────────────────────────────────────────────────────────────────────────────────────────────┤
│ 2. App Switcher & Unified Web Shell (Shared UI across all portals)                          │
│    • 9-Dot Waffle Menu (Jump between LMS, TMS, ERP, CRM, Invoicing)                         │
│    • Seamless Silent SSO (zero login prompts when switching apps)                            │
├─────────────────────────────────────────────────────────────────────────────────────────────┤
│ 3. Multi-Tenancy & Tenant Routing                                                          │
│    • B2B: Custom Subdomains (e.g. acme.yourplatform.com)                                    │
│    • B2C: Personal Workspaces (e.g. app.yourplatform.com/workspace/user123)                 │
├─────────────────────────────────────────────────────────────────────────────────────────────┤
│ 4. Billing & App Licensing (Stripe / Paddle)                                                │
│    • Per-App Subscriptions ($10/user for LMS, $15/user for ERP)                             │
│    • All-in-One "Zoho One" Bundle ($35/user for all apps)                                    │
├─────────────────────────────────────────────────────────────────────────────────────────────┤
│ 5. Product Micro-Apps & APIs                                                                │
│    • App 1: Learning Management (LMS) - Port :6001                                          │
│    • App 2: Ticket Management (TMS) - Port :6002                                            │
│    • App 3: Enterprise Resource (ERP) - Port :6003                                          │
│    • App 4: Angular Portal - Port :6004                                                     │
│    • App 5: Custom .NET / Node APIs - Port :6014 / :6011                                    │
└─────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 🏢 2. How B2B (Business Clients) Work

When an enterprise client (e.g., **Acme Corp** with 200 employees) buys your platform:

```
  1. Acme Admin signs up at yourplatform.com ➡️ Creates Organization "Acme Corp"
  2. Acme Admin invites team members (alice@acme.com, bob@acme.com)
  3. Acme Admin optionally connects their corporate Microsoft 365 / Google Workspace
  4. Acme employees visit acme.yourplatform.com ➡️ Log in with 1-click SSO
  5. Acme employees see only the apps Acme purchased (e.g. LMS + ERP)
```

### Keycloak Configuration for B2B:
- **Keycloak Organizations (or Realm-per-Tenant)**:
  Each B2B client has an Organization ID: `org_acme_123`.
- **JWT Access Token Claim**:
  ```json
  {
    "sub": "usr_9988",
    "email": "alice@acme.com",
    "org_id": "org_acme_123",
    "org_role": "admin",
    "subscribed_apps": ["lms", "tms", "erp"]
  }
  ```
- **Custom Branding**:
  When Acme employees visit `acme.yourplatform.com`, Keycloak shows Acme's logo and company name on the login screen.

---

## 👤 3. How B2C (Individual Clients) Work

When an individual freelancer, student, or consumer uses your platform:

```
  1. User visits yourplatform.com ➡️ Clicks "Sign in with Google" or "Sign up"
  2. User gets a default "Personal Workspace"
  3. User subscribes to an individual app (e.g. LMS course or Ticket tracker)
  4. User accesses app.yourplatform.com with instant access
```

### Keycloak Configuration for B2C:
- **Identity Providers**: Enable Google, Apple, and GitHub with 1-click self-registration.
- **Default Roles**: Auto-assign role `b2c-subscriber` with personal workspace permissions.

---

## 💳 4. App Licensing & Subscription Gating (Zoho One Model)

In a Zoho-like platform, you sell either individual apps or an all-in-one bundle.

### How to Enforce App Access in Code:

1. **Frontend App Launcher Gating**:
   In your top navigation bar, disable or show a "🔒 Upgrade" lock icon on apps the tenant has not purchased:
   ```tsx
   const availableApps = [
     { name: 'LMS', url: 'http://localhost:6001', enabled: user.hasApp('lms') },
     { name: 'TMS', url: 'http://localhost:6002', enabled: user.hasApp('tms') },
     { name: 'ERP', url: 'http://localhost:6003', enabled: user.hasApp('erp') },
   ];
   ```

2. **Backend API Middleware Guard**:
   In your backend Node.js, Express, or .NET APIs:
   ```ts
   export function requireAppSubscription(appName: string) {
     return (req, res, next) => {
       const userApps = req.user.subscribed_apps || [];
       if (!userApps.includes(appName)) {
         return res.status(403).json({
           error: 'Subscription Required',
           message: `Your organization has not subscribed to ${appName}. Please upgrade your plan.`
         });
       }
       next();
     };
   }
   ```

---

## 🗄️ 5. Multi-Tenant Database Architecture

How do you keep Client A's data separate from Client B's data across all your apps?

### Recommended: Shared Database with Row-Level Security (RLS)

Every database table in LMS, TMS, ERP, etc. includes an indexed `tenant_id` column:

```sql
-- LMS Courses Table
CREATE TABLE courses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id VARCHAR(64) NOT NULL, -- e.g. "org_acme_123"
    title VARCHAR(255) NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_courses_tenant ON courses(tenant_id);
```

When any backend API executes a query, it **always** filters by the authenticated `tenant_id` extracted from the Keycloak JWT token:
```ts
const tenantId = req.user.org_id;
const courses = await db.query('SELECT * FROM courses WHERE tenant_id = $1', [tenantId]);
```

**Result:** It is mathematically impossible for Client B to see Client A's data, while running on a single cost-effective database infrastructure.

---

## 🚀 6. Step-by-Step Implementation Roadmap to Launch Your Platform

| Phase | Milestone | Deliverable |
| :--- | :--- | :--- |
| **Phase 1 (Done)** | Central Identity Core | Keycloak IdP on `:6080` with PKCE, JWT tokens, and CORS configured. |
| **Phase 2 (Done)** | Polyglot Monorepo Apps | LMS (`:6001`), TMS (`:6002`), ERP (`:6003`), Angular (`:6004`), and .NET API (`:6014`). |
| **Phase 3** | App Switcher Navigation | Add unified 9-Dot Waffle launcher across all frontend navigation bars. |
| **Phase 4** | Organization Self-Service | Build a billing/tenant registration portal allowing company admins to create an org and invite staff. |
| **Phase 5** | Stripe Subscription Webhooks | When a client subscribes to an app on Stripe, a webhook updates their Keycloak tenant claims. |
| **Phase 6** | Custom Domain Ingress | Configure Traefik/Nginx reverse proxy to route `*.yourplatform.com` subdomains dynamically. |

---

## 🏆 7. Summary

> **With Keycloak at the center, you have the exact same foundational architecture that powers Zoho, Odoo, and Google Workspace. You can add as many products as you want (CRM, Invoicing, HR, Projects), and every new product automatically gets Single Sign-On, Multi-Tenancy, and B2B/B2C capabilities out of the box.**
