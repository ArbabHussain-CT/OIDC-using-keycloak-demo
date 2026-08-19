# Feature 23: Shared integration package

**From build-plan:** feature 23
**Status:** complete

## Goal

Create lightweight, reusable frontend and backend Keycloak integration packages (`packages/auth-client` and `packages/auth-server`) within the monorepo workspace. These packages simplify adding centralized OIDC/Keycloak SSO and JWT verification to new or existing applications without coupling independent product business logic.

## In scope

- **`packages/auth-server`**:
  - Reusable Node.js / Express authentication utilities using `jose`.
  - `createTokenVerifier({ jwksUri, issuer })` returning token verification and claims extraction functions.
  - Express middleware factory: `createAuthMiddleware(verifier)` for populating `req.user` with standard `AuthenticatedUser` claims.
  - Role guard middleware: `requireRealmRole(role)` and `requireRole(role)` for declarative endpoint protection.
  - Exported TypeScript definitions and package build tooling.
- **`packages/auth-client`**:
  - Reusable React OIDC/Keycloak integration layer.
  - `createKeycloakInstance(config)` factory for standard OIDC PKCE setup.
  - `AuthProvider` component and `useAuth()` hook providing auth state (`user`, `token`, `isAuthenticated`, `isLoading`, `hasRole`, `login`, `logout`, `refreshToken`).
  - Decoupled from app-specific themes, routes, or UI components.
  - Exported TypeScript definitions and package build tooling.
- **Monorepo Integration**:
  - Register `packages/auth-client` and `packages/auth-server` in workspace configuration (`packages/tsconfig`, root `package.json`, `turbo.json`).
- **Automated Verification**:
  - Integration test suite `scripts/test-shared-packages.ts` verifying server token verification, role enforcement, and client helper utilities.

## Out of scope

- Legacy brownfield application integration simulation (Feature 24).
- External identity federation (Microsoft Entra / Google Workspace) (Feature 35).
- Service-to-service backend credentials (Feature 36).

## Build loop

Build one step at a time, never the whole feature at once.

1. Plan mode lays out the step before any code.
2. The AI implements just that step.
3. It shows the diff (not full files); you read it and understand it.
4. You approve, then choose whether to commit a checkpoint or roll straight on.
   Checkpoints are optional; `/complete` makes the real feature-level commit at the end.

Never accept a step you haven't read. If a diff is too big to review, the step was too big, so split it.

## Build steps

- [x] **Step 1 - Shared Backend Auth Package (`packages/auth-server`)** - Scaffold `packages/auth-server` with `createTokenVerifier`, `createAuthMiddleware`, `requireRole`, and TypeScript build configuration. *Done when:* `packages/auth-server` builds with `npm run build --workspace=@corporate-sso/auth-server` and outputs `.d.ts` declarations.
- [x] **Step 2 - Shared Frontend Auth Package (`packages/auth-client`)** - Scaffold `packages/auth-client` with Keycloak instance factory, React `AuthProvider`, `useAuth` hook, and TypeScript build configuration. *Done when:* `packages/auth-client` builds with `npm run build --workspace=@corporate-sso/auth-client` and outputs valid declarations.
- [x] **Step 3 - Shared Package Test Suite & Monorepo Wiring** - Add `scripts/test-shared-packages.ts` to test token verification, mock auth context logic, and role guards; link workspace dependencies. *Done when:* `npm run test:shared-packages` runs and passes 100%.
- [x] **Step 4 - Workspace Validation & Build Verification** - Run full monorepo typecheck, build, and verify that shared packages build cleanly across all workspaces. *Done when:* `npm run typecheck` and `npm run build` succeed with zero errors.

## Files / areas

- `packages/auth-server/package.json`
- `packages/auth-server/tsconfig.json`
- `packages/auth-server/src/index.ts`
- `packages/auth-server/src/verifier.ts`
- `packages/auth-server/src/middleware.ts`
- `packages/auth-client/package.json`
- `packages/auth-client/tsconfig.json`
- `packages/auth-client/src/index.ts`
- `packages/auth-client/src/keycloak.ts`
- `packages/auth-client/src/AuthContext.tsx`
- `packages/auth-client/src/useAuth.ts`
- `packages/auth-client/src/types.ts`
- `scripts/test-shared-packages.ts`
- `package.json`

## Data / contracts

### Server Verifier Configuration Contract
```typescript
export interface TokenVerifierConfig {
  keycloakUrl?: string;
  realm?: string;
  issuer?: string;
  jwksUri?: string;
}

export interface AuthServerMiddlewareOptions {
  verifier: TokenVerifier;
}
```

### Client Auth Context Contract
```typescript
export interface AuthState {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: AuthenticatedUser | null;
  token: string | null;
  secondsRemaining: number;
}

export interface AuthActions {
  login: () => Promise<void>;
  logout: () => Promise<void>;
  hasRole: (role: string) => boolean;
  refreshToken: (minValidity?: number) => Promise<string | null>;
}
```

## Testing

- Testing gate: Opt-in (Build, Typecheck, and Script validation).
- Verification steps:
  - Step 1: `npm run build --workspace=@corporate-sso/auth-server`
  - Step 2: `npm run build --workspace=@corporate-sso/auth-client`
  - Step 3: `npx tsx scripts/test-shared-packages.ts`
  - Step 4: `npm run typecheck && npm run build`

## Notes for the AI

- Keep dependencies minimal (`jose` for backend, `keycloak-js` & `react` for frontend).
- Use proper ESM exports (`"type": "module"`, `"main"`, `"types"`, `"exports"`).
- Preserve existing application independence; these shared packages are utilities that make SSO integration trivial for existing or new apps without coupling business logic.
