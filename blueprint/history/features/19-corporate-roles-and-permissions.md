# Feature 19: Corporate roles and permissions

**From build-plan:** feature 19
**Status:** complete

## Goal

Demonstrate the hierarchy and differentiation between global corporate realm roles (`employee`, `manager`) and product-specific permissions (`lms-admin`, `tms-admin`, `erp-admin`, `lms-user`, `tms-user`, `erp-user`) across LMS (:6001), TMS (:6002), and ERP (:6003), proving granular role-based access control (RBAC) across independent frontends and backends.

## In scope

- Role Matrix visualization component (`RoleMatrix.tsx`) across LMS, TMS, and ERP frontends displaying global corporate roles (`employee`, `manager`) and product-specific access permissions.
- Dashboard role summary badges and manager-tier contextual indicators.
- Automated multi-persona RBAC verification test suite (`scripts/test-roles-permissions.ts`) asserting:
  - User `alice`: Access to LMS, TMS, ERP with `manager` + `employee` status; standard user operations in all three; admin actions forbidden (403).
  - User `bob`: `lms-admin` authorized for course publishing on LMS API (:6011); standard TMS access; forbidden on ERP ledger (:6013).
  - User `charlie`: `erp-admin` authorized for General Ledger posting on ERP API (:6013); forbidden on LMS admin endpoints (:6011).

## Out of scope

- Dynamic role assignment via frontend admin UI (roles are managed in Keycloak IdP).
- User identity mapping to external database foreign keys (Feature 20).

## Build loop

Build one step at a time, never the whole feature at once.

1. Plan mode lays out the step before any code.
2. The AI implements just that step.
3. It shows the diff (not full files); you read it and understand it.
4. You approve, then choose whether to commit a checkpoint or roll straight on.
   Checkpoints are optional; `/complete` makes the real feature-level commit at the end.

Never accept a step you haven't read. If a diff is too big to review, the step was too big, so split it.

## Build steps

- [x] **Step 1 - Corporate Role Matrix component & dashboard integration** - Create `RoleMatrix.tsx` and integrate it into LMS, TMS, and ERP dashboards to display the matrix of corporate realm roles vs product-specific capabilities. *Done when:* `npm run build` succeeds and role matrix displays correctly on all frontends.
- [x] **Step 2 - Persona badges & Manager level indicators** - Update `Navbar.tsx` and `Dashboard.tsx` across all three frontends to highlight `Manager` tier badges alongside product roles. *Done when:* User profile renders corporate manager badge when present in token roles.
- [x] **Step 3 - Automated multi-user corporate RBAC test suite** - Implement `scripts/test-roles-permissions.ts` testing Alice, Bob, and Charlie against LMS, TMS, and ERP APIs (verifying 200 OK vs 403 Forbidden). *Done when:* Script runs successfully and validates granular RBAC across all 3 backends.
- [x] **Step 4 - Live verification & monorepo build validation** - Run `npm run typecheck`, `npm run build`, and `npm run test:roles-permissions` to validate full corporate role matrices. *Done when:* Full test suite passes and monorepo builds cleanly.

## Files / areas

- `apps/lms-web/src/components/RoleMatrix.tsx`
- `apps/tms-web/src/components/RoleMatrix.tsx`
- `apps/erp-web/src/components/RoleMatrix.tsx`
- `apps/lms-web/src/components/UserProfile.tsx`
- `apps/tms-web/src/components/UserProfile.tsx`
- `apps/erp-web/src/components/UserProfile.tsx`
- `apps/lms-web/src/components/Dashboard.tsx`
- `apps/tms-web/src/components/Dashboard.tsx`
- `apps/erp-web/src/components/Dashboard.tsx`
- `scripts/test-roles-permissions.ts`
- `package.json`

## Data / contracts

### Persona & Role Mapping Contract
```typescript
export interface UserPersonaProfile {
  username: string;
  corporateRoles: ('employee' | 'manager')[];
  productRoles: {
    lms: ('lms-user' | 'lms-admin')[];
    tms: ('tms-user' | 'tms-admin')[];
    erp: ('erp-user' | 'erp-admin')[];
  };
}
```

## Testing

- Testing gate: Opt-in (Build & Typecheck verification).
- Verification steps:
  - Step 1: `npm run typecheck`.
  - Step 2: Inspection of role matrix display for Alice, Bob, and Charlie.
  - Step 3: `npm run test:roles-permissions` execution.
  - Step 4: `npm run build`.

## Notes for the AI

- Alice is a manager across all products with standard privileges.
- Bob is an LMS administrator.
- Charlie is an ERP administrator.
