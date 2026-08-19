# Brownfield Migration Playbook: Adopting Centralized SSO

This playbook provides an enterprise blueprint for migrating existing independent applications (LMS, TMS, ERP) with legacy session cookies and local password databases to centralized Keycloak Single Sign-On (SSO) with **zero downtime** and **zero schema disruption**.

---

## Migration Philosophy: Safe, Incremental Adoption

```
+-----------------------------------------------------------------------------------+
| Phase 1: Identity Provisioning   -> Configure Keycloak Realm, Clients, Roles     |
| Phase 2: Dual Backend Auth       -> Support Legacy Sessions + OIDC JWTs in parallel|
| Phase 3: Frontend Cutover        -> Swap to <KeycloakAuthProvider> & PKCE Flow    |
| Phase 4: Legacy Deprecation      -> Retire local session tables and password hash |
+-----------------------------------------------------------------------------------+
```

---

## Phase 1: Identity & Keycloak Client Provisioning

1. **Realm Setup**:
   - Establish corporate realm (e.g. `corporate`).
   - Define global realm roles (`employee`, `manager`) and client-specific roles (`corporate-lms:lms-admin`, etc.).

2. **Client Configuration**:
   - Create dedicated public OIDC client for each product (`corporate-lms`, `corporate-tms`, `corporate-erp`).
   - Set **Access Type**: `Public`, **Standard Flow Enabled**: `true`, **PKCE Method**: `S256`.
   - Set **Valid Redirect URIs**: e.g., `http://localhost:6001/*`.
   - Set **Web Origins**: e.g., `http://localhost:6001`.

---

## Phase 2: Backend Dual-Authentication Support

To avoid any cutover downtime, backend APIs are updated to accept **both** legacy session cookies and modern Keycloak OIDC Bearer tokens simultaneously.

```typescript
// Dual Authentication Middleware Pattern
export function dualAuthMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;

  // Path A: If Bearer token is provided, validate via Keycloak JWKS
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return keycloakAuthMiddleware(req, res, next);
  }

  // Path B: Fallback to Legacy Session Cookie
  if (req.cookies && req.cookies.sessionId) {
    return legacySessionMiddleware(req, res, next);
  }

  return res.status(401).json({ error: 'Unauthorized', message: 'Authentication required' });
}
```

---

## Phase 3: Frontend Provider Swap & SSO Activation

1. **Install `@corporate-sso/auth-client`**:
   - Replace custom session contexts with `<KeycloakAuthProvider>`.
2. **Update API Fetch Layer**:
   - Attach Keycloak access token from `useAuth().token` to API request headers.
3. **Verify Cross-Product SSO**:
   - Verify that logging into LMS immediately authenticates TMS and ERP via silent SSO checks (`silent-check-sso.html`).

---

## Phase 4: Legacy Deprecation & Database Cleanup

Once all active users and frontend clients have migrated to the Keycloak SSO flow:

1. **Remove Legacy Auth Routes**:
   - Remove `/api/login`, `/api/register`, and `/api/reset-password` endpoints from product APIs.
2. **Retire Local Password Tables**:
   - Drop `password_hash`, `salt`, `failed_logins`, and `sessions` columns/tables from local SQLite / PostgreSQL databases.
3. **Pure Domain Data Model**:
   - Keep application-specific tables (enrollments, tickets, requisitions) referencing user records via the Keycloak `sub` UUID.

---

## Rollback & Risk Mitigation Strategy

- **Dual Auth Safety Net**: If any issue occurs with the Keycloak IdP during initial rollout, backend APIs can remain on legacy session validation without code redeployments.
- **Independent Sessions**: Each product maintains independent frontend session tokens; an issue in one product frontend does not impact the availability of other products.
