# Feature 45: Custom Keycloak Login & Registration Theme with B2B/B2C Onboarding & Multi-Tenant Team Invitations

**From build-plan:** feature 45
**Status:** implemented & verified

## Goal

Provide a custom **Corporate Keycloak Theme (Approach 1)** for unified login (`login.ftl`) and registration (`register.ftl`) with corporate branding, custom B2B Company / B2C Personal fields, local SMTP email delivery with MailHog on 6000-series ports (`:6025`/`:6085`), user-scoped multi-tenant data isolation, team member invitations with one-click acceptance, and dynamic Organization Admin authorization.

## In scope

- **Custom Keycloak Corporate Theme (`infrastructure/keycloak/themes/corporate-theme/`)**:
  - `login/theme.properties`: Theme metadata, stylesheet imports, and message bundles.
  - `login/login.ftl`: Brand-matched login UI featuring corporate suite logo, modern glassmorphism card, active SSO indicators, and 1-click test persona quick-fill buttons (`Alice - Admin`, `Bob - Manager`, `Charlie - Staff`).
  - `login/register.ftl`: Custom registration UI supporting:
    - **🏢 B2B Company Registration**: Organization Name (`company_name`), Company Domain, and Seat count.
    - **👤 B2C Personal Registration**: Solo account with automatic Personal Workspace creation.
  - `login/resources/css/styles.css`: Modern styling matching the LMS, TMS, ERP design system.
- **Docker Compose & Realm Theme Mounting**:
  - Mount `./themes:/opt/keycloak/themes` in `docker-compose.yml`.
  - Update realm configuration to use `corporate-theme` for the login/registration theme.
- **Multi-Tenant User Isolation & Data Segregation (`packages/shared-types`, APIs)**:
  - User-scoped workspace filtering ensuring users only see authorized organizations.
  - Strict `requireTenantAccess` middleware returning `403 Forbidden` for unauthorized cross-tenant requests.
- **MailHog Local SMTP Service (6000-Series Ports)**:
  - `mailhog` container added to `docker-compose.yml` on port `6025:1025` (SMTP) and `6085:8025` (Web UI).
  - Backend `/api/invite` SMTP client sending rich HTML invitations directly to MailHog.
- **Team Invitations & Acceptance Flow (`packages/auth-client`, APIs)**:
  - `TeamInviteModal.tsx`: Admin dialog for inviting colleagues to the active B2B workspace.
  - Acceptance link parsing (`?invited_org=...`) automatically granting membership and switching active tenant.
- **Self-Service B2B Organization Administration**:
  - Organization creators provisioned with `org_admin` role.
  - `AdminPanel.tsx` and backend `requireRole` middleware granting full course publishing, ticket dispatch, and ledger permissions to organization administrators.
- **Automated Verification Suites**:
  - `npm run test:registration` (27/27 tests passing)
  - `npm run test:tenant-isolation` (20/20 tests passing)
  - `npm run test:mailhog` (13/13 tests passing)

## Out of scope

- Production SMS OTP provider integrations (standard TOTP authenticator app supported by Keycloak).

## Build loop

Build one step at a time, never the whole feature at once.

1. Implement just that step.
2. Show the diff; explain in plain English.
3. Commit each approved step individually on the feature branch (`feat(registration): step N - ...`).
4. Keep the feature branch intact.

## Build steps

- [x] **Step 1 - Custom Keycloak Corporate Theme (`infrastructure/keycloak/themes/`)** - Create `corporate-theme` with `theme.properties`, `login.ftl`, `register.ftl`, and `styles.css` matching corporate suite aesthetics. *Done when:* Theme files are created and FreeMarker templates compile/lint cleanly.
- [x] **Step 2 - Keycloak Docker & Realm Configuration** - Configure volume mount in `docker-compose.yml` and realm export to set `loginTheme: "corporate-theme"`. *Done when:* Docker Compose configuration includes theme mounts.
- [x] **Step 3 - In-App Registration & Team Invitation Modals (`packages/auth-client`)** - Create `RegistrationModal.tsx`, `TeamInviteModal.tsx`, and export from `@corporate-sso/auth-client`. *Done when:* Modals render, allow creating B2B/B2C workspaces, and update `WorkspaceSelector`.
- [x] **Step 4 - Multi-Tenant Isolation & User Scoping** - Implement `DEFAULT_USER_WORKSPACES`, `DEFAULT_USER_MEMBERSHIPS`, and backend `requireTenantAccess` middleware returning 403 Forbidden for unassigned tenants. *Done when:* `npm run test:tenant-isolation` passes 20/20 tests.
- [x] **Step 5 - Local SMTP Service (MailHog on :6025 / :6085)** - Add MailHog container adhering strictly to 6000-series port convention, implement SMTP socket dispatcher in APIs, and wire invite emails. *Done when:* `npm run test:mailhog` passes 13/13 tests.
- [x] **Step 6 - Dynamic Invitation Acceptance & Organization Admin Authorization** - Parse `?invited_org=...` URL parameter, update dynamic memberships in `isUserAuthorizedForTenant`, propagate `X-User-Workspaces` & `X-User-Role` headers, and unlock `AdminPanel.tsx` for `org_admin` owners. *Done when:* Invited users access tenant data and organization admins publish resources without 403 errors.
- [x] **Step 7 - Automated Verification Suites** - Execute full build and run all 3 automated test suites. *Done when:* All 60 automated checks pass with 0 errors.

## Files / areas

- `infrastructure/keycloak/themes/corporate-theme/`
- `docker-compose.yml`
- `packages/shared-types/src/index.ts`
- `packages/auth-client/src/components/RegistrationModal.tsx`
- `packages/auth-client/src/components/TeamInviteModal.tsx`
- `packages/auth-client/src/components/WorkspaceSelector.tsx`
- `apps/lms-api/src/routes/invite.ts`, `apps/tms-api/src/routes/invite.ts`, `apps/erp-api/src/routes/invite.ts`
- `apps/lms-api/src/auth/middleware.ts`, `apps/tms-api/src/auth/middleware.ts`, `apps/erp-api/src/auth/middleware.ts`
- `apps/lms-web/src/services/api.ts`, `apps/tms-web/src/services/api.ts`, `apps/erp-web/src/services/api.ts`
- `apps/lms-web/src/components/AdminPanel.tsx`, `apps/tms-web/src/components/AdminPanel.tsx`, `apps/erp-web/src/components/AdminPanel.tsx`
- `apps/angular-web/src/app/app.component.ts`
- `scripts/test-registration-flow.ts`
- `scripts/test-tenant-isolation.ts`
- `scripts/test-mailhog-integration.ts`
- `docs/multi-tenant-isolation-and-team-invites.md`
- `package.json`

## Testing

- Testing gate: Opt-in (`npm run test:tenant-isolation`, `npm run test:mailhog`, `npm run test:registration`, `npm run build`).
