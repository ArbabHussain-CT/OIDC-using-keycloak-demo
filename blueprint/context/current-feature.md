# Feature 43: B2B & B2C Workspace Context

**From build-plan:** feature 43
**Status:** spec-ready

## Goal

Provide dynamic **Organization (B2B Tenant)** and **Personal Workspace (B2C)** context management across all frontends and backend APIs, allowing users to seamlessly toggle between corporate company accounts (e.g. `🏢 Acme Corp [Admin]`) and individual personal accounts (e.g. `👤 Personal Workspace [B2C]`), enforcing multi-tenant data isolation via `tenant_id`.

## In scope

- **Workspace Data Types & Contract (`packages/shared-types`)**:
  - `WorkspaceType = 'b2b' | 'b2c'`
  - `WorkspaceRole = 'org_admin' | 'member' | 'personal'`
  - `WorkspaceInfo`: `id`, `name`, `type`, `role`, `tenantId`, `activeApps`
  - Default workspace catalog for test personas (Acme Corp, Beta Dynamics, Personal Workspace).
- **Workspace Selector Component (`packages/auth-client/src/components/WorkspaceSelector.tsx`)**:
  - Interactive header dropdown allowing instant switching between B2B and B2C tenant spaces.
  - Displays organization badge, active tenant indicator, and role pills (`Org Admin`, `Member`, `Personal`).
  - Emits active `tenant_id` context to API calls via standard `X-Tenant-ID` / Bearer token payload.
- **Frontend Header Integration**:
  - Mount `WorkspaceSelector` in `Navbar.tsx` across LMS (`:6001`), TMS (`:6002`), and ERP (`:6003`).
  - Integrate matching workspace switcher in Angular Portal (`apps/angular-web/src/app/app.component.ts`).
- **Backend Multi-Tenant Scoping Middleware (`packages/auth-server`)**:
  - Implement `tenantContextMiddleware` in `@corporate-sso/auth-server`.
  - Validate and extract `tenant_id`, filtering domain resources (Courses, Training Plans, Financial Reports) so Tenant A cannot access Tenant B's data.
- **Automated Verification Suite (`scripts/test-workspace-context.ts`)**:
  - Test suite asserting workspace switching, tenant ID extraction, API tenant isolation, and UI dropdown events.
  - Add `"test:workspaces"` script in root `package.json`.

## Out of scope

- Stripe webhook automated billing synchronizer (handled in Feature 44: App Subscription Gate & Paywall).

## Build loop

Build one step at a time, never the whole feature at once.

1. Implement just that step.
2. Show the diff; explain in plain English.
3. Commit each approved step individually on the feature branch (`feat(workspace): step N - ...`).
4. Keep the feature branch intact.

## Build steps

- [x] **Step 1 - Shared Workspace Types & Fixtures (`packages/shared-types`)** - Define `WorkspaceInfo`, `WorkspaceType`, and standard B2B/B2C tenant mock catalogs. *Done when:* `@corporate-sso/shared-types` exports all workspace types and builds cleanly.
- [x] **Step 2 - Workspace Selector Component (`packages/auth-client`)** - Create `WorkspaceSelector.tsx` dropdown component with B2B/B2C persona toggle and export from `@corporate-sso/auth-client`. *Done when:* Component typechecks and renders interactive workspace menu.
- [x] **Step 3 - Mount Workspace Selector in Frontends (LMS, TMS, ERP, Angular)** - Update navbars across LMS, TMS, ERP, and Angular to mount the workspace selector next to the user profile. *Done when:* All 4 frontends display the active workspace badge and switcher.
- [ ] **Step 4 - Backend Tenant Scoping Middleware (`packages/auth-server`)** - Implement `tenantContextMiddleware` in `@corporate-sso/auth-server` and verify multi-tenant row-level data scoping. *Done when:* Backend APIs enforce tenant-level isolation.
- [ ] **Step 5 - Automated Verification Suite (`scripts/test-workspace-context.ts`)** - Implement test script verifying B2B/B2C workspace switching, tenant isolation, and navbar integrations. *Done when:* `npm run test:workspaces`, `typecheck`, and `build` pass 100%.

## Files / areas

- `packages/shared-types/src/index.ts`
- `packages/auth-client/src/components/WorkspaceSelector.tsx`
- `packages/auth-client/src/index.ts`
- `packages/auth-server/src/middleware/tenant-context.ts`
- `packages/auth-server/src/index.ts`
- `apps/lms-web/src/components/Navbar.tsx`
- `apps/tms-web/src/components/Navbar.tsx`
- `apps/erp-web/src/components/Navbar.tsx`
- `apps/angular-web/src/app/app.component.ts`
- `scripts/test-workspace-context.ts`
- `package.json`

## Testing

- Testing gate: Opt-in (`npm run test:workspaces`, `npm run test:switcher`, `npm run typecheck`, `npm run build`).
- Verification steps:
  - Step 1: `npm run test:workspaces`
  - Step 2: `npm run typecheck`
  - Step 3: `npm run build`

## Notes for the AI

- Maintain clean CSS-in-JS matching existing corporate headers.
- Ensure keyboard accessibility (closes on Escape and outside click).
- Follow the per-step commit rule and preserve branch history.
