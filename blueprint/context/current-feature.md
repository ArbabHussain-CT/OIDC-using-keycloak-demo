# Feature: ERP Keycloak client

**From build-plan:** feature 6
**Status:** not started

## Goal

Configure a dedicated OpenID Connect (OIDC) client (`corporate-erp`) in the `corporate` Keycloak realm for the Corporate ERP frontend (:6003), enabling Authorization Code Flow with PKCE, CORS web origins, and post-logout redirects.

## In scope

- Client definition for `corporate-erp` in `infra/keycloak/corporate-realm.json`:
  - Client ID: `corporate-erp`
  - Access Type: Public (`publicClient: true`)
  - Standard Flow Enabled: `true` (Authorization Code Flow with PKCE)
  - Direct Access Grants: `true` (for CLI / testing)
  - Redirect URIs: `http://localhost:6003/*` and `http://127.0.0.1:6003/*`
  - Web Origins: `http://localhost:6003`, `http://127.0.0.1:6003`, and `+`
  - Post-Logout Redirect URIs: `http://localhost:6003/*` and `+`
- Execution of `npm run realm:setup` to register `corporate-erp` in the live Keycloak instance.
- Verification of the OIDC authorization endpoint URL and client validation for `corporate-erp`.

## Out of scope

- ERP frontend React authentication integration (Feature 13).
- ERP backend token verification middleware (Feature 14).
- Cross-product SSO session sharing verification (Feature 15).

## Build loop

Build one step at a time, never the whole feature at once.

1. Plan mode lays out the step before any code.
2. The AI implements just that step.
3. It shows the diff (not full files); you read it and understand it.
4. You approve, then choose whether to commit a checkpoint or roll straight on.
   Checkpoints are optional; `/complete` makes the real feature-level commit at the end.

Never accept a step you haven't read. If a diff is too big to review, the step was too big, so split it.

## Build steps

- [x] **Step 1 - ERP client schema definition** - Add the `corporate-erp` client declaration to `infra/keycloak/corporate-realm.json` with public client settings, PKCE support, redirect URIs, and web origins matching ERP frontend port 6003. *Done when:* JSON validation passes and client settings match ERP frontend port 6003.
- [ ] **Step 2 - Live realm client provisioning** - Run `npm run realm:setup` to register `corporate-erp` in the active Keycloak container. *Done when:* Script output confirms `corporate-erp` is active in the `corporate` realm alongside `corporate-lms` and `corporate-tms`.
- [ ] **Step 3 - OIDC authorization flow verification** - Query Keycloak's authorization endpoint with `client_id=corporate-erp`, `redirect_uri=http://localhost:6003/`, and PKCE parameters to verify that Keycloak accepts the client and presents the login page. *Done when:* Keycloak returns HTTP 200 / login page for `corporate-erp`.

## Files / areas

- `infra/keycloak/corporate-realm.json`

## Data / contracts

### ERP OIDC Client Contract
```json
{
  "clientId": "corporate-erp",
  "name": "Corporate ERP Web",
  "enabled": true,
  "publicClient": true,
  "protocol": "openid-connect",
  "standardFlowEnabled": true,
  "implicitFlowEnabled": false,
  "directAccessGrantsEnabled": true,
  "redirectUris": [
    "http://localhost:6003/*",
    "http://127.0.0.1:6003/*"
  ],
  "webOrigins": [
    "http://localhost:6003",
    "http://127.0.0.1:6003",
    "+"
  ]
}
```

## Testing

- Testing gate: Opt-in.
- Step verification:
  - Step 1: JSON syntax validation.
  - Step 2: `npm run realm:setup`.
  - Step 3: `curl -s -v "http://localhost:6080/realms/corporate/protocol/openid-connect/auth?client_id=corporate-erp&response_type=code&scope=openid&redirect_uri=http://localhost:6003/&code_challenge=E9Melhoa2OwvFrGMTJguCH5rtx64Jbng67qqbKDvdW4&code_challenge_method=S256"`.

## Notes for the AI

- Use `publicClient: true` because React SPAs cannot safely hold client secrets. PKCE ensures cryptographic exchange security.
- Allow `webOrigins: ["+"]` so CORS requests from redirect URIs succeed.
