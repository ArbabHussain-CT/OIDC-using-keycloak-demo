# Build Plan

## MVP - Corporate Multi-Product SSO

* [x] 1. **Monorepo foundation** - create the Turborepo workspace containing three independent products, each with a separate frontend and backend
* [x] 2. **Local infrastructure** - configure Docker Compose for Keycloak and PostgreSQL using the 6000-series ports
* [x] 3. **Corporate Keycloak realm** - create the corporate realm, initial users, groups, roles, and base identity configuration
* [x] 4. **LMS Keycloak client** - configure a dedicated OIDC client for the Corporate LMS frontend
* [x] 5. **TMS Keycloak client** - configure a dedicated OIDC client for the Corporate TMS frontend
* [x] 6. **ERP Keycloak client** - configure a dedicated OIDC client for the Corporate ERP frontend
* [x] 7. **LMS frontend authentication** - integrate the LMS React frontend with Keycloak login, callback, authenticated state, protected routes, and logout
* [x] 8. **LMS backend authentication** - configure the independent LMS Node.js API to validate Keycloak access tokens without owning user authentication
* [x] 9. **LMS frontend-to-backend authorization** - send the Keycloak access token from LMS frontend to LMS API and validate the authenticated user and roles
* [x] 10. **TMS frontend authentication** - integrate the TMS React frontend with Keycloak login, callback, authenticated state, protected routes, and logout
* [x] 11. **TMS backend authentication** - configure the independent TMS Node.js API to validate Keycloak access tokens
* [x] 12. **TMS frontend-to-backend authorization** - demonstrate authenticated TMS API requests and role-based authorization
* [x] 13. **ERP frontend authentication** - integrate the ERP React frontend with Keycloak login, callback, authenticated state, protected routes, and logout
* [x] 14. **ERP backend authentication** - configure the independent ERP Node.js API to validate Keycloak access tokens
* [x] 15. **ERP frontend-to-backend authorization** - demonstrate authenticated ERP API requests and role-based authorization
* [x] 16. **Cross-application SSO** - demonstrate logging into LMS once and accessing TMS and ERP without entering credentials again
* [x] 17. **Independent application sessions** - demonstrate that each product maintains its own application session/token state while trusting the same Keycloak identity
* [x] 18. **Centralized logout** - implement Keycloak logout and demonstrate the effect across LMS, TMS, and ERP
* [x] 19. **Corporate roles and permissions** - demonstrate common corporate roles and product-specific roles across all three products
* [x] 20. **User identity mapping** - demonstrate how each independent backend identifies the same Keycloak user without maintaining separate login credentials
* [x] 21. **Token and claims demonstration** - expose development-only authentication information showing issuer, subject, client, audience, expiry, scopes, and roles
* [x] 22. **Error and expiry handling** - demonstrate unauthenticated requests, expired tokens, invalid tokens, insufficient permissions, and redirect-to-login behavior
* [x] 23. **Shared integration package** - create optional shared frontend/backend integration utilities that simplify Keycloak integration without coupling the three applications


* [x] 24. **Existing-application integration simulation** - demonstrate how an existing independent LMS, TMS, and ERP could add SSO with minimal changes
* [x] 25. **Integration documentation** - document the exact changes required to integrate Keycloak into an existing frontend and backend
* [x] 26. **Architecture documentation** - document the complete enterprise SSO architecture and request/token flows
* [x] 27. **End-to-end SSO demonstration** - verify LMS → TMS → ERP login, authorization, API access, session expiry, and logout
* [x] 28. **Pitch-ready demonstration** - prepare a clean demo flow showing the business and technical value of centralized SSO

## Post-MVP

* [ ] 29. **Refresh token handling** - demonstrate automatic access-token renewal and expired-session recovery
* [ ] 30. **Corporate groups** - introduce departments, business units, and organizational groups
* [ ] 31. **Custom claims** - add organization, employee ID, department, and product-specific claims
* [ ] 32. **Backend role enforcement** - strengthen product APIs with policy-based authorization
* [ ] 33. **Existing-user mapping** - demonstrate mapping an existing application's users to Keycloak identities
* [ ] 34. **User provisioning strategy** - demonstrate manual, API-driven, or event-driven user provisioning
* [ ] 35. **Enterprise identity federation** - demonstrate integration with Microsoft Entra ID, Active Directory, or another external Identity Provider
* [ ] 36. **Service-to-service authentication** - demonstrate backend-to-backend authentication using Keycloak service accounts
* [ ] 37. **Central identity administration** - demonstrate Keycloak administration of users, roles, groups, and sessions
* [ ] 38. **Production deployment architecture** - demonstrate reverse proxy, HTTPS, domains, secure cookies, and production Keycloak configuration
* [ ] 39. **Migration strategy** - document a phased migration strategy for integrating existing LMS, TMS, and ERP applications without rewriting them
* [x] 40. **.NET API integration** - demonstrate ASP.NET Core (.NET 8/9 C#) Web API validating Keycloak Bearer JWTs using native Microsoft.AspNetCore.Authentication.JwtBearer
* [x] 41. **Angular frontend integration** - demonstrate Angular Single Page Application with Keycloak SSO using keycloak-angular / OIDC PKCE
* [x] 42. **9-Dot App Switcher (Waffle Menu)** - create a unified top navigation app launcher (similar to Google / Zoho) across LMS, TMS, ERP, and Angular for 1-click seamless cross-product switching
* [x] 43. **B2B & B2C Workspace Context** - implement dynamic Organization (B2B tenant) and Personal Workspace (B2C) context with tenant_id claims and multi-tenant row-level security
* [ ] 44. **App Subscription Gate & Paywall** - demonstrate commercial app licensing, subscription gating (Zoho One bundle vs per-app tiers), and simulated upgrade modals for unpurchased apps
* [x] 45. **B2B & B2C Self-Service Registration & Onboarding** - implement automated registration flow, personal vs organization workspace provisioning wizard, and team member invitation simulation
