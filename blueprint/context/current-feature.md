# Feature: ERP frontend authentication

**From build-plan:** feature 13
**Status:** not started

## Goal

Integrate the Corporate ERP (Enterprise Resource Planning) React frontend (`apps/erp-web` on port `6003`) with Keycloak OIDC authentication, providing automated SSO session discovery with PKCE, authenticated user state, login/logout controls, role-based view gating (`erp-user`, `erp-admin`), and a decoded JWT inspector.

## In scope

- Installation of `keycloak-js` in `apps/erp-web`.
- Silent SSO check helper (`public/silent-check-sso.html`).
- Core authentication context (`AuthContext`, `AuthProvider`, `useAuth`) configured for realm `corporate` and client `corporate-erp`.
- Top navigation bar featuring:
  - Product switcher links (LMS :6001, TMS :6002, ERP :6003).
  - Authenticated user profile badge (name, email, role tags).
  - "Sign In with Corporate SSO" and "Sign Out" actions.
- Role-gated ERP application views:
  - Public landing page for unauthenticated visitors.
  - Expense & Purchase Requisitions for authenticated employees (`erp-user` / `employee`).
  - Financial Ledger & Budget Approval panel restricted to `erp-admin` role.
- Live token inspector displaying real-time decoded JWT claims (`sub`, `roles`, expiration countdown, and forced token refresh).

## Out of scope

- ERP backend API authentication middleware (Feature 14).
- ERP frontend-to-backend authorized API calls with Bearer token (Feature 15).
- Cross-product SSO session sharing verification (Feature 16).

## Build loop

Build one step at a time, never the whole feature at once.

1. Plan mode lays out the step before any code.
2. The AI implements just that step.
3. It shows the diff (not full files); you read it and understand it.
4. You approve, then choose whether to commit a checkpoint or roll straight on.
   Checkpoints are optional; `/complete` makes the real feature-level commit at the end.

Never accept a step you haven't read. If a diff is too big to review, the step was too big, so split it.

## Build steps

- [x] **Step 1 - Keycloak service & AuthContext provider** - Install `keycloak-js` in `apps/erp-web`, create `public/silent-check-sso.html`, and implement `src/services/keycloak.ts` and `src/context/AuthContext.tsx` with singleton initialization. *Done when:* `npm run build --filter=erp-web` passes and AuthProvider initializes without errors.
- [x] **Step 2 - Corporate Navigation & Auth header** - Build `Navbar.tsx` and `UserProfile.tsx` with SSO login/logout buttons, cross-product links, and active identity display. *Done when:* Unauthenticated visitors see "Sign In" and authenticated users see profile avatar, name, and role badges.
- [ ] **Step 3 - Role-gated dashboard & JWT inspector** - Build `Dashboard.tsx` with expense/purchase list, `AdminPanel.tsx` gated by `erp-admin`, and `TokenInspector.tsx` showing active claims. *Done when:* Standard users see expense reports and financial admins see ledger controls; decoded token claims are inspectable.
- [ ] **Step 4 - Live browser verification & build validation** - Run `npm run typecheck` and `npm run build`, start `erp-web` on `:6003`, and verify authentication flow against Keycloak. *Done when:* `curl -I http://localhost:6003` returns HTTP 200 and build succeeds cleanly.

## Files / areas

- `apps/erp-web/package.json`
- `apps/erp-web/public/silent-check-sso.html`
- `apps/erp-web/src/services/keycloak.ts`
- `apps/erp-web/src/context/AuthContext.tsx`
- `apps/erp-web/src/components/Navbar.tsx`
- `apps/erp-web/src/components/UserProfile.tsx`
- `apps/erp-web/src/components/Dashboard.tsx`
- `apps/erp-web/src/components/AdminPanel.tsx`
- `apps/erp-web/src/components/TokenInspector.tsx`
- `apps/erp-web/src/App.tsx`
- `apps/erp-web/src/index.css`

## Data / contracts

### Keycloak Client Config
- Realm: `corporate`
- Client ID: `corporate-erp`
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
  - Step 1: `npm run typecheck --filter=erp-web`.
  - Step 2: Component rendering check.
  - Step 3: Role check assertions (`hasRole('erp-admin')`).
  - Step 4: `npm run build` and live HTTP probe on `http://localhost:6003`.

## Notes for the AI

- Use `check-sso` on load with `silentCheckSsoRedirectUri` fallback so non-logged-in users can browse public ERP portal before explicitly clicking "Sign In".
- Use singleton `initKeycloak()` promise pattern to guard against React StrictMode remounts.
