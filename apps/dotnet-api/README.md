# Corporate .NET 8 Web API (Keycloak SSO Integration)

This application demonstrates native Keycloak OpenID Connect (OIDC) JWT Bearer authentication in an ASP.NET Core (.NET 8 C#) Web API.

---

## 🚀 Key Architectural Highlights

1. **Zero-Database Authentication**:
   - Uses `Microsoft.AspNetCore.Authentication.JwtBearer`.
   - Discovers public JWKS signing keys automatically from `http://localhost:6080/realms/corporate/.well-known/openid-configuration`.
   - Validates tokens in memory with **zero database load**.

2. **Role-Based Access Control (RBAC)**:
   - Configures `NameClaimType = "preferred_username"` and `RoleClaimType = "roles"`.
   - Enforces endpoint security via `[Authorize(Roles = "manager")]`.

---

## 🏃 Running the .NET API

### Option A: Local .NET 8 CLI
```bash
cd apps/dotnet-api
dotnet run
```

### Option B: Docker Container
```bash
docker build -t corporate-dotnet-api .
docker run -p 6014:6014 -e Keycloak__Authority="http://host.docker.internal:6080/realms/corporate" corporate-dotnet-api
```

---

## 📡 API Endpoints

- **`GET /api/health`** (Public): Healthcheck status and runtime info.
- **`GET /api/me`** (Protected): Returns authenticated user claims and roles.
- **`GET /api/reports`** (Protected): Accessible to `employee` and `manager` roles.
- **`GET /api/reports/financial`** (Restricted): Strictly requires `manager` role.
