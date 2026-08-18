# Feature: LMS backend authentication

**From build-plan:** feature 8
**Status:** complete

## Goal

Configure the independent LMS Node.js API (`apps/lms-api` on port `6011`) to validate Keycloak OIDC access tokens statelessly against the realm JWKS endpoint without owning user storage or local login mechanisms.

## In scope

- Installation of `jose` in `apps/lms-api` for remote JWKS signature and claim verification.
- Implementation of JWKS token verification service (`src/auth/jwt.ts`) targeting Keycloak realm `corporate` (`http://localhost:6080/realms/corporate/protocol/openid-connect/certs`).
- Authentication middleware (`requireAuth`) extracting the Bearer token, verifying signature, issuer (`http://localhost:6080/realms/corporate`), and expiration, and attaching `req.user`.
- Role-based authorization middleware (`requireRole(role)`) checking realm roles (e.g. `lms-admin`).
- Express API endpoints:
  - `GET /health` - Public health check.
  - `GET /api/me` - Authenticated user identity from token claims (`sub`, `username`, `email`, `roles`).
  - `GET /api/courses` - Authenticated learner course catalog.
  - `POST /api/courses` - Role-restricted course creation requiring `lms-admin`.
- Error handling returning standardized JSON error payloads (`401 Unauthorized` for missing/invalid/expired token, `403 Forbidden` for missing roles).

## Out of scope

- Frontend authorized fetch integration (Feature 9).
- Database persistence (courses stored in in-memory collection for demonstration).
- TMS / ERP backend authentication (Features 11 & 14).

## Build loop

Build one step at a time, never the whole feature at once.

1. Plan mode lays out the step before any code.
2. The AI implements just that step.
3. It shows the diff (not full files); you read it and understand it.
4. You approve, then choose whether to commit a checkpoint or roll straight on.
   Checkpoints are optional; `/complete` makes the real feature-level commit at the end.

Never accept a step you haven't read. If a diff is too big to review, the step was too big, so split it.

## Build steps

- [x] **Step 1 - JWKS verification service** - Install `jose` in `apps/lms-api` and implement `src/auth/jwt.ts` configured with the Keycloak `corporate` realm JWKS endpoint and issuer validation. *Done when:* `npm run build --filter=lms-api` passes and JWKS client initializes.
- [x] **Step 2 - Auth & Role middlewares** - Implement `requireAuth` and `requireRole` in `src/auth/middleware.ts` attaching authenticated user context to `Express.Request`. *Done when:* Middleware returns 401 on missing Authorization header and 403 on insufficient role.
- [x] **Step 3 - Protected course & profile routes** - Mount `/api/me`, `/api/courses` (authenticated), and `POST /api/courses` (admin-gated) in `src/index.ts`. *Done when:* Routes are registered and typecheck passes cleanly.
- [x] **Step 4 - Live verification with Keycloak tokens** - Request tokens for Alice and Bob from Keycloak via direct grants and probe `/api/me`, `GET /api/courses`, and `POST /api/courses` to prove 401, 200, and 403 enforcement. *Done when:* HTTP status codes and responses match expected authentication/authorization rules.

## Files / areas

- `apps/lms-api/package.json`
- `apps/lms-api/src/auth/jwt.ts`
- `apps/lms-api/src/auth/middleware.ts`
- `apps/lms-api/src/routes/courses.ts`
- `apps/lms-api/src/index.ts`
- `scripts/test-lms-api.ts`
- `package.json`

## Data / contracts

### Authenticated Request User Context
```typescript
export interface AuthenticatedUser {
  id: string;
  username: string;
  email?: string;
  roles: string[];
}
```

### JWKS Configuration
- Keycloak Issuer: `http://localhost:6080/realms/corporate`
- JWKS URI: `http://localhost:6080/realms/corporate/protocol/openid-connect/certs`

## Testing

- Testing gate: Opt-in.
- Step verification:
  - Step 1: `npm run typecheck --filter=lms-api`.
  - Step 2: Test missing token returns HTTP 401 `{ error: 'Unauthorized', message: '...' }`.
  - Step 3: `npm run build`.
  - Step 4: `curl` verification using Alice token (`lms-user`) and Bob token (`lms-admin`) via `npm run test:lms-api`.

## Notes for the AI

- Use `jose` (`createRemoteJWKSet` and `jwtVerify`) which is native ESM, zero-dependency, and high performance.
- Extract roles from token claim `realm_access.roles`.
