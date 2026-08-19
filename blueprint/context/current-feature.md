# Feature 42: 9-Dot App Switcher (Waffle Menu)

**From build-plan:** feature 42
**Status:** spec-ready

## Goal

Provide a unified, modern 9-Dot App Switcher ("Waffle Menu" dropdown like Google Workspace / Zoho One) across all frontends (React LMS, React TMS, React ERP, and Angular Portal) enabling 1-click seamless transitions across all applications in the corporate suite with live SSO status indicators.

## In scope

- **Shared App Switcher Component (`packages/auth-client/src/components/AppSwitcher.tsx`)**:
  - 9-dot waffle icon toggle with smooth glassmorphism dropdown popover.
  - Lists all 5 ecosystem products with matching brand icons, ports, and descriptions:
    - 📚 **LMS** (`http://localhost:6001`): Corporate Learning & Courses
    - 🎯 **TMS** (`http://localhost:6002`): Training Plans & Scheduling
    - 💼 **ERP** (`http://localhost:6003`): Enterprise Resource Planning
    - 🅰️ **Angular Portal** (`http://localhost:6004`): Standalone Angular SPA
    - ⚡ **.NET 8 API** (`http://localhost:6014`): High-Performance Reports API
    - 🏰 **Keycloak Admin** (`http://localhost:6080`): Central Identity & Access
  - Highlights the **Current Active App** with a subtle border and accent badge.
  - Displays real-time green active SSO indicator (`● Connected`) when user is logged in.
  - Keyboard accessible (closes on `Escape` and outside click).
- **Frontend Integration**:
  - Mount `AppSwitcher` in `Navbar.tsx` across LMS (`apps/lms-web`), TMS (`apps/tms-web`), and ERP (`apps/erp-web`).
  - Integrate matching 9-dot dropdown in Angular Portal (`apps/angular-web/src/app/app.component.ts`).
- **Automated Verification**:
  - `scripts/test-app-switcher.ts`: Validates component export, cross-app mounting, port mapping, and keyboard event handlers.
  - Add `"test:switcher"` to root `package.json`.

## Out of scope

- Dynamic custom app additions by end-users (covered in multi-tenancy workspace features 43 & 44).

## Build loop

Build one step at a time, never the whole feature at once.

1. Plan mode lays out the step before any code.
2. The AI implements just that step.
3. It shows the diff (not full files); you read it and understand it.
4. You approve, then choose whether to commit a checkpoint or roll straight on.
   Checkpoints are optional; `/complete` makes the real feature-level commit at the end.

Never accept a step you haven't read. If a diff is too big to review, the step was too big, so split it.

## Build steps

- [x] **Step 1 - Shared App Switcher Component (`packages/auth-client`)** - Create `packages/auth-client/src/components/AppSwitcher.tsx` with 9-dot waffle trigger, product catalog grid, active app highlighting, and export from package root. *Done when:* Component builds and typechecks cleanly in `@corporate-sso/auth-client`.
- [x] **Step 2 - Mount App Switcher in React Apps (LMS, TMS, ERP)** - Update `Navbar.tsx` in `apps/lms-web`, `apps/tms-web`, and `apps/erp-web` to replace plain text links with the unified 9-dot App Switcher dropdown. *Done when:* LMS, TMS, and ERP navbars render the interactive waffle menu.
- [x] **Step 3 - Mount App Switcher in Angular Portal (`apps/angular-web`)** - Update `app.component.ts` in Angular Web with matching standalone 9-dot app switcher dropdown. *Done when:* Angular Portal renders identical waffle menu on port `6004`.
- [x] **Step 4 - Automated Verification Suite (`scripts/test-app-switcher.ts`)** - Implement test script asserting component exports, navbar integration across all 4 frontends, and valid port URLs. *Done when:* `npm run test:switcher`, `typecheck`, and `build` pass 100%.

## Files / areas

- `packages/auth-client/src/components/AppSwitcher.tsx`
- `packages/auth-client/src/index.ts`
- `apps/lms-web/src/components/Navbar.tsx`
- `apps/tms-web/src/components/Navbar.tsx`
- `apps/erp-web/src/components/Navbar.tsx`
- `apps/angular-web/src/app/app.component.ts`
- `scripts/test-app-switcher.ts`
- `package.json`

## Testing

- Testing gate: Opt-in (`npm run test:switcher`, `npm run test:docs`, `npm run typecheck`, `npm run build`).
- Verification steps:
  - Step 1: `npm run test:switcher`
  - Step 2: `npm run typecheck`
  - Step 3: `npm run build`

## Notes for the AI

- Maintain clean CSS-in-JS / inline styles matching existing navigation bar aesthetics.
- Ensure outside click listener cleans up on unmount.
- Support both authenticated (shows SSO status) and unauthenticated states.
