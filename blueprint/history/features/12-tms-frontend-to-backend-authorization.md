# Feature: TMS frontend-to-backend authorization

**From build-plan:** feature 12
**Status:** complete

## Goal

Connect the Corporate TMS React frontend (`apps/tms-web` on port `6002`) to the Corporate TMS Node.js API (`apps/tms-api` on port `6012`) using Keycloak access tokens, executing authenticated ticket retrieval, ticket submission, and role-authorized SLA dispatching with live request/response inspection.

## In scope

- Implementation of an authorized HTTP client (`apps/tms-web/src/services/api.ts`) that automatically attaches `Authorization: Bearer <token>` and refreshes expired tokens.
- Integration of `Dashboard.tsx` with `GET http://localhost:6012/api/tickets` and `POST http://localhost:6012/api/tickets` to fetch and submit live service requests.
- Integration of `AdminPanel.tsx` with `PATCH http://localhost:6012/api/tickets/:id/dispatch` allowing `tms-admin` users to assign technicians and update SLA status in real-time.
- Interactive forbidden action testing and error handling for `401 Unauthorized` and `403 Forbidden` responses.
- Live API Network Activity Inspector in `apps/tms-web` displaying the most recent HTTP request headers (Bearer token) and response payloads.

## Out of scope

- ERP frontend-to-backend authorization (Feature 15).
- Database persistence for tickets.

## Build loop

Build one step at a time, never the whole feature at once.

1. Plan mode lays out the step before any code.
2. The AI implements just that step.
3. It shows the diff (not full files); you read it and understand it.
4. You approve, then choose whether to commit a checkpoint or roll straight on.
   Checkpoints are optional; `/complete` makes the real feature-level commit at the end.

Never accept a step you haven't read. If a diff is too big to review, the step was too big, so split it.

## Build steps

- [x] **Step 1 - Authorized API client service** - Implement `apps/tms-web/src/services/api.ts` with Bearer token injection, token refresh handling, and typed methods (`fetchTickets`, `createTicket`, `dispatchTicket`, `fetchHealth`). *Done when:* `npm run build --filter=tms-web` passes and API client methods typecheck.
- [x] **Step 2 - Live service requests & creation in Dashboard** - Wire `Dashboard.tsx` to `fetchTickets()` and `createTicket()` with API status badge and loading states. *Done when:* Dashboard renders live tickets fetched directly from `tms-api` on port 6012.
- [x] **Step 3 - Role-authorized ticket dispatching in AdminPanel** - Wire `AdminPanel.tsx` to `dispatchTicket()` so `tms-admin` users update ticket assignments on `tms-api` with instant list refresh and 403 error feedback for unauthorized attempts. *Done when:* Admins dispatch incidents successfully; unauthorized attempts display 403 error message.
- [x] **Step 4 - Live API activity inspector & build validation** - Add `ApiActivityLog.tsx` to visualize outgoing Bearer token requests and incoming API responses; verify clean build and live flow. *Done when:* Live requests from `tms-web` to `tms-api` succeed with 200/201/403 and build passes cleanly.

## Files / areas

- `apps/tms-web/src/services/api.ts`
- `apps/tms-web/src/components/Dashboard.tsx`
- `apps/tms-web/src/components/AdminPanel.tsx`
- `apps/tms-web/src/components/ApiActivityLog.tsx`
- `apps/tms-web/src/index.css`

## Data / contracts

### Ticket Data Contract
```typescript
export interface Ticket {
  id: string;
  title: string;
  category: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  requester: string;
  requesterId?: string;
  assignedTo: string;
  createdAt: string;
  updatedAt?: string;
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
  - Step 1: `npm run typecheck --filter=tms-web`.
  - Step 2: Live `GET /api/tickets` returns HTTP 200 when authenticated.
  - Step 3: Admin `PATCH /api/tickets/:id/dispatch` returns HTTP 200; Non-admin returns HTTP 403.
  - Step 4: `npm run build` passes across all monorepo packages.

## Notes for the AI

- Always ensure the API client checks token validity via `keycloak.updateToken(10)` or `refreshToken()` before dispatching network requests.
- Use `http://localhost:6012` as the `TMS_API` base URL.
