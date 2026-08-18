# Feature 17: Independent application sessions

**From build-plan:** feature 17
**Status:** complete

## Goal

Demonstrate that each product (LMS :6001, TMS :6002, ERP :6003) maintains its own independent application session and token lifecycle (isolated access tokens, separate refresh cycles, independent token expiry countdowns, and distinct JWT IDs) while trusting the same centralized Keycloak identity.

## In scope

- Enhancement of `AuthContext.tsx` across LMS, TMS, and ERP to track live token expiration countdowns (seconds remaining), token issuance timestamps, and per-app refresh states.
- Enhancement of `TokenInspector.tsx` across all three frontends to include:
  - Live token expiry countdown timer with visual progress bar.
  - Telemetry badge showing client token isolation (`azp`, `jti`, independent expiry).
  - Independent manual refresh action to demonstrate per-product token renewal without impacting sibling apps.
- Implementation of an automated verification test suite (`scripts/test-independent-sessions.ts`) that asserts:
  - Independent JWT generation (`jti` uniqueness) across `corporate-lms`, `corporate-tms`, and `corporate-erp`.
  - Independent token renewal (refreshing Client A updates Client A's access token while Client B's token remains valid and untouched).
  - Isolated token lifetimes and separate token claims.

## Out of scope

- Centralized Single Logout (SLO) cascade across all products (Feature 18).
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

- [x] **Step 1 - Token lifecycle & expiration tracking in AuthContext** - Enhance `AuthContext.tsx` across LMS, TMS, and ERP to expose `tokenParsed`, expiration countdown (`secondsLeft`), and automated refresh status. *Done when:* `npm run build` succeeds and countdown is accurately computed from token claims.
- [x] **Step 2 - Independent Session & Expiration Monitor in TokenInspector** - Update `TokenInspector.tsx` across LMS, TMS, and ERP with a live countdown bar, independent refresh trigger, and token uniqueness indicator (`jti`, `exp`, `azp`). *Done when:* Token inspector renders active countdown and client isolation telemetry.
- [x] **Step 3 - Automated independent session verification script** - Implement `scripts/test-independent-sessions.ts` asserting token decoupling, independent renewal, and distinct JWT IDs (`jti`) across all 3 Keycloak clients. *Done when:* Script runs successfully and proves token lifecycle independence.
- [x] **Step 4 - Live verification & monorepo build validation** - Run `npm run typecheck`, `npm run build`, and `npm run test:independent-sessions` to validate independent application sessions. *Done when:* Full test suite passes and monorepo builds cleanly.

## Files / areas

- `apps/lms-web/src/context/AuthContext.tsx`
- `apps/tms-web/src/context/AuthContext.tsx`
- `apps/erp-web/src/context/AuthContext.tsx`
- `apps/lms-web/src/components/TokenInspector.tsx`
- `apps/tms-web/src/components/TokenInspector.tsx`
- `apps/erp-web/src/components/TokenInspector.tsx`
- `apps/lms-web/src/index.css`
- `apps/tms-web/src/index.css`
- `apps/erp-web/src/index.css`
- `scripts/test-independent-sessions.ts`
- `package.json`

## Data / contracts

### Token Lifetime Context
```typescript
export interface TokenLifecycle {
  clientId: string;
  tokenId: string; // jti
  issuedAt: number;
  expiresAt: number;
  secondsRemaining: number;
  isExpired: boolean;
}
```

## Testing

- Testing gate: Opt-in (Build & Typecheck verification).
- Verification steps:
  - Step 1: `npm run typecheck`.
  - Step 2: Verification of live countdown timer rendering.
  - Step 3: `npm run test:independent-sessions` execution.
  - Step 4: `npm run build`.

## Notes for the AI

- Keep countdown timers lightweight with 1-second interval cleanup on unmount.
- Demonstrate that refreshing LMS does not change TMS or ERP tokens.
