# Feature 27: End-to-end SSO demonstration

**From build-plan:** feature 27
**Status:** complete

## Goal

Provide a unified, automated End-to-End (E2E) verification suite and comprehensive manual demonstration guide that validates the complete multi-product SSO lifecycle across LMS, TMS, and ERP (login, silent SSO transition, independent API authorization, role enforcement, error handling, and centralized logout).

## In scope

- **Unified E2E Automated Verification Suite (`scripts/test-e2e-sso-flow.ts`)**:
  - Phase 1: Authentication at Keycloak for Alice & Bob (OIDC token retrieval with PKCE simulation).
  - Phase 2: Cross-Product SSO Verification (Validating tokens scoped for `corporate-lms`, `corporate-tms`, and `corporate-erp`).
  - Phase 3: Independent API Authorization Calls across port 6011 (LMS), 6012 (TMS), and 6013 (ERP).
  - Phase 4: Role-Based Access Control (RBAC) verification (`employee`, `manager`, `lms-admin`, `tms-admin`, `erp-admin`).
  - Phase 5: Error and Expired Token rejection (401 Unauthorized for tampered tokens, 403 Forbidden for missing roles).
  - Phase 6: Centralized Single Logout (SLO) revocation validation across all applications.
- **E2E Demonstration Guide (`docs/e2e-demo-guide.md`)**:
  - Interactive, step-by-step browser demonstration guide with exact clicks, URLs, credentials, and expected visual state across all 3 web apps (:6001, :6002, :6003).
- **Package & Documentation Linking**:
  - Add `"test:e2e": "NODE_ENV=test tsx scripts/test-e2e-sso-flow.ts"` to `package.json`.
  - Link `docs/e2e-demo-guide.md` from `docs/README.md`.
- **Validation**:
  - Run `npm run test:e2e`, `npm run typecheck`, and `npm run build`.

## Out of scope

- Executive pitch presentation script and slides (Feature 28).

## Build loop

Build one step at a time, never the whole feature at once.

1. Plan mode lays out the step before any code.
2. The AI implements just that step.
3. It shows the diff (not full files); you read it and understand it.
4. You approve, then choose whether to commit a checkpoint or roll straight on.
   Checkpoints are optional; `/complete` makes the real feature-level commit at the end.

Never accept a step you haven't read. If a diff is too big to review, the step was too big, so split it.

## Build steps

- [x] **Step 1 - Unified E2E Automated Verification Suite (`scripts/test-e2e-sso-flow.ts`)** - Implement the comprehensive 6-phase automated E2E test script validating login, SSO, API calls, RBAC, error handling, and logout. *Done when:* Script runs against live Keycloak & APIs and passes all 6 phases.
- [x] **Step 2 - Interactive E2E Demo Guide (`docs/e2e-demo-guide.md`)** - Create developer and stakeholder manual walkthrough guide for testing the complete user flow in the browser. *Done when:* Guide provides step-by-step UI verification path.
- [x] **Step 3 - Package Script & Documentation Index Integration** - Add `"test:e2e"` to `package.json` and link `docs/e2e-demo-guide.md` in `docs/README.md`. *Done when:* `npm run test:e2e` is runnable from root.
- [x] **Step 4 - Live E2E Verification & Monorepo Validation** - Execute the E2E suite and full build validation. *Done when:* `npm run test:e2e`, `npm run test:docs`, `npm run typecheck`, and `npm run build` pass 100%.

## Files / areas

- `scripts/test-e2e-sso-flow.ts`
- `docs/e2e-demo-guide.md`
- `docs/README.md`
- `package.json`

## Testing

- Testing gate: Opt-in (`npm run test:e2e`, `npm run test:docs`, `npm run typecheck`, `npm run build`).
- Verification steps:
  - Step 1: `npm run test:e2e`
  - Step 2: `npm run test:docs`
  - Step 3: `npm run typecheck`
  - Step 4: `npm run build`

## Notes for the AI

- Ensure `test-e2e-sso-flow.ts` provides detailed, formatted console output showcasing each phase clearly.
