# Feature 41: Angular frontend integration

**From build-plan:** feature 41
**Status:** complete

## Goal

Provide a production-grade Angular Single Page Application (`apps/angular-web`) on port `6004` demonstrating Keycloak SSO integration using `keycloak-angular` and `keycloak-js`, `APP_INITIALIZER` OIDC setup with PKCE (`S256`), automatic HTTP Bearer token interceptor, route guards (`AuthGuard`), and cross-app SSO navigation alongside React LMS, TMS, and ERP.

## In scope

- **Angular Web Application (`apps/angular-web/`)**:
  - `package.json`: Angular standalone application configured in the Turborepo monorepo.
  - `src/app/app.config.ts`: Modern standalone `ApplicationConfig` with `APP_INITIALIZER` initializing `KeycloakService` with `onLoad: 'check-sso'`, PKCE `S256`, and HTTP interceptor provider.
  - `src/app/guards/auth.guard.ts`: `KeycloakAuthGuard` enforcing role and authentication boundaries.
  - `src/app/components/dashboard.component.ts`: Corporate Angular Dashboard displaying user profile, active roles, token inspector, API call simulation, and Single Logout.
  - `src/app/components/executive-pitch-modal.component.ts`: Angular presenter modal for business ROI and architecture highlights.
  - `public/silent-check-sso.html`: Iframe callback for seamless cross-application SSO detection.
  - `README.md`: Integration guide for Angular engineering teams.
- **Automated Verification**:
  - `scripts/test-angular-integration.ts`: Validates Angular project structure, `APP_INITIALIZER` setup, route guards, and live Keycloak OIDC client configuration.
  - Add `"test:angular"` to `package.json`.

## Out of scope

- Complex state management libraries (uses clean RxJS and `KeycloakService`).

## Build loop

Build one step at a time, never the whole feature at once.

1. Plan mode lays out the step before any code.
2. The AI implements just that step.
3. It shows the diff (not full files); you read it and understand it.
4. You approve, then choose whether to commit a checkpoint or roll straight on.
   Checkpoints are optional; `/complete` makes the real feature-level commit at the end.

Never accept a step you haven't read. If a diff is too big to review, the step was too big, so split it.

## Build steps

- [x] **Step 1 - Angular Application Setup & Config (`apps/angular-web/`)** - Create `package.json`, `tsconfig.json`, `index.html`, and `src/app/app.config.ts` configuring `KeycloakService` via `APP_INITIALIZER`. *Done when:* App configuration sets up `keycloak-angular` with `onLoad: 'check-sso'` and PKCE.
- [x] **Step 2 - Route Guards & Interceptor Services (`src/app/guards/`, `src/app/services/`)** - Implement `AuthGuard` extending `KeycloakAuthGuard` and API service with Bearer token injection. *Done when:* Route protection and token headers are verified.
- [x] **Step 3 - Angular Dashboard & Executive Pitch Modal Components** - Create `dashboard.component.ts`, `executive-pitch-modal.component.ts`, `app.component.ts`, and `silent-check-sso.html`. *Done when:* UI components provide full SSO authentication and pitch review.
- [x] **Step 4 - Automated Verification Suite (`scripts/test-angular-integration.ts`)** - Implement test script verifying Angular OIDC contracts and live Keycloak token flow. *Done when:* `npm run test:angular`, `npm run test:docs`, `npm run typecheck`, and `npm run build` pass 100%.

## Files / areas

- `apps/angular-web/package.json`
- `apps/angular-web/tsconfig.json`
- `apps/angular-web/src/app/app.config.ts`
- `apps/angular-web/src/app/guards/auth.guard.ts`
- `apps/angular-web/src/app/services/api.service.ts`
- `apps/angular-web/src/app/components/dashboard.component.ts`
- `apps/angular-web/src/app/app.component.ts`
- `apps/angular-web/public/silent-check-sso.html`
- `apps/angular-web/README.md`
- `apps/lms-web/src/components/Navbar.tsx`
- `apps/tms-web/src/components/Navbar.tsx`
- `apps/erp-web/src/components/Navbar.tsx`
- `infra/keycloak/corporate-realm.json`
- `scripts/test-angular-integration.ts`
- `package.json`

## Testing

- Testing gate: Opt-in (`npm run test:angular`, `npm run test:docs`, `npm run typecheck`, `npm run build`).
- Verification steps:
  - Step 1: `npm run test:angular`
  - Step 2: `npm run test:docs`
  - Step 3: `npm run typecheck`
  - Step 4: `npm run build`

## Notes for the AI

- Use modern Angular standalone component patterns (Angular 17/18+).
- Maintain visual theme parity (Amber/Orange accent palette for Angular Portal on Port 6004).
