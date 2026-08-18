# Feature: TMS frontend authentication

**From build-plan:** feature 10
**Status:** not started

## Goal

Integrate the Corporate TMS (Ticket Management System) React frontend (`apps/tms-web` on port `6002`) with Keycloak OIDC authentication, providing automated SSO session discovery with PKCE, authenticated user state, login/logout controls, role-based view gating (`tms-user`, `tms-admin`), and a decoded JWT inspector.

## In scope

- Installation of `keycloak-js` in `apps/tms-web`.
- Silent SSO check helper (`public/silent-check-sso.html`).
- Core authentication context (`AuthContext`, `AuthProvider`, `useAuth`) configured for realm `corporate` and client `corporate-tms`.
- Top navigation bar featuring:
  - Product switcher links (LMS :6001, TMS :6002, ERP :6003).
  - Authenticated user profile badge (name, email, role tags).
  - "Sign In with Corporate SSO" and "Sign Out" actions.
- Role-gated TMS application views:
  - Public landing page for unauthenticated visitors.
  - My Tickets & Service Requests for authenticated users (`tms-user` / `employee`).
  - Ticket Queue & SLA Dispatcher panel restricted to `tms-admin` role.
- Live token inspector displaying real-time decoded JWT claims (`sub`, `roles`, expiration countdown, and forced token refresh).

## Out of scope

- TMS backend API authentication middleware (Feature 11).
- TMS frontend-to-backend authorized API calls with Bearer token (Feature 12).
- Cross-product SSO session sharing verification (Feature 15).

## Build loop

Build one step at a time, never the whole feature at once.

1. Plan mode lays out the step before any code.
2. The AI implements just that step.
3. It shows the diff (not full files); you read it and understand it.
4. You approve, then choose whether to commit a checkpoint or roll straight on.
   Checkpoints are optional; `/complete` makes the real feature-level commit at the end.

Never accept a step you haven't read. If a diff is too big to review, the step was too big, so split it.

## Build steps

- [x] **Step 1 - Keycloak service & AuthContext provider** - Install `keycloak-js` in `apps/tms-web`, create `public/silent-check-sso.html`, and implement `src/services/keycloak.ts` and `src/context/AuthContext.tsx` with singleton initialization. *Done when:* `npm run build --filter=tms-web` passes and AuthProvider initializes without errors.
- [x] **Step 2 - Corporate Navigation & Auth header** - Build `Navbar.tsx` and `UserProfile.tsx` with SSO login/logout buttons, cross-product links, and active identity display. *Done when:* Unauthenticated visitors see "Sign In" and authenticated users see profile avatar, name, and role badges.
- [ ] **Step 3 - Role-gated dashboard & JWT inspector** - Build `Dashboard.tsx` with ticket request list, `AdminTicketManager.tsx` gated by `tms-admin`, and `TokenInspector.tsx` showing active claims. *Done when:* Standard users see ticket submission and admins see SLA queue controls; decoded token claims are inspectable.
- [ ] **Step 4 - Live browser verification & build validation** - Run `npm run typecheck` and `npm run build`, start `tms-web` on `:6002`, and verify authentication flow against Keycloak. *Done when:* `curl -I http://localhost:6002` returns HTTP 200 and build succeeds cleanly.

## Files / areas

- `apps/tms-web/package.json`
- `apps/tms-web/public/silent-check-sso.html`
- `apps/tms-web/src/services/keycloak.ts`
- `apps/tms-web/src/context/AuthContext.tsx`
- `apps/tms-web/src/components/Navbar.tsx`
- `apps/tms-web/src/components/UserProfile.tsx`
- `apps/tms-web/src/components/Dashboard.tsx`
- `apps/tms-web/src/components/AdminPanel.tsx`
- `apps/tms-web/src/components/TokenInspector.tsx`
- `apps/tms-web/src/App.tsx`
- `apps/tms-web/src/index.css`

## Data / contracts

### Keycloak Client Config
- Realm: `corporate`
- Client ID: `corporate-tms`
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
  - Step 1: `npm run typecheck --filter=tms-web`.
  - Step 2: Component rendering check.
  - Step 3: Role check assertions (`hasRole('tms-admin')`).
  - Step 4: `npm run build` and live HTTP probe on `http://localhost:6002`.

## Notes for the AI

- Use `check-sso` on load with `silentCheckSsoRedirectUri` fallback so non-logged-in users can browse public TMS service catalog before explicitly clicking "Sign In".
- Use singleton `initKeycloak()` promise pattern to guard against React StrictMode remounts.
