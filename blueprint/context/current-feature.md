# Feature: Corporate Keycloak realm

**From build-plan:** feature 3
**Status:** not started

## Goal

Create and provision the `corporate` Keycloak realm with base identity configurations, standard corporate roles (`employee`, `manager`), product roles (`lms-user`, `lms-admin`, `tms-user`, `tms-admin`, `erp-user`, `erp-admin`), and initial test users (`alice`, `bob`, `charlie`).

## In scope

- Realm export file `infra/keycloak/corporate-realm.json` containing the `corporate` realm definition.
- Corporate realm roles (`employee`, `manager`) and product-scoped roles (`lms-user`, `lms-admin`, `tms-user`, `tms-admin`, `erp-user`, `erp-admin`).
- Initial corporate demo users with permanent credentials:
  - `alice` (Password: `password123`) - Roles: `employee`, `manager`, `lms-user`, `tms-user`, `erp-user`
  - `bob` (Password: `password123`) - Roles: `employee`, `lms-user`, `lms-admin`, `tms-user`
  - `charlie` (Password: `password123`) - Roles: `employee`, `erp-admin`, `erp-user`
- Docker Compose auto-import configuration via `--import-realm` and volume mount `/opt/keycloak/data/import/`.
- Automated realm setup/refresh script (`scripts/setup-realm.ts` and `npm run realm:setup`).
- OIDC discovery verification for `http://localhost:6080/realms/corporate/.well-known/openid-configuration`.

## Out of scope

- Application-specific OIDC client configs for LMS, TMS, and ERP (Features 4, 5, 6).
- Frontend login flow integration (Features 7, 10, 13).
- Enterprise identity federation with Entra ID/Google (Post-MVP).

## Build loop

Build one step at a time, never the whole feature at once.

1. Plan mode lays out the step before any code.
2. The AI implements just that step.
3. It shows the diff (not full files); you read it and understand it.
4. You approve, then choose whether to commit a checkpoint or roll straight on.
   Checkpoints are optional; `/complete` makes the real feature-level commit at the end.

Never accept a step you haven't read. If a diff is too big to review, the step was too big, so split it.

## Build steps

- [x] **Step 1 - Corporate realm export specification** - Create `infra/keycloak/corporate-realm.json` declaring the `corporate` realm, token lifespans, global roles, product roles, and test users (`alice`, `bob`, `charlie`) with pre-set password credentials. *Done when:* JSON schema and user role assignments validate cleanly.
- [x] **Step 2 - Keycloak auto-import volume configuration** - Update `docker-compose.yml` to mount `infra/keycloak/` to `/opt/keycloak/data/import/` and add `--import-realm` to the Keycloak start command. *Done when:* `docker compose config` validates the mount and command.
- [ ] **Step 3 - Realm provisioning and verification script** - Implement `scripts/setup-realm.ts` with root npm script `npm run realm:setup` using the Keycloak Admin REST API to verify and update the realm dynamically. *Done when:* `npm run realm:setup` authenticates with Keycloak admin and reports realm and user status.
- [ ] **Step 4 - Live realm & OIDC endpoint verification** - Restart Keycloak, verify that the `corporate` realm is active, and fetch the OpenID Connect discovery document and test user token generation. *Done when:* `curl http://localhost:6080/realms/corporate/.well-known/openid-configuration` returns HTTP 200 with issuer URL and endpoints.

## Files / areas

- `infra/keycloak/corporate-realm.json`
- `docker-compose.yml`
- `scripts/setup-realm.ts`
- `package.json` (`realm:setup` script)

## Data / contracts

### Realm
- Realm Name: `corporate`
- Display Name: `Corporate Single Sign-On`
- Issuer URL: `http://localhost:6080/realms/corporate`

### Roles Matrix
- `employee` (Base employee identity)
- `manager` (Department / team management)
- `lms-user`, `lms-admin`
- `tms-user`, `tms-admin`
- `erp-user`, `erp-admin`

### Test Users
| Username | Password | Email | Full Name | Roles |
| :--- | :--- | :--- | :--- | :--- |
| `alice` | `password123` | `alice@company.com` | Alice Corporate | `employee`, `manager`, `lms-user`, `tms-user`, `erp-user` |
| `bob` | `password123` | `bob@company.com` | Bob Corporate | `employee`, `lms-user`, `lms-admin`, `tms-user` |
| `charlie` | `password123` | `charlie@company.com` | Charlie Corporate | `employee`, `erp-admin`, `erp-user` |

## Testing

- Testing gate: Opt-in.
- Step verification:
  - Step 1: JSON syntax check.
  - Step 2: `docker compose config`.
  - Step 3: `npm run realm:setup` execution.
  - Step 4: `curl -s http://localhost:6080/realms/corporate/.well-known/openid-configuration | grep issuer` and direct password grant test for user `alice`.

## Notes for the AI

- Ensure user credentials in the realm JSON use `"temporary": false` so users are not forced to change password on first login.
- Keycloak 26 import flag is `--import-realm` on `start-dev`.
