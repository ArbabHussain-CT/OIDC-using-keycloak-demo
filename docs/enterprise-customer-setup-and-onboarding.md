# 🚀 Enterprise Customer Setup & Onboarding Playbook

> **How to Sell, Provision, Configure, and Deploy This Corporate SSO & Multi-Product Suite for a New Enterprise Client in Under 5 Days.**

---

## 🏗️ 1. Choose the Customer Deployment Model

When an enterprise customer purchases this solution, they choose one of three standard deployment models:

```
┌──────────────────────────────────────────────────────────────────────────────────┐
│                             DEPLOYMENT MODELS MATRIX                             │
├──────────────────────┬─────────────────────────────┬─────────────────────────────┤
│ Model A: SaaS Cloud  │ Model B: Dedicated Cloud    │ Model C: Customer VPC / On-Prem
├──────────────────────┼─────────────────────────────┼─────────────────────────────┤
│ ☁️ Multi-Tenant Realm │ 🛡️ Isolated Managed VPC     │ 🏢 Self-Hosted in Customer DC│
│ • Zero infra for client│ • Dedicated Keycloak + DB  │ • Air-gapped / HIPAA / Gov │
│ • Setup Time: < 2 hrs │ • Setup Time: 1–2 days      │ • Setup Time: 3–5 days      │
│ • Low operational cost│ • Full data sovereignty     │ • Customer manages infra    │
└──────────────────────┴─────────────────────────────┴─────────────────────────────┘
```

---

## 📋 2. The 5-Day Fast-Track Onboarding Process

```
  Day 1: Discovery & IdP Federation
  Day 2: Realm & Client Provisioning
  Day 3: Product Subdomains & SSL Setup
  Day 4: Role & Group Mapping
  Day 5: UAT, SOC 2 Audit Review & Go-Live
```

---

### 🗓️ Day 1: Identity Provider (IdP) Federation

The client does **not** need to create new user accounts or passwords. We connect Keycloak directly to their existing corporate identity system:

1. **Ask Client IT for their Identity Provider type**:
   - **Microsoft Entra ID (Azure AD)**
   - **Google Workspace**
   - **Okta / Ping Identity**
   - **Active Directory / LDAP** (On-Premises)
2. **Setup Federation in Keycloak Admin Console**:
   - Navigate to `http://<keycloak-host>/admin` > **Identity Providers** > Select provider (e.g. `Microsoft / SAML 2.0 / OIDC`).
   - Input the Client ID and Secret provided by the customer's IT administrator.
   - Toggle **First Broker Login** to automatic or custom review.
3. **Result**:
   When employees visit the login page, they see a **"Sign in with Microsoft 365"** button and log in with their existing work credentials and corporate Multi-Factor Authentication (MFA).

---

### 🗓️ Day 2: Realm, Clients & Custom Branding

1. **Create Customer Realm**:
   - Create a dedicated realm named after the client (e.g. `acme-corp`).
2. **Apply Customer Branding**:
   - Upload customer corporate logo and brand hex colors into Keycloak's login theme directory (`infra/keycloak/themes/acme/`).
   - The login screen and emails match the customer's corporate brand guidelines.
3. **Register All Product Clients**:
   Register OIDC clients configured with PKCE `S256`:
   - `acme-lms` → `https://lms.acme.com/*`
   - `acme-tms` → `https://tms.acme.com/*`
   - `acme-erp` → `https://erp.acme.com/*`
   - `acme-angular` → `https://portal.acme.com/*`
   - `acme-dotnet-api` → `https://api.acme.com/*`

---

### 🗓️ Day 3: Infrastructure, Subdomains & SSL

1. **DNS & Subdomains Setup**:
   The customer creates CNAME records in their DNS provider (e.g. Cloudflare / AWS Route 53):
   - `sso.acme.com` → CNAME pointing to Keycloak load balancer
   - `lms.acme.com` → CNAME pointing to LMS frontend
   - `tms.acme.com` → CNAME pointing to TMS frontend
   - `erp.acme.com` → CNAME pointing to ERP frontend
   - `api.acme.com` → CNAME pointing to Backend API Gateway
2. **Automated SSL Provisioning**:
   - Automated Let's Encrypt / AWS Certificate Manager provisioning ensures end-to-end TLS 1.3 encryption with strict HTTPS cookies.

---

### 🗓️ Day 4: Enterprise Role & Group Mapping

1. **Synchronize Departmental Groups**:
   - Map customer Azure AD Security Groups into Keycloak Roles automatically via SAML/OIDC claim mappers:
     - `Azure AD Group: SG-Finance-Managers` ➡️ **Keycloak Role**: `erp-admin`
     - `Azure AD Group: SG-All-Employees` ➡️ **Keycloak Role**: `employee`
     - `Azure AD Group: SG-Instructors` ➡️ **Keycloak Role**: `lms-admin`
2. **Zero Manual User Management**:
   Whenever the customer hires or promotes an employee in Microsoft Azure AD / Workday, their permissions in LMS, TMS, and ERP update instantly upon their next login!

---

### 🗓️ Day 5: Testing, Audit Setup & Production Cutover

1. **Run Automated End-to-End Verification**:
   - Execute the automated test suite against the customer's realm:
     ```bash
     npm run test:e2e
     npm run test:dotnet
     npm run test:angular
     ```
2. **Enable Enterprise Audit Logging**:
   - Turn on Keycloak **Event Listeners** to stream login audits, brute force detections, and role changes directly into the customer's SIEM (Splunk, Datadog, or AWS CloudWatch) for SOC 2 / ISO 27001 compliance.
3. **Admin Handoff**:
   - Issue delegated Realm Admin credentials to the customer's IT Lead so they can manage sessions, tokens, and users independently.
4. **Go-Live Announcement**:
   - Launch the suite to all customer employees with zero friction!

---

## 💰 3. Commercial Packaging & Pricing Tiers

| Deliverable | Starter Tier (SaaS) | Enterprise Pro (Dedicated) | Ultimate Enterprise (On-Prem) |
| :--- | :--- | :--- | :--- |
| **Hosting** | Multi-tenant SaaS | Dedicated AWS/Azure VPC | Customer Kubernetes / Bare-Metal |
| **Identity Providers** | Google / Microsoft 365 | Azure AD, Okta, Ping Identity | AD / LDAP + Air-Gapped SAML |
| **Apps Included** | LMS + TMS + ERP | LMS + TMS + ERP + Angular + .NET | Full Custom Monorepo + White-Label |
| **SLA & Support** | 99.5% Uptime (Business Hours) | 99.9% Uptime (24/7 Support) | 99.99% Uptime + Dedicated Architect |
| **Setup Time** | 2 Hours | 2–3 Days | 5 Days |
