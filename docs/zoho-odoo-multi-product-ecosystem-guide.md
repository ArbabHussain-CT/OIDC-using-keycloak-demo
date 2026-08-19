# 🌐 Building a "Zoho / Odoo" Multi-Product Suite with Keycloak SSO

> **How Keycloak Powers a Unified Multi-App Ecosystem like Zoho One, Odoo, or Google Workspace — Both for Custom Apps and Off-the-Shelf Software.**

---

## 🎯 1. The Big Picture: How Zoho & Odoo Work Behind the Scenes

When you use **Zoho** (`zoho.com`) or **Google Workspace** (`google.com`), have you noticed:
- You never log into **Zoho CRM**, **Zoho Desk**, **Zoho Books**, or **Zoho Mail** separately.
- Instead, you log in **once** at `accounts.zoho.com` (or `accounts.google.com`).
- Once logged in, you click the **"9-Dot App Switcher"** (Waffle Menu) and jump between CRM, Invoicing, and Support seamlessly.

```
                         ┌────────────────────────────────────┐
                         │   👑 ACCOUNTS PORTAL (Keycloak)    │
                         │     accounts.yourcompany.com       │
                         └─────────────────┬──────────────────┘
                                           │
                        Single Sign-On (OIDC / JWT Token)
                                           │
    ┌──────────────────────┬───────────────┴───────────────┬──────────────────────┐
    ▼                      ▼                               ▼                      ▼
💼 CRM Suite          📊 Invoicing & ERP              🎫 Helpdesk & TMS       🅰️ Portal / HR
(Port :6001 / LMS)     (Port :6003 / ERP)              (Port :6002 / TMS)     (Port :6004 / Angular)
crm.yourcompany.com    books.yourcompany.com           desk.yourcompany.com   portal.yourcompany.com
```

**Keycloak is your company's `accounts.zoho.com` engine.**

---

## 🛠️ 2. Scenario A: Building Your Own "Zoho / Odoo" Multi-App Suite

If your company is building its own unified product suite (like Zoho One or Odoo):

### Step 1: Every Product is a Keycloak Client
In Keycloak, each independent application is registered under the same Realm (`corporate`):
- `zoho-crm` (React SPA) ➡️ `https://crm.yourcompany.com`
- `zoho-desk` (React SPA) ➡️ `https://desk.yourcompany.com`
- `zoho-books` (React SPA) ➡️ `https://books.yourcompany.com`
- `zoho-portal` (Angular SPA) ➡️ `https://portal.yourcompany.com`
- `zoho-backend-api` (.NET / Node.js) ➡️ `https://api.yourcompany.com`

### Step 2: Add the Unified "App Switcher" (9-Dot Waffle Menu)
Every frontend includes a shared navigation bar with an **App Launcher**. Because silent SSO (`check-sso`) is active, clicking an app in the menu opens it with the user already logged in!

### Step 3: Shared Identity & User Directory
- All user profiles (Name, Email, Avatar, Department) come from Keycloak's `userinfo` endpoint.
- If a user updates their profile picture or password in `accounts.yourcompany.com`, it updates across all 10+ products instantly.

---

## 🔌 3. Scenario B: Connecting Real Odoo & Third-Party COTS Software to Keycloak

What if you want to connect **real third-party software like Odoo ERP, Nextcloud, Mattermost, or Zoho** to your Keycloak server?

All standard enterprise software supports **OpenID Connect (OIDC)** or **SAML 2.0**.

---

### 📦 How to Connect Real Odoo (Community or Enterprise) to Keycloak

Odoo has a built-in module called **`auth_oauth` / `auth_oidc`**.

```
┌─────────────────┐       1. Click "Login with Corporate SSO"        ┌─────────────────────────┐
│                 ├─────────────────────────────────────────────────►│                         │
│  🏢 Real Odoo   │                                                  │   🏰 Keycloak Server    │
│  (Port :8069)   │◄─────────────────────────────────────────────────┤   (Port :6080)          │
│                 │       2. Returns Verified Identity & Roles       │                         │
└─────────────────┘                                                  └─────────────────────────┘
```

#### Step 1: Register Odoo inside Keycloak Admin Console
1. Go to `http://localhost:6080/admin` > **Clients > Create client**.
2. **Client ID**: `odoo-erp`
3. **Client Authentication**: `On` (Confidential client).
4. **Valid redirect URIs**: `http://localhost:8069/auth_oauth/signin`
5. Click **Save**, then open the **Credentials** tab to copy the **Client Secret**.

#### Step 2: Configure Odoo Settings
1. In Odoo, go to **Settings > General Settings > Integrations > OAuth Providers** (or install module `auth_oauth`).
2. Click **Create OAuth Provider**:
   - **Provider name**: `Corporate Single Sign-On (Keycloak)`
   - **Client ID**: `odoo-erp`
   - **Client Secret**: `[Secret copied from Keycloak]`
   - **Allowed**: Checked `[x]`
   - **Body**: `Log in with Corporate SSO`
   - **Authentication URL**: `http://localhost:6080/realms/corporate/protocol/openid-connect/auth`
   - **Validation URL / Token URL**: `http://localhost:6080/realms/corporate/protocol/openid-connect/userinfo`
   - **Scope**: `openid email profile`
3. Click **Save**.

#### Step 3: Result
When any employee opens Odoo, they see a button: **"Log in with Corporate SSO"**. Clicking it logs them straight into Odoo using their Keycloak session without entering a separate password!

---

### ☁️ How to Connect Real Zoho to Keycloak (SAML 2.0 SSO)

Zoho allows custom Single Sign-On via SAML:

1. **In Keycloak**:
   - Create a client with **Client type**: `SAML`.
   - **Client ID**: `https://accounts.zoho.com`
   - **Master SAML Processing URL**: `https://accounts.zoho.com/samlresponse/<your-org-id>`
2. **In Zoho Admin Console**:
   - Go to **Security > Single Sign-On (SAML)**.
   - Upload Keycloak's SAML Metadata XML (`http://localhost:6080/realms/corporate/protocol/saml/descriptor`).
   - Set Login URL to `http://localhost:6080/realms/corporate/protocol/saml`.
3. **Result**:
   All Zoho apps (Zoho CRM, Zoho Desk) redirect to your Keycloak login screen for authentication.

---

## 🏆 4. Summary: Custom Suite vs. Third-Party Integration

| What you want to do | How Keycloak handles it |
| :--- | :--- |
| **"We are building our own Zoho/Odoo suite"** | Keycloak is the central Auth engine (`accounts.yourcompany.com`). Each app you build (LMS, TMS, ERP, CRM) connects via `keycloak-js` or `keycloak-angular` on port 6001, 6002, etc. |
| **"We want to connect real Odoo to our SSO"** | Install Odoo's `auth_oauth` module and point Odoo's OAuth settings to Keycloak's OIDC endpoints. |
| **"We want to connect real Zoho/Salesforce to our SSO"** | Configure SAML 2.0 in Zoho/Salesforce Admin pointing to Keycloak's SAML descriptor. |
| **"We want instant cross-app switching"** | Add an App Launcher (Waffle menu) linking to each app; silent SSO logs the user in automatically without password prompts. |
