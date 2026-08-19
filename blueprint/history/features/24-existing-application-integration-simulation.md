# Feature 24: Existing-application integration simulation

**From build-plan:** feature 24
**Status:** complete

## Goal

Demonstrate how an existing independent LMS, TMS, or ERP application (both frontend and backend) can adopt centralized Keycloak Single Sign-On with minimal code modifications (< 15-20 lines of changes) and zero database schema mergers.

## In scope

- **Interactive SSO Integration Simulator Component (`IntegrationSimulator.tsx`)**:
  - Code diff viewer showcasing **Before (Legacy Local Auth)** vs **After (Keycloak SSO)** for:
    - Frontend App Entry / Provider (`main.tsx` / `App.tsx`)
    - Frontend API Client (`api.ts` Bearer token injection)
    - Backend Express Middleware (`app.use(authMiddleware)`)
    - User Database Schema (Zero schema changes, mapping via `sub` / `username`)
  - Interactive "Legacy vs SSO" execution simulator allowing developers to test and compare legacy token payloads vs Keycloak OIDC tokens in real time.
- **Frontend Integration**:
  - Mount `IntegrationSimulator.tsx` across LMS (:6001), TMS (:6002), and ERP (:6003) dashboards with a dedicated tab/drawer.
- **Automated Verification**:
  - Add `scripts/test-integration-simulation.ts` verifying that legacy route handlers process identity seamlessly whether populated by legacy session or `@corporate-sso/auth-server` middleware.
- **Monorepo Build & Typecheck**:
  - Add `"test:integration-simulation"` script to root `package.json` and verify monorepo build.

## Out of scope

- Static integration markdown documentation guides (Feature 25).
- Enterprise architecture diagrams (Feature 26).
- End-to-end full demo script (Feature 27).

## Build loop

Build one step at a time, never the whole feature at once.

1. Plan mode lays out the step before any code.
2. The AI implements just that step.
3. It shows the diff (not full files); you read it and understand it.
4. You approve, then choose whether to commit a checkpoint or roll straight on.
   Checkpoints are optional; `/complete` makes the real feature-level commit at the end.

Never accept a step you haven't read. If a diff is too big to review, the step was too big, so split it.

## Build steps

- [x] **Step 1 - SSO Integration Simulator Component (`IntegrationSimulator.tsx`)** - Create `IntegrationSimulator.tsx` with interactive Before/After code diffs (Frontend Provider, API Client, Backend Middleware, Database Schema) and live comparison engine. *Done when:* Component builds cleanly with syntax highlighting and interactive tab switching.
- [x] **Step 2 - Mount Simulator on LMS, TMS, and ERP Dashboards** - Wire `IntegrationSimulator` into `apps/lms-web`, `apps/tms-web`, and `apps/erp-web` dashboard navigation tabs. *Done when:* Developers can view the integration simulator across all three running applications.
- [x] **Step 3 - Automated Integration Simulation Test Suite** - Implement `scripts/test-integration-simulation.ts` validating legacy vs Keycloak identity compatibility on mock route handlers. *Done when:* `npm run test:integration-simulation` runs and passes 100%.
- [x] **Step 4 - Live Verification & Monorepo Build Validation** - Run full monorepo typecheck, build, and automated verification suite. *Done when:* `npm run typecheck`, `npm run build`, and `npm run test:integration-simulation` pass with zero errors.

## Files / areas

- `apps/lms-web/src/components/IntegrationSimulator.tsx`
- `apps/tms-web/src/components/IntegrationSimulator.tsx`
- `apps/erp-web/src/components/IntegrationSimulator.tsx`
- `apps/lms-web/src/components/Dashboard.tsx`
- `apps/tms-web/src/components/Dashboard.tsx`
- `apps/erp-web/src/components/Dashboard.tsx`
- `scripts/test-integration-simulation.ts`
- `package.json`

## Data / contracts

### Integration Step Comparison Model
```typescript
export interface IntegrationComparison {
  category: 'FRONTEND_INIT' | 'FRONTEND_API_CLIENT' | 'BACKEND_MIDDLEWARE' | 'DATABASE_SCHEMA';
  title: string;
  linesChanged: number;
  legacySnippet: string;
  ssoCode: string;
  explanation: string;
}
```

## Testing

- Testing gate: Opt-in (Build, Typecheck, and Script validation).
- Verification steps:
  - Step 1: `npm run typecheck`
  - Step 2: Visual review on `http://localhost:6001`, `http://localhost:6002`, `http://localhost:6003`
  - Step 3: `npm run test:integration-simulation`
  - Step 4: `npm run build`

## Notes for the AI

- Highlight the simplicity of adoption: < 20 lines of code change per application.
- Ensure the UI matches the blue/emerald/indigo aesthetic of each respective product.
