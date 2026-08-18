# Feature: Local infrastructure

**From build-plan:** feature 2
**Status:** not started

## Goal

Configure Docker Compose infrastructure for local development, providing a PostgreSQL 16 database on port `6043` and a Keycloak 26 Identity Provider on port `6080`, with persistent storage and health checks.

## In scope

- Root `docker-compose.yml` with top-level `name: keycloak-demo` containing PostgreSQL and Keycloak services.
- Port allocations strictly adhering to the 6000-series (`6043` for PostgreSQL, `6080` for Keycloak).
- Explicitly named persistent volume for PostgreSQL data (`name: keycloak-demo-postgres-data` / `postgres_data`) for easy Docker identification.
- Health check configurations ensuring Keycloak waits for PostgreSQL to be healthy before starting.
- Root scripts in `package.json` (`infra:up`, `infra:down`, `infra:logs`, `infra:restart`).
- Environment variable documentation in `.env.example`.

## Out of scope

- Corporate realm, roles, and client configuration import (Feature 3).
- Frontend/Backend OIDC client auth integration (Features 4–15).
- Production reverse proxy and TLS certificate provisioning (Post-MVP).

## Build loop

Build one step at a time, never the whole feature at once.

1. Plan mode lays out the step before any code.
2. The AI implements just that step.
3. It shows the diff (not full files); you read it and understand it.
4. You approve, then choose whether to commit a checkpoint or roll straight on.
   Checkpoints are optional; `/complete` makes the real feature-level commit at the end.

Never accept a step you haven't read. If a diff is too big to review, the step was too big, so split it.

## Build steps

- [x] **Step 1 - PostgreSQL database container** - Configure the PostgreSQL 16 service in `docker-compose.yml` (top-level `name: keycloak-demo`) bound to port `6043`, with named volume `keycloak-demo-postgres-data` and a native health check (`pg_isready`). *Done when:* `docker compose config` validates the Postgres service and volume definition.
- [ ] **Step 2 - Keycloak service configuration** - Configure the Keycloak 26 service in `docker-compose.yml` bound to port `6080`, connected to the PostgreSQL database with health dependency, `start-dev` command, and admin credentials. *Done when:* `docker compose config` passes with both services linked.
- [ ] **Step 3 - Infrastructure scripts & environment docs** - Add `infra:up`, `infra:down`, `infra:logs`, and `infra:restart` to root `package.json` and document all infrastructure variables in `.env.example`. *Done when:* `npm run` reflects the new infrastructure helper commands.
- [ ] **Step 4 - Infrastructure startup & verification** - Start the Docker Compose stack and verify that PostgreSQL is healthy on port `6043` and Keycloak's welcome page / health endpoint responds on `http://localhost:6080`. *Done when:* `curl http://localhost:6080` returns HTTP 200/OK.

## Files / areas

- `docker-compose.yml`
- `.env.example`
- `package.json` (root infrastructure scripts)

## Data / contracts

### Infrastructure Port Bindings
- Keycloak IdP: `http://localhost:6080` (Internal port `8080`)
- PostgreSQL DB: `localhost:6043` (Internal port `5432`)

### Keycloak Default Credentials (Local Dev)
- Admin User: `admin`
- Admin Password: `admin_password`
- PostgreSQL User: `keycloak`
- PostgreSQL Password: `keycloak_password`
- PostgreSQL Database: `keycloak`

## Testing

- Testing gate: Opt-in (no unit tests for Docker compose definitions).
- Verification steps:
  - Step 1: `docker compose config` syntax validation.
  - Step 2: `docker compose config` dependency resolution.
  - Step 3: `npm run` script inspection.
  - Step 4: `docker compose up -d`, `docker compose ps`, and `curl -I http://localhost:6080`.

## Notes for the AI

- Use explicit health checks with `test: ["CMD", "pg_isready", "-U", "keycloak", "-d", "keycloak"]` for Postgres.
- Use `depends_on: postgres: condition: service_healthy` for Keycloak to avoid startup crash-loops during database initialization.
- Do not touch existing monorepo workspaces or app code.
