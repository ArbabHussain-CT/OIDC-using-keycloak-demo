# 🏰 Keycloak Administration & Multi-Tenancy Guide

> **A Complete UI Walkthrough: Managing Keycloak, Configuring Clients & Roles, and Provisioning New Tenants (Multi-Realm vs. Organizations).**

---

## 🔑 1. Accessing the Keycloak Admin Console

In this reference architecture, Keycloak is hosted on port **`:6080`**.

1. Navigate to: [`http://localhost:6080/admin`](http://localhost:6080/admin)
2. Log in with the Master Admin credentials:
   - **Username**: `admin`
   - **Password**: `admin_password`
3. In the top-left dropdown, select the **`corporate`** realm (or `master` for global administration).

```
┌──────────────────────────────────────────────────────────┐
│ 🏰 Keycloak Admin Console (http://localhost:6080/admin)   │
├──────────────┬───────────────────────────────────────────┤
│ [Realm: ▼]   │  📊 Realm Overview: corporate             │
│ • Manage     │  ---------------------------------------- │
│   - Clients  │  • Name: Corporate Single Sign-On         │
│   - Users    │  • Enabled: [ ON ]                        │
│   - Roles    │  • Access Token Lifespan: 5 minutes       │
│   - Groups   │  • SSO Session Idle Timeout: 30 minutes   │
│   - Sessions │  • SSO Session Max Lifespan: 10 hours     │
└──────────────┴───────────────────────────────────────────┘
```

---

## 🛠️ 2. Core Administration UI Walkthrough

### 2.1 Clients (Registering Applications)
Clients represent frontend SPAs, mobile apps, or backend APIs that trust Keycloak.

#### How to Add a New Client via UI:
1. Go to **Manage > Clients > Create client**.
2. **General Settings**:
   - **Client type**: `OpenID Connect`
   - **Client ID**: e.g., `corporate-crm` or `corporate-mobile`
   - **Name**: `Corporate CRM Web Portal`
3. **Capability Config**:
   - **Client authentication**: `Off` (for Public SPAs) or `On` (for confidential backend servers).
   - **Authentication flow**: Check `Standard flow` (Authorization Code) and `Direct access grants`.
4. **Login Settings**:
   - **Root URL**: `http://localhost:6005`
   - **Valid redirect URIs**: `http://localhost:6005/*`
   - **Valid post logout redirect URIs**: `+` or `http://localhost:6005/*`
   - **Web origins**: `+` (or `http://localhost:6005`)
5. Click **Save**.
6. **Advanced Settings (PKCE)**:
   - Under the **Advanced** tab, scroll to **Advanced settings**.
   - **Proof Key for Code Exchange (PKCE) Code Challenge Method**: Select `S256`.

---

### 2.2 Roles (Permissions & RBAC)

Keycloak supports two levels of roles:

1. **Realm Roles (Global)**:
   - Apply across *all* connected products (e.g., `employee`, `manager`, `executive`, `auditor`).
   - Located at **Manage > Realm roles**.
2. **Client Roles (App-Specific)**:
   - Scoped strictly to one application (e.g., `lms-admin` on `corporate-lms`, `billing-viewer` on `corporate-erp`).
   - Located at **Manage > Clients > [Select Client] > Roles**.

#### Role Composite Hierarchies:
You can make a role inherit other roles! For example:
- Role **`manager`** can include composite permissions: `lms-user`, `tms-user`, and `erp-user`.

---

### 2.3 Groups (Organizational Structure)
Located at **Manage > Groups**.
- Create departments: `/Engineering`, `/Marketing`, `/Finance`, `/Executive`.
- Assign roles directly to groups so all new members automatically inherit the correct permissions.

---

### 2.4 Users & Credentials
Located at **Manage > Users**.

#### Creating a New User:
1. Click **Add user**.
2. Enter **Username** (e.g. `david.miller`), **Email**, **First Name**, and **Last Name**.
3. Toggle **Email verified** to `ON`.
4. Click **Create**.
5. Switch to the **Credentials** tab > Click **Set password**:
   - Enter password (e.g. `password123`).
   - Toggle **Temporary** to `OFF` (so they aren't forced to change it on first login).
6. Switch to the **Role mapping** tab:
   - Click **Assign role** > Select `employee` and `manager`.

---

### 2.5 Active Sessions & Instant Revocation
Located at **Manage > Sessions**.
- Shows all active user sessions across LMS, TMS, ERP, and Angular.
- Click **Revoke all sessions** or kill an individual user's session in real-time.

---

## 🏢 3. Multi-Tenancy in Keycloak: How to Add a New Tenant

Keycloak provides two enterprise architectural patterns for multi-tenancy:

```
┌────────────────────────────────────────────────────────────────────────┐
│                        MULTI-TENANCY PATTERNS                          │
├──────────────────────────────────┬─────────────────────────────────────┤
│ Strategy A: Realm-per-Tenant     │ Strategy B: Organizations (Keycloak)│
│ (Hard Isolation / Separate URLs) │ (Soft Isolation / Shared Realm)     │
├──────────────────────────────────┼─────────────────────────────────────┤
│ 🏰 Realm "acme-corp"             │ 🏰 Shared Realm "corporate"         │
│   ├─ Users (Acme only)           │   ├─ Org 1: Acme (Users + Domains)  │
│   ├─ Custom Logo / Themes        │   ├─ Org 2: Beta Corp (Users)       │
│   └─ Separate Entra ID SAML      │   └─ Claim: tenant_id: "acme"       │
│ 🏰 Realm "beta-corp"             │                                     │
│   ├─ Users (Beta only)           │                                     │
│   └─ Independent Key rotation    │                                     │
└──────────────────────────────────┴─────────────────────────────────────┘
```

---

### Strategy A: Realm-per-Tenant (Hard Isolation - Recommended for B2B SaaS)

Each customer or tenant gets their own dedicated Realm. This provides **100% data, user, theme, and cryptographic isolation**.

#### Step-by-Step UI Guide to Add Tenant "Acme Corp":

1. **Create the Tenant Realm**:
   - In the top-left realm dropdown, click **Create Realm**.
   - **Realm name**: `acme-corp`
   - **Display name**: `Acme Corporation SSO`
   - Click **Create**.

2. **Configure Tenant Realm Settings**:
   - Under **Realm settings > General**:
     - **Login with email**: `ON`
     - **Remember me**: `ON`
   - Under **Realm settings > Tokens**:
     - **Access Token Lifespan**: `5 Minutes`
     - **SSO Session Idle**: `30 Minutes`

3. **Configure Tenant Identity Federation (Optional)**:
   - If Acme Corp uses Microsoft 365 or Google Workspace:
   - Go to **Identity providers > Add provider > OpenID Connect / SAML / Microsoft**.
   - Input Acme's Azure Client ID & Secret.
   - Now Acme employees can log into your app using their corporate Microsoft logins!

4. **Add Standard Clients for the Tenant**:
   - Create `acme-lms` and `acme-erp` clients pointing to Acme's custom domain (e.g. `https://acme.yourapp.com`).

5. **Connecting Frontend App to the New Tenant**:
   In your frontend or mobile app, simply swap the realm URL parameter:
   ```ts
   // Default Corporate Tenant:
   url: 'http://localhost:6080', realm: 'corporate'

   // Acme Corp Tenant:
   url: 'http://localhost:6080', realm: 'acme-corp'
   ```

---

### Strategy B: Group / Organization-Based Multi-Tenancy (Soft Isolation)

All tenants live in the same `corporate` realm, but user tokens carry a tenant identifier claim.

#### Step-by-Step UI Guide:

1. **Create Tenant Groups**:
   - Go to **Manage > Groups > Create group**:
     - Group Name: `Tenant-Acme`
     - Group Name: `Tenant-BetaCorp`
2. **Add Custom Tenant Attribute**:
   - Click `Tenant-Acme` > **Attributes** tab.
   - Add attribute: `tenant_id` = `TENANT_ACME_001`.
3. **Map Tenant ID into JWT Access Token**:
   - Go to **Clients > Client scopes > Create client scope** (Name: `tenant-info`).
   - Go to **Mappers > Add mapper > User Attribute**:
     - Name: `Tenant Mapper`
     - User Attribute: `tenant_id`
     - Token Claim Name: `tenant_id`
     - Claim JSON Type: `String`
     - Add to ID Token: `ON`
     - Add to Access Token: `ON`
4. **Resulting Token**:
   When Alice logs in, her decoded JWT contains:
   ```json
   {
     "preferred_username": "alice",
     "tenant_id": "TENANT_ACME_001",
     "roles": ["employee", "manager"]
   }
   ```
5. **Backend Database Scoping**:
   Your backend API filters all queries by `req.user.tenant_id` ensuring strict row-level security.

---

## 🎯 Summary Matrix

| Requirement | Realm-per-Tenant | Group/Org Multi-Tenancy |
| :--- | :--- | :--- |
| **Isolation Level** | 🔒 Complete (Separate DB partition) | 👥 Logical (Row-Level Security) |
| **Branding / Login Theme** | 🎨 Custom per tenant | 🏢 Shared corporate theme |
| **Custom Enterprise IdP** | ✅ Each tenant connects own Entra ID/Okta | ⚠️ Managed via home realm discovery |
| **User Migration** | 📦 Export/Import individual realm JSON | 🗄️ SQL partition filter |
| **Best For** | B2B Enterprise SaaS & M&A integrations | Internal multi-department apps |
