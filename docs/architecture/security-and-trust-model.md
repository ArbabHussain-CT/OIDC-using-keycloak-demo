# Security, Claims & Trust Model Guide

This guide establishes the cryptographic trust boundaries, token claims schema, session isolation architecture, and enterprise threat mitigation models for the Keycloak Corporate SSO platform.

---

## 1. Cryptographic Trust Model

In this architecture, backend APIs and frontend applications establish a **zero-shared-secret, asymmetric cryptographic trust boundary** with Keycloak.

```
                      +-----------------------------+
                      | Keycloak IdP Private Key    |
                      |   (Securely held in IdP)    |
                      +-----------------------------+
                                     |
                          Signs JWTs with RS256
                                     |
                                     v
+------------------+         +---------------+         +------------------+
|   Node.js API    | <------ |  Public JWKS  | ------> |    .NET 8 API    |
|   TokenVerifier  |         |   Endpoint    |         |    JwtBearer     |
|     (:6011)      |         |    (:6080)    |         |     (:6013)      |
+------------------+         +---------------+         +------------------+
```

### Key Principles
- **Asymmetric RS256**: Keycloak signs tokens using an RSA 2048-bit private key. Backend APIs verify signatures using public keys retrieved from `http://localhost:6080/realms/corporate/protocol/openid-connect/certs`.
- **Zero Shared Secrets**: Backend APIs never store client secrets or database passwords for authentication.
- **Automated Key Rotation**: Backend JWKS clients (`jose` and `Microsoft.AspNetCore.Authentication.JwtBearer`) automatically re-fetch keys when encountering an unrecognized `kid` (Key ID).
- **Stateless Verification**: Token validation occurs entirely in memory with zero database latency.

---

## 2. Token Claims Reference Matrix

Every Keycloak OIDC access token contains a structured JSON payload:

| Claim | Type | Description | Example |
| :--- | :--- | :--- | :--- |
| `iss` | `string` | Immutable Issuer URL | `http://localhost:6080/realms/corporate` |
| `sub` | `string` | Unique, immutable user UUID | `5fa8e312-d61e-4c91-b3b4-1029384756ab` |
| `aud` | `string[]` | Target client audience | `["account", "corporate-lms"]` |
| `exp` | `number` | Unix timestamp of expiration | `1730000000` (5-minute TTL) |
| `iat` | `number` | Unix timestamp of issuance | `1729999700` |
| `preferred_username` | `string` | Corporate username | `alice` |
| `email` | `string` | User corporate email | `alice@company.com` |
| `name` | `string` | Full display name | `Alice Johnson` |
| `realm_access.roles` | `string[]` | Global corporate realm roles | `["employee", "manager"]` |
| `resource_access[client].roles`| `string[]` | Client-scoped roles | `["lms-user", "lms-admin"]` |

---

## 3. Session Boundary & Isolation Model

The architecture maintains a clear separation between **Central IdP Sessions** and **Application Token State**:

```
+-------------------------------------------------------------------------+
|                  Keycloak Central Corporate Session                     |
|           (Cookie: AUTH_SESSION_ID on http://localhost:6080)            |
+-------------------------------------------------------------------------+
       |                               |                              |
       v                               v                              v
+------------------+          +------------------+          +------------------+
|   LMS Session    |          |   TMS Session    |          |   ERP Session    |
| (React in-memory |          | (React in-memory |          | (React in-memory |
|  Access Token)   |          |  Access Token)   |          |  Access Token)   |
+------------------+          +------------------+          +------------------+
```

1. **Independent Frontend Memory**: Each frontend stores its access token in memory (`AuthContext`). If one tab or application crashes, other products are unaffected.
2. **Central SSO Cookie**: The browser only stores an `HttpOnly`, `SameSite` session cookie on the Keycloak origin (`:6080`).
3. **Decoupled API Lifecycles**: Backend APIs do not maintain session state; each HTTP request is independently authorized via the Bearer token.

---

## 4. Enterprise Threat Model & Mitigation

| Threat Vector | Attack Scenario | Architecture Mitigation |
| :--- | :--- | :--- |
| **Auth Code Interception** | Malicious app intercepts authorization code on redirect URI. | **PKCE (S256)**: Keycloak rejects code exchange without the secret SHA-256 `code_verifier`. |
| **Cross-Site Scripting (XSS)** | Attacker injects script to steal long-lived session cookies. | Access tokens stored **only in memory**; refresh tokens rotated; IdP cookie is strictly `HttpOnly`. |
| **Cross-Site Request Forgery (CSRF)** | Malicious site triggers state-changing API request using ambient cookies. | APIs reject cookies and **require explicit `Authorization: Bearer <JWT>` headers**. |
| **Token Replay / Modification** | Attacker tampers with token claims or re-uses expired token. | Cryptographic **RS256 signature check** + strict `exp` expiration verification on every request. |
| **Privilege Escalation** | User attempts to forge `manager` or `admin` roles in request body. | Roles are extracted **strictly from the cryptographically verified JWT claims**, never from request payloads. |
| **Single Point of Auth Latency** | Central IdP downtime halts all internal API traffic. | Backend APIs validate tokens **locally via in-memory cached JWKS**, requiring zero IdP calls per request. |
