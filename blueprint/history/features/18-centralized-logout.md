# Feature 18: Centralized logout

**From build-plan:** feature 18
**Status:** complete

## Goal

Implement and demonstrate Keycloak centralized Single Logout (SLO) across Corporate LMS (:6001), TMS (:6002), and ERP (:6003), proving that terminating an identity session in any one product (or directly at Keycloak) revokes the central SSO session and clears authenticated state across all three applications.

## In scope

- Verification and optimization of OIDC Single Logout (`keycloak.logout({ redirectUri })`) across LMS, TMS, and ERP frontends.
- Post-logout state handling and feedback notification banner on landing pages when returning from Keycloak SLO.
- Automated end-to-end Single Logout verification test suite (`scripts/test-centralized-logout.ts`) that asserts:
  - Active session establishment across `corporate-lms`, `corporate-tms`, and `corporate-erp`.
  - Termination of the shared Keycloak session via OIDC `/protocol/openid-connect/logout`.
  - Confirmation that refresh tokens for all 3 clients are immediately invalidated and rejected by Keycloak upon logout.
  - Confirmation that subsequent silent SSO checks or token requests fail and require re-authentication.

## Out of scope

- Backchannel logout webhook server implementations (relying on standard frontchannel OIDC session checks).
- Corporate vs product-specific role matrices (Feature 19).
- User identity mapping to external databases (Feature 20).

## Build loop

Build one step at a time, never the whole feature at once.

1. Plan mode lays out the step before any code.
2. The AI implements just that step.
3. It shows the diff (not full files); you read it and understand it.
4. You approve, then choose whether to commit a checkpoint or roll straight on.
   Checkpoints are optional; `/complete` makes the real feature-level commit at the end.

Never accept a step you haven't read. If a diff is too big to review, the step was too big, so split it.

## Build steps

- [x] **Step 1 - OIDC Single Logout configuration & session clearance** - Align `logout()` in `AuthContext.tsx` across LMS, TMS, and ERP to invoke Keycloak OIDC logout with explicit `redirectUri` and clean session teardown. *Done when:* `npm run build` succeeds and frontends initiate clean Keycloak SLO redirects.
- [x] **Step 2 - Post-logout feedback & landing state** - Add post-logout confirmation banner support on public landing views when returning from SLO. *Done when:* Landing pages display clean post-logout confirmation when returning with logout query parameter.
- [x] **Step 3 - Automated Centralized Single Logout verification script** - Implement `scripts/test-centralized-logout.ts` asserting session revocation, refresh token invalidation across all 3 clients, and subsequent authentication requirement. *Done when:* Script runs successfully and proves complete multi-client session revocation.
- [x] **Step 4 - Live verification & monorepo build validation** - Run `npm run typecheck`, `npm run build`, and `npm run test:centralized-logout` to validate centralized Single Logout. *Done when:* Full test suite passes and monorepo builds cleanly.

## Files / areas

- `apps/lms-web/src/context/AuthContext.tsx`
- `apps/tms-web/src/context/AuthContext.tsx`
- `apps/erp-web/src/context/AuthContext.tsx`
- `apps/lms-web/src/components/Dashboard.tsx`
- `apps/tms-web/src/components/Dashboard.tsx`
- `apps/erp-web/src/components/Dashboard.tsx`
- `scripts/test-centralized-logout.ts`
- `package.json`

## Data / contracts

### Single Logout Verification Contract
```typescript
export interface SingleLogoutResult {
  sessionId: string;
  revokedAt: string;
  clientsTerminated: string[]; // ['corporate-lms', 'corporate-tms', 'corporate-erp']
  refreshTokensInvalidated: boolean;
}
```

## Testing

- Testing gate: Opt-in (Build & Typecheck verification).
- Verification steps:
  - Step 1: `npm run typecheck`.
  - Step 2: Verification of post-logout banner rendering.
  - Step 3: `npm run test:centralized-logout` execution.
  - Step 4: `npm run build`.

## Notes for the AI

- Keycloak Single Logout revokes the session in the realm, invalidating all associated client refresh tokens.
- Ensure frontends cleanly clear in-memory tokens and redirect back to the home route.
