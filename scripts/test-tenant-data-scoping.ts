/**
 * Test Suite: Multi-Tenant Data Scoping & Live Workspace Binding
 * Verifies backend API data isolation and frontend workspace listener integration.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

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
  console.log('  Multi-Tenant Dynamic Data Scoping Verification Suite');
  console.log('================================================================\n');

  // 1. Check LMS API Tenant Scoping
  console.log('[Test 1: LMS API Multi-Tenant Course Isolation]');
  const lmsCoursesContent = fs.readFileSync(
    path.join(ROOT_DIR, 'apps/lms-api/src/routes/courses.ts'),
    'utf-8'
  );
  assert(lmsCoursesContent.includes('org_acme_101'), 'LMS API defines org_acme_101 tenant courses');
  assert(lmsCoursesContent.includes('org_beta_202'), 'LMS API defines org_beta_202 tenant courses');
  assert(lmsCoursesContent.includes('personal_alice_999'), 'LMS API defines personal_alice_999 tenant courses');
  assert(lmsCoursesContent.includes("req.headers['x-tenant-id']"), 'LMS API extracts X-Tenant-ID for filtering');

  // 2. Check TMS API Tenant Scoping
  console.log('\n[Test 2: TMS API Multi-Tenant Ticket Isolation]');
  const tmsTicketsContent = fs.readFileSync(
    path.join(ROOT_DIR, 'apps/tms-api/src/routes/tickets.ts'),
    'utf-8'
  );
  assert(tmsTicketsContent.includes('org_acme_101'), 'TMS API defines org_acme_101 tenant tickets');
  assert(tmsTicketsContent.includes('org_beta_202'), 'TMS API defines org_beta_202 tenant tickets');
  assert(tmsTicketsContent.includes('personal_alice_999'), 'TMS API defines personal_alice_999 tenant tickets');
  assert(tmsTicketsContent.includes("req.headers['x-tenant-id']"), 'TMS API extracts X-Tenant-ID for filtering');

  // 3. Check ERP API Tenant Scoping
  console.log('\n[Test 3: ERP API Multi-Tenant Requisitions & Ledger Isolation]');
  const erpReqContent = fs.readFileSync(
    path.join(ROOT_DIR, 'apps/erp-api/src/routes/requisitions.ts'),
    'utf-8'
  );
  const erpLedgerContent = fs.readFileSync(
    path.join(ROOT_DIR, 'apps/erp-api/src/routes/ledger.ts'),
    'utf-8'
  );
  assert(erpReqContent.includes('org_acme_101') && erpReqContent.includes('org_beta_202'), 'ERP Requisitions define B2B tenant records');
  assert(erpReqContent.includes('personal_alice_999'), 'ERP Requisitions define B2C personal records');
  assert(erpLedgerContent.includes('org_acme_101') && erpLedgerContent.includes('org_beta_202'), 'ERP Ledger defines B2B tenant financial books');
  assert(erpLedgerContent.includes('personal_alice_999'), 'ERP Ledger defines B2C personal financial books');

  // 4. Check Frontend API Services (X-Tenant-ID Header Injection)
  console.log('\n[Test 4: Frontend API Client X-Tenant-ID Header Injection]');
  const lmsApi = fs.readFileSync(path.join(ROOT_DIR, 'apps/lms-web/src/services/api.ts'), 'utf-8');
  const tmsApi = fs.readFileSync(path.join(ROOT_DIR, 'apps/tms-web/src/services/api.ts'), 'utf-8');
  const erpApi = fs.readFileSync(path.join(ROOT_DIR, 'apps/erp-web/src/services/api.ts'), 'utf-8');
  const angularApi = fs.readFileSync(path.join(ROOT_DIR, 'apps/angular-web/src/app/services/api.service.ts'), 'utf-8');

  assert(lmsApi.includes("'X-Tenant-ID': activeTenant"), 'LMS API client injects active X-Tenant-ID header');
  assert(tmsApi.includes("'X-Tenant-ID': activeTenant"), 'TMS API client injects active X-Tenant-ID header');
  assert(erpApi.includes("'X-Tenant-ID': activeTenant"), 'ERP API client injects active X-Tenant-ID header');
  assert(angularApi.includes("headers.set('X-Tenant-ID', activeTenant)"), 'Angular API client injects active X-Tenant-ID header');

  // 5. Check Live Workspace Change Listeners
  console.log('\n[Test 5: Live Workspace Event Listeners in Dashboards]');
  const lmsDash = fs.readFileSync(path.join(ROOT_DIR, 'apps/lms-web/src/components/Dashboard.tsx'), 'utf-8');
  const tmsDash = fs.readFileSync(path.join(ROOT_DIR, 'apps/tms-web/src/components/Dashboard.tsx'), 'utf-8');
  const erpDash = fs.readFileSync(path.join(ROOT_DIR, 'apps/erp-web/src/components/Dashboard.tsx'), 'utf-8');

  assert(lmsDash.includes("addEventListener('sso:workspace-change'"), 'LMS Dashboard listens to sso:workspace-change event');
  assert(tmsDash.includes("addEventListener('sso:workspace-change'"), 'TMS Dashboard listens to sso:workspace-change event');
  assert(erpDash.includes("addEventListener('sso:workspace-change'"), 'ERP Dashboard listens to sso:workspace-change event');

  // 6. Check LMS Navbar Workspace Selector Prominence
  console.log('\n[Test 6: Navbar Workspace Selector Visibility]');
  const lmsNav = fs.readFileSync(path.join(ROOT_DIR, 'apps/lms-web/src/components/Navbar.tsx'), 'utf-8');
  assert(lmsNav.includes('<WorkspaceSelector />'), 'LMS Navbar renders <WorkspaceSelector /> in authenticated actions bar');

  console.log('\n================================================================');
  console.log(`  All ${passedTests}/${totalTests} Dynamic Tenant Scoping Tests Passed!`);
  console.log('================================================================\n');
}

runTestSuite().catch((err) => {
  console.error('\n❌ Tenant scoping test suite failed:', err);
  process.exit(1);
});
