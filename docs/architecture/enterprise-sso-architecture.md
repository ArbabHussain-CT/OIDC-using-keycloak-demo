# Enterprise SSO Architecture & Sequence Flows

This document details the enterprise system architecture, network topology, protocol contracts, and end-to-end sequence diagrams for the Corporate Multi-Product Keycloak Single Sign-On (SSO) ecosystem.

---

## 1. System Topology & Decoupled Boundaries

The reference architecture demonstrates three independent enterprise products (**LMS**, **TMS**, **ERP**), each maintaining autonomous frontends, backend APIs, and databases while delegating all identity and authentication to a centralized Keycloak Identity Provider (IdP).

```
                      +---------------------------------------+
                      |       Keycloak Identity Provider      |
                      |        http://localhost:6080          |
                      |          (Realm: corporate)           |
                      +---------------------------------------+
                        |                 |                 |
         +--------------+                 |                 +--------------+
         | OIDC / PKCE                    | OIDC / PKCE                    | OIDC / PKCE
         v                                v                                v
+------------------+             +------------------+             +------------------+
|   Corporate LMS  |             |   Corporate TMS  |             |   Corporate ERP  |
|     Frontend     |             |     Frontend     |             |     Frontend     |
|   (:6001 Blue)   |             |  (:6002 Emerald) |             |  (:6003 Indigo)  |
+------------------+             +------------------+             +------------------+
         |                                |                                |
         | Bearer JWT                     | Bearer JWT                     | Bearer JWT
         v                                v                                v
+------------------+             +------------------+             +------------------+
|     LMS API      |             |     TMS API      |             |     ERP API      |
|     (:6011)      |             |     (:6012)      |             |     (:6013)      |
+------------------+             +------------------+             +------------------+
         |                                |                                |
         v                                v                                v
+------------------+             +------------------+             +------------------+
|   LMS Isolated   |             |   TMS Isolated   |             |   ERP Isolated   |
|     Database     |             |     Database     |             |     Database     |
+------------------+             +------------------+             +------------------+
```

---

## 2. Sequence Diagram 1: Initial User Login Flow (OIDC + PKCE)

When an unauthenticated employee accesses LMS (:6001), the frontend generates a PKCE code verifier/challenge and redirects to Keycloak.

```mermaid
sequenceDiagram
    autonumber
    actor User as Employee (Alice)
    participant LMS as LMS Frontend (:6001)
    participant IdP as Keycloak IdP (:6080)
    participant LMS_API as LMS API (:6011)

    User->>LMS: 1. Navigate to http://localhost:6001
    LMS->>LMS: 2. Generate PKCE code_verifier & code_challenge (S256)
    LMS->>IdP: 3. Redirect to /auth?client_id=corporate-lms&response_type=code&code_challenge=...
    IdP-->>User: 4. Render Corporate Login Page
    User->>IdP: 5. Submit credentials (alice / password123)
    IdP->>IdP: 6. Authenticate & Create Keycloak SSO Session Cookie (AUTH_SESSION_ID)
    IdP-->>LMS: 7. Redirect with Authorization Code: /callback?code=AUTH_CODE_123
    LMS->>IdP: 8. POST /protocol/openid-connect/token (code + code_verifier)
    IdP->>IdP: 9. Validate code_verifier matches code_challenge
    IdP-->>LMS: 10. Return Access Token (JWT), ID Token & Refresh Token
    LMS->>LMS_API: 11. GET /api/courses (Authorization: Bearer <JWT>)
    LMS_API-->>LMS: 12. Return enrolled courses JSON
    LMS-->>User: 13. Render LMS Dashboard
```

---

## 3. Sequence Diagram 2: Cross-Application Seamless SSO Flow

Once logged into LMS, Alice navigates to TMS (:6002). TMS uses silent SSO iframe checking (`silent-check-sso.html`) to authenticate instantly without prompting for credentials.

```mermaid
sequenceDiagram
    autonumber
    actor User as Employee (Alice)
    participant LMS as LMS Frontend (:6001)
    participant TMS as TMS Frontend (:6002)
    participant IdP as Keycloak IdP (:6080)

    User->>LMS: 1. Logged into LMS (Active Session in Keycloak)
    User->>TMS: 2. Click "Open TMS" -> Navigate to http://localhost:6002
    TMS->>TMS: 3. Initialize Keycloak adapter (onLoad: 'check-sso')
    TMS->>IdP: 4. Hidden iframe request: /auth?prompt=none&client_id=corporate-tms
    Note over IdP: Keycloak reads Alice's existing AUTH_SESSION_ID cookie
    IdP-->>TMS: 5. Iframe callback returns Authorization Code for TMS client
    TMS->>IdP: 6. POST /token (Exchange code for TMS-scoped Access Token)
    IdP-->>TMS: 7. Return TMS Access Token & User Claims
    TMS-->>User: 8. Render TMS Dashboard (Instant Single Sign-On, Zero Login Prompts!)
```

---

## 4. Sequence Diagram 3: Frontend-to-Backend API Token Validation (Stateless JWKS)

Product APIs validate Bearer JWTs statelessly without querying Keycloak's database on every incoming request.

```mermaid
sequenceDiagram
    autonumber
    participant Frontend as Product Frontend (React/Angular)
    participant API as Product API (Express / .NET)
    participant JWKS as Keycloak JWKS Endpoint (:6080)
    participant DB as Isolated Product DB

    Frontend->>API: 1. HTTP Request + Header "Authorization: Bearer <JWT>"
    API->>API: 2. Parse JWT Header (alg: RS256, kid: "key_xyz")
    alt JWKS Cache Expired or Missing
        API->>JWKS: 3. GET /protocol/openid-connect/certs
        JWKS-->>API: 4. Return Public Keys JSON (JWKS)
        API->>API: 5. Cache Public Keys in Memory
    end
    API->>API: 6. Verify RS256 Signature using cached Public Key
    API->>API: 7. Verify Claims: iss, exp, aud, and extract user sub/roles
    API->>DB: 8. Query local domain data using Keycloak sub UUID
    DB-->>API: 9. Return local domain records
    API-->>Frontend: 10. HTTP 200 OK + JSON Response
```

---

## 5. Sequence Diagram 4: Centralized Single Logout (SLO) Flow

When a user logs out from any product (e.g. ERP), Single Logout revokes the corporate session across all connected applications.

```mermaid
sequenceDiagram
    autonumber
    actor User as Employee (Alice)
    participant ERP as ERP Frontend (:6003)
    participant IdP as Keycloak IdP (:6080)
    participant LMS as LMS Frontend (:6001)
    participant TMS as TMS Frontend (:6002)

    User->>ERP: 1. Click "Sign Out of Corporate SSO"
    ERP->>IdP: 2. Redirect to /protocol/openid-connect/logout?id_token_hint=...
    IdP->>IdP: 3. Invalidate Keycloak Corporate Session & Clear Session Cookie
    IdP-->>ERP: 4. Redirect to post-logout URI: http://localhost:6003?logged_out=true
    ERP-->>User: 5. Render Signed Out Screen
    Note over LMS,TMS: Subsequent API requests from LMS/TMS fail with 401 when token expires
    User->>LMS: 6. User navigates back to LMS
    LMS->>IdP: 7. Silent check SSO fails (Session ended)
    LMS-->>User: 8. Render Public Landing Screen (Login Required)
```

---

## 6. Sequence Diagram 5: Token Expiration & Silent Refresh

Access tokens have a short lifespan (e.g. 5 minutes) to minimize exposure. The frontend silently renews tokens in the background before they expire.

```mermaid
sequenceDiagram
    autonumber
    participant Frontend as Product Frontend (React/Angular)
    participant IdP as Keycloak IdP (:6080)
    participant API as Backend API

    Note over Frontend: Token lifespan timer reaches expiry threshold (e.g. 60s remaining)
    Frontend->>IdP: 1. POST /token (grant_type=refresh_token, refresh_token=...)
    alt Keycloak Session Active
        IdP-->>Frontend: 2. Return fresh Access Token (JWT) & rotated Refresh Token
        Frontend->>Frontend: 3. Update in-memory token state
        Frontend->>API: 4. GET /api/data (Authorization: Bearer <Fresh_JWT>)
        API-->>Frontend: 5. 200 OK (Uninterrupted user experience)
    else Keycloak Session Expired / Revoked
        IdP-->>Frontend: 6. 400 Bad Request (Session inactive)
        Frontend->>Frontend: 7. Clear local user context
        Frontend-->>User: 8. Redirect to Login Screen
    end
```

---

## 7. Protocol and Port Allocation Reference

| Component | Protocol / Standard | Port | Client ID / Target |
| :--- | :--- | :--- | :--- |
| **Keycloak IdP** | OpenID Connect 1.0 / OAuth 2.0 | `6080` | Realm: `corporate` |
| **Keycloak DB** | PostgreSQL Wire Protocol | `6043` | `keycloak` database |
| **LMS Frontend** | OIDC Authorization Code + PKCE | `6001` | `corporate-lms` |
| **TMS Frontend** | OIDC Authorization Code + PKCE | `6002` | `corporate-tms` |
| **ERP Frontend** | OIDC Authorization Code + PKCE | `6003` | `corporate-erp` |
| **LMS Backend** | Stateless JWT (RS256) | `6011` | Audience / Scopes |
| **TMS Backend** | Stateless JWT (RS256) | `6012` | Audience / Scopes |
| **ERP Backend** | Stateless JWT (RS256) | `6013` | Audience / Scopes |
