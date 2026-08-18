# Feature 22: Error and expiry handling

**From build-plan:** feature 22
**Status:** complete

## Goal

Demonstrate robust error, expiration, and authorization failure handling across Corporate LMS (:6001 / :6011), TMS (:6002 / :6012), and ERP (:6003 / :6013), proving how frontends and backends handle unauthenticated requests (401), expired tokens (401), tampered tokens (401), insufficient role permissions (403), and redirect-to-login behaviors.

## In scope

- Interactive **Authentication Error Simulator** component (`AuthErrorSimulator.tsx`) on LMS, TMS, and ERP dashboards allowing developers to test and visualize:
  - Missing Authorization Header (`401 Unauthorized`).
  - Corrupted / Tampered Cryptographic Signature (`401 Unauthorized`).
  - Expired JWT Token Claim (`401 Unauthorized`).
  - Insufficient Role Privileges (`403 Forbidden`).
- Enhanced `AuthContext.tsx` session expiration interceptor with automatic recovery and graceful redirect-to-login fallback when refresh fails.
- Automated end-to-end error and expiry verification test suite (`scripts/test-error-handling.ts`) testing all failure states against LMS, TMS, and ERP APIs.

## Out of scope

- Shared integration npm package extraction (Feature 23).
- Legacy application SSO integration simulation (Feature 24).

## Build loop

Build one step at a time, never the whole feature at once.

1. Plan mode lays out the step before any code.
2. The AI implements just that step.
3. It shows the diff (not full files); you read it and understand it.
4. You approve, then choose whether to commit a checkpoint or roll straight on.
   Checkpoints are optional; `/complete` makes the real feature-level commit at the end.

Never accept a step you haven't read. If a diff is too big to review, the step was too big, so split it.

## Build steps

- [x] **Step 1 - Frontend Authentication Error Simulator Component** - Create `AuthErrorSimulator.tsx` across LMS, TMS, and ERP frontends to simulate and inspect 401 Missing Header, 401 Tampered Token, 401 Expired Token, and 403 Forbidden responses. *Done when:* `npm run build` succeeds and simulator visualizes error responses clearly.
- [x] **Step 2 - Frontend Session Expiry & Auto-Recovery in AuthContext** - Enhance `AuthContext.tsx` across frontends with automatic expired token detection, proactive refresh, and clean session teardown/redirect when refresh fails. *Done when:* Frontends gracefully handle expired tokens and redirect to login when unrecoverable.
- [x] **Step 3 - Automated Error & Expiry Handling Test Suite** - Implement `scripts/test-error-handling.ts` asserting all failure cases across LMS, TMS, and ERP APIs (401 missing, 401 tampered, 401 expired, 403 forbidden). *Done when:* Script runs successfully and passes 100%.
- [x] **Step 4 - Live verification & monorepo build validation** - Run `npm run typecheck`, `npm run build`, and `npm run test:error-handling` to validate error simulation and test suite. *Done when:* Full test suite passes and monorepo builds cleanly.

## Files / areas

- `apps/lms-web/src/components/AuthErrorSimulator.tsx`
- `apps/tms-web/src/components/AuthErrorSimulator.tsx`
- `apps/erp-web/src/components/AuthErrorSimulator.tsx`
- `apps/lms-web/src/context/AuthContext.tsx`
- `apps/tms-web/src/context/AuthContext.tsx`
- `apps/erp-web/src/context/AuthContext.tsx`
- `apps/lms-web/src/components/Dashboard.tsx`
- `apps/tms-web/src/components/Dashboard.tsx`
- `apps/erp-web/src/components/Dashboard.tsx`
- `scripts/test-error-handling.ts`
- `package.json`

## Data / contracts

### Error Simulation Result Contract
```typescript
export interface ErrorSimulationResult {
  scenario: 'MISSING_TOKEN' | 'TAMPERED_TOKEN' | 'EXPIRED_TOKEN' | 'INSUFFICIENT_ROLES';
  expectedStatus: 401 | 403;
  actualStatus: number;
  responseBody: Record<string, any>;
  passed: boolean;
}
```

## Testing

- Testing gate: Opt-in (Build & Typecheck verification).
- Verification steps:
  - Step 1: `npm run typecheck`.
  - Step 2: Interactive review of error simulation in frontends.
  - Step 3: `npm run test:error-handling` execution.
  - Step 4: `npm run build`.

## Notes for the AI

- JOSE `jwtVerify` rejects tampered signatures and expired `exp` claims with clear error messages.
- Frontends should handle 401 responses gracefully by clearing token state and prompting re-authentication.
