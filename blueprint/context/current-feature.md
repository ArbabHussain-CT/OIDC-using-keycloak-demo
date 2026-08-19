# Fix: Multi-Tenant Data Scoping by Active Workspace & LMS Navbar Visibility

**Type:** Fix
**Status:** spec-ready

## The problem

1. **Static Data Without Tenant Scoping**:
   Switching the workspace in the header (e.g. from **Acme Corporation** to **Beta Dynamics LLC** or **Personal Workspace**) does not dynamically update or filter domain data in ERP (:6003), LMS (:6001), TMS (:6002), or Angular (:6004).
2. **LMS Navbar Org Switcher Visibility**:
   The workspace selector in LMS (:6001) needs to be prominently visible and styled with clear organization and personal badges across both authenticated and preview states.

## The fix

1. **Multi-Tenant Domain Data Scoping**:
   - Seed distinct multi-tenant data sets across all products:
     - **🏢 Acme Corporation (`org_acme_101`)**:
       - LMS: Enterprise Onboarding 2026, Advanced React & Node Architecture, Executive Leadership 101.
       - TMS: Q3 Enterprise Tech Training, Agile Scrum Certification, Global Staff Schedules.
       - ERP: 200 Employees, Departments: Engineering, Sales, HR, Finance. Q3 Revenue: $1,250,000.
     - **🏭 Beta Dynamics LLC (`org_beta_202`)**:
       - LMS: Beta Client Training, ISO 27001 Security Fundamentals.
       - TMS: Beta Staff Fast-Track, Cloud Migration Workshops.
       - ERP: 45 Employees, Departments: Client Operations, Logistics. Q3 Revenue: $340,000.
     - **👤 Personal Workspace (`personal_alice_999`)**:
       - LMS: Solo Freelancer Web Dev Bootcamp, Personal Python Mastery.
       - TMS: Personal Learning Plan, 1-on-1 Mentorship Sessions.
       - ERP: 1 Solo Account, Department: Freelance / Consulting. Q3 Invoices: $18,500.
   - Update API routes in `lms-api` (:6011), `tms-api` (:6012), and `erp-api` (:6013) to filter data by `req.headers['x-tenant-id']` or active tenant context.
   - Update frontends (LMS, TMS, ERP, Angular) to listen to `sso:workspace-change` events, pass `X-Tenant-ID` with requests, and re-fetch dashboard state live.
2. **Navbar Workspace Selector Visibility**:
   - Ensure `WorkspaceSelector` is mounted in LMS, TMS, ERP, and Angular navbars with responsive spacing and persistent badge display.

## Build steps

- [x] **Step 1 - Backend Multi-Tenant Data Isolation (`lms-api`, `tms-api`, `erp-api`)** - Implement tenant-scoped database mock repositories in LMS, TMS, and ERP APIs that filter by `X-Tenant-ID`. *Done when:* APIs return different datasets for `org_acme_101`, `org_beta_202`, and `personal_alice_999`.
- [ ] **Step 2 - Dynamic Frontend Dashboard Tenant Binding** - Update `Dashboard.tsx` in `apps/lms-web`, `apps/tms-web`, `apps/erp-web`, and `apps/angular-web` to react to `sso:workspace-change` events and render tenant-specific records in real-time. *Done when:* Switching workspaces in the header instantly refreshes all metrics, tables, and records.
- [ ] **Step 3 - Verify and Test Suite** - Implement `scripts/test-tenant-data-scoping.ts` verifying that switching tenant IDs changes the returned data across all 4 products. *Done when:* `npm run test:scoping`, `typecheck`, and `build` pass 100%.

## Files / areas

- `apps/lms-api/src/`
- `apps/tms-api/src/`
- `apps/erp-api/src/`
- `apps/lms-web/src/components/`
- `apps/tms-web/src/components/`
- `apps/erp-web/src/components/`
- `apps/angular-web/src/`
- `scripts/test-tenant-data-scoping.ts`

## Verify

1. Run `npm run test:scoping` to verify multi-tenant data isolation.
2. In browser at `http://localhost:6003` or `http://localhost:6001`, click the Workspace dropdown and switch between **Acme Corporation**, **Beta Dynamics**, and **Personal Workspace**.
3. Verify that the displayed courses, plans, and employee counts change immediately.
