# Feature: Monorepo foundation

**From build-plan:** feature 1
**Status:** not started

## Goal

Create the Turborepo monorepo workspace containing three decoupled corporate products (LMS, TMS, ERP), each with an independent React frontend and Node.js backend API, configured on dedicated 6000-series ports.

## In scope

- Root workspace configuration (`package.json` workspaces, `turbo.json`).
- Shared baseline configurations (`packages/tsconfig`, `packages/shared-types`).
- Three independent backend REST APIs:
  - `apps/lms-api` (Port 6011) with `/health` route
  - `apps/tms-api` (Port 6012) with `/health` route
  - `apps/erp-api` (Port 6013) with `/health` route
- Three independent frontend applications (React + Vite + TypeScript):
  - `apps/lms-web` (Port 6001)
  - `apps/tms-web` (Port 6002)
  - `apps/erp-web` (Port 6003)
- Root scripts for concurrent development (`npm run dev`) and monorepo build (`npm run build`).

## Out of scope

- Docker Compose and Keycloak infrastructure (Feature 2 & 3).
- Keycloak OIDC client libraries and auth integration (Features 4–15).
- Shared auth middleware / token validation packages (Feature 23).
- Production domain and reverse proxy configurations (Post-MVP).

## Build loop

Build one step at a time, never the whole feature at once.

1. Plan mode lays out the step before any code.
2. The AI implements just that step.
3. It shows the diff (not full files); you read it and understand it.
4. You approve, then choose whether to commit a checkpoint or roll straight on.
   Checkpoints are optional; `/complete` makes the real feature-level commit at the end.

Never accept a step you haven't read. If a diff is too big to review, the step was too big, so split it.

## Build steps

- [x] **Step 1 - Root monorepo & shared packages** - Configure root `package.json` workspaces, `turbo.json`, `packages/tsconfig`, and `packages/shared-types`. *Done when:* Root workspace resolves packages and `npm run build` executes without error across shared packages.
- [x] **Step 2 - Independent backend APIs (LMS, TMS, ERP)** - Implement standalone Node.js (Express) backend APIs with TypeScript for `apps/lms-api` (:6011), `apps/tms-api` (:6012), and `apps/erp-api` (:6013) exposing a `/health` endpoint and CORS. *Done when:* Each API compiles and responds with status OK and its product name on its assigned port.
- [ ] **Step 3 - Independent frontend applications (LMS, TMS, ERP)** - Implement standalone React + Vite + TypeScript frontends for `apps/lms-web` (:6001), `apps/tms-web` (:6002), and `apps/erp-web` (:6003) with distinct visual branding and product landing headers. *Done when:* Each frontend builds and runs on its assigned port showing its product identity.
- [ ] **Step 4 - Monorepo orchestration & verification** - Wire root `npm run dev`, `npm run build`, and `npm run typecheck` scripts across all 6 applications and verify parallel builds. *Done when:* `npm run build` succeeds for all apps in the monorepo cleanly.

## Files / areas

- `package.json` (root workspaces and scripts)
- `turbo.json`
- `packages/tsconfig/base.json`
- `packages/shared-types/package.json`, `packages/shared-types/src/index.ts`
- `apps/lms-api/*` (:6011)
- `apps/tms-api/*` (:6012)
- `apps/erp-api/*` (:6013)
- `apps/lms-web/*` (:6001)
- `apps/tms-web/*` (:6002)
- `apps/erp-web/*` (:6003)

## Data / contracts

### Port Allocation Contract
- LMS Frontend: `http://localhost:6001` | LMS API: `http://localhost:6011`
- TMS Frontend: `http://localhost:6002` | TMS API: `http://localhost:6012`
- ERP Frontend: `http://localhost:6003` | ERP API: `http://localhost:6013`

### Base API Contract
`GET /health` -> `{ "status": "ok", "app": "lms-api" | "tms-api" | "erp-api", "timestamp": string }`

## Testing

- Testing gate: Opt-in (no unit test runner configured yet; unit tests for auth/token parsers will be configured as logic steps are introduced).
- Step verification:
  - Step 1: `npm install` and workspace resolution.
  - Step 2: `curl http://localhost:6011/health`, `curl http://localhost:6012/health`, `curl http://localhost:6013/health`.
  - Step 3: Vite build output and local dev server checks on 6001, 6002, 6003.
  - Step 4: `npm run build` passes with 0 exit code across all 6 apps.

## Notes for the AI

- Keep frontends and APIs strictly decoupled. Do not import backend code into frontends or cross-import between products.
- Use native npm workspaces with Turborepo for lightweight, reliable task execution.
- Maintain consistent 6000-series port bindings in package scripts and configs.
