# Feature 25: Integration documentation

**From build-plan:** feature 25
**Status:** complete

## Goal

Provide comprehensive, production-ready developer integration documentation detailing the exact code modifications, architectural patterns, and step-by-step procedures required to integrate Keycloak Single Sign-On (SSO) into existing standalone frontends (React / Angular) and backend APIs (Node.js / .NET 8).

## In scope

- **Frontend Integration Guide (`docs/frontend-integration-guide.md`)**:
  - Step-by-step guide for integrating React and Angular SPAs with Keycloak via `@corporate-sso/auth-client`, `keycloak-angular`, and standard OIDC PKCE.
  - Setup of `<KeycloakAuthProvider>`, `useAuth` hook, protected route wrappers, and token storage policies.
  - Injecting Bearer tokens in API clients (`fetch`/`axios`/`HttpClient`).
  - Handling Single Logout (SLO) and post-logout redirects.
- **Backend Integration Guide (`docs/backend-integration-guide.md`)**:
  - Step-by-step guide for securing Node.js / Express and .NET 8 (ASP.NET Core) APIs using stateless JWKS verification via `@corporate-sso/auth-server` (`jose`) and `Microsoft.AspNetCore.Authentication.JwtBearer`.
  - Drop-in authentication middleware (`createAuthMiddleware`) and `req.user` context mapping.
  - Policy and Role-Based Access Control (RBAC) route guards (`requireRole`, `requireRealmRole`, `requireClientRole`, `[Authorize]`).
  - Zero-database schema integration (associating domain tables via `sub` / `preferred_username`).
  - Error response standards (401 Unauthorized vs 403 Forbidden).
- **Brownfield Migration Playbook (`docs/migration-playbook.md`)**:
  - Phased roadmap for migrating existing legacy applications with local session cookies and password hashes to centralized SSO without downtime or schema disruption.
  - Phase 1: Identity & Client Configuration
  - Phase 2: Backend API Dual-Verification / JWT Middleware
  - Phase 3: Frontend Provider Transition
  - Phase 4: Legacy Password Deprecation & Cleanup
- **Documentation Index (`docs/README.md`)**:
  - Table of contents, quick references, and links to all integration guides.
- **Automated Verification Script (`scripts/test-documentation-links.ts`)**:
  - Validates that all files, cross-links, code blocks, and configuration examples in `docs/` are syntactically valid and refer to working packages.
  - Adds `npm run test:docs` to `package.json`.

## Out of scope

- Enterprise SSO Architecture sequence diagrams and token lifecycle deep-dives (Feature 26).
- End-to-end full demo automation walkthrough (Feature 27).
- Pitch-ready presentation collateral (Feature 28).

## Build loop

Build one step at a time, never the whole feature at once.

1. Plan mode lays out the step before any code.
2. The AI implements just that step.
3. It shows the diff (not full files); you read it and understand it.
4. You approve, then choose whether to commit a checkpoint or roll straight on.
   Checkpoints are optional; `/complete` makes the real feature-level commit at the end.

Never accept a step you haven't read. If a diff is too big to review, the step was too big, so split it.

## Build steps

- [x] **Step 1 - Frontend Integration Guide (`docs/frontend-integration-guide.md`)** - Create comprehensive guide for React frontend OIDC/PKCE integration, client config, provider initialization, Bearer token injection, and logout handling. *Done when:* File exists with practical code examples for `@corporate-sso/auth-client`.
- [x] **Step 2 - Backend Integration Guide (`docs/backend-integration-guide.md`)** - Create comprehensive guide for Node.js/Express API stateless JWT validation, JWKS signature verification, RBAC route guards, and zero-DB user mapping. *Done when:* File exists with practical code examples for `@corporate-sso/auth-server`.
- [x] **Step 3 - Brownfield Migration Playbook & Docs Index (`docs/migration-playbook.md`, `docs/README.md`)** - Create the 4-phase legacy migration strategy and the top-level documentation index. *Done when:* Both files exist and provide actionable migration steps and cross-references.
- [x] **Step 4 - Documentation Link & Code Block Verification Suite** - Create `scripts/test-documentation-links.ts` and add `npm run test:docs` to root `package.json`. *Done when:* `npm run test:docs`, `npm run typecheck`, and `npm run build` pass 100%.

## Files / areas

- `docs/frontend-integration-guide.md`
- `docs/backend-integration-guide.md`
- `docs/migration-playbook.md`
- `docs/README.md`
- `scripts/test-documentation-links.ts`
- `package.json`

## Testing

- Testing gate: Opt-in (Documentation validation script, typecheck, build).
- Verification steps:
  - Step 1: `npm run test:docs`
  - Step 2: `npm run typecheck`
  - Step 3: `npm run build`

## Notes for the AI

- Ensure code snippets are directly usable and accurately reference `@corporate-sso/auth-client` and `@corporate-sso/auth-server`.
- Include clear architectural callouts on stateless JWKS verification and zero-database schema mergers.
