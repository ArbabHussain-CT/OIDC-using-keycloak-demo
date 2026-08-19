# Backend Integration Guide: Keycloak JWT Verification & RBAC

This guide documents how existing independent Node.js / Express backend APIs adopt centralized Keycloak Single Sign-On (SSO) using stateless JSON Web Key Set (JWKS) signature verification from `@corporate-sso/auth-server`.

---

## 1. Architecture: Stateless Token Verification

Backend APIs never store session cookies or query a central authentication database on every API request. Instead, they validate cryptographically signed JWT access tokens against Keycloak's public keys (`/protocol/openid-connect/certs`).

```
+----------------+      1. GET /api/data (Bearer <JWT>)     +-------------------+
|                | ---------------------------------------> |                   |
|   Frontend     |                                          |   Node.js API     |
|   App Client   | <--------------------------------------- | (Express/Fastify) |
|                |             4. JSON Response             |                   |
+----------------+                                          +-------------------+
                                                                   |     ^
                                         2. Fetch JWKS Public Keys |     | 3. Cached Public Keys
                                            (Cached via jose)      v     |
                                                            +-------------------+
                                                            |     Keycloak      |
                                                            |   JWKS Endpoint   |
                                                            |      (:6080)      |
                                                            +-------------------+
```

---

## 2. Installation

In your backend API package:

```bash
npm install @corporate-sso/auth-server jose
```

---

## 3. Step-by-Step Integration

### Step 3.1: Initialize `TokenVerifier` & Middleware

Create a verifier pointing to your Keycloak realm, then register `createAuthMiddleware()` on your Express router or application root:

```typescript
// src/index.ts
import express from 'express';
import { createTokenVerifier, createAuthMiddleware, requireRole } from '@corporate-sso/auth-server';

const app = express();
app.use(express.json());

// 1. Initialize Stateless Token Verifier
const verifier = createTokenVerifier({
  keycloakUrl: process.env.KEYCLOAK_URL || 'http://localhost:6080',
  realm: process.env.KEYCLOAK_REALM || 'corporate',
});

// 2. Register Global or Route-Specific Auth Middleware
const authMiddleware = createAuthMiddleware(verifier);

// Public Healthcheck Endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Protected Course Listing Endpoint
app.get('/api/courses', authMiddleware, (req, res) => {
  // req.user is automatically populated with Keycloak claims
  console.log(`Authenticated user: ${req.user?.username} (${req.user?.id})`);
  res.json([
    { id: 1, title: 'Corporate Security Standards', user: req.user?.username }
  ]);
});
```

---

### Step 3.2: Enforce Role-Based Access Control (RBAC)

Use role guard middleware to protect administrative or sensitive routes:

```typescript
// Require Realm Role (Global corporate role across all products)
import { requireRealmRole, requireClientRole, requireRole } from '@corporate-sso/auth-server';

// 1. Any user with global 'manager' role
app.get('/api/reports', authMiddleware, requireRealmRole('manager'), (req, res) => {
  res.json({ message: 'Executive dashboard data' });
});

// 2. Product-specific client role (e.g. 'corporate-lms:lms-admin')
app.post('/api/courses', authMiddleware, requireClientRole('corporate-lms', 'lms-admin'), (req, res) => {
  res.status(201).json({ message: 'Course created successfully' });
});

// 3. Flexible role matcher (matches either realm role or client role)
app.delete('/api/courses/:id', authMiddleware, requireRole('lms-admin'), (req, res) => {
  res.json({ message: 'Course deleted' });
});
```

---

### Step 3.3: User Identity Mapping (Zero DB Mergers)

Legacy user tables and password hashes are completely retired. Local application tables associate business data with the immutable Keycloak `sub` UUID or username:

```typescript
// Example: Storing course enrollments in SQLite / Postgres
app.post('/api/enroll', authMiddleware, async (req, res) => {
  const userId = req.user!.id; // Keycloak immutable 'sub' UUID (e.g. '5fa8e312-...')
  const username = req.user!.username; // Keycloak username (e.g. 'alice')
  const { courseId } = req.body;

  // Insert into isolated local product database
  const enrollment = await db.enrollments.create({
    courseId,
    userId,        // Bound to Keycloak sub
    userHandle: username,
    enrolledAt: new Date(),
  });

  res.json(enrollment);
});
```

---

### Step 3.4: Standard Error Responses

The middleware enforces standard HTTP status codes:
- **`401 Unauthorized`**: Missing, invalid, or expired Bearer token.
- **`403 Forbidden`**: Valid token, but missing the required role or permission.

```json
// Example 401 response:
{ "error": "Unauthorized", "message": "Missing or malformed Authorization header" }

// Example 403 response:
{ "error": "Forbidden", "message": "Insufficient permissions: role 'lms-admin' required" }
```

---

## 4. Migration Summary: Before vs After

| Concern | Legacy Application | Keycloak SSO Adoption |
| :--- | :--- | :--- |
| **Authentication Strategy** | Session cookie + DB query on every hit | Stateless JWKS signature validation |
| **Database Load** | 1 session query per HTTP request | **Zero** authentication DB queries |
| **User Passwords** | Hashed in local DB (vulnerable to leak) | Never stored or touched by product API |
| **Code Changes** | 100+ lines of custom session management | **< 10 lines** of middleware setup |

---

## 5. ASP.NET Core (.NET 8 / C#) API Integration

ASP.NET Core provides **first-class, native support** for Keycloak and OpenID Connect tokens via `Microsoft.AspNetCore.Authentication.JwtBearer`. No external npm wrapper is needed.

### 5.1: Install NuGet Package
```bash
dotnet add package Microsoft.AspNetCore.Authentication.JwtBearer
```

### 5.2: Configure `Program.cs`
```csharp
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);

// 1. Configure Keycloak JWT Bearer Authentication
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        // Keycloak Realm URL (ASP.NET automatically discovers JWKS at /.well-known/openid-configuration)
        options.Authority = builder.Configuration["Keycloak:Authority"] ?? "http://localhost:6080/realms/corporate";
        options.RequireHttpsMetadata = false; // Set to true in production HTTPS
        
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = "http://localhost:6080/realms/corporate",
            ValidateAudience = false, // Or specify your client ID
            NameClaimType = "preferred_username",
            RoleClaimType = "roles"
        };
    });

builder.Services.AddAuthorization();

var app = builder.Build();

app.UseAuthentication();
app.UseAuthorization();

// 2. Public Healthcheck
app.MapGet("/api/health", () => Results.Ok(new { status = "healthy", runtime = ".NET 8" }));

// 3. Protected Minimal API Endpoint
app.MapGet("/api/data", (HttpContext context) =>
{
    var username = context.User.Identity?.Name;
    var sub = context.User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
    return Results.Ok(new { message = $"Hello {username}!", subject = sub });
}).RequireAuthorization();

// 4. Role-Restricted Controller / Endpoint
app.MapGet("/api/admin/reports", () => Results.Ok(new { report = "Financial Audit" }))
   .RequireAuthorization(new AuthorizeAttribute { Roles = "manager" });

app.Run();
```

### 5.3: Controller-Based Role Authorization
For controller-based .NET architectures, use standard annotations:
```csharp
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ProductsController : ControllerBase
{
    [HttpGet]
    public IActionResult GetAll() => Ok(new[] { "Product A", "Product B" });

    [HttpPost]
    [Authorize(Roles = "lms-admin,manager")]
    public IActionResult CreateProduct([FromBody] CreateProductDto dto)
    {
        var currentUserId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        return Created($"/api/products/{dto.Id}", dto);
    }
}
```
