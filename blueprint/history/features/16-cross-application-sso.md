# Feature 16: Cross-application SSO

**From build-plan:** feature 16
**Status:** complete

## Goal

Demonstrate seamless cross-application Single Sign-On (SSO) across Corporate LMS (:6001), TMS (:6002), and ERP (:6003), proving that a user authenticated in one application gains immediate, credential-less access to the others via shared Keycloak Identity Provider sessions.

## In scope

- Verification and alignment of silent SSO discovery (`onLoad: 'check-sso'` and `silent-check-sso.html`) across `lms-web`, `tms-web`, and `erp-web`.
- Cross-app product navigation bar enhancement with active SSO session indicator and instant cross-app jump links.
- Cross-application SSO session diagnostics in `TokenInspector.tsx` highlighting the shared Keycloak session state (`sid`), identity continuity, and client-specific token isolation.
- Automated end-to-end multi-client SSO verification script (`scripts/test-cross-app-sso.ts`) proving that authenticating once in Keycloak produces valid, decoupled access tokens for all three clients (`corporate-lms`, `corporate-tms`, `corporate-erp`).

## Out of scope

- Independent frontend token refresh intervals comparison (Feature 17).
- Centralized Single Logout (SLO) cascade (Feature 18).
- Corporate vs product-specific role matrices (Feature 19).

## Build loop

Build one step at a time, never the whole feature at once.

1. Plan mode lays out the step before any code.
2. The AI implements just that step.
3. It shows the diff (not full files); you read it and understand it.
4. You approve, then choose whether to commit a checkpoint or roll straight on.
   Checkpoints are optional; `/complete` makes the real feature-level commit at the end.

Never accept a step you haven't read. If a diff is too big to review, the step was too big, so split it.

## Build steps

- [x] **Step 1 - Unified cross-app SSO switcher & discovery** - Enhance `Navbar.tsx` across LMS, TMS, and ERP with shared SSO session indicators and seamless cross-product deep links. *Done when:* `npm run build` succeeds across frontends and navbars render consistent active identity context.
- [x] **Step 2 - SSO Session Inspector & token comparison** - Update `TokenInspector.tsx` across all three frontends to highlight the shared Keycloak Session ID (`sid`), token subject (`sub`), and client isolation. *Done when:* Token inspector clearly shows shared session identity alongside client-scoped parameters.
- [x] **Step 3 - Automated cross-client SSO verification script** - Implement `scripts/test-cross-app-sso.ts` to simulate single sign-on across `corporate-lms`, `corporate-tms`, and `corporate-erp` and verify signature validity across LMS API, TMS API, and ERP API. *Done when:* Script runs successfully and proves token validity across all 3 backends without multiple logins.
- [x] **Step 4 - Live verification & monorepo build validation** - Run `npm run typecheck`, `npm run build`, and `npm run test:sso-cross-app` to validate complete cross-application SSO functionality. *Done when:* Full test suite passes and monorepo builds cleanly.

## Files / areas

- `apps/lms-web/src/components/Navbar.tsx`
- `apps/tms-web/src/components/Navbar.tsx`
- `apps/erp-web/src/components/Navbar.tsx`
- `apps/lms-web/src/components/TokenInspector.tsx`
- `apps/tms-web/src/components/TokenInspector.tsx`
- `apps/erp-web/src/components/TokenInspector.tsx`
- `scripts/test-cross-app-sso.ts`
- `package.json`

## Data / contracts

### SSO Session Context Contract
```typescript
export interface SsoSessionContext {
  sessionId: string;      // Keycloak 'sid' claim
  subject: string;        // Keycloak 'sub' UUID
  username: string;       // Keycloak 'preferred_username'
  activeClients: string[]; // ['corporate-lms', 'corporate-tms', 'corporate-erp']
}
```

## Testing

- Testing gate: Opt-in (Build & Typecheck verification).
- Verification steps:
  - Step 1: `npm run typecheck`.
  - Step 2: Inspection of `sid` and `sub` claims consistency.
  - Step 3: `npm run test:sso-cross-app` execution.
  - Step 4: `npm run build`.

## Notes for the AI

- All three frontends should share consistent styling for the cross-app switcher while retaining their respective brand color themes (LMS: Blue, TMS: Emerald, ERP: Slate/Indigo).
