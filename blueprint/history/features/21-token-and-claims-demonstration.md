# Feature 21: Token and claims demonstration

**From build-plan:** feature 21
**Status:** complete

## Goal

Expose an interactive, development-only Token & Claims Diagnostic Suite across Corporate LMS (:6001), TMS (:6002), and ERP (:6003) frontends and backends, providing comprehensive visibility and educational context for standard OIDC and Keycloak-specific JWT claims (`iss`, `sub`, `aud`, `azp`, `exp`, `iat`, `jti`, `scope`, `realm_access`, `resource_access`, `sid`, `typ`).

## In scope

- Enhanced `TokenInspector.tsx` across LMS, TMS, and ERP frontends featuring:
  - Tabbed interface: **Parsed Claims & Dictionary**, **JOSE Header (`alg`, `typ`, `kid`)**, and **Raw JWT String**.
  - Interactive claim dictionary explaining the cryptographic and architectural role of each claim (`iss`, `sub`, `aud`, `azp`, `exp`, `jti`, `scope`, `roles`).
  - Copy-to-clipboard utilities for raw access tokens and decoded JSON payloads.
  - Expiry and lifespan visual indicators with precise UTC timestamps.
- Automated token claims verification suite (`scripts/test-token-claims.ts`) asserting:
  - Cryptographic header verification (`RS256` / `JWT` with valid `kid`).
  - Validation of standard OIDC claims (`iss`, `sub`, `aud`, `exp`, `iat`, `jti`).
  - Validation of Keycloak client scopes and role namespaces (`realm_access`, `resource_access`).

## Out of scope

- Production-mode token tampering simulator (Feature 22 handles error and expiry simulations).
- Keycloak token encryption at rest (JWE).

## Build loop

Build one step at a time, never the whole feature at once.

1. Plan mode lays out the step before any code.
2. The AI implements just that step.
3. It shows the diff (not full files); you read it and understand it.
4. You approve, then choose whether to commit a checkpoint or roll straight on.
   Checkpoints are optional; `/complete` makes the real feature-level commit at the end.

Never accept a step you haven't read. If a diff is too big to review, the step was too big, so split it.

## Build steps

- [x] **Step 1 - Enhanced Token & Claims Diagnostic Inspector** - Upgrade `TokenInspector.tsx` across LMS, TMS, and ERP with an expanded Claims Dictionary (`iss`, `sub`, `aud`, `azp`, `exp`, `iat`, `jti`, `scope`, `sid`, `typ`, `roles`) providing architectural descriptions, timestamps formatted in local + UTC ISO, and token copy-to-clipboard actions. *Done when:* `npm run build` succeeds and inspector renders comprehensive claim breakdowns.
- [x] **Step 2 - Decoded Header & Payload tabbed viewer** - Add tabbed inspection view to `TokenInspector.tsx` allowing developers to switch between Formatted Claims, Decoded JOSE Header (`alg`, `typ`, `kid`), and Full Raw JWT string. *Done when:* Frontends allow seamless switching between parsed claims, JWT header, and raw token views.
- [x] **Step 3 - Automated Token Claims verification suite** - Implement `scripts/test-token-claims.ts` asserting validity and presence of all required standard and Keycloak claims across LMS, TMS, and ERP tokens. *Done when:* Script runs successfully and passes 100%.
- [x] **Step 4 - Live verification & monorepo build validation** - Run `npm run typecheck`, `npm run build`, and `npm run test:token-claims` to validate claims inspector and test suite. *Done when:* Full test suite passes and monorepo builds cleanly.

## Files / areas

- `apps/lms-web/src/components/TokenInspector.tsx`
- `apps/tms-web/src/components/TokenInspector.tsx`
- `apps/erp-web/src/components/TokenInspector.tsx`
- `apps/lms-web/src/index.css`
- `apps/tms-web/src/index.css`
- `apps/erp-web/src/index.css`
- `scripts/test-token-claims.ts`
- `package.json`

## Data / contracts

### Token Claims Structure Contract
```typescript
export interface TokenClaimsSummary {
  header: {
    alg: string;
    typ: string;
    kid: string;
  };
  payload: {
    iss: string;
    sub: string;
    aud: string | string[];
    azp: string;
    exp: number;
    iat: number;
    jti: string;
    scope: string;
    session_state: string;
    preferred_username: string;
    email?: string;
    realm_access?: { roles: string[] };
    resource_access?: Record<string, { roles: string[] }>;
  };
}
```

## Testing

- Testing gate: Opt-in (Build & Typecheck verification).
- Verification steps:
  - Step 1: `npm run typecheck`.
  - Step 2: Interactive review of claims inspector tabs across frontends.
  - Step 3: `npm run test:token-claims` execution.
  - Step 4: `npm run build`.

## Notes for the AI

- Tokens issued by Keycloak contain both standard JWT claims (RFC 7519) and OIDC Core claims.
- The inspector should clearly articulate what each claim does for enterprise SSO.
