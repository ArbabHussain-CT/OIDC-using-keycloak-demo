# Feature: LMS frontend-to-backend authorization

**From build-plan:** feature 9
**Status:** not started

## Goal

Connect the Corporate LMS React frontend (`apps/lms-web` on port `6001`) to the Corporate LMS Node.js API (`apps/lms-api` on port `6011`) using Keycloak access tokens, executing authenticated API requests and role-authorized course publishing with live request/response inspection.

## In scope

- Implementation of an authorized HTTP client (`apps/lms-web/src/services/api.ts`) that automatically attaches `Authorization: Bearer <token>` and refreshes expired tokens.
- Integration of `Dashboard.tsx` with `GET http://localhost:6011/api/courses` to fetch and display live courses and backend connection health.
- Integration of `AdminPanel.tsx` with `POST http://localhost:6011/api/courses` allowing users with `lms-admin` (`bob`) to create courses in real-time on `lms-api`.
- Graceful error handling for `401 Unauthorized` and `403 Forbidden` with informative UI badges.
- Live API Network Activity Inspector in `apps/lms-web` displaying the most recent HTTP request headers (Bearer token) and response payloads.

## Out of scope

- TMS frontend-to-backend authorization (Feature 12).
- ERP frontend-to-backend authorization (Feature 15).
- Database persistence for courses.

## Build loop

Build one step at a time, never the whole feature at once.

1. Plan mode lays out the step before any code.
2. The AI implements just that step.
3. It shows the diff (not full files); you read it and understand it.
4. You approve, then choose whether to commit a checkpoint or roll straight on.
   Checkpoints are optional; `/complete` makes the real feature-level commit at the end.

Never accept a step you haven't read. If a diff is too big to review, the step was too big, so split it.

## Build steps

- [x] **Step 1 - Authorized API client service** - Implement `apps/lms-web/src/services/api.ts` with Bearer token injection, token refresh handling, and typed methods (`fetchCourses`, `createCourse`, `fetchMe`). *Done when:* `npm run build --filter=lms-web` passes and API client methods typecheck.
- [ ] **Step 2 - Live course catalog in Dashboard** - Wire `Dashboard.tsx` to `fetchCourses()` and display live courses with API status badge and loading states. *Done when:* Dashboard renders courses fetched directly from `lms-api` on port 6011.
- [ ] **Step 3 - Role-authorized course creation in AdminPanel** - Wire `AdminPanel.tsx` to `createCourse()` so `lms-admin` users publish courses to `lms-api` with instant list refresh and 403 error feedback for unauthorized attempts. *Done when:* Bob publishes courses successfully and UI displays created courses; unauthorized attempts display 403 error message.
- [ ] **Step 4 - Live API activity inspector & build validation** - Add `ApiActivityLog.tsx` to visualize outgoing Bearer token requests and incoming API responses; verify clean build and live flow. *Done when:* Live requests from `lms-web` to `lms-api` succeed with 200/201 and build passes cleanly.

## Files / areas

- `apps/lms-web/src/services/api.ts`
- `apps/lms-web/src/components/Dashboard.tsx`
- `apps/lms-web/src/components/AdminPanel.tsx`
- `apps/lms-web/src/components/ApiActivityLog.tsx`
- `apps/lms-web/src/index.css`

## Data / contracts

### Course Data Contract
```typescript
export interface Course {
  id: string;
  title: string;
  category: string;
  duration: string;
  studentsCount: number;
  createdBy?: string;
  createdAt?: string;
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
  - Step 1: `npm run typecheck --filter=lms-web`.
  - Step 2: Live `GET /api/courses` returns HTTP 200 when authenticated.
  - Step 3: Bob `POST /api/courses` returns HTTP 201; Alice returns HTTP 403.
  - Step 4: `npm run build` passes across all monorepo packages.

## Notes for the AI

- Always ensure the API client checks token validity via `keycloak.updateToken(10)` or `refreshToken()` before dispatching network requests.
- Use `http://localhost:6011` as the `LMS_API` base URL.
