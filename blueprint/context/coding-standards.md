# Coding Standards

> Project conventions for the Keycloak Multi-Product SSO Demo.

## Architecture & Principles

- **Decoupled Applications:** LMS, TMS, and ERP are independent products with separate frontends and backend APIs.
- **No Shared Application Backend:** No single monolithic app backend. Each product maintains its own backend service.
- **Centralized Identity Provider (IdP):** Keycloak manages all corporate users, credentials, realms, client configurations, and active SSO sessions.
- **Standard Protocols:** OpenID Connect (OIDC) and OAuth 2.0 with Authorization Code Flow + PKCE for frontends, and JWT Bearer token validation for backends.

## TypeScript / JavaScript

- Strict mode enabled
- No `any` types - use proper typing or `unknown`
- Define interfaces for all props, API responses, token payloads, and data models
- Use type inference where obvious, explicit types where helpful

## React (Frontends)

- Functional components with hooks
- Maintain authentication state cleanly using standard OIDC client / context
- Keep components focused and modular
- Dynamic and clean UI without over-engineering

## Node.js (Backend APIs)

- REST API endpoints for product-specific resources
- Validate Keycloak JWT access tokens via JWKS endpoint or Keycloak public key
- Extract user identity (`sub`, `preferred_username`, `email`, roles) from validated token
- Stateless request processing; trust the token signature and expiration

## Monorepo & Directory Structure

- Apps:
  - `apps/lms-frontend` & `apps/lms-backend`
  - `apps/tms-frontend` & `apps/tms-backend`
  - `apps/erp-frontend` & `apps/erp-backend`
- Shared utilities / packages: `packages/*` (e.g. shared auth helpers)
- Local Infrastructure: `docker-compose.yml` or `infra/` (Keycloak + PostgreSQL)

## Naming

- Components: PascalCase (`UserProfile.tsx`)
- Files: Match component name or kebab-case (`auth-service.ts`)
- Functions: camelCase
- Constants & Environment Variables: SCREAMING_SNAKE_CASE
- Types/Interfaces: PascalCase (no prefix)

## Styling

- Clean, functional CSS / modern component styling
- Distinct visual identity or branding headers for LMS, TMS, and ERP so cross-product SSO transitions are immediately noticeable

## Error Handling & Security

- Frontends must gracefully handle unauthenticated state, expired tokens, and authorization failures (401 / 403)
- APIs must return standard HTTP status codes:
  - `401 Unauthorized` for missing/invalid/expired tokens
  - `403 Forbidden` for insufficient role/scope permissions
- Never log sensitive tokens or credentials in production logs

## Testing

The blueprint installs no test runner; testing is opt-in at the project level,
because the overlay can't know your stack. Adding unit testing is an explicit
setup task the AI can do through the normal workflow, either as a build-plan item
or with `/tests`. The setup should choose the stack-native runner, wire the
scripts or commands, add a small example test, and update the Commands section
of `AGENTS.md`.

When `AGENTS.md` declares a `Verify` command, treat it as the umbrella automated
gate. It combines only the checks this project actually has, in this order when
available: typecheck, tests, then build. The command does not enable an absent
test runner or replace focused evidence. It gives local work and optional CI one
exact command to run. `/ci` owns Verify and CI setup. `/tests` adds the real test
command to Verify when it already exists, but never creates CI only because
testing was configured.

**The opt-in switch is one signal: a `test` command in the Commands section of
`AGENTS.md`.** Declare one and **tests become a gate for logic-bearing steps**,
not an optional extra; leave it out and the loop verifies logic with the evidence
it already uses (run it, a screenshot, the build). Adding the runner is itself a
deliberstep, never a silent mid-step install. This is the single definition
of the switch; the skills and `ai-interaction.md` only point back here.

- **What to test (the scope rule):** pure logic where a wrong answer is possible -
  token parsers, claims validators, permission checkers, and utility functions.
- **What not to test:** UI components and external live services (Keycloak container,
  browsers). Verify those with running container logs, API curl output, and browser evidence.
- **The gate (when a runner is configured):** a build step that adds in-scope logic
  must ship a passing test in the same reviewable diff.
- An empty suite should fail, not pass, so "no tests ran" never looks like "passed".
- Test files live next to source files (for example `token-validator.test.ts`).
- Run them via the project's test command (see Commands in `AGENTS.md`).

## Browser & Integration Verification

For UI and SSO flows, prefer real browser and API verification over code assumptions:

- Verify Keycloak realm configuration, client scopes, and login page redirect
- Verify login, session cookies, token issuance, and cross-application SSO transitions
- Verify single logout flow across all three applications
- Use real browser checks, screenshots, network inspect, and API responses as evidence

## Code Quality

- No commented-out code unless specified
- No unused imports or variables
- Keep functions under 50 lines when possible

## Comments

Write code that explains itself; comment only what the code cannot say.
Over-commenting is a common AI tell, so resist it.

- Comment the **why**, not the **what**. Delete any comment that restates the code.
- No banner/header blocks, section dividers, or step-by-step narration of obvious code.
- A comment earns its place only when it captures something the code can't: a
  non-obvious decision, a gotcha or workaround, why a value is what it is, or a
  link to a spec or issue.
- Prefer self-documenting names and small functions over explanatory comments.
- Keep doc comments minimal: a one-line purpose on an exported type or function is
  plenty; don't write JSDoc that just repeats the signature.
- When in doubt, leave the comment out.

## Git Commits & Merging Convention

- **Per-Step Commits on Feature Branches:** Commit each approved step individually on the active feature branch (`feat(<feature>): step N - <description>`). Never squash the feature branch down to a single commit during `/implement`.
- **Merge Commits (`--no-ff`):** Always merge feature branches into `master`/`main` using a true merge commit (`git merge --no-ff <branch> -m "feat(<scope>): complete <feature> and archive spec (feature NN)"`).
- **Preserve Branches:** Never delete feature branches (`git branch -d`) after merging. Keep all branches intact for auditability and history inspection (matching `feature/lms-backend-auth`, `feature/centralized-logout`, etc.).

