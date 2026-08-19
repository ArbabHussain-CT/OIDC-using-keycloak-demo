/**
 * Test Suite: Feature 43 - B2B & B2C Workspace Context Verification Suite
 * Tests workspace types, UI selector mounting, tenant ID extraction, and multi-tenant scoping.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { DEFAULT_WORKSPACES, WorkspaceInfo } from '../packages/shared-types/src/index.js';
import { createTenantMiddleware } from '../packages/auth-server/src/middleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

let totalTests = 0;
let passedTests = 0;

function assert(condition: boolean, message: string) {
  totalTests++;
  if (!condition) {
    console.error(`  ❌ FAIL: ${message}`);
    process.exit(1);
  }
  passedTests++;
  console.log(`  ✓ ${message}`);
}

async function runTestSuite() {
  console.log('================================================================');
  console.log('  Feature 43: B2B & B2C Workspace Context Verification Suite');
  console.log('================================================================\n');

  // 1. Check Shared Types & Default Workspaces
  console.log('[Test 1: Workspace Contracts in @corporate-sso/shared-types]');
  assert(DEFAULT_WORKSPACES.length >= 3, `DEFAULT_WORKSPACES defines ${DEFAULT_WORKSPACES.length} default workspaces`);

  const acme = DEFAULT_WORKSPACES.find((w) => w.tenantId === 'org_acme_101');
  const beta = DEFAULT_WORKSPACES.find((w) => w.tenantId === 'org_beta_202');
  const personal = DEFAULT_WORKSPACES.find((w) => w.tenantId === 'personal_alice_999');

  assert(Boolean(acme && acme.type === 'b2b' && acme.role === 'org_admin'), 'Acme Corporation is configured as B2B Org Admin');
  assert(Boolean(beta && beta.type === 'b2b' && beta.role === 'member'), 'Beta Dynamics is configured as B2B Member');
  assert(Boolean(personal && personal.type === 'b2c' && personal.role === 'personal'), 'Personal Workspace is configured as B2C Solo');

  // 2. Check WorkspaceSelector Export
  console.log('\n[Test 2: WorkspaceSelector Component Export]');
  const wsPath = path.join(ROOT_DIR, 'packages/auth-client/src/components/WorkspaceSelector.tsx');
  const indexPath = path.join(ROOT_DIR, 'packages/auth-client/src/index.ts');

  assert(fs.existsSync(wsPath), 'File exists: packages/auth-client/src/components/WorkspaceSelector.tsx');
  const wsContent = fs.readFileSync(wsPath, 'utf-8');
  const indexContent = fs.readFileSync(indexPath, 'utf-8');

  assert(wsContent.includes('export const WorkspaceSelector: React.FC'), 'WorkspaceSelector exports React functional component');
  assert(indexContent.includes("export * from './components/WorkspaceSelector.js'"), 'auth-client index.ts re-exports WorkspaceSelector');
  assert(wsContent.includes('sso_active_tenant'), 'WorkspaceSelector persists active tenant in localStorage');
  assert(wsContent.includes('sso:workspace-change'), 'WorkspaceSelector broadcasts custom workspace change events');

  // 3. Check Frontends Integration (LMS, TMS, ERP, Angular)
  console.log('\n[Test 3: Navbar Integration Across Frontends]');
  const lmsNavbar = fs.readFileSync(path.join(ROOT_DIR, 'apps/lms-web/src/components/Navbar.tsx'), 'utf-8');
  const tmsNavbar = fs.readFileSync(path.join(ROOT_DIR, 'apps/tms-web/src/components/Navbar.tsx'), 'utf-8');
  const erpNavbar = fs.readFileSync(path.join(ROOT_DIR, 'apps/erp-web/src/components/Navbar.tsx'), 'utf-8');
  const angularApp = fs.readFileSync(path.join(ROOT_DIR, 'apps/angular-web/src/app/app.component.ts'), 'utf-8');

  assert(lmsNavbar.includes('<WorkspaceSelector />'), 'LMS Navbar mounts WorkspaceSelector component');
  assert(tmsNavbar.includes('<WorkspaceSelector />'), 'TMS Navbar mounts WorkspaceSelector component');
  assert(erpNavbar.includes('<WorkspaceSelector />'), 'ERP Navbar mounts WorkspaceSelector component');
  assert(angularApp.includes('angularWorkspaceBtn') && angularApp.includes('angularWorkspacePopover'), 'Angular app defines workspace switcher and popover');

  // 4. Check Backend Multi-Tenant Scoping Middleware
  console.log('\n[Test 4: Backend Multi-Tenant Scoping Middleware]');
  const middleware = createTenantMiddleware('org_acme_101');

  // Test 4a: Default Tenant Resolution
  const mockReq1: any = { headers: {}, query: {} };
  const mockRes1: any = {};
  let nextCalled1 = false;
  middleware(mockReq1, mockRes1, () => { nextCalled1 = true; });

  assert(nextCalled1, 'Tenant middleware invoked next()');
  assert(mockReq1.tenantId === 'org_acme_101', 'Resolved default tenant org_acme_101 when no headers present');
  assert(mockReq1.workspace?.name === 'Acme Corporation', 'Resolved Acme Corporation workspace context');

  // Test 4b: Custom Header Resolution (X-Tenant-ID: org_beta_202)
  const mockReq2: any = { headers: { 'x-tenant-id': 'org_beta_202' }, query: {} };
  let nextCalled2 = false;
  middleware(mockReq2, mockRes1, () => { nextCalled2 = true; });

  assert(nextCalled2, 'Tenant middleware invoked next() with header');
  assert(mockReq2.tenantId === 'org_beta_202', 'Extracted X-Tenant-ID header org_beta_202');
  assert(mockReq2.workspace?.name === 'Beta Dynamics LLC', 'Resolved Beta Dynamics LLC workspace context');

  // Test 4c: B2C Personal Workspace Resolution (X-Tenant-ID: personal_alice_999)
  const mockReq3: any = { headers: { 'x-tenant-id': 'personal_alice_999' }, query: {} };
  let nextCalled3 = false;
  middleware(mockReq3, mockRes1, () => { nextCalled3 = true; });

  assert(mockReq3.tenantId === 'personal_alice_999', 'Extracted B2C personal_alice_999 tenant');
  assert(mockReq3.workspace?.type === 'b2c', 'Identified workspace type as B2C');

  console.log('\n================================================================');
  console.log(`  All ${passedTests}/${totalTests} Workspace Context Verification Tests Passed!`);
  console.log('================================================================\n');
}

runTestSuite().catch((err) => {
  console.error('\n❌ Workspace context test suite failed:', err);
  process.exit(1);
});
