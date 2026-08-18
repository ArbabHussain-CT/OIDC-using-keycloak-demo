/**
 * Automated Authentication Error & Expiry Verification Suite
 * Tests negative boundary failure cases and status codes across LMS, TMS, and ERP:
 * 1. Missing Authorization Header -> 401 Unauthorized
 * 2. Tampered / Corrupted JWT Signature -> 401 Unauthorized
 * 3. Expired Token Claim ("exp" timestamp in the past) -> 401 Unauthorized
 * 4. Insufficient Role Access -> 403 Forbidden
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

async function runErrorHandlingTests() {
  console.log('================================================================');
  console.log('  Authentication Error, Expiry & RBAC Failure Test Suite');
  console.log('  Validating 401 Unauthorized & 403 Forbidden Across APIs');
  console.log('================================================================\n');

  const aliceToken = await getAccessToken('corporate-lms', 'alice');

  // -------------------------------------------------------------
  // Test 1: Missing Authorization Header -> 401
  // -------------------------------------------------------------
  console.log('[Test 1] Testing Missing Authorization Header on LMS, TMS, ERP...');
  const endpoints = [
    `${LMS_API_URL}/api/courses`,
    `${TMS_API_URL}/api/tickets`,
    `${ERP_API_URL}/api/requisitions`,
  ];

  for (const ep of endpoints) {
    const res = await fetch(ep);
    console.log(`  - GET ${ep} -> Status ${res.status} (Expected: 401)`);
    if (res.status !== 401) throw new Error(`Expected 401 on ${ep} when missing Authorization header`);
  }
  console.log('  -> PASS: All endpoints cleanly reject unauthenticated requests with 401.\n');

  // -------------------------------------------------------------
  // Test 2: Tampered / Corrupted Token Signature -> 401
  // -------------------------------------------------------------
  console.log('[Test 2] Testing Tampered Cryptographic Signature on LMS, TMS, ERP...');
  const tamperedToken = aliceToken.slice(0, -12) + 'corrupted999';

  for (const ep of endpoints) {
    const res = await fetch(ep, {
      headers: { Authorization: `Bearer ${tamperedToken}` },
    });
    console.log(`  - GET ${ep} (Tampered Token) -> Status ${res.status} (Expected: 401)`);
    if (res.status !== 401) throw new Error(`Expected 401 on ${ep} for tampered token`);
  }
  console.log('  -> PASS: All endpoints reject invalid cryptographic signatures with 401.\n');

  // -------------------------------------------------------------
  // Test 3: Artificially Expired Token -> 401
  // -------------------------------------------------------------
  console.log('[Test 3] Testing Expired Token Claim on LMS, TMS, ERP...');
  // A mock JWT signed in the past whose exp has passed
  const expiredMock =
    'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Im1vY2sifQ.eyJleHAiOjE1MTQ3NjQ4MDAsImlhdCI6MTUxNDc2MTIwMCwiaXNzIjoiaHR0cDovL2xvY2FsaG9zdDo2MDgwL3JlYWxtcy9jb3Jwb3JhdGUiLCJzdWIiOiJmYWtlIn0.invalid';

  for (const ep of endpoints) {
    const res = await fetch(ep, {
      headers: { Authorization: `Bearer ${expiredMock}` },
    });
    console.log(`  - GET ${ep} (Expired Token) -> Status ${res.status} (Expected: 401)`);
    if (res.status !== 401) throw new Error(`Expected 401 on ${ep} for expired token`);
  }
  console.log('  -> PASS: All endpoints reject expired tokens with 401.\n');

  // -------------------------------------------------------------
  // Test 4: Insufficient Permissions -> 403 Forbidden
  // -------------------------------------------------------------
  console.log('[Test 4] Testing Insufficient Role Permissions (403 Forbidden)...');
  // Alice attempting LMS Admin course creation
  const lmsForbiddenRes = await fetch(`${LMS_API_URL}/api/courses`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${aliceToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      title: 'Hacking 101',
      category: 'Security',
      duration: '1 hr',
    }),
  });
  console.log(`  - POST ${LMS_API_URL}/api/courses (Alice without lms-admin) -> Status ${lmsForbiddenRes.status} (Expected: 403)`);
  if (lmsForbiddenRes.status !== 403) throw new Error('Expected 403 for non-admin course creation');

  // Alice attempting ERP General Ledger query
  const erpAliceToken = await getAccessToken('corporate-erp', 'alice');
  const erpForbiddenRes = await fetch(`${ERP_API_URL}/api/ledger`, {
    headers: { Authorization: `Bearer ${erpAliceToken}` },
  });
  console.log(`  - GET ${ERP_API_URL}/api/ledger (Alice without erp-admin) -> Status ${erpForbiddenRes.status} (Expected: 403)`);
  if (erpForbiddenRes.status !== 403) throw new Error('Expected 403 for non-admin General Ledger query');

  console.log('  -> PASS: All RBAC restrictions enforced with 403 Forbidden.\n');

  console.log('================================================================');
  console.log('  ✓ ALL AUTHENTICATION ERROR & EXPIRY TESTS PASSED!');
  console.log('  - 401 Missing Header handling verified');
  console.log('  - 401 Tampered Signature rejection verified');
  console.log('  - 401 Expired Token denial verified');
  console.log('  - 403 Insufficient Roles enforcement verified');
  console.log('================================================================\n');
}

runErrorHandlingTests().catch((err) => {
  console.error('❌ Error Handling Test failed:', err);
  process.exit(1);
});
