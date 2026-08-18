# Feature 15: ERP frontend-to-backend authorization

**From build-plan:** feature 15
**Status:** complete

## Goal

Connect the Corporate ERP React frontend (`apps/erp-web` on port `6003`) to the Corporate ERP Node.js API (`apps/erp-api` on port `6013`) using Keycloak access tokens, executing authenticated requisition management, role-authorized General Ledger posting, and real-time API activity inspection.

## In scope

- Implementation of an authorized HTTP client (`apps/erp-web/src/services/api.ts`) that automatically attaches `Authorization: Bearer <token>`, refreshes expiring tokens, and broadcasts activity events to an inspector.
- Integration of `Dashboard.tsx` with `GET http://localhost:6013/api/requisitions` and `POST http://localhost:6013/api/requisitions` to fetch and submit live purchase requisitions.
- Integration of `AdminPanel.tsx` with `GET http://localhost:6013/api/ledger` and `POST http://localhost:6013/api/ledger` allowing users with `erp-admin` (`charlie`) to audit and post fiscal transactions to `erp-api` in real-time.
- Interactive unauthorized action testing and error handling for `401 Unauthorized` and `403 Forbidden` responses.
- Live API Network Activity Inspector (`ApiActivityLog.tsx`) in `apps/erp-web` displaying the most recent HTTP request headers (Bearer token) and response payloads.

## Out of scope

- Cross-application SSO session sharing validation (Feature 16).
- Independent application session comparison (Feature 17).
- Centralized logout across all three frontends (Feature 18).

## Build loop

Build one step at a time, never the whole feature at once.

1. Plan mode lays out the step before any code.
2. The AI implements just that step.
3. It shows the diff (not full files); you read it and understand it.
4. You approve, then choose whether to commit a checkpoint or roll straight on.
   Checkpoints are optional; `/complete` makes the real feature-level commit at the end.

Never accept a step you haven't read. If a diff is too big to review, the step was too big, so split it.

## Build steps

- [x] **Step 1 - Authorized API client service** - Implement `apps/erp-web/src/services/api.ts` with Bearer token injection, token refresh handling, activity logging listener, and typed methods (`fetchRequisitions`, `createRequisition`, `fetchLedger`, `postLedgerEntry`, `fetchHealth`). *Done when:* `npm run build --filter=erp-web` passes and API client methods typecheck cleanly.
- [x] **Step 2 - Live requisitions list & creation in Dashboard** - Wire `Dashboard.tsx` to `fetchRequisitions()` and `createRequisition()` with API status badge, loading states, and submission form. *Done when:* Dashboard renders and creates purchase requisitions directly via `erp-api` on port 6013.
- [x] **Step 3 - Live role-authorized General Ledger in AdminPanel** - Wire `AdminPanel.tsx` to `fetchLedger()` and `postLedgerEntry()`, adding a test forbidden action button demonstrating 403 enforcement for non-admins. *Done when:* Charlie successfully views/posts ledger entries, while unauthorized attempts display clear 403 Forbidden diagnostic feedback.
- [x] **Step 4 - Live API activity inspector & build validation** - Add `ApiActivityLog.tsx` to visualize outgoing Bearer token requests, response payloads, and status codes; verify clean build and live flow. *Done when:* Live requests from `erp-web` to `erp-api` succeed with 200/201/403 and monorepo build passes cleanly.

## Files / areas

- `apps/erp-web/src/services/api.ts`
- `apps/erp-web/src/components/Dashboard.tsx`
- `apps/erp-web/src/components/AdminPanel.tsx`
- `apps/erp-web/src/components/ApiActivityLog.tsx`
- `apps/erp-web/src/App.tsx`
- `apps/erp-web/src/index.css`

## Data / contracts

### Requisition Data Contract
```typescript
export interface Requisition {
  id: string;
  poNumber: string;
  title: string;
  department: string;
  amount: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  vendor: string;
  requester: string;
  requesterId?: string;
  createdAt: string;
}
```

### Ledger Entry Data Contract
```typescript
export interface LedgerEntry {
  id: string;
  account: string;
  description: string;
  amount: number;
  type: 'CREDIT' | 'DEBIT';
  department: string;
  approvedBy: string;
  postedAt: string;
}
```

### API Activity Entry
```typescript
export interface ApiActivityEntry {
  id: string;
  timestamp: string;
  method: string;
  url: string;
  status: number;
  hasAuthHeader: boolean;
  requestBody?: unknown;
  responseBody?: unknown;
}
```

## Testing

- Testing gate: Opt-in (Build & Typecheck verification).
- Verification steps:
  - Step 1: `npm run typecheck --filter=erp-web`.
  - Step 2: Live `GET /api/requisitions` returns HTTP 200 when authenticated.
  - Step 3: Charlie `POST /api/ledger` returns HTTP 201; Alice returns HTTP 403.
  - Step 4: `npm run build` passes across all monorepo packages.

## Notes for the AI

- Always ensure the API client checks token validity via `keycloak.updateToken(10)` or `refreshToken()` before dispatching network requests.
- Use `http://localhost:6013` as the `ERP_API` base URL.
- Match styling with Slate/Indigo ERP theme and the established layout patterns in LMS and TMS.
