# Corporate Angular Web Portal (Keycloak SSO Integration)

This application demonstrates native Keycloak OpenID Connect (OIDC) Single Sign-On (SSO) in an Angular Single Page Application running on **Port 6004**.

---

## 🚀 Key Architectural Highlights

1. **`APP_INITIALIZER` / Keycloak Initialization**:
   - Boots `Keycloak` with `onLoad: 'check-sso'` and `pkceMethod: 'S256'`.
   - Uses `silent-check-sso.html` iframe for background token discovery across browser tabs.

2. **Route Guards & HTTP Interceptors**:
   - `AuthGuard` checks `keycloak.authenticated` and enforces role criteria (`realmAccess.roles`).
   - `ApiService` injects `Authorization: Bearer <access_token>` into API requests and auto-refreshes tokens.

---

## 🏃 Running the Angular Portal

```bash
cd apps/angular-web
npm run dev
```
Navigate to [`http://localhost:6004`](http://localhost:6004).
