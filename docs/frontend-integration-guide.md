# Frontend Integration Guide: Keycloak Single Sign-On (SSO)

This guide documents the exact procedure for integrating Keycloak Single Sign-On into React and Single Page Applications (SPAs) using the lightweight `@corporate-sso/auth-client` package and OIDC Authorization Code Flow with PKCE.

---

## 1. Overview & Architecture

Modern frontend applications delegate all authentication to Keycloak rather than managing local login credentials, custom session cookies, or bespoke password reset flows.

```
+------------------+         1. Redirect to Login         +-------------------+
|                  | -----------------------------------> |                   |
|                  |                                      |     Keycloak      |
|    React SPA     | <----------------------------------- |   Identity IdP    |
| (LMS, TMS, ERP)  |       2. Auth Code + PKCE Verify     |      (:6080)      |
|                  |                                      +-------------------+
|                  |         3. Bearer Token Request
|                  | -----------------------------------> +-------------------+
|                  |                                      |   Node.js API     |
+------------------+                                      | (:6011/:6012/:6013|
                                                          +-------------------+
```

### Key Benefits
- **Zero Credential Handling**: The frontend never handles or stores user passwords.
- **Cross-App SSO**: Logging in once grants seamless access across LMS (`:6001`), TMS (`:6002`), and ERP (`:6003`).
- **PKCE Security**: Protects against authorization code interception attacks using SHA-256 code verifiers.

---

## 2. Installation

In your React workspace or package:

```bash
npm install @corporate-sso/auth-client keycloak-js
```

---

## 3. Step-by-Step Integration

### Step 3.1: Configure `<KeycloakAuthProvider>` in App Root

Wrap your root application component with `<KeycloakAuthProvider>`. This initializes the Keycloak adapter on application startup and listens for token lifecycle events.

```tsx
// src/main.tsx or src/App.tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { KeycloakAuthProvider } from '@corporate-sso/auth-client';
import { Dashboard } from './components/Dashboard';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <KeycloakAuthProvider
      config={{
        url: 'http://localhost:6080',
        realm: 'corporate',
        clientId: 'corporate-lms', // or corporate-tms, corporate-erp
      }}
      initOptions={{
        onLoad: 'check-sso',
        silentCheckSsoRedirectUri: `${window.location.origin}/silent-check-sso.html`,
        pkceMethod: 'S256',
      }}
    >
      <Dashboard />
    </KeycloakAuthProvider>
  </React.StrictMode>
);
```

---

### Step 3.2: Consume Authentication State with `useAuth()`

Any child component can inspect user identity, claims, access tokens, and trigger login/logout flows via the `useAuth()` hook.

```tsx
// src/components/UserProfile.tsx
import React from 'react';
import { useAuth } from '@corporate-sso/auth-client';

export const UserProfile: React.FC = () => {
  const { isAuthenticated, user, token, login, logout, isLoading } = useAuth();

  if (isLoading) {
    return <div>Authenticating with Keycloak...</div>;
  }

  if (!isAuthenticated) {
    return (
      <button onClick={() => login()} className="btn btn-primary">
        Sign In with Corporate SSO
      </button>
    );
  }

  return (
    <div className="user-profile">
      <h3>Welcome, {user?.name || user?.username}!</h3>
      <p>Email: {user?.email}</p>
      <p>Subject ID: <code>{user?.id}</code></p>
      <p>Assigned Roles: <code>{user?.roles?.join(', ')}</code></p>
      <button onClick={() => logout()} className="btn btn-secondary">
        Sign Out
      </button>
    </div>
  );
};
```

---

### Step 3.3: Route Protection & Role Gates

Guard protected pages or components using authentication and role helper checks:

```tsx
// src/components/AdminRoute.tsx
import React from 'react';
import { useAuth } from '@corporate-sso/auth-client';

interface ProtectedProps {
  requiredRole?: string;
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedProps> = ({ requiredRole, children }) => {
  const { isAuthenticated, user, login } = useAuth();

  if (!isAuthenticated) {
    return (
      <div className="auth-gate">
        <p>You must sign in to view this page.</p>
        <button onClick={() => login()}>Sign In</button>
      </div>
    );
  }

  if (requiredRole && !user?.roles?.includes(requiredRole)) {
    return (
      <div className="access-denied">
        <h3>403 Forbidden</h3>
        <p>Role <code>{requiredRole}</code> is required to access this resource.</p>
      </div>
    );
  }

  return <>{children}</>;
};
```

---

### Step 3.4: Inject Bearer Tokens into API Requests

Pass the Keycloak JWT token in the standard `Authorization` header when requesting data from backend APIs:

```typescript
// src/services/api.ts
export async function fetchWithAuth(url: string, token: string | null, options: RequestInit = {}) {
  const headers = new Headers(options.headers || {});
  
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    console.warn('Access token rejected or expired');
  }

  return response;
}
```

---

### Step 3.5: Centralized Single Logout (SLO)

Calling `logout()` triggers standard OIDC Front-Channel Logout, revoking the active session in Keycloak and across all participating corporate applications:

```typescript
const { logout } = useAuth();

// Trigger Single Logout and return to home page
const handleLogout = () => {
  logout({
    redirectUri: `${window.location.origin}?logged_out=true`,
  });
};
```

---

### Step 3.6: Vanilla JS & Custom Client Initialization

For non-React frameworks or custom initialization flows, instantiate Keycloak directly using `createKeycloakClient`:

```typescript
import { createKeycloakClient } from '@corporate-sso/auth-client';

const client = createKeycloakClient({
  url: 'http://localhost:6080',
  realm: 'corporate',
  clientId: 'corporate-lms',
});

// Initialize OIDC Adapter
await client.initKeycloak({ onLoad: 'check-sso' });
```

---

## 4. Migration Summary: Before vs After

| Concern | Legacy Application | Keycloak SSO Adoption |
| :--- | :--- | :--- |
| **Login Form** | Custom modal + local state | Redirect to centralized Keycloak login |
| **Session Tracking** | Stateful session cookie | Stateless OIDC token in memory |
| **Cross-App SSO** | Not possible across domains | Instant SSO via shared Keycloak realm |
| **Code Changes** | Hundreds of lines of auth logic | **< 15 lines** in `App.tsx` & `api.ts` |

---

## 5. Angular Frontend Integration Guide

Angular applications integrate with Keycloak using `keycloak-angular` and `keycloak-js` via `APP_INITIALIZER` and standard HTTP interceptors.

### 5.1: Install Dependencies
```bash
npm install keycloak-angular keycloak-js
```

### 5.2: Initialize Keycloak in `app.config.ts` (Angular Standalone)
```typescript
import { ApplicationConfig, APP_INITIALIZER } from '@angular/core';
import { provideHttpClient, withInterceptorsFromDi, HTTP_INTERCEPTORS } from '@angular/common/http';
import { KeycloakService, KeycloakBearerInterceptor } from 'keycloak-angular';

function initializeKeycloak(keycloak: KeycloakService) {
  return () =>
    keycloak.init({
      config: {
        url: 'http://localhost:6080',
        realm: 'corporate',
        clientId: 'corporate-lms', // or your Angular client ID
      },
      initOptions: {
        onLoad: 'check-sso',
        silentCheckSsoRedirectUri: window.location.origin + '/assets/silent-check-sso.html',
        pkceMethod: 'S256',
      },
      enableBearerInterceptor: true,
      bearerExcludedUrls: ['/assets', '/api/health'],
    });
}

export const appConfig: ApplicationConfig = {
  providers: [
    KeycloakService,
    provideHttpClient(withInterceptorsFromDi()),
    {
      provide: APP_INITIALIZER,
      useFactory: initializeKeycloak,
      multi: true,
      deps: [KeycloakService],
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: KeycloakBearerInterceptor,
      multi: true,
    },
  ],
};
```

### 5.3: Route Guard in Angular (`auth.guard.ts`)
```typescript
import { Injectable } from '@angular/core';
import { Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { KeycloakAuthGuard, KeycloakService } from 'keycloak-angular';

@Injectable({ providedIn: 'root' })
export class AuthGuard extends KeycloakAuthGuard {
  constructor(router: Router, keycloak: KeycloakService) {
    super(router, keycloak);
  }

  async isAccessAllowed(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Promise<boolean> {
    if (!this.authenticated) {
      await this.keycloakAngular.login({
        redirectUri: window.location.origin + state.url,
      });
      return false;
    }

    const requiredRoles = route.data['roles'] as Array<string>;
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    return requiredRoles.every((role) => this.roles.includes(role));
  }
}
```

### 5.4: Component Usage in Angular
```typescript
import { Component, OnInit } from '@angular/core';
import { KeycloakService } from 'keycloak-angular';

@Component({
  selector: 'app-dashboard',
  template: `
    <div *ngIf="isLoggedIn">
      <h2>Welcome, {{ username }}!</h2>
      <button (click)="logout()">Sign Out</button>
    </div>
    <button *ngIf="!isLoggedIn" (click)="login()">Sign In with Corporate SSO</button>
  `,
})
export class DashboardComponent implements OnInit {
  isLoggedIn = false;
  username = '';

  constructor(private readonly keycloak: KeycloakService) {}

  async ngOnInit() {
    this.isLoggedIn = await this.keycloak.isLoggedIn();
    if (this.isLoggedIn) {
      const profile = await this.keycloak.loadUserProfile();
      this.username = profile.username || '';
    }
  }

  login() {
    this.keycloak.login();
  }

  logout() {
    this.keycloak.logout(window.location.origin);
  }
}
```
