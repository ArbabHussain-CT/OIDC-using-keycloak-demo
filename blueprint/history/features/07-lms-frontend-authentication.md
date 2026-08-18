# Feature: LMS frontend authentication

**From build-plan:** feature 7
**Status:** complete

## Goal

Integrate the Corporate LMS React frontend (`apps/lms-web` on port `6001`) with Keycloak OIDC authentication, providing automated SSO initialization with PKCE, authenticated user state, login/logout controls, role-based view gating (`lms-user`, `lms-admin`), and a decoded JWT inspector.

## In scope

- Installation of `keycloak-js` in `apps/lms-web`.
- Core authentication context (`AuthContext`, `AuthProvider`, `useAuth`) configured for realm `corporate` and client `corporate-lms`.
- Top navigation bar featuring:
  - Product switcher links (LMS :6001, TMS :6002, ERP :6003).
  - Authenticated user profile badge (name, email, role tags).
  - "Sign In with Corporate SSO" and "Sign Out" actions.
- Role-gated LMS application views:
  - Public landing page for unauthenticated visitors.
  - Enrolled courses & learner progress for authenticated users (`lms-user` / `employee`).
  - Course administration & certification management panel restricted to `lms-admin` role.
- Live token inspector displaying real-time decoded JWT claims (`sub`, `roles`, expiration countdown).

## Out of scope

- LMS backend API authentication middleware (Feature 8).
- Frontend-to-backend authorized API calls with Bearer token (Feature 9).
- TMS & ERP frontend authentication (Features 10 & 13).

## Build loop

Build one step at a time, never the whole feature at once.

1. Plan mode lays out the step before any code.
2. The AI implements just that step.
3. It shows the diff (not full files); you read it and understand it.
4. You approve, then choose whether to commit a checkpoint or roll straight on.
   Checkpoints are optional; `/complete` makes the real feature-level commit at the end.

Never accept a step you haven't read. If a diff is too big to review, the step was too big, so split it.

## Build steps

- [x] **Step 1 - Keycloak service & AuthContext provider** - Install `keycloak-js` in `apps/lms-web` and implement `keycloak.ts` and `AuthProvider.tsx` exposing `isAuthenticated`, `user`, `token`, `login`, `logout`, and `hasRole`. *Done when:* `npm run build --filter=lms-web` passes and AuthProvider initializes without errors.
- [x] **Step 2 - Corporate Navigation & Auth header** - Build `Navbar.tsx` and `UserProfile.tsx` with SSO login/logout buttons, cross-product links, and active identity display. *Done when:* Unauthenticated visitors see "Sign In" and authenticated users see profile avatar, name, and role badges.
- [x] **Step 3 - Role-gated dashboard & JWT inspector** - Build `Dashboard.tsx` with course list, `AdminCourseManager.tsx` gated by `lms-admin`, and `TokenInspector.tsx` showing active claims. *Done when:* Alice sees learner dashboard and Bob sees admin controls; decoded token claims are inspectable.
- [x] **Step 4 - Live browser verification & build validation** - Run `npm run typecheck` and `npm run build`, start `lms-web` on `:6001`, and verify authentication flow against Keycloak. *Done when:* `curl -I http://localhost:6001` returns HTTP 200 and build succeeds cleanly.

## Files / areas

- `apps/lms-web/package.json`
- `apps/lms-web/public/silent-check-sso.html`
- `apps/lms-web/src/services/keycloak.ts`
- `apps/lms-web/src/context/AuthContext.tsx`
- `apps/lms-web/src/components/Navbar.tsx`
- `apps/lms-web/src/components/UserProfile.tsx`
- `apps/lms-web/src/components/Dashboard.tsx`
- `apps/lms-web/src/components/AdminPanel.tsx`
- `apps/lms-web/src/components/TokenInspector.tsx`
- `apps/lms-web/src/App.tsx`
- `apps/lms-web/src/index.css`
- `infra/keycloak/corporate-realm.json`

## Data / contracts

### Keycloak Client Config
- Realm: `corporate`
- Client ID: `corporate-lms`
- URL: `http://localhost:6080`
- PKCE Method: `S256`
- Flow: Standard Authorization Code Flow

### User State Model
```typescript
export interface AuthUser {
  id: string;
  username: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  roles: string[];
}
```

## Testing

- Testing gate: Opt-in (Build & Typecheck verification).
- Verification steps:
  - Step 1: `npm run typecheck --filter=lms-web`.
  - Step 2: Component rendering check.
  - Step 3: Role check assertions (`hasRole('lms-admin')`).
  - Step 4: `npm run build` and live HTTP probe on `http://localhost:6001`.

## Notes for the AI

- Use `check-sso` on load with `silentCheckSsoRedirectUri` fallback or standard `check-sso` so non-logged-in users can browse public LMS catalog before explicitly clicking "Sign In".
- Keep styling clean, modern, and accessible without external CSS frameworks, using responsive Vanilla CSS variables.
