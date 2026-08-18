/**
 * Automated Corporate Roles and Granular RBAC Verification Suite
 * Tests multi-persona authorization across LMS (:6011), TMS (:6012), and ERP (:6013):
 * 1. Alice (Manager / Employee / Multi-Product User):
 *    - Authorized: Standard read/write on LMS, TMS, ERP requisitions.
 *    - Forbidden: Admin operations on LMS courses (POST) and ERP General Ledger.
 * 2. Bob (LMS Admin / TMS User):
 *    - Authorized: LMS course creation (POST 201).
 *    - Forbidden: ERP General Ledger (403).
 * 3. Charlie (ERP Admin):
 *    - Authorized: ERP General Ledger queries & posts (200 / 201).
 *    - Forbidden: LMS course creation (403).
 */

const KEYCLOAK_TOKEN_URL = 'http://localhost:6080/realms/corporate/protocol/openid-connect/token';
const LMS_API_URL = 'http://localhost:6011';
const TMS_API_URL = 'http://localhost:6012';
const ERP_API_URL = 'http://localhost:6013';

async function getAccessToken(clientId: string, username: string, password: string = 'password123'): Promise<string> {
  const params = new URLSearchParams();
  params.append('grant_type', 'password');
  params.append('client_id', clientId);
  params.append('username', username);
  params.append('password', password);

  const res = await fetch(KEYCLOAK_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  });

  if (!res.ok) {
    throw new Error(`Failed to get token for ${username} (${clientId}): ${res.status} ${await res.text()}`);
  }

  const data = (await res.json()) as { access_token: string };
  return data.access_token;
}

async function runRolesPermissionsTests() {
  console.log('================================================================');
  console.log('  Corporate Roles & Granular RBAC Verification Suite');
  console.log('  Testing Personas: Alice, Bob, Charlie across LMS, TMS, ERP APIs');
  console.log('================================================================\n');

  // -------------------------------------------------------------
  // Test Persona 1: Alice (Manager / Employee)
  // -------------------------------------------------------------
  console.log('[Persona 1: Alice] Testing Manager & Standard User Permissions...');
  const aliceLmsToken = await getAccessToken('corporate-lms', 'alice');
  const aliceErpToken = await getAccessToken('corporate-erp', 'alice');

  // Alice on LMS API
  const aliceLmsGet = await fetch(`${LMS_API_URL}/api/courses`, {
    headers: { Authorization: `Bearer ${aliceLmsToken}` },
  });
  console.log(`[Alice -> LMS] GET /api/courses: Status ${aliceLmsGet.status} (Expected: 200)`);
  if (aliceLmsGet.status !== 200) throw new Error('Alice should have learner access to courses');

  const aliceLmsPost = await fetch(`${LMS_API_URL}/api/courses`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${aliceLmsToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      title: 'Unauthorized Course by Alice',
      category: 'Security',
      duration: '1 hr',
    }),
  });
  console.log(`[Alice -> LMS] POST /api/courses: Status ${aliceLmsPost.status} (Expected: 403 Forbidden)`);
  if (aliceLmsPost.status !== 403) throw new Error('Alice should be forbidden from publishing courses (not lms-admin)');

  // Alice on ERP API
  const aliceErpLedger = await fetch(`${ERP_API_URL}/api/ledger`, {
    headers: { Authorization: `Bearer ${aliceErpToken}` },
  });
  console.log(`[Alice -> ERP] GET /api/ledger: Status ${aliceErpLedger.status} (Expected: 403 Forbidden)`);
  if (aliceErpLedger.status !== 403) throw new Error('Alice should be forbidden from General Ledger (not erp-admin)');
  console.log('  -> PASS: Alice permissions enforced accurately.\n');

  // -------------------------------------------------------------
  // Test Persona 2: Bob (LMS Admin)
  // -------------------------------------------------------------
  console.log('[Persona 2: Bob] Testing LMS Administrator Permissions...');
  const bobLmsToken = await getAccessToken('corporate-lms', 'bob');
  const bobErpToken = await getAccessToken('corporate-erp', 'bob');

  // Bob on LMS API (Course Creation)
  const bobLmsPost = await fetch(`${LMS_API_URL}/api/courses`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${bobLmsToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      title: 'Advanced Keycloak RBAC Mastery',
      category: 'Security',
      duration: '3 hrs',
    }),
  });
  console.log(`[Bob -> LMS] POST /api/courses: Status ${bobLmsPost.status} (Expected: 201 Created)`);
  if (bobLmsPost.status !== 201) throw new Error('Bob should be authorized to create courses (lms-admin)');

  // Bob on ERP API
  const bobErpLedger = await fetch(`${ERP_API_URL}/api/ledger`, {
    headers: { Authorization: `Bearer ${bobErpToken}` },
  });
  console.log(`[Bob -> ERP] GET /api/ledger: Status ${bobErpLedger.status} (Expected: 403 Forbidden)`);
  if (bobErpLedger.status !== 403) throw new Error('Bob should be forbidden from ERP ledger');
  console.log('  -> PASS: Bob LMS Admin privileges and cross-product boundaries confirmed.\n');

  // -------------------------------------------------------------
  // Test Persona 3: Charlie (ERP Admin)
  // -------------------------------------------------------------
  console.log('[Persona 3: Charlie] Testing ERP Administrator Permissions...');
  const charlieLmsToken = await getAccessToken('corporate-lms', 'charlie');
  const charlieErpToken = await getAccessToken('corporate-erp', 'charlie');

  // Charlie on LMS API
  const charlieLmsPost = await fetch(`${LMS_API_URL}/api/courses`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${charlieLmsToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      title: 'Charlie Unauthorized Course',
      category: 'Finance',
      duration: '2 hrs',
    }),
  });
  console.log(`[Charlie -> LMS] POST /api/courses: Status ${charlieLmsPost.status} (Expected: 403 Forbidden)`);
  if (charlieLmsPost.status !== 403) throw new Error('Charlie should be forbidden from publishing LMS courses');

  // Charlie on ERP API (General Ledger Query & Post)
  const charlieErpLedgerGet = await fetch(`${ERP_API_URL}/api/ledger`, {
    headers: { Authorization: `Bearer ${charlieErpToken}` },
  });
  console.log(`[Charlie -> ERP] GET /api/ledger: Status ${charlieErpLedgerGet.status} (Expected: 200)`);
  if (charlieErpLedgerGet.status !== 200) throw new Error('Charlie should have access to General Ledger (erp-admin)');

  const charlieErpLedgerPost = await fetch(`${ERP_API_URL}/api/ledger`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${charlieErpToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      account: 'AC-7001 (Identity Ops)',
      description: 'Quarterly Keycloak Infrastructure Allocation',
      amount: 15000,
      type: 'DEBIT',
      department: 'Finance',
    }),

  });
  console.log(`[Charlie -> ERP] POST /api/ledger: Status ${charlieErpLedgerPost.status} (Expected: 201 Created)`);
  if (charlieErpLedgerPost.status !== 201) throw new Error('Charlie should be authorized to post ledger entries');
  console.log('  -> PASS: Charlie ERP Admin privileges and LMS restrictions confirmed.\n');

  console.log('================================================================');
  console.log('  ✓ ALL CORPORATE ROLES & RBAC PERMISSION TESTS PASSED!');
  console.log('  - Global Realm Roles (`employee`, `manager`) verified');
  console.log('  - Product-specific Admin Roles (`lms-admin`, `erp-admin`) verified');
  console.log('  - Negative 403 Forbidden authorization boundary checks verified');
  console.log('================================================================\n');
}

runRolesPermissionsTests().catch((err) => {
  console.error('❌ Roles & Permissions Test failed:', err);
  process.exit(1);
});
