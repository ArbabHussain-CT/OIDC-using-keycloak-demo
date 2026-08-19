# End-to-End SSO Interactive Demonstration Guide

This guide provides a structured, step-by-step manual testing script for demonstrating the Keycloak Corporate Multi-Product Single Sign-On (SSO) architecture in live browser sessions.

---

## 🛠️ Prerequisites & Setup

1. **Start Docker Infrastructure** (Keycloak on `:6080` & PostgreSQL on `:6043`):
   ```bash
   npm run infra:up
   ```

2. **Start Monorepo Applications**:
   ```bash
   npm run dev
   ```

3. **Verify Service Availability**:
   - **Keycloak IdP**: [`http://localhost:6080`](http://localhost:6080)
   - **Corporate LMS**: [`http://localhost:6001`](http://localhost:6001) (Blue Theme)
   - **Corporate TMS**: [`http://localhost:6002`](http://localhost:6002) (Emerald Theme)
   - **Corporate ERP**: [`http://localhost:6003`](http://localhost:6003) (Indigo Theme)

---

## 👤 Test User Credentials

| Username | Password | Realm Roles | Client Specific Roles | Profile Description |
| :--- | :--- | :--- | :--- | :--- |
| **`alice`** | `password123` | `employee`, `manager` | `lms-user`, `tms-user`, `erp-user` | General employee with corporate management permissions. |
| **`bob`** | `password123` | `employee` | `lms-user`, `lms-admin`, `tms-user` | Course administrator for LMS; restricted from ERP financials. |

---

## 🚀 Step-by-Step Live Demo Scenario

### Scenario 1: Initial Login on Corporate LMS
1. Open a new browser window (or incognito) and navigate to [`http://localhost:6001`](http://localhost:6001).
2. Observe the unauthenticated landing page with the **"Sign In with Corporate SSO"** button.
3. Click **"Sign In with Corporate SSO"**.
4. You will be redirected to the Keycloak Corporate Realm login page (`http://localhost:6080/realms/corporate/...`).
5. Enter credentials:
   - **Username**: `alice`
   - **Password**: `password123`
6. Click **Sign In**.
7. **Expected Result**:
   - Keycloak redirects back to LMS (`http://localhost:6001`).
   - Welcome banner displays: **"Welcome, Alice Johnson!"**.
   - API badge confirms: **`● LMS API Online (:6011)`**.
   - Enrolled courses are retrieved from `http://localhost:6011/api/courses` via Bearer token.

---

### Scenario 2: Cross-Product Single Sign-On (LMS → TMS)
1. In the same browser, open a new tab and navigate to [`http://localhost:6002`](http://localhost:6002) (Corporate TMS).
2. **Expected Result**:
   - TMS automatically detects the active Keycloak session via silent iframe check (`silent-check-sso.html`).
   - **Zero login prompts**: The TMS dashboard loads immediately!
   - Emerald header displays: **"Welcome, Alice!"**.
   - Active incident tickets are fetched from `http://localhost:6012/api/tickets`.

---

### Scenario 3: Cross-Product Single Sign-On (TMS → ERP)
1. In the same browser, open another tab and navigate to [`http://localhost:6003`](http://localhost:6003) (Corporate ERP).
2. **Expected Result**:
   - Instant authentication without credentials.
   - Indigo header displays: **"Welcome, Alice!"**.
   - Department requisitions are fetched from `http://localhost:6013/api/requisitions`.

---

### Scenario 4: Token Inspector & Identity Mapping Inspection
1. On any of the 3 dashboards (LMS, TMS, or ERP), scroll down and click **"🔍 Developer Token Inspector"**.
2. **Observe Claims**:
   - `iss`: `http://localhost:6080/realms/corporate`
   - `sub`: Unique UUID (e.g. `5fa8e312-...`)
   - `roles`: `employee`, `manager`
3. Click **"🔄 User Identity Mapping Demonstration"**.
   - Notice how the local application database references records by `sub` without storing passwords.

---

### Scenario 5: Role-Based Permission Boundaries (Testing Bob)
1. Open a new private/incognito window and navigate to [`http://localhost:6001`](http://localhost:6001).
2. Sign in as **`bob`** / **`password123`**.
3. **LMS Admin Check**:
   - In LMS (`:6001`), Bob has role `lms-admin`. The **Admin Panel** allows creating new courses.
4. **ERP Financial Gate Check**:
   - Navigate to ERP (`:6003`). Bob is automatically logged in via SSO, but does **not** have `erp-admin`.
   - Scroll to **"🛡️ Authentication Error Simulator"** and test the admin report call -> Observe **`403 Forbidden`**.

---

### Scenario 6: Centralized Single Logout (SLO)
1. On ERP (`:6003`), click the top-right button: **"🚪 Sign Out of Corporate SSO"**.
2. Keycloak revokes the central session and redirects to `http://localhost:6003?logged_out=true`.
3. Switch back to the **LMS tab** (`:6001`) or **TMS tab** (`:6002`) and refresh the page.
4. **Expected Result**:
   - Both LMS and TMS detect that the central session is revoked and return to the unauthenticated landing screen.
   - **Session revoked everywhere in a single click!**

---

## 🤖 Automated E2E Verification
To execute all 6 phases programmatically in CI/CD or terminal:
```bash
npm run test:e2e
```
