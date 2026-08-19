/**
 * Test Suite: Enterprise Multi-Tenant Isolation & User Scoping
 * Verifies strict cryptographic tenant authorization and user workspace segregation.
 */
import { 
  isUserAuthorizedForTenant, 
  DEFAULT_USER_WORKSPACES, 
  DEFAULT_USER_MEMBERSHIPS 
} from '../packages/shared-types/src/index.js';
import { requireTenantAccess } from '../packages/auth-server/src/middleware.js';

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

async function runTests() {
  console.log('================================================================');
  console.log('  Enterprise Multi-Tenant Isolation & User Scoping Test Suite');
  console.log('================================================================\n');

  // 1. Check Default User Memberships
  console.log('[Test 1: User Membership Scoping Contracts]');
  assert(DEFAULT_USER_MEMBERSHIPS['alice'].includes('org_acme_101'), 'Alice is an authorized member of Acme Corporation');
  assert(DEFAULT_USER_MEMBERSHIPS['alice'].includes('personal_alice_999'), 'Alice has her personal workspace');
  assert(!DEFAULT_USER_MEMBERSHIPS['alice'].includes('org_beta_202'), 'Alice is NOT a member of Beta Dynamics LLC');

  assert(DEFAULT_USER_MEMBERSHIPS['bob'].includes('org_beta_202'), 'Bob is an authorized member of Beta Dynamics LLC');
  assert(!DEFAULT_USER_MEMBERSHIPS['bob'].includes('org_acme_101'), 'Bob is NOT a member of Acme Corporation');

  // 2. Check isUserAuthorizedForTenant Validation
  console.log('\n[Test 2: Tenant Authorization Policy Enforcement]');
  assert(isUserAuthorizedForTenant('alice', 'org_acme_101'), 'isUserAuthorizedForTenant: Alice -> org_acme_101 (ALLOWED)');
  assert(!isUserAuthorizedForTenant('alice', 'org_beta_202'), 'isUserAuthorizedForTenant: Alice -> org_beta_202 (BLOCKED)');
  assert(!isUserAuthorizedForTenant('alice', 'org_awesome_999'), 'isUserAuthorizedForTenant: Alice -> uninvited org_awesome_999 (BLOCKED)');

  assert(isUserAuthorizedForTenant('bob', 'org_beta_202'), 'isUserAuthorizedForTenant: Bob -> org_beta_202 (ALLOWED)');
  assert(!isUserAuthorizedForTenant('bob', 'org_acme_101'), 'isUserAuthorizedForTenant: Bob -> org_acme_101 (BLOCKED)');

  assert(isUserAuthorizedForTenant('tony', 'personal_tony_123'), 'isUserAuthorizedForTenant: Tony -> personal_tony_123 (ALLOWED)');
  assert(!isUserAuthorizedForTenant('tony', 'org_acme_101'), 'isUserAuthorizedForTenant: Tony -> org_acme_101 (BLOCKED)');

  // 3. Check Backend Middleware Access Control (requireTenantAccess)
  console.log('\n[Test 3: Backend requireTenantAccess Middleware Checks]');
  const tenantGuard = requireTenantAccess();

  // Test 3a: Alice requests Acme Corporation -> 200 OK
  let alicePassed = false;
  const reqAliceAllowed: any = {
    user: { username: 'alice', id: 'alice-uuid', roles: ['employee'] },
    headers: { 'x-tenant-id': 'org_acme_101' },
  };
  const resAliceAllowed: any = {};
  tenantGuard(reqAliceAllowed, resAliceAllowed, () => { alicePassed = true; });
  assert(alicePassed, 'requireTenantAccess: Alice accessing Acme Corporation proceeds to next()');

  // Test 3b: Alice requests Beta Dynamics -> 403 Forbidden
  let aliceBlockedStatus = 0;
  let aliceBlockedBody: any = null;
  const reqAliceBlocked: any = {
    user: { username: 'alice', id: 'alice-uuid', roles: ['employee'] },
    headers: { 'x-tenant-id': 'org_beta_202' },
  };
  const resAliceBlocked: any = {
    status(code: number) {
      aliceBlockedStatus = code;
      return this;
    },
    json(body: any) {
      aliceBlockedBody = body;
    },
  };
  tenantGuard(reqAliceBlocked, resAliceBlocked, () => {});
  assert(aliceBlockedStatus === 403, 'requireTenantAccess: Alice accessing Beta Dynamics rejected with HTTP 403 Forbidden');
  assert(aliceBlockedBody?.error === 'Forbidden', 'Response body indicates Forbidden error');

  // Test 3c: Alice requests Awesome Org -> 403 Forbidden
  let awesomeBlockedStatus = 0;
  const reqAliceAwesome: any = {
    user: { username: 'alice', id: 'alice-uuid', roles: ['employee'] },
    headers: { 'x-tenant-id': 'org_awesome_123' },
  };
  const resAliceAwesome: any = {
    status(code: number) {
      awesomeBlockedStatus = code;
      return this;
    },
    json() {},
  };
  tenantGuard(reqAliceAwesome, resAliceAwesome, () => {});
  assert(awesomeBlockedStatus === 403, 'requireTenantAccess: Alice accessing unowned Awesome Org rejected with HTTP 403 Forbidden');

  // 4. Check User-Scoped Workspaces Segregation
  console.log('\n[Test 4: User Workspace Segregation]');
  assert(DEFAULT_USER_WORKSPACES['alice'].some(w => w.tenantId === 'org_acme_101'), 'Alice workspace list contains Acme Corporation');
  assert(!DEFAULT_USER_WORKSPACES['alice'].some(w => w.tenantId === 'org_beta_202'), 'Alice workspace list DOES NOT contain Beta Dynamics');
  assert(DEFAULT_USER_WORKSPACES['bob'].some(w => w.tenantId === 'org_beta_202'), 'Bob workspace list contains Beta Dynamics');
  assert(!DEFAULT_USER_WORKSPACES['bob'].some(w => w.tenantId === 'org_acme_101'), 'Bob workspace list DOES NOT contain Acme Corporation');

  console.log('\n================================================================');
  console.log(`  All ${passedTests}/${totalTests} Multi-Tenant Isolation Tests Passed!`);
  console.log('================================================================\n');
}

runTests().catch((err) => {
  console.error('❌ Tenant isolation test error:', err);
  process.exit(1);
});
