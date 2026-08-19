# Feature 28: Pitch-ready demonstration

**From build-plan:** feature 28
**Status:** complete

## Goal

Provide comprehensive executive pitch collateral, a polished 5-minute live demonstration script, and interactive in-app presenter highlights showcasing the business and technical value of centralized Keycloak SSO for enterprise decision-makers.

## In scope

- **Executive Pitch Collateral (`docs/pitch/executive-pitch-deck.md`)**:
  - Strategic problem statement: Siloed user databases, password fatigue, cross-app friction, compliance risks.
  - Value propositions: Business ROI, zero-password vulnerability, single-click employee offboarding, stateless JWKS API scale.
  - Multi-stack flexibility (.NET 8, Node.js, React, Angular) and zero-DB schema migration.
- **5-Minute Live Presentation Script (`docs/pitch/live-demo-script.md`)**:
  - Minute-by-minute presenter narration, click-by-click cues across LMS (:6001), TMS (:6002), and ERP (:6003), and audience engagement talking points.
- **In-App Executive Summary Modal**:
  - Interactive "📊 Executive Pitch & ROI" presenter aid button and modal mounted in the shared header or dashboard of LMS, TMS, and ERP.
- **Documentation Index & Verification**:
  - Link pitch collateral in `docs/README.md`.
  - Update `scripts/test-documentation-links.ts` to validate pitch docs.
  - Verify with `npm run test:docs`, `npm run typecheck`, and `npm run build`.

## Out of scope

- Post-MVP features (refresh token renewal, corporate groups, custom claims, federation).

## Build loop

Build one step at a time, never the whole feature at once.

1. Plan mode lays out the step before any code.
2. The AI implements just that step.
3. It shows the diff (not full files); you read it and understand it.
4. You approve, then choose whether to commit a checkpoint or roll straight on.
   Checkpoints are optional; `/complete` makes the real feature-level commit at the end.

Never accept a step you haven't read. If a diff is too big to review, the step was too big, so split it.

## Build steps

- [x] **Step 1 - Executive Pitch Deck & ROI Whitepaper (`docs/pitch/executive-pitch-deck.md`)** - Create executive value proposition document detailing business ROI, technical architecture merits, and compliance advantages. *Done when:* Document exists with complete ROI and technical comparison metrics.
- [x] **Step 2 - 5-Minute Live Demo Script (`docs/pitch/live-demo-script.md`)** - Create structured, timed presenter narration script with click cues and stage directions. *Done when:* Document provides a complete 5-minute presentation script.
- [x] **Step 3 - In-App Executive Pitch Modal** - Add an interactive "📊 Executive Pitch & ROI" modal to `apps/lms-web`, `apps/tms-web`, and `apps/erp-web` dashboards. *Done when:* Users can click the button to inspect executive takeaways directly in the UI.
- [x] **Step 4 - Documentation Index & Full Verification** - Update `docs/README.md`, update `scripts/test-documentation-links.ts`, and run complete verification suite. *Done when:* `npm run test:docs`, `npm run test:e2e`, `npm run typecheck`, and `npm run build` pass 100%.

## Files / areas

- `docs/pitch/executive-pitch-deck.md`
- `docs/pitch/live-demo-script.md`
- `apps/lms-web/src/components/ExecutivePitchModal.tsx`
- `apps/lms-web/src/components/Navbar.tsx`
- `apps/tms-web/src/components/ExecutivePitchModal.tsx`
- `apps/tms-web/src/components/Navbar.tsx`
- `apps/erp-web/src/components/ExecutivePitchModal.tsx`
- `apps/erp-web/src/components/Navbar.tsx`
- `docs/README.md`
- `scripts/test-documentation-links.ts`

## Testing

- Testing gate: Opt-in (`npm run test:docs`, `npm run test:e2e`, `npm run typecheck`, `npm run build`).
- Verification steps:
  - Step 1: `npm run test:docs`
  - Step 2: `npm run test:e2e`
  - Step 3: `npm run typecheck`
  - Step 4: `npm run build`

## Notes for the AI

- Make the in-app modal responsive, polished, and informative for live demonstrations.
