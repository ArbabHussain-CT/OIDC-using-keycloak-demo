# Feature: LMS Keycloak client

**From build-plan:** feature 4
**Status:** not started

## Goal

Configure a dedicated OpenID Connect (OIDC) client (`corporate-lms`) in the `corporate` Keycloak realm for the Corporate LMS frontend (:6001), enabling Authorization Code Flow with PKCE, CORS web origins, and post-logout redirects.

## In scope

- Client definition for `corporate-lms` in `infra/keycloak/corporate-realm.json`:
  - Client ID: `corporate-lms`
  - Access Type: Public (`publicClient: true`)
  - Standard Flow Enabled: `true` (Authorization Code Flow with PKCE)
  - Direct Access Grants: `true` (for CLI / testing)
  - Redirect URIs: `http://localhost:6001/*` and `http://127.0.0.1:6001/*`
  - Web Origins: `http://localhost:6001`, `http://127.0.0.1:6001`, and `+`
  - Post-Logout Redirect URIs: `http://localhost:6001/*` and `+`
- Enhancement to `scripts/setup-realm.ts` to provision and synchronize clients dynamically.
- Execution of `npm run realm:setup` to register `corporate-lms` in the live Keycloak instance.
- Verification of the OIDC authorization endpoint URL and client validation for `corporate-lms`.

## Out of scope

- TMS & ERP Keycloak clients (Features 5 & 6).
- LMS frontend React authentication integration (Feature 7).
- LMS backend token verification middleware (Feature 8).

## Build loop

Build one step at a time, never the whole feature at once.

1. Plan mode lays out the step before any code.
2. The AI implements just that step.
3. It shows the diff (not full files); you read it and understand it.
4. You approve, then choose whether to commit a checkpoint or roll straight on.
   Checkpoints are optional; `/complete` makes the real feature-level commit at the end.

Never accept a step you haven't read. If a diff is too big to review, the step was too big, so split it.

## Build steps

- [x] **Step 1 - LMS client schema definition** - Add the `corporate-lms` client declaration to `infra/keycloak/corporate-realm.json` with public client settings, PKCE support, redirect URIs, and web origins. *Done when:* JSON validation passes and client settings match LMS frontend port 6001.
- [ ] **Step 2 - Client synchronization in setup script** - Update `scripts/setup-realm.ts` to ensure clients defined in `corporate-realm.json` are created or updated idempotently via the Keycloak Admin REST API. *Done when:* Setup script includes client sync logic.
- [ ] **Step 3 - Live realm client provisioning** - Run `npm run realm:setup` to register `corporate-lms` in the active Keycloak container. *Done when:* Script output confirms `corporate-lms` is active in the `corporate` realm.
- [ ] **Step 4 - OIDC authorization flow verification** - Query Keycloak's authorization endpoint with `client_id=corporate-lms` and `redirect_uri=http://localhost:6001/` to verify that Keycloak accepts the client and presents the login page without invalid client/redirect URI errors. *Done when:* Keycloak returns HTTP 200 / login page for `corporate-lms`.

## Files / areas

- `infra/keycloak/corporate-realm.json`
- `scripts/setup-realm.ts`

## Data / contracts

### LMS OIDC Client Contract
```json
{
  "clientId": "corporate-lms",
  "name": "Corporate LMS Web",
  "enabled": true,
  "publicClient": true,
  "protocol": "openid-connect",
  "standardFlowEnabled": true,
  "implicitFlowEnabled": false,
  "directAccessGrantsEnabled": true,
  "redirectUris": [
    "http://localhost:6001/*",
    "http://127.0.0.1:6001/*"
  ],
  "webOrigins": [
    "http://localhost:6001",
    "http://127.0.0.1:6001",
    "+"
  ]
}
```

## Testing

- Testing gate: Opt-in.
- Step verification:
  - Step 1: JSON syntax validation.
  - Step 2: Typecheck script.
  - Step 3: `npm run realm:setup`.
  - Step 4: `curl -I "http://localhost:6080/realms/corporate/protocol/openid-connect/auth?client_id=corporate-lms&response_type=code&scope=openid&redirect_uri=http://localhost:6001/"`.

## Notes for the AI

- Use `publicClient: true` because React SPAs cannot safely hold client secrets. PKCE ensures cryptographic exchange security.
- Allow `webOrigins: ["+"]` so CORS requests from redirect URIs succeed.
