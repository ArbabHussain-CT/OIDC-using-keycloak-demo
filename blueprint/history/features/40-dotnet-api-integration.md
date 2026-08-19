# Feature 40: .NET API integration

**From build-plan:** feature 40
**Status:** complete

## Goal

Provide a production-ready ASP.NET Core (.NET 8 C#) Web API application in the monorepo demonstrating native `Microsoft.AspNetCore.Authentication.JwtBearer` integration, automatic Keycloak JWKS public key discovery, stateless JWT Bearer token validation, and role-based endpoint authorization (`[Authorize(Roles = "manager")]`).

## In scope

- **ASP.NET Core Web API Application (`apps/dotnet-api/`)**:
  - `DotnetApi.csproj`: .NET 8 Web API project referencing `Microsoft.AspNetCore.Authentication.JwtBearer` (8.0.x).
  - `Program.cs`: Complete Minimal API & Controller configuration with `AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(...)`, token validation parameters (`preferred_username`, `roles`), and CORS.
  - `appsettings.json` & `appsettings.Development.json`: Configuration for Keycloak Authority (`http://localhost:6080/realms/corporate`).
  - `Controllers/ReportsController.cs`: Controller-based API showcasing `[Authorize]` and `[Authorize(Roles = "manager")]` role authorization.
  - `Dockerfile`: Multi-stage container build enabling the .NET API to run on port `6014`.
  - `README.md`: Quickstart and integration guide for .NET developers.
- **Automated Verification**:
  - `scripts/test-dotnet-api-spec.ts`: Validates .NET project structure, JWT Bearer configuration parameters, and simulates .NET token validation against live Keycloak tokens.
  - Add `"test:dotnet"` to `package.json`.

## Out of scope

- Feature 41 (Angular Frontend Keycloak Integration - will be built immediately following Feature 40).
- External database ORM entities (uses in-memory endpoints matching reference architecture).

## Build loop

Build one step at a time, never the whole feature at once.

1. Plan mode lays out the step before any code.
2. The AI implements just that step.
3. It shows the diff (not full files); you read it and understand it.
4. You approve, then choose whether to commit a checkpoint or roll straight on.
   Checkpoints are optional; `/complete` makes the real feature-level commit at the end.

Never accept a step you haven't read. If a diff is too big to review, the step was too big, so split it.

## Build steps

- [x] **Step 1 - ASP.NET Core Project Structure & Configuration (`apps/dotnet-api/`)** - Create `DotnetApi.csproj`, `appsettings.json`, and `appsettings.Development.json`. *Done when:* Project files define .NET 8 Web API with `Microsoft.AspNetCore.Authentication.JwtBearer`.
- [x] **Step 2 - Keycloak Authentication & Authorization Setup (`Program.cs`, `Controllers/`)** - Implement `Program.cs` with `AddJwtBearer` JWKS configuration, public healthcheck, protected minimal APIs, and `ReportsController.cs` with role guards. *Done when:* C# code is complete with claims mapping and role attributes.
- [x] **Step 3 - Containerization & Dockerfile (`apps/dotnet-api/Dockerfile`)** - Create multi-stage .NET 8 Dockerfile exposing port 6014. *Done when:* Dockerfile allows containerized execution.
- [x] **Step 4 - Automated Verification Suite (`scripts/test-dotnet-api-spec.ts`)** - Implement test script verifying C# syntax contracts, JWT options, and live Keycloak token validation matching .NET pipeline. *Done when:* `npm run test:dotnet`, `npm run test:docs`, `npm run typecheck`, and `npm run build` pass 100%.

## Files / areas

- `apps/dotnet-api/DotnetApi.csproj`
- `apps/dotnet-api/Program.cs`
- `apps/dotnet-api/appsettings.json`
- `apps/dotnet-api/appsettings.Development.json`
- `apps/dotnet-api/Controllers/ReportsController.cs`
- `apps/dotnet-api/Dockerfile`
- `apps/dotnet-api/README.md`
- `scripts/test-dotnet-api-spec.ts`
- `package.json`

## Testing

- Testing gate: Opt-in (`npm run test:dotnet`, `npm run test:docs`, `npm run typecheck`, `npm run build`).
- Verification steps:
  - Step 1: `npm run test:dotnet`
  - Step 2: `npm run test:docs`
  - Step 3: `npm run typecheck`
  - Step 4: `npm run build`

## Notes for the AI

- Follow exact ASP.NET Core 8 JwtBearer conventions.
- Ensure `TokenValidationParameters` explicitly sets `NameClaimType = "preferred_username"` and `RoleClaimType = "roles"`.
