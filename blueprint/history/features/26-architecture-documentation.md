# Feature 26: Architecture documentation

**From build-plan:** feature 26
**Status:** complete

## Goal

Provide comprehensive, publication-grade enterprise SSO architecture documentation detailing the complete technical topology, request/token lifecycles, Mermaid sequence diagrams, cryptographic trust boundaries, and security threat models for the multi-product Keycloak ecosystem.

## In scope

- **Enterprise SSO Architecture Guide (`docs/architecture/enterprise-sso-architecture.md`)**:
  - High-level topology diagram representing Keycloak IdP (:6080), PostgreSQL (:6043), LMS (:6001/:6011), TMS (:6002/:6012), and ERP (:6003/:6013).
  - 5 comprehensive Mermaid sequence diagrams:
    1. Initial Login Flow (OIDC Authorization Code Flow with PKCE S256)
    2. Cross-Application SSO Flow (Silent SSO detection across LMS, TMS, ERP)
    3. Frontend-to-Backend API Token Validation (Stateless JWKS verification)
    4. Centralized Single Logout (SLO) Flow
    5. Token Expiry & Silent Renewal Flow
- **Security, Claims & Trust Model Guide (`docs/architecture/security-and-trust-model.md`)**:
  - Asymmetric Cryptographic Trust Model (RS256 public key distribution via JWKS).
  - Complete Token Claims Matrix (`sub`, `iss`, `aud`, `realm_access.roles`, `resource_access[client].roles`, `exp`, `iat`).
  - Session Boundary Model: Central IdP Session vs Independent Client Tokens.
  - Enterprise Threat Model & Countermeasures (XSS token defense, CSRF elimination, code interception mitigation via PKCE, replay protection).
- **Documentation Index Update (`docs/README.md`)**:
  - Index the new `/architecture` documentation section with summaries and deep-links.
- **Automated Verification**:
  - Update `scripts/test-documentation-links.ts` to assert that all architecture markdown files exist, have valid internal/external links, and contain all 5 required Mermaid sequence diagrams.

## Out of scope

- End-to-end full demo automation walkthrough (Feature 27).
- Pitch-ready executive presentation script (Feature 28).

## Build loop

Build one step at a time, never the whole feature at once.

1. Plan mode lays out the step before any code.
2. The AI implements just that step.
3. It shows the diff (not full files); you read it and understand it.
4. You approve, then choose whether to commit a checkpoint or roll straight on.
   Checkpoints are optional; `/complete` makes the real feature-level commit at the end.

Never accept a step you haven't read. If a diff is too big to review, the step was too big, so split it.

## Build steps

- [x] **Step 1 - Enterprise SSO Architecture & Sequence Diagrams (`docs/architecture/enterprise-sso-architecture.md`)** - Create architecture guide with system topology and 5 complete Mermaid sequence diagrams (Initial Login + PKCE, Cross-App SSO, API JWKS Validation, Single Logout, Token Refresh). *Done when:* Document exists with valid Mermaid syntax for all 5 diagrams.
- [x] **Step 2 - Security, Claims & Trust Model Guide (`docs/architecture/security-and-trust-model.md`)** - Create guide covering asymmetric JWKS cryptographic trust, token claims specification, session boundaries, and enterprise threat modeling. *Done when:* Document exists with detailed claim models and threat mitigation matrix.
- [x] **Step 3 - Documentation Index Integration (`docs/README.md`)** - Update top-level documentation index to showcase Architecture and Security guides. *Done when:* `docs/README.md` links directly to both architecture guides.
- [x] **Step 4 - Documentation Verification Suite Update** - Update `scripts/test-documentation-links.ts` to validate architecture docs and run verification suite. *Done when:* `npm run test:docs`, `npm run typecheck`, and `npm run build` pass 100%.

## Files / areas

- `docs/architecture/enterprise-sso-architecture.md`
- `docs/architecture/security-and-trust-model.md`
- `docs/README.md`
- `scripts/test-documentation-links.ts`

## Testing

- Testing gate: Opt-in (`npm run test:docs`, `npm run typecheck`, `npm run build`).
- Verification steps:
  - Step 1: `npm run test:docs`
  - Step 2: `npm run typecheck`
  - Step 3: `npm run build`

## Notes for the AI

- Use clean, standard Mermaid syntax for all sequence diagrams.
- Clearly emphasize that backend APIs perform zero database queries for authentication.
