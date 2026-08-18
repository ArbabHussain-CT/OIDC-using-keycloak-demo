# Feature 20: User identity mapping

**From build-plan:** feature 20
**Status:** complete

## Goal

Demonstrate how each independent backend (LMS, TMS, and ERP) identifies the same centralized Keycloak user through standard OIDC claims (`sub` UUID, `preferred_username`, `email`) and correlates that identity into product-specific data records (course enrollments, tickets, and requisitions) without storing passwords or maintaining independent local user tables.

## In scope

- Backend user profile routes (`GET /api/user/profile`) across LMS (:6011), TMS (:6012), and ERP (:6013) returning the authenticated user's correlated domain records keyed by the Keycloak subject identifier (`sub`).
- Frontend User Identity Mapping Inspector component (`IdentityMappingView.tsx`) across LMS (:6001), TMS (:6002), and ERP (:6003) displaying side-by-side identity correlation between Keycloak IdP and the three product services.
- Automated end-to-end identity correlation test suite (`scripts/test-user-identity-mapping.ts`) asserting:
  - Token issuance for `alice` and `bob` across `corporate-lms`, `corporate-tms`, and `corporate-erp`.
  - Consistency of the Keycloak `sub` UUID across all 3 backend APIs.
  - Correlation of user-specific resources (LMS enrollments, TMS tickets, ERP requisitions) using the shared `sub` / `username`.

## Out of scope

- Direct database federation with external LDAP or Active Directory (Keycloak handles the IdP layer).
- Token and claims diagnostic inspector enhancements (Feature 21).

## Build loop

Build one step at a time, never the whole feature at once.

1. Plan mode lays out the step before any code.
2. The AI implements just that step.
3. It shows the diff (not full files); you read it and understand it.
4. You approve, then choose whether to commit a checkpoint or roll straight on.
   Checkpoints are optional; `/complete` makes the real feature-level commit at the end.

Never accept a step you haven't read. If a diff is too big to review, the step was too big, so split it.

## Build steps

- [x] **Step 1 - Backend user identity profile endpoints** - Implement `GET /api/user/profile` in `lms-api`, `tms-api`, and `erp-api` returning domain-specific entity mappings tied to `req.user.id` (`sub`). *Done when:* `npm run build` succeeds and each backend exposes consistent user profile data.
- [x] **Step 2 - Frontend User Identity Mapping inspection view** - Create `IdentityMappingView.tsx` integrated into LMS, TMS, and ERP dashboards showing how Keycloak claims (`sub`, `username`, `email`, `roles`) map directly to local backend records across all three products. *Done when:* All 3 frontends render identity mapping inspector cleanly.
- [x] **Step 3 - Automated Identity Mapping test suite** - Implement `scripts/test-user-identity-mapping.ts` verifying that issuing tokens for `alice` and `bob` resolves their exact same Keycloak UUID `sub` and links their corresponding domain records on LMS, TMS, and ERP. *Done when:* Script runs successfully and passes 100%.
- [x] **Step 4 - Live verification & monorepo build validation** - Run `npm run typecheck`, `npm run build`, and `npm run test:identity-mapping` to validate identity mapping consistency. *Done when:* Full test suite passes and monorepo builds cleanly.

## Files / areas

- `apps/lms-api/src/routes/user.ts`
- `apps/lms-api/src/index.ts`
- `apps/tms-api/src/routes/user.ts`
- `apps/tms-api/src/index.ts`
- `apps/erp-api/src/routes/user.ts`
- `apps/erp-api/src/index.ts`
- `apps/lms-web/src/components/IdentityMappingView.tsx`
- `apps/tms-web/src/components/IdentityMappingView.tsx`
- `apps/erp-web/src/components/IdentityMappingView.tsx`
- `apps/lms-web/src/components/Dashboard.tsx`
- `apps/tms-web/src/components/Dashboard.tsx`
- `apps/erp-web/src/components/Dashboard.tsx`
- `scripts/test-user-identity-mapping.ts`
- `package.json`

## Data / contracts

### Identity Profile Contract
```typescript
export interface UserIdentityProfileResponse {
  keycloakIdentity: {
    sub: string;
    username: string;
    email?: string;
    roles: string[];
  };
  productDomain: {
    serviceName: 'LMS' | 'TMS' | 'ERP';
    mappedRecordsCount: number;
    summary: string;
  };
}
```

## Testing

- Testing gate: Opt-in (Build & Typecheck verification).
- Verification steps:
  - Step 1: `npm run typecheck`.
  - Step 2: Verification of identity mapping inspection UI.
  - Step 3: `npm run test:identity-mapping` execution.
  - Step 4: `npm run build`.

## Notes for the AI

- Keycloak `sub` is the persistent UUID across all tokens issued for a given user.
- Backends extract `req.user.id` (`sub`) and query their in-memory data structures without needing separate authentication tables.
