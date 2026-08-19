# Feature 45: Custom Keycloak Login & Registration Theme with B2B/B2C Onboarding

**From build-plan:** feature 45
**Status:** spec-ready

## Goal

Provide a custom **Corporate Keycloak Theme (Approach 1)** for unified login (`login.ftl`) and registration (`register.ftl`) with corporate branding, custom B2B Company / B2C Personal fields, and an automated workspace onboarding flow with team member invitation support.

## In scope

- **Custom Keycloak Corporate Theme (`infrastructure/keycloak/themes/corporate-theme/`)**:
  - `login/theme.properties`: Theme metadata, stylesheet imports, and message bundles.
  - `login/login.ftl`: Brand-matched login UI featuring corporate suite logo, modern glassmorphism card, active SSO indicators, and 1-click test persona quick-fill buttons (`Alice - Admin`, `Bob - Manager`, `Charlie - Staff`).
  - `login/register.ftl`: Custom registration UI supporting:
    - **🏢 B2B Company Registration**: Organization Name (`company_name`), Company Domain, and Seat count.
    - **👤 B2C Personal Registration**: Solo account with automatic Personal Workspace creation.
  - `login/resources/css/styles.css`: Modern styling matching the LMS, TMS, ERP design system.
- **Docker Compose & Realm Theme Mounting**:
  - Mount `./themes:/opt/keycloak/themes` in `infrastructure/keycloak/docker-compose.yml`.
  - Update realm configuration to use `corporate-theme` for the login/registration theme.
- **In-App Onboarding & Team Invites (`packages/auth-client`)**:
  - `RegistrationModal.tsx`: In-app quick trial & workspace setup wizard.
  - `TeamInviteModal.tsx`: Admin dialog for inviting colleagues to the active B2B workspace.
  - Dynamic workspace registry syncing newly created organizations to the header `WorkspaceSelector`.
- **Automated Verification Suite (`scripts/test-registration-flow.ts`)**:
  - Validates theme structure, FreeMarker templates, custom registration form inputs, workspace provisioning, and test script `npm run test:registration`.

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
- [x] **Step 4 - Mount Registration & Invites in Frontends** - Update navbars across LMS, TMS, ERP, and Angular with "Register / Start Trial" and "+ Invite Team" actions. *Done when:* All 4 frontends link to the custom registration and invite flows.
- [x] **Step 5 - Automated Verification Suite (`scripts/test-registration-flow.ts`)** - Implement test script verifying theme structure, login/register FreeMarker templates, custom B2B/B2C fields, and workspace registry reactivity. *Done when:* `npm run test:registration`, `typecheck`, and `build` pass 100%.

## Files / areas

- `infrastructure/keycloak/themes/corporate-theme/`
- `infrastructure/keycloak/docker-compose.yml`
- `packages/auth-client/src/components/RegistrationModal.tsx`
- `packages/auth-client/src/components/TeamInviteModal.tsx`
- `packages/auth-client/src/components/WorkspaceSelector.tsx`
- `packages/auth-client/src/index.ts`
- `apps/lms-web/src/components/Navbar.tsx`
- `apps/tms-web/src/components/Navbar.tsx`
- `apps/erp-web/src/components/Navbar.tsx`
- `apps/angular-web/src/app/app.component.ts`
- `scripts/test-registration-flow.ts`
- `package.json`

## Testing

- Testing gate: Opt-in (`npm run test:registration`, `npm run typecheck`, `npm run build`).
